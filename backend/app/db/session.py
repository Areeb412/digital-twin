"""Database engine & session lifecycle with PostgreSQL+pgvector primary and SQLite fallback."""

from __future__ import annotations

import logging
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

from sqlalchemy import create_engine, event, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.config import get_settings
from app.db.models import Base

logger = logging.getLogger("twin.db")

_engine: Engine | None = None
_session_factory: sessionmaker[Session] | None = None
_active_backend: str = "uninitialized"
_active_url: str = ""


def _configure_sqlite(engine: Engine) -> None:
    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL;")
        cursor.execute("PRAGMA foreign_keys=ON;")
        cursor.close()


def _try_postgres_engine(database_url: str) -> Engine:
    engine = create_engine(
        database_url,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=10,
        connect_args={"connect_timeout": 4},
    )
    with engine.connect() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        conn.commit()
    return engine


def _build_sqlite_engine(sqlite_url: str) -> Engine:
    if sqlite_url.startswith("sqlite:///"):
        db_file = Path(sqlite_url.removeprefix("sqlite:///"))
        db_file.parent.mkdir(parents=True, exist_ok=True)
    engine = create_engine(
        sqlite_url,
        connect_args={"check_same_thread": False},
        pool_pre_ping=True,
    )
    _configure_sqlite(engine)
    return engine


def normalize_database_url(url: str) -> str:
    """Normalize Render/Neon postgres:// and postgresql:// URLs to SQLAlchemy psycopg3 driver."""
    cleaned = (url or "").strip()
    if cleaned.startswith("postgres://"):
        return "postgresql+psycopg://" + cleaned[len("postgres://") :]
    if cleaned.startswith("postgresql://") and not cleaned.startswith("postgresql+psycopg://"):
        return "postgresql+psycopg://" + cleaned[len("postgresql://") :]
    return cleaned


def init_engine(force_reinit: bool = False, override_url: str | None = None) -> Engine:
    global _engine, _session_factory, _active_backend, _active_url

    if _engine is not None and not force_reinit and override_url is None:
        return _engine

    if _engine is not None:
        _engine.dispose()

    settings = get_settings()
    target_url = normalize_database_url(override_url or settings.database_url)

    if target_url.startswith("postgresql"):
        try:
            _engine = _try_postgres_engine(target_url)
            _active_backend = "postgresql+pgvector"
            _active_url = target_url
        except Exception as exc:
            if not settings.allow_sqlite_fallback or override_url is not None:
                raise
            logger.warning(
                "PostgreSQL unavailable (%s). Falling back to local SQLite at %s.",
                exc,
                settings.sqlite_fallback_url,
            )
            _engine = _build_sqlite_engine(settings.sqlite_fallback_url)
            _active_backend = "sqlite-fallback"
            _active_url = settings.sqlite_fallback_url
    else:
        _engine = _build_sqlite_engine(target_url)
        _active_backend = "sqlite"
        _active_url = target_url

    _session_factory = sessionmaker(
        bind=_engine,
        autoflush=False,
        autocommit=False,
        expire_on_commit=False,
    )
    return _engine


def init_db(force_reinit: bool = False, override_url: str | None = None) -> Engine:
    engine = init_engine(force_reinit=force_reinit, override_url=override_url)
    Base.metadata.create_all(bind=engine)
    return engine


def get_active_db_info() -> dict[str, str]:
    return {
        "backend": _active_backend,
        "dialect": _engine.dialect.name if _engine is not None else "none",
    }


def get_session_factory() -> sessionmaker[Session]:
    if _session_factory is None:
        init_db()
    assert _session_factory is not None
    return _session_factory


@contextmanager
def get_db_session() -> Iterator[Session]:
    factory = get_session_factory()
    session = factory()
    try:
        yield session
        session.commit()
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def get_db() -> Iterator[Session]:
    factory = get_session_factory()
    session = factory()
    try:
        yield session
    finally:
        session.close()
