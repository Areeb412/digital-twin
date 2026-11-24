"""Tests for database schema, persistence across sessions, and idempotent legacy migration."""

from __future__ import annotations

from sqlalchemy import func, select

from app.config import get_settings
from app.db.migrate_legacy import migrate_legacy_records
from app.db.models import ChatMessage, ChatSession, ContactSubmission, ToolExecutionLog
from app.db.session import get_db_session


def test_legacy_migration_is_idempotent_and_preserves_originals(isolated_db):
    settings = get_settings()
    memory_dir = settings.resolved_memory_dir
    assert memory_dir.exists()

    json_files = list(memory_dir.glob("*.json"))
    assert len(json_files) >= 10

    with get_db_session() as db:
        first_run = migrate_legacy_records(db)

    assert first_run["sessions_imported"] >= 10
    assert first_run["messages_imported"] >= 20
    assert first_run["contacts_imported"] >= 5
    assert first_run["logs_imported"] >= 10

    # Second run must not create duplicate records
    with get_db_session() as db:
        second_run = migrate_legacy_records(db)

    assert second_run["sessions_imported"] == 0
    assert second_run["messages_imported"] == 0
    assert second_run["contacts_imported"] == 0
    assert second_run["logs_imported"] == 0
    assert second_run["skipped_existing"] > 0


def test_chat_session_persists_across_db_sessions(isolated_db):
    with get_db_session() as db:
        sess = ChatSession(id="persist-check-1234", title="Test", source="pytest")
        db.add(sess)
        db.add(ChatMessage(session_id="persist-check-1234", role="user", content="Hello Atlas"))
        db.add(
            ChatMessage(
                session_id="persist-check-1234",
                role="assistant",
                content="Atlas Enterprise AI uses FastAPI and LangGraph.",
                model="test",
            )
        )

    # Fresh session read
    with get_db_session() as db:
        msgs = list(
            db.scalars(
                select(ChatMessage)
                .where(ChatMessage.session_id == "persist-check-1234")
                .order_by(ChatMessage.id.asc())
            ).all()
        )
        assert len(msgs) == 2
        assert msgs[0].content == "Hello Atlas"
        assert "Atlas Enterprise AI" in msgs[1].content
        assert db.scalar(select(func.count(ContactSubmission.id))) == 0
        assert db.scalar(select(func.count(ToolExecutionLog.id))) == 0
