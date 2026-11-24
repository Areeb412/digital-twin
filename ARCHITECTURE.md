# TWIN 2.0 — System Architecture

## Overview
TWIN 2.0 is a local-first, cloud-portable AI portfolio and Agentic RAG assistant built with **Next.js (React + Tailwind + GSAP)**, **FastAPI**, **PostgreSQL + pgvector** (with automatic SQLite fallback), and **Ollama** (`qwen2.5:3b` + `nomic-embed-text`).

## Runtime Stack (Zero AWS / Zero Paid APIs)
- **Frontend (`frontend/`)**: Next.js 16 static-compatible (`output: 'export'`) portfolio preserving the Obsidian Atelier design, GSAP ScrollTrigger scenes, 3D tilt photo card, Hero video reel, and upgraded `Twin` chat component (SSE streaming, session persistence, source citations, inline CV download, Calendly booking handoff, and consent-based contact form).
- **Backend (`backend/app/`)**:
  - `config.py`: Pydantic settings reading `.env` and `backend/.env`.
  - `db/models.py`, `db/session.py`, `alembic/`: SQLAlchemy 2.0 models (`chat_sessions`, `chat_messages`, `contact_submissions`, `tool_execution_logs`, `knowledge_documents`, `document_chunks`, `indexing_runs`) supporting `pgvector` (`Vector(768)`) on PostgreSQL and JSON vectors on SQLite.
  - `db/migrate_legacy.py`: Idempotent SHA-256 deduplicated importer for `memory/*.json`, `memory/contacts.jsonl`, and `memory/tool_logs.jsonl`.
  - `rag/`: Structure-aware parsers (`tex`, `md`, `json`, `pdf`, `txt`), context-prefixed chunking, Ollama embedding client, incremental SHA-256 indexer, and Hybrid RRF Retriever.
  - `agent/`: Security defenses, Pydantic-validated tool executor, and bounded 5-stage `AgentOrchestrator`.
  - `llm/provider.py`: Ollama `/api/chat` streaming & non-streaming provider, optional free-only OpenRouter fallback (disabled by default), and retrieval-only graceful degradation.

## Security & Reliability
- Services bind to `127.0.0.1` locally (`postgres`, `ollama`, `uvicorn`, `next`).
- Strict CORS origin allowlist (`CORS_ORIGINS`).
- Sliding-window rate limiting (`RATE_LIMIT_PER_MINUTE`), session ID regex validation, message length caps, and bounded tool execution (`MAX_TOOL_CALLS_PER_TURN=3`).
- Prompt-injection detector + `<untrusted_reference_data>` wrapping of retrieved RAG evidence.
- Contact capture requires explicit `consent=true` and enforces SHA-256 deduplication.
- External SMTP email and Pushover alerts are disabled by default (`ENABLE_EXTERNAL_EMAIL=false`, `ENABLE_PUSHOVER=false`).
