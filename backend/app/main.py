"""TWIN 2.0 FastAPI application — local-first, zero AWS dependency, persistent DB & Agentic RAG."""

from __future__ import annotations

import json
import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.agent.orchestrator import AgentOrchestrator
from app.agent.security import SlidingWindowRateLimiter, validate_or_create_session_id
from app.agent.tools import ToolExecutor, load_authoritative_profile
from app.config import get_settings
from app.db.migrate_legacy import migrate_legacy_records
from app.db.models import (
    ChatMessage,
    ChatSession,
    ContactSubmission,
    DocumentChunk,
    IndexingRun,
    KnowledgeDocument,
    ToolExecutionLog,
)
from app.db.session import get_active_db_info, get_db, get_db_session, init_db
from app.llm.provider import LLMProvider
from app.rag.indexer import reindex_knowledge
from app.services.notifications import NotificationService

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s [%(name)s] %(message)s")
logger = logging.getLogger("twin.api")

settings = get_settings()
rate_limiter = SlidingWindowRateLimiter(
    max_requests=settings.rate_limit_per_minute,
    window_seconds=60,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    with get_db_session() as db:
        migration = migrate_legacy_records(db)
        logger.info("Legacy migration summary: %s", migration)
        doc_count = db.scalar(select(func.count(KnowledgeDocument.id))) or 0
        if doc_count == 0:
            idx_summary = reindex_knowledge(db, force=False)
            logger.info("Initial knowledge index summary: %s", idx_summary)
    yield


app = FastAPI(
    title="TWIN 2.0 — AI Digital Twin API",
    version="2.0.0",
    description="Local-first Agentic RAG API powered by Ollama, PostgreSQL/pgvector (with SQLite fallback), and FastAPI.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


def enforce_rate_limit(request: Request) -> None:
    client_host = request.client.host if request.client else "local"
    allowed, retry_after = rate_limiter.allow(client_host)
    if not allowed:
        raise HTTPException(
            status_code=429,
            detail=f"Rate limit exceeded. Please retry in {retry_after} seconds.",
            headers={"Retry-After": str(retry_after)},
        )


# --- Request / Response Schemas --------------------------------------------


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: str | None = Field(default=None, max_length=64)
    contact_consent: bool = Field(default=False)


class ChatResponse(BaseModel):
    response: str
    session_id: str
    model: str
    intents: list[str]
    tools_used: list[str]
    sources: list[dict[str, Any]]
    actions: list[dict[str, Any]]


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=160)
    email: str = Field(..., min_length=3, max_length=200)
    company: str = Field(default="", max_length=160)
    purpose: str = Field(..., min_length=2, max_length=1000)
    consent: bool = Field(...)
    session_id: str | None = Field(default=None, max_length=64)


class ReindexRequest(BaseModel):
    force: bool = False


# --- Endpoints -------------------------------------------------------------


@app.get("/")
async def root():
    cfg = get_settings()
    db_info = get_active_db_info()
    llm_info = LLMProvider().health_check()
    return {
        "name": "TWIN 2.0 — Agentic AI Digital Twin API",
        "version": "2.0.0",
        "database": db_info["backend"],
        "llm_provider": llm_info["active_provider"],
        "provider_order": cfg.provider_order_list,
        "chat_model": llm_info["active_model"],
        "embed_model": cfg.ollama_embed_model,
        "aws_required": False,
        "paid_api_required": False,
    }


@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    cfg = get_settings()
    db_info = get_active_db_info()
    llm_status = LLMProvider().health_check()
    notify_channels = NotificationService().configured_channels()
    doc_count = db.scalar(select(func.count(KnowledgeDocument.id))) or 0
    chunk_count = db.scalar(select(func.count(DocumentChunk.id))) or 0
    session_count = db.scalar(select(func.count(ChatSession.id))) or 0
    return {
        "status": "healthy",
        "database": db_info,
        "knowledge": {
            "documents": doc_count,
            "chunks": chunk_count,
        },
        "sessions_count": session_count,
        "llm": llm_status,
        "notifications": {
            "configured_channels": notify_channels,
            "paid_pushover_required": False,
        },
        "openrouter_fallback_enabled": cfg.enable_openrouter_fallback,
        "external_email_enabled": cfg.enable_external_email,
        "aws_required": False,
    }


@app.get("/api/profile")
async def get_profile():
    return load_authoritative_profile()


@app.get("/api/cv/download")
async def download_cv_endpoint():
    resume_file = get_settings().resolved_resume_path
    if not resume_file.exists():
        raise HTTPException(status_code=404, detail="CV PDF file not found.")
    return FileResponse(
        path=str(resume_file),
        media_type="application/pdf",
        filename="Muhammad_Rana_Areeb_Sajid_CV.pdf",
    )


@app.post("/chat", response_model=ChatResponse, dependencies=[Depends(enforce_rate_limit)])
def chat_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    try:
        orchestrator = AgentOrchestrator(db)
        outcome = orchestrator.run_turn(
            raw_message=request.message,
            raw_session_id=request.session_id,
            contact_consent=request.contact_consent,
        )
        db.commit()
        return ChatResponse(
            response=outcome.response,
            session_id=outcome.session_id,
            model=outcome.model,
            intents=outcome.intents,
            tools_used=outcome.tools_used,
            sources=outcome.sources,
            actions=outcome.actions,
        )
    except ValueError as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        db.rollback()
        logger.exception("Chat endpoint error")
        raise HTTPException(status_code=500, detail="Internal error processing chat turn.") from exc


@app.post("/chat/stream", dependencies=[Depends(enforce_rate_limit)])
async def chat_stream_endpoint(request: ChatRequest, db: Session = Depends(get_db)):
    try:
        validate_or_create_session_id(request.session_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    orchestrator = AgentOrchestrator(db)

    async def event_stream():
        try:
            async for event in orchestrator.stream_turn(
                raw_message=request.message,
                raw_session_id=request.session_id,
                contact_consent=request.contact_consent,
            ):
                event_name = event.get("event", "message")
                yield f"event: {event_name}\ndata: {json.dumps(event, ensure_ascii=True)}\n\n"
        except ValueError as exc:
            err_payload = {"event": "error", "detail": str(exc)}
            yield f"event: error\ndata: {json.dumps(err_payload, ensure_ascii=True)}\n\n"
        except Exception:
            logger.exception("Streaming chat error")
            err_payload = {"event": "error", "detail": "Streaming interrupted."}
            yield f"event: error\ndata: {json.dumps(err_payload, ensure_ascii=True)}\n\n"

    return StreamingResponse(
        event_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.get("/conversation/{session_id}")
def get_conversation(session_id: str, db: Session = Depends(get_db)):
    try:
        valid_id = validate_or_create_session_id(session_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    rows = list(
        db.scalars(
            select(ChatMessage)
            .where(ChatMessage.session_id == valid_id)
            .order_by(ChatMessage.created_at.asc(), ChatMessage.id.asc())
        ).all()
    )
    messages = [
        {
            "id": row.id,
            "role": row.role,
            "content": row.content,
            "model": row.model,
            "sources": json.loads(row.sources_json) if row.sources_json else [],
            "tools_used": json.loads(row.tools_used_json) if row.tools_used_json else [],
            "timestamp": row.created_at.isoformat(),
        }
        for row in rows
    ]
    return {"session_id": valid_id, "messages": messages}


@app.delete("/conversation/{session_id}")
def delete_conversation(session_id: str, db: Session = Depends(get_db)):
    try:
        valid_id = validate_or_create_session_id(session_id)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    chat_session = db.get(ChatSession, valid_id)
    if chat_session is not None:
        db.delete(chat_session)
        db.commit()
    return {"ok": True, "session_id": valid_id}


@app.post("/api/contact", dependencies=[Depends(enforce_rate_limit)])
def submit_contact(request: ContactRequest, db: Session = Depends(get_db)):
    if not request.consent:
        raise HTTPException(
            status_code=400,
            detail="Explicit consent is required before saving contact details.",
        )

    session_id = ""
    if request.session_id:
        try:
            session_id = validate_or_create_session_id(request.session_id)
        except ValueError:
            session_id = ""

    executor = ToolExecutor(db, session_id=session_id)
    result = executor.execute(
        "capture_contact",
        {
            "name": request.name,
            "email": request.email,
            "company": request.company,
            "purpose": request.purpose,
            "consent": request.consent,
            "session_id": session_id,
            "source": "web-form",
        },
    )
    if not result.get("ok"):
        db.rollback()
        raise HTTPException(status_code=400, detail=result.get("error") or result.get("message"))

    db.commit()
    return result


@app.get("/api/knowledge/status")
def knowledge_status(db: Session = Depends(get_db)):
    docs = list(db.scalars(select(KnowledgeDocument).order_by(KnowledgeDocument.id.asc())).all())
    last_run = db.scalar(select(IndexingRun).order_by(IndexingRun.id.desc()).limit(1))
    return {
        "documents": [
            {
                "source_path": d.source_path,
                "title": d.title,
                "doc_type": d.doc_type,
                "category": d.category,
                "embedding_model": d.embedding_model,
                "chunk_count": d.chunk_count,
                "indexed_at": d.indexed_at.isoformat(),
            }
            for d in docs
        ],
        "total_documents": len(docs),
        "total_chunks": sum(d.chunk_count for d in docs),
        "last_run": {
            "status": last_run.status,
            "embedding_model": last_run.embedding_model,
            "documents_processed": last_run.documents_processed,
            "documents_skipped": last_run.documents_skipped,
            "chunks_written": last_run.chunks_written,
            "finished_at": last_run.finished_at.isoformat() if last_run.finished_at else None,
        }
        if last_run
        else None,
        "contacts_count": db.scalar(select(func.count(ContactSubmission.id))) or 0,
        "tool_logs_count": db.scalar(select(func.count(ToolExecutionLog.id))) or 0,
    }


@app.post("/api/knowledge/reindex")
def trigger_reindex(body: ReindexRequest | None = None, db: Session = Depends(get_db)):
    force = body.force if body else False
    summary = reindex_knowledge(db, force=force)
    db.commit()
    return summary


@app.exception_handler(Exception)
async def safe_global_exception_handler(_request: Request, _exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred."},
    )
