"""Retrieval & grounding evaluation suite over authoritative CV and portfolio records."""

from __future__ import annotations

import pytest

from app.config import get_settings
from app.db.session import get_db_session
from app.rag.indexer import reindex_knowledge
from app.rag.retriever import HybridRetriever

EVAL_CASES = [
    ("Atlas Enterprise AI guardrails ECR EC2", "Atlas Enterprise AI"),
    ("HR Policy Copilot Tavily web search rewrite", "HR Policy Copilot"),
    ("OmniZoe LMS JWT role-based French English", "OmniZo"),
    ("Handwriting OCR EasyOCR GPT-4o routing", "Handwriting OCR"),
    ("Forward Sport YOLOv8 CNN quality control", "Forward Sport"),
    ("University of Wah Mechatronics Gold Medalist", "University of Wah"),
    ("Rasovate LLM Engineer RAG prompt compression", "Rasovate"),
    ("Rastify apparel manufacturer Co-Founder", "Rastify"),
]


@pytest.mark.parametrize("query,expected_substring", EVAL_CASES)
def test_hybrid_retrieval_top3_recall(isolated_db, monkeypatch, query: str, expected_substring: str):
    monkeypatch.setenv("OLLAMA_BASE_URL", "http://127.0.0.1:19999")
    get_settings.cache_clear()

    with get_db_session() as db:
        reindex_knowledge(db, force=False)
        retriever = HybridRetriever(db)
        hits = retriever.search(query, top_k=3)
        assert len(hits) > 0
        combined = "\n".join(h.content for h in hits)
        assert expected_substring.lower() in combined.lower(), (
            f"Expected '{expected_substring}' in top-3 hits for '{query}'"
        )
