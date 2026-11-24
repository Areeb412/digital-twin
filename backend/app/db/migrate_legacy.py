"""Idempotent migration of legacy JSON/JSONL records from twin/memory/ into the database."""

from __future__ import annotations

import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db.models import ChatMessage, ChatSession, ContactSubmission, ToolExecutionLog
from app.db.session import get_db_session


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _parse_dt(raw: str | None) -> datetime:
    if not raw:
        return datetime.now(timezone.utc)
    try:
        dt = datetime.fromisoformat(raw.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            return dt.replace(tzinfo=timezone.utc)
        return dt
    except ValueError:
        return datetime.now(timezone.utc)


def migrate_legacy_records(
    session: Session,
    memory_dir: Path | None = None,
) -> dict[str, int]:
    """Read twin/memory/*.json, contacts.jsonl, and tool_logs.jsonl without modifying originals."""
    settings = get_settings()
    source_dir = memory_dir or settings.resolved_memory_dir

    counts = {
        "sessions_imported": 0,
        "messages_imported": 0,
        "contacts_imported": 0,
        "logs_imported": 0,
        "skipped_existing": 0,
    }

    if not source_dir.exists():
        return counts

    # 1. Migrate session JSON files
    for json_file in sorted(source_dir.glob("*.json")):
        session_id = json_file.stem
        try:
            raw_items = json.loads(json_file.read_text(encoding="utf-8"))
        except Exception:
            continue
        if not isinstance(raw_items, list):
            continue

        existing_session = session.get(ChatSession, session_id)
        if existing_session is None:
            first_ts = _parse_dt(raw_items[0].get("timestamp")) if raw_items else datetime.now(timezone.utc)
            last_ts = _parse_dt(raw_items[-1].get("timestamp")) if raw_items else first_ts
            existing_session = ChatSession(
                id=session_id,
                title=f"Legacy Session ({session_id[:8]})",
                source="legacy-json",
                created_at=first_ts,
                updated_at=last_ts,
            )
            session.add(existing_session)
            session.flush()
            counts["sessions_imported"] += 1

        for idx, item in enumerate(raw_items):
            if not isinstance(item, dict):
                continue
            role = str(item.get("role", "user"))
            content = str(item.get("content", ""))
            ts = str(item.get("timestamp", ""))
            model = item.get("model")
            legacy_hash = _sha256(f"msg:{session_id}:{idx}:{role}:{ts}:{content}")

            exists = session.scalar(
                select(ChatMessage.id).where(ChatMessage.legacy_hash == legacy_hash)
            )
            if exists is not None:
                counts["skipped_existing"] += 1
                continue

            session.add(
                ChatMessage(
                    session_id=session_id,
                    role=role,
                    content=content,
                    model=model,
                    legacy_hash=legacy_hash,
                    created_at=_parse_dt(ts),
                )
            )
            counts["messages_imported"] += 1

    # 2. Migrate contacts.jsonl
    contacts_file = source_dir / "contacts.jsonl"
    if contacts_file.exists():
        for idx, line in enumerate(contacts_file.read_text(encoding="utf-8").splitlines()):
            line = line.strip()
            if not line:
                continue
            try:
                rec: dict[str, Any] = json.loads(line)
            except json.JSONDecodeError:
                continue

            ts = str(rec.get("timestamp", ""))
            name = str(rec.get("name", "Unknown visitor"))[:160]
            email = str(rec.get("email", ""))[:200]
            company = str(rec.get("company", ""))[:160]
            purpose = str(rec.get("purpose", ""))
            sess_id = str(rec.get("session_id", ""))[:64] or None
            dedupe_key = _sha256(f"legacy-contact:{idx}:{ts}:{email.lower()}:{purpose}")

            exists = session.scalar(
                select(ContactSubmission.id).where(ContactSubmission.dedupe_key == dedupe_key)
            )
            if exists is not None:
                counts["skipped_existing"] += 1
                continue

            session.add(
                ContactSubmission(
                    session_id=sess_id,
                    name=name,
                    email=email,
                    company=company,
                    purpose=purpose,
                    consent_given=True,
                    source="legacy-jsonl",
                    dedupe_key=dedupe_key,
                    created_at=_parse_dt(ts),
                )
            )
            counts["contacts_imported"] += 1

    # 3. Migrate tool_logs.jsonl
    logs_file = source_dir / "tool_logs.jsonl"
    if logs_file.exists():
        for idx, line in enumerate(logs_file.read_text(encoding="utf-8").splitlines()):
            line = line.strip()
            if not line:
                continue
            try:
                rec = json.loads(line)
            except json.JSONDecodeError:
                continue

            ts = str(rec.get("timestamp", ""))
            event_type = str(rec.get("event_type", "conversation"))[:80]
            sess_id = str(rec.get("session_id", ""))[:64]
            summary = str(rec.get("summary", ""))
            legacy_hash = _sha256(f"legacy-log:{idx}:{ts}:{sess_id}:{event_type}:{summary}")

            exists = session.scalar(
                select(ToolExecutionLog.id).where(ToolExecutionLog.legacy_hash == legacy_hash)
            )
            if exists is not None:
                counts["skipped_existing"] += 1
                continue

            session.add(
                ToolExecutionLog(
                    session_id=sess_id,
                    tool_name=f"legacy:{event_type}",
                    arguments_json=json.dumps(
                        {"user_message": rec.get("user_message", "")}, ensure_ascii=True
                    ),
                    result_summary=summary or str(rec.get("assistant_response", ""))[:500],
                    status="migrated",
                    duration_ms=0,
                    legacy_hash=legacy_hash,
                    created_at=_parse_dt(ts),
                )
            )
            counts["logs_imported"] += 1

    session.flush()
    return counts


if __name__ == "__main__":
    with get_db_session() as db:
        result = migrate_legacy_records(db)
    print(json.dumps(result, indent=2))
