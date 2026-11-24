"""Centralized configuration for TWIN 2.0 Render-ready & local-first runtime."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[1]
TWIN_ROOT = BACKEND_DIR.parent

_PLACEHOLDER_SECRETS = {
    "",
    "your_openrouter_key",
    "your_groq_key",
    "your-openrouter-key",
    "your-groq-key",
    "changeme",
    "placeholder",
    "none",
    "null",
}


def is_real_secret(value: str | None) -> bool:
    """Return True if value looks like a configured credential rather than an empty/template string."""
    cleaned = (value or "").strip()
    if not cleaned:
        return False
    lowered = cleaned.lower()
    if lowered in _PLACEHOLDER_SECRETS:
        return False
    if lowered.startswith("your_") or (cleaned.startswith("<") and cleaned.endswith(">")):
        return False
    return True


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(
            str(TWIN_ROOT / ".env"),
            str(BACKEND_DIR / ".env"),
        ),
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    project_name: str = "twin"
    environment: str = "local"

    # Database (PostgreSQL + pgvector primary / Render / Neon, SQLite local fallback)
    database_url: str = "postgresql+psycopg://twin:twin_local_dev@127.0.0.1:5435/twin_db"
    sqlite_fallback_url: str = f"sqlite:///{(BACKEND_DIR / 'data' / 'twin_local.db').as_posix()}"
    allow_sqlite_fallback: bool = True

    # Multi-Provider Free LLM Routing & Failover
    # Supported providers: openrouter, groq, ollama
    llm_provider: str = "openrouter"
    llm_provider_order: str = "openrouter,groq,ollama"

    # Local Ollama Inference
    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_chat_model: str = "qwen2.5:3b"
    ollama_embed_model: str = "nomic-embed-text"
    ollama_timeout_seconds: float = 90.0
    embedding_dimensions: int = 768

    # OpenRouter Free Models (Primary / Failover for Render)
    enable_openrouter_fallback: bool = True
    openrouter_api_key: str = ""
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    openrouter_free_model: str = "openrouter/free"
    openrouter_fallback_models: str = (
        "openrouter/free,google/gemma-4-26b-a4b-it:free,nvidia/nemotron-3-ultra-550b-a55b:free"
    )
    openrouter_timeout_seconds: float = 20.0

    # Groq Free Tier (Primary / Failover for Render)
    groq_api_key: str = ""
    groq_base_url: str = "https://api.groq.com/openai/v1"
    groq_model: str = "qwen/qwen3.8-27b"
    groq_fallback_models: str = "openai/gpt-oss-120b,openai/gpt-oss-20b"
    groq_timeout_seconds: float = 20.0

    # Portfolio & Owner Metadata
    booking_link: str = ""
    calendly_link: str = "https://api.leadconnectorhq.com/widget/bookings/areeb-sajid-ai-discovery"
    linkedin_url: str = "https://linkedin.com/in/muhammad-rana-areeb-sajid"
    owner_email: str = "areeb.sajid1@gmail.com"
    resume_path: str = str(BACKEND_DIR / "resume.pdf")
    memory_dir: str = str(TWIN_ROOT / "memory")

    # Free-Forever Notifications (replaces paid Pushover)
    ntfy_topic: str = ""
    ntfy_base_url: str = "https://ntfy.sh"
    telegram_bot_token: str = ""
    telegram_chat_id: str = ""
    discord_webhook_url: str = ""

    # Legacy Optional Notifications (disabled by default)
    enable_external_email: bool = False
    enable_pushover: bool = False
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_pass: str = ""
    smtp_from: str = ""
    pushover_user_key: str = ""
    pushover_app_token: str = ""

    # Security & Bounds
    cors_origins: str = (
        "http://localhost:3000,http://127.0.0.1:3000,"
        "http://localhost:3005,http://127.0.0.1:3005"
    )
    rate_limit_per_minute: int = 30
    max_message_length: int = 2000
    max_tool_calls_per_turn: int = 3
    history_window_messages: int = 8

    @field_validator("openrouter_free_model")
    @classmethod
    def enforce_free_openrouter_model(cls, value: str) -> str:
        cleaned = (value or "").strip()
        if not cleaned:
            return "openrouter/free"
        if cleaned != "openrouter/free" and not cleaned.endswith(":free"):
            raise ValueError(
                "Only free OpenRouter models ('openrouter/free' or '*:free') are permitted."
            )
        return cleaned

    @field_validator("openrouter_fallback_models")
    @classmethod
    def enforce_free_openrouter_fallbacks(cls, value: str) -> str:
        models = [m.strip() for m in (value or "").split(",") if m.strip()]
        for m in models:
            if m != "openrouter/free" and not m.endswith(":free"):
                raise ValueError(
                    f"Only free OpenRouter models ('openrouter/free' or '*:free') are permitted, got '{m}'."
                )
        return ",".join(models)

    @property
    def provider_order_list(self) -> List[str]:
        valid = {"openrouter", "groq", "ollama"}
        seen: list[str] = []
        for item in self.llm_provider_order.split(","):
            name = item.strip().lower()
            if name in valid and name not in seen:
                seen.append(name)
        return seen or ["openrouter", "groq", "ollama"]

    @property
    def has_openrouter_key(self) -> bool:
        return self.enable_openrouter_fallback and is_real_secret(self.openrouter_api_key)

    @property
    def has_groq_key(self) -> bool:
        return is_real_secret(self.groq_api_key)

    @property
    def openrouter_model_chain(self) -> List[str]:
        candidates = [self.openrouter_free_model]
        candidates.extend(
            m.strip() for m in self.openrouter_fallback_models.split(",") if m.strip()
        )
        return list(dict.fromkeys(candidates))

    @property
    def groq_model_chain(self) -> List[str]:
        candidates = [self.groq_model.strip()] if self.groq_model.strip() else []
        candidates.extend(
            m.strip() for m in self.groq_fallback_models.split(",") if m.strip()
        )
        return list(dict.fromkeys(candidates))

    @property
    def resolved_booking_link(self) -> str:
        return (
            self.booking_link.strip()
            or self.calendly_link.strip()
            or "https://api.leadconnectorhq.com/widget/bookings/areeb-sajid-ai-discovery"
        )

    @property
    def cors_origin_list(self) -> List[str]:
        return [item.strip() for item in self.cors_origins.split(",") if item.strip()]

    @property
    def resolved_resume_path(self) -> Path:
        raw = Path(self.resume_path)
        if raw.is_absolute():
            return raw
        twin_rel = (TWIN_ROOT / raw).resolve()
        if twin_rel.exists():
            return twin_rel
        return (BACKEND_DIR / raw).resolve()

    @property
    def resolved_memory_dir(self) -> Path:
        raw = Path(self.memory_dir)
        if raw.is_absolute():
            return raw
        twin_rel = (TWIN_ROOT / raw).resolve()
        if twin_rel.exists():
            return twin_rel
        return (BACKEND_DIR / raw).resolve()

    @property
    def data_dir(self) -> Path:
        return BACKEND_DIR / "data"


@lru_cache
def get_settings() -> Settings:
    return Settings()
