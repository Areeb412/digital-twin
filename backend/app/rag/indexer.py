"""Incremental knowledge ingestion and pgvector/SQLite indexing pipeline."""

from __future__ import annotations

import argparse
import hashlib
import json
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db.models import DocumentChunk, IndexingRun, KnowledgeDocument
from app.db.session import get_db_session, init_db
from app.rag.chunker import chunk_document
from app.rag.embeddings import EmbeddingService
from app.rag.parsers import (
    ParsedDocument,
    parse_latex,
    parse_markdown,
    parse_pdf,
    parse_profile_json,
    parse_txt,
)

CATEGORY_BY_FILENAME = {
    "about.md": "profile",
    "cv_summary.md": "cv",
    "faq.md": "faq",
    "linkedin.md": "linkedin",
    "projects.md": "projects",
    "technical_expertise.md": "skills",
    "summary.txt": "profile",
    "style.txt": "style",
}


def discover_sources(data_dir: Path) -> list[tuple[str, Path, str]]:
    """Return list of (logical_source_path, disk_path, category)."""
    backend_dir = data_dir.parent
    sources: list[tuple[str, Path, str]] = []

    profile_json = data_dir / "profile.json"
    if profile_json.exists():
        sources.append(("data/profile.json", profile_json, "profile"))

    tex_cv = data_dir / "cv" / "Areeb_Sajid_Escalo_AI_CV.tex"
    if tex_cv.exists():
        sources.append(("data/cv/Areeb_Sajid_Escalo_AI_CV.tex", tex_cv, "cv"))

    pdf_cv = backend_dir / "resume.pdf"
    if pdf_cv.exists():
        sources.append(("resume.pdf", pdf_cv, "cv"))

    for txt_name in ("summary.txt", "style.txt"):
        p = data_dir / txt_name
        if p.exists():
            sources.append((f"data/{txt_name}", p, CATEGORY_BY_FILENAME.get(txt_name, "general")))

    me_dir = data_dir / "me"
    if me_dir.exists():
        for md_path in sorted(me_dir.glob("*.md")):
            sources.append(
                (f"data/me/{md_path.name}", md_path, CATEGORY_BY_FILENAME.get(md_path.name, "general"))
            )

    return sources


def parse_source(logical_path: str, disk_path: Path, category: str) -> ParsedDocument:
    suffix = disk_path.suffix.lower()
    if disk_path.name == "profile.json":
        doc = parse_profile_json(disk_path)
    elif suffix == ".tex":
        doc = parse_latex(disk_path, category=category)
    elif suffix == ".pdf":
        doc = parse_pdf(disk_path, category=category)
    elif suffix == ".md":
        doc = parse_markdown(disk_path, category=category)
    else:
        doc = parse_txt(disk_path, category=category)

    doc.source_path = logical_path
    return doc


_REINDEX_LOCK = threading.Lock()


def _file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def reindex_knowledge(
    session: Session,
    force: bool = False,
    data_dir: Path | None = None,
) -> dict[str, Any]:
    with _REINDEX_LOCK:
        return _reindex_knowledge_impl(session=session, force=force, data_dir=data_dir)


def _reindex_knowledge_impl(
    session: Session,
    force: bool = False,
    data_dir: Path | None = None,
) -> dict[str, Any]:
    settings = get_settings()
    target_data_dir = data_dir or settings.data_dir
    embedder = EmbeddingService()

    run = IndexingRun(
        status="running",
        embedding_model=settings.ollama_embed_model,
        started_at=datetime.now(timezone.utc),
    )
    session.add(run)
    session.flush()

    sources = discover_sources(target_data_dir)
    active_paths = {s[0] for s in sources}

    # Remove stale documents no longer present
    existing_docs = session.scalars(select(KnowledgeDocument)).all()
    for doc in existing_docs:
        if doc.source_path not in active_paths:
            session.delete(doc)

    docs_processed = 0
    docs_skipped = 0
    chunks_written = 0
    used_models: set[str] = set()

    for logical_path, disk_path, category in sources:
        content_hash = _file_sha256(disk_path)
        existing = session.scalar(
            select(KnowledgeDocument).where(KnowledgeDocument.source_path == logical_path)
        )

        # Reindex if hash changed, forced, or previously indexed with offline hash fallback
        # and Ollama is now available (or if chunk count is 0).
        needs_reindex = force or existing is None or existing.content_hash != content_hash
        if existing is not None and not needs_reindex:
            if existing.embedding_model != settings.ollama_embed_model or existing.chunk_count == 0:
                needs_reindex = True

        if not needs_reindex and existing is not None:
            docs_skipped += 1
            used_models.add(existing.embedding_model)
            continue

        parsed = parse_source(logical_path, disk_path, category)
        drafts = chunk_document(parsed)
        vectors, actual_model = embedder.embed_texts([d.content for d in drafts])
        used_models.add(actual_model)

        if existing is None:
            existing = KnowledgeDocument(
                source_path=logical_path,
                title=parsed.title,
                doc_type=parsed.doc_type,
                category=parsed.category,
                content_hash=content_hash,
                embedding_model=actual_model,
                chunk_count=len(drafts),
                indexed_at=datetime.now(timezone.utc),
            )
            session.add(existing)
            session.flush()
        else:
            session.execute(
                delete(DocumentChunk).where(DocumentChunk.document_id == existing.id)
            )
            existing.title = parsed.title
            existing.doc_type = parsed.doc_type
            existing.category = parsed.category
            existing.content_hash = content_hash
            existing.embedding_model = actual_model
            existing.chunk_count = len(drafts)
            existing.indexed_at = datetime.now(timezone.utc)
            session.flush()

        for draft, vec in zip(drafts, vectors):
            session.add(
                DocumentChunk(
                    document_id=existing.id,
                    chunk_index=draft.chunk_index,
                    section_title=draft.section_title,
                    category=draft.category,
                    project_id=draft.project_id,
                    content=draft.content,
                    token_count=draft.token_count,
                    metadata_json=draft.metadata_json,
                    embedding_model=actual_model,
                    embedding=vec,
                )
            )
            chunks_written += 1

        session.flush()
        docs_processed += 1

    model_label = ", ".join(sorted(used_models)) or settings.ollama_embed_model
    run.status = "completed"
    run.embedding_model = model_label[:120]
    run.documents_processed = docs_processed
    run.documents_skipped = docs_skipped
    run.chunks_written = chunks_written
    run.detail = json.dumps(
        {"sources_discovered": len(sources), "force": force}, ensure_ascii=True
    )
    run.finished_at = datetime.now(timezone.utc)
    session.flush()

    return {
        "status": "completed",
        "documents_discovered": len(sources),
        "documents_processed": docs_processed,
        "documents_skipped": docs_skipped,
        "chunks_written": chunks_written,
        "embedding_model": model_label,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Reindex TWIN 2.0 knowledge base.")
    parser.add_argument("--force", action="store_true", help="Force full reindex of all sources.")
    args = parser.parse_args()

    init_db()
    with get_db_session() as db:
        summary = reindex_knowledge(db, force=args.force)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
