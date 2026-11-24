"""Multi-provider free LLM client: automatic OpenRouter <-> Groq <-> Ollama failover."""

from __future__ import annotations

import json
import logging
from typing import AsyncIterator

import httpx

from app.config import get_settings

logger = logging.getLogger("twin.llm")


class LLMProvider:
    def __init__(self) -> None:
        self.settings = get_settings()

    def _probe_ollama(self) -> dict:
        base_url = self.settings.ollama_base_url.rstrip("/")
        try:
            with httpx.Client(timeout=2.5) as client:
                resp = client.get(f"{base_url}/api/tags")
                resp.raise_for_status()
                models = [m.get("name") for m in resp.json().get("models", []) if m.get("name")]
                chat_ready = any(
                    m == self.settings.ollama_chat_model or m.startswith(self.settings.ollama_chat_model)
                    for m in models
                )
                embed_ready = any(
                    m == self.settings.ollama_embed_model or m.startswith(self.settings.ollama_embed_model)
                    for m in models
                )
                return {
                    "ollama_reachable": True,
                    "models_installed": models,
                    "chat_model": self.settings.ollama_chat_model,
                    "embed_model": self.settings.ollama_embed_model,
                    "chat_model_ready": chat_ready,
                    "embed_model_ready": embed_ready,
                }
        except Exception as exc:
            return {
                "ollama_reachable": False,
                "error": str(exc),
                "models_installed": [],
                "chat_model": self.settings.ollama_chat_model,
                "embed_model": self.settings.ollama_embed_model,
                "chat_model_ready": False,
                "embed_model_ready": False,
            }

    def health_check(self) -> dict:
        ollama_info = self._probe_ollama()
        openrouter_ok = self.settings.has_openrouter_key
        groq_ok = self.settings.has_groq_key
        order = self.settings.provider_order_list

        active_provider = "retrieval-only"
        active_model = "grounded-retrieval-fallback"

        for provider in order:
            if provider == "openrouter" and openrouter_ok:
                active_provider = "openrouter"
                active_model = self.settings.openrouter_free_model
                break
            if provider == "groq" and groq_ok:
                active_provider = "groq"
                active_model = self.settings.groq_model
                break
            if provider == "ollama" and ollama_info["ollama_reachable"]:
                active_provider = "ollama"
                active_model = self.settings.ollama_chat_model
                break

        return {
            **ollama_info,
            "provider_order": order,
            "openrouter_configured": openrouter_ok,
            "openrouter_model": self.settings.openrouter_free_model,
            "groq_configured": groq_ok,
            "groq_model": self.settings.groq_model,
            "active_provider": active_provider,
            "active_model": active_model,
            "any_llm_ready": active_provider != "retrieval-only",
        }

    def _openai_headers(self, provider: str, api_key: str) -> dict[str, str]:
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        }
        if provider == "openrouter":
            headers["HTTP-Referer"] = "https://github.com/Areeb412"
            headers["X-Title"] = "Areeb Sajid Digital Twin"
        return headers

    def _generate_openai_compat(
        self,
        provider: str,
        base_url: str,
        api_key: str,
        models: list[str],
        timeout_seconds: float,
        messages: list[dict[str, str]],
        max_tokens: int = 1024,
    ) -> tuple[str, str] | None:
        url = f"{base_url.rstrip('/')}/chat/completions"
        headers = self._openai_headers(provider, api_key)

        for model in models:
            try:
                with httpx.Client(timeout=httpx.Timeout(timeout_seconds, connect=5.0)) as client:
                    resp = client.post(
                        url,
                        headers=headers,
                        json={
                            "model": model,
                            "messages": messages,
                            "temperature": 0.25,
                            "max_tokens": max_tokens,
                        },
                    )
                    resp.raise_for_status()
                    data = resp.json()
                    choices = data.get("choices") or []
                    content = ""
                    if choices:
                        content = ((choices[0].get("message") or {}).get("content") or "").strip()
                    if content:
                        used_model = data.get("model") or model
                        return content, f"{provider}/{used_model}"
                    logger.warning("%s/%s returned empty content.", provider, model)
            except Exception as exc:
                logger.warning("%s/%s sync request failed (%s); trying next.", provider, model, type(exc).__name__)
        return None

    def _generate_ollama(self, messages: list[dict[str, str]]) -> tuple[str, str] | None:
        base_url = self.settings.ollama_base_url.rstrip("/")
        model = self.settings.ollama_chat_model
        try:
            with httpx.Client(timeout=httpx.Timeout(self.settings.ollama_timeout_seconds, connect=3.0)) as client:
                resp = client.post(
                    f"{base_url}/api/chat",
                    json={
                        "model": model,
                        "messages": messages,
                        "stream": False,
                        "keep_alive": "30m",
                        "options": {
                            "temperature": 0.25,
                            "num_ctx": 2048,
                            "num_predict": 320,
                        },
                    },
                )
                resp.raise_for_status()
                data = resp.json()
                content = (data.get("message") or {}).get("content", "").strip()
                if content:
                    return content, f"ollama/{model}"
        except Exception as exc:
            logger.warning("Ollama generation failed (%s); trying next.", type(exc).__name__)
        return None

    def _ordered_providers(self, prefer_fast: bool) -> list[str]:
        order = list(self.settings.provider_order_list)
        if prefer_fast and self.settings.has_groq_key and "groq" in order:
            order = ["groq"] + [p for p in order if p != "groq"]
        return order

    def generate(
        self,
        messages: list[dict[str, str]],
        max_tokens: int = 1024,
        prefer_fast: bool = False,
    ) -> tuple[str, str]:
        """Try configured free LLM providers in order with automatic failover."""
        for provider in self._ordered_providers(prefer_fast):
            if provider == "openrouter" and self.settings.has_openrouter_key:
                res = self._generate_openai_compat(
                    provider="openrouter",
                    base_url=self.settings.openrouter_base_url,
                    api_key=self.settings.openrouter_api_key.strip(),
                    models=self.settings.openrouter_model_chain,
                    timeout_seconds=self.settings.openrouter_timeout_seconds,
                    messages=messages,
                    max_tokens=max_tokens,
                )
                if res:
                    return res
            elif provider == "groq" and self.settings.has_groq_key:
                res = self._generate_openai_compat(
                    provider="groq",
                    base_url=self.settings.groq_base_url,
                    api_key=self.settings.groq_api_key.strip(),
                    models=self.settings.groq_model_chain,
                    timeout_seconds=self.settings.groq_timeout_seconds,
                    messages=messages,
                    max_tokens=max_tokens,
                )
                if res:
                    return res
            elif provider == "ollama":
                res = self._generate_ollama(messages)
                if res:
                    return res

        raise RuntimeError("All configured LLM providers are unavailable.")

    async def _stream_openai_compat(
        self,
        provider: str,
        base_url: str,
        api_key: str,
        model: str,
        timeout_seconds: float,
        messages: list[dict[str, str]],
        max_tokens: int = 1024,
    ) -> AsyncIterator[tuple[str, str]]:
        url = f"{base_url.rstrip('/')}/chat/completions"
        headers = self._openai_headers(provider, api_key)

        async with httpx.AsyncClient(
            timeout=httpx.Timeout(timeout_seconds, connect=5.0)
        ) as client:
            async with client.stream(
                "POST",
                url,
                headers=headers,
                json={
                    "model": model,
                    "messages": messages,
                    "temperature": 0.25,
                    "max_tokens": max_tokens,
                    "stream": True,
                },
            ) as resp:
                resp.raise_for_status()
                resolved_model = model
                async for line in resp.aiter_lines():
                    if not line:
                        continue
                    stripped = line.strip()
                    if not stripped.startswith("data:"):
                        continue
                    data_str = stripped[5:].strip()
                    if data_str == "[DONE]":
                        break
                    try:
                        payload = json.loads(data_str)
                    except json.JSONDecodeError:
                        continue
                    if payload.get("model"):
                        resolved_model = str(payload["model"])
                    choices = payload.get("choices") or []
                    if not choices:
                        continue
                    delta = ((choices[0].get("delta") or {}).get("content")) or ""
                    if delta:
                        yield delta, f"{provider}/{resolved_model}"

    async def _stream_ollama(self, messages: list[dict[str, str]]) -> AsyncIterator[tuple[str, str]]:
        base_url = self.settings.ollama_base_url.rstrip("/")
        model = self.settings.ollama_chat_model

        async with httpx.AsyncClient(
            timeout=httpx.Timeout(self.settings.ollama_timeout_seconds, connect=3.0)
        ) as client:
            async with client.stream(
                "POST",
                f"{base_url}/api/chat",
                json={
                    "model": model,
                    "messages": messages,
                    "stream": True,
                    "keep_alive": "30m",
                    "options": {
                        "temperature": 0.25,
                        "num_ctx": 2048,
                        "num_predict": 320,
                    },
                },
            ) as resp:
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if not line:
                        continue
                    try:
                        payload = json.loads(line)
                    except json.JSONDecodeError:
                        continue
                    delta = (payload.get("message") or {}).get("content", "")
                    if delta:
                        yield delta, f"ollama/{model}"
                    if payload.get("done"):
                        break

    async def stream_generate(
        self,
        messages: list[dict[str, str]],
        max_tokens: int = 1024,
        prefer_fast: bool = False,
    ) -> AsyncIterator[tuple[str, str]]:
        """Stream tokens across configured providers with automatic zero-token failover."""
        for provider in self._ordered_providers(prefer_fast):
            if provider == "openrouter" and self.settings.has_openrouter_key:
                for model in self.settings.openrouter_model_chain:
                    yielded = False
                    try:
                        async for chunk in self._stream_openai_compat(
                            provider="openrouter",
                            base_url=self.settings.openrouter_base_url,
                            api_key=self.settings.openrouter_api_key.strip(),
                            model=model,
                            timeout_seconds=self.settings.openrouter_timeout_seconds,
                            messages=messages,
                            max_tokens=max_tokens,
                        ):
                            yielded = True
                            yield chunk
                        if yielded:
                            return
                    except Exception as exc:
                        logger.warning(
                            "openrouter/%s stream failed (%s); trying next.",
                            model,
                            type(exc).__name__,
                        )
                        if yielded:
                            return

            elif provider == "groq" and self.settings.has_groq_key:
                for model in self.settings.groq_model_chain:
                    yielded = False
                    try:
                        async for chunk in self._stream_openai_compat(
                            provider="groq",
                            base_url=self.settings.groq_base_url,
                            api_key=self.settings.groq_api_key.strip(),
                            model=model,
                            timeout_seconds=self.settings.groq_timeout_seconds,
                            messages=messages,
                            max_tokens=max_tokens,
                        ):
                            yielded = True
                            yield chunk
                        if yielded:
                            return
                    except Exception as exc:
                        logger.warning(
                            "groq/%s stream failed (%s); trying next.",
                            model,
                            type(exc).__name__,
                        )
                        if yielded:
                            return

            elif provider == "ollama":
                yielded = False
                try:
                    async for chunk in self._stream_ollama(messages):
                        yielded = True
                        yield chunk
                    if yielded:
                        return
                except Exception as exc:
                    logger.warning("ollama stream failed (%s); trying next.", type(exc).__name__)
                    if yielded:
                        return

        raise RuntimeError("All configured LLM providers are unavailable for streaming.")
