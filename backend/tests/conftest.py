"""Pytest fixtures using an isolated temporary SQLite DB so host/prod DBs are untouched."""

from __future__ import annotations

import shutil
import uuid
from pathlib import Path

import pytest

from app.db.session import init_db
from app.main import rate_limiter


@pytest.fixture()
def isolated_db(monkeypatch: pytest.MonkeyPatch):
    base_tmp = Path(__file__).resolve().parents[1] / ".pytest_tmp"
    run_dir = base_tmp / f"run_{uuid.uuid4().hex[:10]}"
    run_dir.mkdir(parents=True, exist_ok=True)
    db_file = run_dir / "test_twin.db"
    db_url = f"sqlite:///{db_file.as_posix()}"
    monkeypatch.setenv("DATABASE_URL", db_url)
    monkeypatch.setenv("ALLOW_SQLITE_FALLBACK", "true")
    monkeypatch.setenv("ENABLE_OPENROUTER_FALLBACK", "false")
    monkeypatch.setenv("OPENROUTER_API_KEY", "")
    monkeypatch.setenv("GROQ_API_KEY", "")
    monkeypatch.setenv("LLM_PROVIDER_ORDER", "openrouter,groq,ollama")
    monkeypatch.setenv("NTFY_TOPIC", "")
    monkeypatch.setenv("TELEGRAM_BOT_TOKEN", "")
    monkeypatch.setenv("TELEGRAM_CHAT_ID", "")
    monkeypatch.setenv("DISCORD_WEBHOOK_URL", "")
    monkeypatch.setenv("ENABLE_EXTERNAL_EMAIL", "false")
    monkeypatch.setenv("ENABLE_PUSHOVER", "false")
    from app.config import get_settings

    get_settings.cache_clear()
    rate_limiter.reset()
    engine = init_db(force_reinit=True, override_url=db_url)
    try:
        yield engine
    finally:
        engine.dispose()
        get_settings.cache_clear()
        shutil.rmtree(run_dir, ignore_errors=True)
