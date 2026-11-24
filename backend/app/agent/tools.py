"""Validated agent tools with schema checks, bounds, deduplication, and DB audit logging."""

from __future__ import annotations

import hashlib
import json
import time
from pathlib import Path
from typing import Any

from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db.models import ContactSubmission, ToolExecutionLog
from app.rag.retriever import HybridRetriever, RetrievedChunk
from app.services.notifications import NotificationService

EMAIL_RE = r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$"


def load_authoritative_profile() -> dict[str, Any]:
    settings = get_settings()
    profile_path = settings.data_dir / "profile.json"
    if profile_path.exists():
        return json.loads(profile_path.read_text(encoding="utf-8"))
    return {}


# --- Input Schemas ---------------------------------------------------------


class SearchQueryArgs(BaseModel):
    query: str = Field(..., min_length=1, max_length=400)
    top_k: int = Field(default=5, ge=1, le=10)


class SearchProjectsArgs(BaseModel):
    query: str = Field(..., min_length=1, max_length=400)
    status: str | None = Field(default=None, pattern="^(completed|ongoing|experimental)$")
    top_k: int = Field(default=5, ge=1, le=10)


class SearchSkillsArgs(BaseModel):
    query: str = Field(..., min_length=1, max_length=400)
    category: str | None = Field(default=None, max_length=80)


class ProjectDetailsArgs(BaseModel):
    project_name: str = Field(..., min_length=1, max_length=160)


class CaptureContactArgs(BaseModel):
    name: str = Field(..., min_length=1, max_length=160)
    email: str = Field(..., pattern=EMAIL_RE, max_length=200)
    purpose: str = Field(..., min_length=2, max_length=1000)
    consent: bool = Field(...)
    company: str = Field(default="", max_length=160)
    session_id: str = Field(default="", max_length=64)
    source: str = Field(default="chat", max_length=32)

    @field_validator("name", "purpose", "company")
    @classmethod
    def strip_text(cls, v: str) -> str:
        return v.strip()


class BookingLinkArgs(BaseModel):
    purpose: str = Field(default="", max_length=400)


class FetchLinkedInArgs(BaseModel):
    query: str = Field(default="experience skills summary", max_length=400)


# --- Tool Executor ---------------------------------------------------------


class ToolExecutor:
    def __init__(self, session: Session, session_id: str = "") -> None:
        self.session = session
        self.session_id = session_id
        self.settings = get_settings()
        self.retriever = HybridRetriever(session)
        self.profile = load_authoritative_profile()
        self.calls_executed = 0

    def _log(
        self,
        tool_name: str,
        arguments: dict[str, Any],
        summary: str,
        status: str,
        started: float,
    ) -> None:
        duration_ms = int((time.perf_counter() - started) * 1000)
        self.session.add(
            ToolExecutionLog(
                session_id=self.session_id,
                tool_name=tool_name,
                arguments_json=json.dumps(arguments, ensure_ascii=True),
                result_summary=summary[:1000],
                status=status,
                duration_ms=duration_ms,
            )
        )
        self.session.flush()

    def _chunks_payload(self, chunks: list[RetrievedChunk]) -> list[dict[str, Any]]:
        return [
            {
                **c.to_citation(),
                "content": c.content,
            }
            for c in chunks
        ]

    def execute(self, tool_name: str, raw_args: dict[str, Any]) -> dict[str, Any]:
        if self.calls_executed >= self.settings.max_tool_calls_per_turn:
            return {
                "ok": False,
                "error": f"Tool call limit ({self.settings.max_tool_calls_per_turn}) reached for this turn.",
            }

        self.calls_executed += 1
        started = time.perf_counter()

        try:
            dispatch = {
                "search_cv": self._search_cv,
                "search_projects": self._search_projects,
                "search_experience": self._search_experience,
                "search_skills": self._search_skills,
                "get_project_details": self._get_project_details,
                "download_cv": self._download_cv,
                "capture_contact": self._capture_contact,
                "get_booking_link": self._get_booking_link,
                "get_contact_information": self._get_contact_information,
                "fetch_linkedin": self._fetch_linkedin,
            }
            if tool_name not in dispatch:
                raise ValueError(f"Unknown tool '{tool_name}'.")

            result = dispatch[tool_name](raw_args)
            self._log(
                tool_name=tool_name,
                arguments=raw_args,
                summary=str(result.get("summary", result.get("message", "ok"))),
                status="success" if result.get("ok", True) else "rejected",
                started=started,
            )
            return result
        except Exception as exc:
            self._log(
                tool_name=tool_name,
                arguments=raw_args,
                summary=str(exc),
                status="error",
                started=started,
            )
            return {"ok": False, "error": str(exc)}

    def _search_cv(self, raw_args: dict[str, Any]) -> dict[str, Any]:
        args = SearchQueryArgs(**raw_args)
        chunks = self.retriever.search(args.query, top_k=args.top_k)
        return {
            "ok": True,
            "summary": f"Retrieved {len(chunks)} CV/portfolio chunks.",
            "chunks": self._chunks_payload(chunks),
        }

    def _search_projects(self, raw_args: dict[str, Any]) -> dict[str, Any]:
        args = SearchProjectsArgs(**raw_args)
        chunks = self.retriever.search(args.query, top_k=args.top_k, category="projects")
        if not chunks:
            chunks = self.retriever.search(args.query, top_k=args.top_k)
        projects = self.profile.get("projects", [])
        if args.status:
            projects = [p for p in projects if p.get("status") == args.status]
        return {
            "ok": True,
            "summary": f"Found {len(chunks)} project evidence chunks.",
            "chunks": self._chunks_payload(chunks),
            "matching_projects": [
                {"id": p["id"], "name": p["name"], "status": p["status"], "stack": p["stack"]}
                for p in projects
            ],
        }

    def _search_experience(self, raw_args: dict[str, Any]) -> dict[str, Any]:
        args = SearchQueryArgs(**raw_args)
        chunks = self.retriever.search(args.query, top_k=args.top_k, category="experience")
        if not chunks:
            chunks = self.retriever.search(args.query, top_k=args.top_k)
        return {
            "ok": True,
            "summary": f"Retrieved {len(chunks)} experience chunks.",
            "chunks": self._chunks_payload(chunks),
            "experience": self.profile.get("experience", []),
        }

    def _search_skills(self, raw_args: dict[str, Any]) -> dict[str, Any]:
        args = SearchSkillsArgs(**raw_args)
        chunks = self.retriever.search(args.query, top_k=5, category="skills")
        if not chunks:
            chunks = self.retriever.search(args.query, top_k=5)
        groups = self.profile.get("skill_groups", [])
        if args.category:
            groups = [g for g in groups if args.category.lower() in g["category"].lower()]
        return {
            "ok": True,
            "summary": f"Retrieved {len(chunks)} skill chunks.",
            "chunks": self._chunks_payload(chunks),
            "skill_groups": groups,
        }

    def _get_project_details(self, raw_args: dict[str, Any]) -> dict[str, Any]:
        args = ProjectDetailsArgs(**raw_args)
        q_lower = args.project_name.lower()
        projects = self.profile.get("projects", [])
        matched = None
        for proj in projects:
            if q_lower in proj["name"].lower() or q_lower in proj["id"].lower():
                matched = proj
                break

        project_id = matched["id"] if matched else None
        chunks = self.retriever.search(args.project_name, top_k=4, project_id=project_id)
        if not chunks:
            chunks = self.retriever.search(args.project_name, top_k=4)

        return {
            "ok": matched is not None or len(chunks) > 0,
            "summary": f"Project lookup for '{args.project_name}'.",
            "project": matched,
            "chunks": self._chunks_payload(chunks),
        }

    def _download_cv(self, _raw_args: dict[str, Any]) -> dict[str, Any]:
        resume_file: Path = self.settings.resolved_resume_path
        if not resume_file.exists():
            return {
                "ok": False,
                "message": "CV PDF is not generated locally yet.",
            }
        return {
            "ok": True,
            "summary": "CV PDF is ready for download.",
            "filename": "Muhammad_Rana_Areeb_Sajid_CV.pdf",
            "size_bytes": resume_file.stat().st_size,
            "download_url": "/api/cv/download",
            "static_url": "/resume.pdf",
            "ui_action": {
                "type": "download_cv",
                "label": "Download Updated CV (PDF)",
                "url": "/api/cv/download",
                "fallback_url": "/resume.pdf",
                "filename": "Muhammad_Rana_Areeb_Sajid_CV.pdf",
            },
        }

    def _capture_contact(self, raw_args: dict[str, Any]) -> dict[str, Any]:
        args = CaptureContactArgs(**raw_args)
        if not args.consent:
            return {
                "ok": False,
                "requires_consent": True,
                "message": "Explicit consent is required before saving contact details.",
                "ui_action": {
                    "type": "contact_form",
                    "label": "Share Contact Details (Consent Required)",
                },
            }

        sess = args.session_id or self.session_id
        dedupe_raw = f"{sess}|{args.email.lower()}|{args.purpose.lower()[:120]}"
        dedupe_key = hashlib.sha256(dedupe_raw.encode("utf-8")).hexdigest()

        existing = self.session.scalar(
            select(ContactSubmission).where(ContactSubmission.dedupe_key == dedupe_key)
        )
        if existing is not None:
            return {
                "ok": True,
                "duplicate": True,
                "id": existing.id,
                "message": f"Contact submission for {existing.name} ({existing.email}) was already recorded.",
            }

        record = ContactSubmission(
            session_id=sess or None,
            name=args.name,
            email=args.email,
            company=args.company,
            purpose=args.purpose,
            consent_given=True,
            source=args.source,
            dedupe_key=dedupe_key,
        )
        self.session.add(record)
        self.session.flush()

        notify_result = NotificationService().notify_contact(
            name=record.name,
            email=record.email,
            company=record.company,
            purpose=record.purpose,
            source=record.source,
        )

        return {
            "ok": True,
            "duplicate": False,
            "id": record.id,
            "external_email_sent": False,
            "notification_sent": notify_result["sent"],
            "notification_channels": notify_result["channels"],
            "message": f"Saved contact request for {record.name} ({record.email}) locally.",
        }

    def _get_booking_link(self, raw_args: dict[str, Any]) -> dict[str, Any]:
        args = BookingLinkArgs(**raw_args)
        personal = self.profile.get("personal", {})
        link = self.settings.resolved_booking_link or personal.get("booking_link", "")
        if not link:
            return {
                "ok": False,
                "message": "Booking link is not configured.",
            }
        return {
            "ok": True,
            "summary": "Returned AI Discovery Call booking link.",
            "booking_link": link,
            "purpose": args.purpose,
            "note": "No calendar slot was auto-booked; visitor should pick a time via the booking link.",
            "ui_action": {
                "type": "booking_link",
                "label": "Book AI Discovery Call",
                "url": link,
            },
        }

    def _get_contact_information(self, _raw_args: dict[str, Any]) -> dict[str, Any]:
        personal = self.profile.get("personal", {})
        info = {
            "full_name": personal.get("full_name", "Muhammad Rana Areeb Sajid"),
            "email": personal.get("email", self.settings.owner_email),
            "phone": personal.get("phone", "+92 302 8673727"),
            "location": personal.get("location", "Sialkot, Pakistan"),
            "open_to_remote": personal.get("open_to_remote", True),
            "linkedin": personal.get("linkedin", self.settings.linkedin_url),
            "github": personal.get("github", "https://github.com/Areeb412"),
            "booking_link": self.settings.resolved_booking_link or personal.get("booking_link", ""),
        }
        return {
            "ok": True,
            "summary": "Returned verified public contact information.",
            "contact_info": info,
        }

    def _fetch_linkedin(self, raw_args: dict[str, Any]) -> dict[str, Any]:
        args = FetchLinkedInArgs(**raw_args)
        chunks = self.retriever.search(args.query, top_k=4, category="linkedin")
        if not chunks:
            chunks = self.retriever.search(args.query, top_k=4)
        personal = self.profile.get("personal", {})
        return {
            "ok": True,
            "summary": f"Retrieved {len(chunks)} LinkedIn reference chunks.",
            "linkedin_url": personal.get("linkedin", self.settings.linkedin_url),
            "chunks": self._chunks_payload(chunks),
        }
