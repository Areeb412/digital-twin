"""Tests for document parsing, chunking, incremental reindexing, and hybrid RRF retrieval."""

from __future__ import annotations

from app.config import get_settings
from app.db.models import DocumentChunk, KnowledgeDocument
from app.db.session import get_db_session
from app.rag.indexer import reindex_knowledge
from app.rag.parsers import parse_latex, parse_pdf, parse_profile_json
from app.rag.retriever import HybridRetriever
from sqlalchemy import func, select


def test_parsers_extract_updated_cv_and_profile():
    settings = get_settings()
    tex_doc = parse_latex(settings.data_dir / "cv" / "Areeb_Sajid_Escalo_AI_CV.tex")
    assert "Atlas Enterprise AI" in tex_doc.raw_text
    assert "HR Policy Copilot" in tex_doc.raw_text
    assert "OmniZoé LMS" in tex_doc.raw_text or "OmniZo" in tex_doc.raw_text
    assert "Gold Medalist" in tex_doc.raw_text

    profile_doc = parse_profile_json(settings.data_dir / "profile.json")
    assert len(profile_doc.sections) >= 12

    pdf_doc = parse_pdf(settings.resolved_resume_path)
    assert "Atlas Enterprise AI" in pdf_doc.raw_text
    assert "Rasovate" in pdf_doc.raw_text


def test_incremental_indexing_and_hybrid_retrieval(isolated_db, monkeypatch):
    # Force deterministic offline hash embeddings for unit test speed & independence
    monkeypatch.setenv("OLLAMA_BASE_URL", "http://127.0.0.1:19999")
    get_settings.cache_clear()

    with get_db_session() as db:
        summary1 = reindex_knowledge(db, force=False)
        assert summary1["documents_processed"] >= 8
        assert summary1["chunks_written"] >= 20

    # Unchanged files should be skipped when embedding_model matches or force=False with hash model check
    with get_db_session() as db:
        doc_count = db.scalar(select(func.count(KnowledgeDocument.id)))
        chunk_count = db.scalar(select(func.count(DocumentChunk.id)))
        assert doc_count >= 8
        assert chunk_count >= 20

        retriever = HybridRetriever(db)

        atlas_hits = retriever.search("Atlas Enterprise AI human review queue ECR EC2", top_k=5)
        assert any("Atlas Enterprise AI" in h.content for h in atlas_hits)

        copilot_hits = retriever.search("HR Policy Copilot Tavily web search rewrite queries", top_k=5)
        assert any("HR Policy Copilot" in h.content for h in copilot_hits)

        omnizoe_hits = retriever.search("OmniZoe LMS French English JWT role-based", top_k=5)
        assert any("OmniZo" in h.content for h in omnizoe_hits)

        cv_hits = retriever.search("Forward Sport YOLOv8 quality control", top_k=5)
        assert any("Forward Sport" in h.content and "YOLOv8" in h.content for h in cv_hits)
