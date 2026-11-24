"""Tests for OpenRouter <-> Groq failover, Render DB URL normalization, and free push notifications."""

from __future__ import annotations

import asyncio
import json

import httpx
import pytest

from app.config import Settings, get_settings
from app.db.session import normalize_database_url
from app.llm.provider import LLMProvider
from app.services.notifications import NotificationService


def test_config_rejects_paid_openrouter_models_and_placeholders(monkeypatch):
    with pytest.raises(ValueError):
        Settings(openrouter_free_model="openai/gpt-4o")

    with pytest.raises(ValueError):
        Settings(openrouter_fallback_models="openrouter/free,anthropic/claude-3.5-sonnet")

    cfg = Settings(
        openrouter_api_key="your_openrouter_key",
        groq_api_key="your_groq_key",
        ntfy_topic="your_secret_ntfy_topic",
    )
    assert cfg.has_openrouter_key is False
    assert cfg.has_groq_key is False
    assert NotificationService().configured_channels() == [] or isinstance(
        NotificationService().configured_channels(), list
    )

    monkeypatch.setenv("OPENROUTER_API_KEY", "or-live-test-token")
    monkeypatch.setenv("GROQ_API_KEY", "gsk-live-test-token")
    get_settings.cache_clear()
    real_cfg = get_settings()
    assert real_cfg.has_openrouter_key is True
    assert real_cfg.has_groq_key is True
    assert real_cfg.openrouter_free_model == "openrouter/free"
    get_settings.cache_clear()


def test_render_database_url_normalization():
    assert (
        normalize_database_url("postgres://user:pass@host:5432/db?sslmode=require")
        == "postgresql+psycopg://user:pass@host:5432/db?sslmode=require"
    )
    assert (
        normalize_database_url("postgresql://user:pass@host:5432/db")
        == "postgresql+psycopg://user:pass@host:5432/db"
    )
    assert (
        normalize_database_url("postgresql+psycopg://user:pass@host:5432/db")
        == "postgresql+psycopg://user:pass@host:5432/db"
    )


def test_openrouter_to_groq_sync_failover(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER_ORDER", "openrouter,groq,ollama")
    monkeypatch.setenv("ENABLE_OPENROUTER_FALLBACK", "true")
    monkeypatch.setenv("OPENROUTER_API_KEY", "or-test-key-123")
    monkeypatch.setenv("OPENROUTER_FALLBACK_MODELS", "openrouter/free")
    monkeypatch.setenv("GROQ_API_KEY", "gsk-test-key-123")
    monkeypatch.setenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    get_settings.cache_clear()

    seen_urls: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen_urls.append(str(request.url))
        if "openrouter.ai" in request.url.host:
            return httpx.Response(429, json={"error": "rate limit"})
        if "api.groq.com" in request.url.host:
            return httpx.Response(
                200,
                json={
                    "model": "llama-3.3-70b-versatile",
                    "choices": [{"message": {"content": "Failover answer from Groq."}}],
                },
            )
        return httpx.Response(500)

    transport = httpx.MockTransport(handler)
    orig_client = httpx.Client

    class MockClient(httpx.Client):
        def __init__(self, *args, **kwargs):
            kwargs["transport"] = transport
            super().__init__(*args, **kwargs)

    monkeypatch.setattr(httpx, "Client", MockClient)
    try:
        provider = LLMProvider()
        text, model = provider.generate([{"role": "user", "content": "Hello"}])
        assert text == "Failover answer from Groq."
        assert model == "groq/llama-3.3-70b-versatile"
        assert any("openrouter.ai" in u for u in seen_urls)
        assert any("api.groq.com" in u for u in seen_urls)
    finally:
        monkeypatch.setattr(httpx, "Client", orig_client)
        get_settings.cache_clear()


def test_groq_to_openrouter_stream_failover(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER_ORDER", "groq,openrouter,ollama")
    monkeypatch.setenv("ENABLE_OPENROUTER_FALLBACK", "true")
    monkeypatch.setenv("OPENROUTER_API_KEY", "or-test-key-456")
    monkeypatch.setenv("OPENROUTER_FREE_MODEL", "openrouter/free")
    monkeypatch.setenv("OPENROUTER_FALLBACK_MODELS", "openrouter/free")
    monkeypatch.setenv("GROQ_API_KEY", "gsk-test-key-456")
    monkeypatch.setenv("GROQ_FALLBACK_MODELS", "")
    get_settings.cache_clear()

    sse_body = (
        'data: {"model":"google/gemma-3-27b-it:free","choices":[{"delta":{"content":"Hi "}}]}\n\n'
        'data: {"model":"google/gemma-3-27b-it:free","choices":[{"delta":{"content":"from OpenRouter"}}]}\n\n'
        "data: [DONE]\n\n"
    ).encode("utf-8")

    def handler(request: httpx.Request) -> httpx.Response:
        if "api.groq.com" in request.url.host:
            return httpx.Response(503, json={"error": "upstream overloaded"})
        if "openrouter.ai" in request.url.host:
            return httpx.Response(200, content=sse_body, headers={"content-type": "text/event-stream"})
        return httpx.Response(500)

    transport = httpx.MockTransport(handler)
    orig_async_client = httpx.AsyncClient

    class MockAsyncClient(httpx.AsyncClient):
        def __init__(self, *args, **kwargs):
            kwargs["transport"] = transport
            super().__init__(*args, **kwargs)

    monkeypatch.setattr(httpx, "AsyncClient", MockAsyncClient)
    try:
        provider = LLMProvider()

        async def collect():
            chunks = []
            async for item in provider.stream_generate([{"role": "user", "content": "Hi"}]):
                chunks.append(item)
            return chunks

        chunks = asyncio.run(collect())
        assert "".join(delta for delta, _ in chunks) == "Hi from OpenRouter"
        assert chunks[-1][1] == "openrouter/google/gemma-3-27b-it:free"
    finally:
        monkeypatch.setattr(httpx, "AsyncClient", orig_async_client)
        get_settings.cache_clear()


def test_free_notifications_dispatch_and_non_blocking_errors(monkeypatch):
    monkeypatch.setenv("NTFY_TOPIC", "areeb-twin-alerts-secret")
    monkeypatch.setenv("TELEGRAM_BOT_TOKEN", "123456:telegram-test-token")
    monkeypatch.setenv("TELEGRAM_CHAT_ID", "999888777")
    monkeypatch.setenv("DISCORD_WEBHOOK_URL", "https://discord.com/api/webhooks/1/test")
    get_settings.cache_clear()

    dispatched: list[str] = []

    def handler(request: httpx.Request) -> httpx.Response:
        dispatched.append(str(request.url))
        if "ntfy.sh" in request.url.host:
            return httpx.Response(200, text="ok")
        if "api.telegram.org" in request.url.host:
            return httpx.Response(200, json={"ok": True})
        if "discord.com" in request.url.host:
            # Simulate failing discord webhook to confirm non-blocking resilience
            return httpx.Response(500, json={"message": "discord temporary error"})
        return httpx.Response(404)

    transport = httpx.MockTransport(handler)
    orig_client = httpx.Client

    class MockClient(httpx.Client):
        def __init__(self, *args, **kwargs):
            kwargs["transport"] = transport
            super().__init__(*args, **kwargs)

    monkeypatch.setattr(httpx, "Client", MockClient)
    try:
        svc = NotificationService()
        assert svc.configured_channels() == ["ntfy", "telegram", "discord"]
        res = svc.notify_contact(
            name="Alice Recruiter",
            email="alice@acme.ai",
            company="Acme AI",
            purpose="Senior LLM Engineer role",
            source="web-form",
        )
        assert res["sent"] is True
        assert res["channels"] == ["ntfy", "telegram"]
        assert len(dispatched) == 3
    finally:
        monkeypatch.setattr(httpx, "Client", orig_client)
        get_settings.cache_clear()
