"""Hybrid semantic + keyword retrieval with Reciprocal Rank Fusion (RRF) and entity reranking."""

from __future__ import annotations

import math
import re
from collections import Counter
from dataclasses import dataclass
from typing import Any

import numpy as np
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db.models import DocumentChunk, KnowledgeDocument
from app.rag.embeddings import EmbeddingService

TOKEN_RE = re.compile(r"[a-z0-9_+#.-]+")
STOPWORDS = {
    "the", "a", "an", "is", "are", "was", "were", "in", "on", "at", "to", "for",
    "of", "and", "or", "with", "what", "which", "who", "how", "about", "you", "your",
    "me", "my", "i", "tell", "have", "has", "do", "does", "did", "can", "could",
}


@dataclass
class RetrievedChunk:
    chunk_id: int
    document_title: str
    source_path: str
    category: str
    section_title: str
    project_id: str | None
    content: str
    score: float
    dense_score: float
    keyword_score: float

    def to_citation(self) -> dict[str, Any]:
        return {
            "chunk_id": self.chunk_id,
            "title": self.document_title,
            "section": self.section_title,
            "source_path": self.source_path,
            "category": self.category,
            "project_id": self.project_id,
            "score": round(self.score, 4),
            "snippet": self.content[:220],
        }


def tokenize(text_value: str) -> list[str]:
    return [
        t for t in TOKEN_RE.findall(text_value.lower())
        if len(t) > 1 and t not in STOPWORDS
    ]


def _bm25_scores(query_tokens: list[str], doc_token_lists: list[list[str]]) -> list[float]:
    if not query_tokens or not doc_token_lists:
        return [0.0] * len(doc_token_lists)

    n_docs = len(doc_token_lists)
    avgdl = sum(len(d) for d in doc_token_lists) / max(1, n_docs)
    df: Counter[str] = Counter()
    for tokens in doc_token_lists:
        for t in set(tokens):
            df[t] += 1

    k1 = 1.5
    b = 0.75
    scores: list[float] = []

    for tokens in doc_token_lists:
        tf = Counter(tokens)
        dl = len(tokens)
        score = 0.0
        for qt in query_tokens:
            if qt not in tf:
                continue
            freq = tf[qt]
            idf = math.log(1.0 + (n_docs - df[qt] + 0.5) / (df[qt] + 0.5))
            denom = freq + k1 * (1.0 - b + b * (dl / max(1.0, avgdl)))
            score += idf * (freq * (k1 + 1.0)) / max(1e-9, denom)
        scores.append(score)

    return scores


class HybridRetriever:
    def __init__(self, session: Session) -> None:
        self.session = session
        self.settings = get_settings()
        self.embedder = EmbeddingService()

    def search(
        self,
        query: str,
        top_k: int = 5,
        category: str | None = None,
        project_id: str | None = None,
    ) -> list[RetrievedChunk]:
        stmt = (
            select(DocumentChunk, KnowledgeDocument)
            .join(KnowledgeDocument, DocumentChunk.document_id == KnowledgeDocument.id)
        )
        if category:
            stmt = stmt.where(DocumentChunk.category == category)
        if project_id:
            stmt = stmt.where(DocumentChunk.project_id == project_id)

        rows = self.session.execute(stmt).all()
        if not rows:
            return []

        chunks = [row[0] for row in rows]
        docs_by_id = {row[0].id: row[1] for row in rows}

        # 1. Dense Similarity
        query_vec, query_embed_model = self.embedder.embed_query(query)
        q_arr = np.asarray(query_vec, dtype=np.float32)

        dense_scores: list[float] = []
        dialect_name = self.session.bind.dialect.name if self.session.bind is not None else "sqlite"

        # Use native pgvector cosine distance ordering when on PostgreSQL & models match
        pg_dense_ranks: dict[int, int] = {}
        if dialect_name == "postgresql" and not query_embed_model.startswith("fallback-hash"):
            where_clauses = ["embedding IS NOT NULL"]
            params: dict[str, Any] = {"qvec": str(query_vec), "lim": max(20, top_k * 4)}
            if category:
                where_clauses.append("category = :category")
                params["category"] = category
            if project_id:
                where_clauses.append("project_id = :project_id")
                params["project_id"] = project_id

            sql = text(
                f"SELECT id, 1 - (embedding <=> CAST(:qvec AS vector)) AS sim "
                f"FROM document_chunks WHERE {' AND '.join(where_clauses)} "
                f"ORDER BY embedding <=> CAST(:qvec AS vector) LIMIT :lim"
            )
            pg_rows = self.session.execute(sql, params).all()
            for rank_idx, (cid, sim) in enumerate(pg_rows, start=1):
                pg_dense_ranks[int(cid)] = rank_idx

        for chunk in chunks:
            if chunk.embedding is not None and chunk.embedding_model == query_embed_model:
                c_arr = np.asarray(chunk.embedding, dtype=np.float32)
                dense_scores.append(float(np.dot(q_arr, c_arr)))
            elif chunk.embedding is not None and not query_embed_model.startswith("fallback-hash"):
                c_arr = np.asarray(chunk.embedding, dtype=np.float32)
                dense_scores.append(float(np.dot(q_arr, c_arr)))
            else:
                dense_scores.append(0.0)

        # 2. Keyword / Full-text Search (BM25 + PostgreSQL tsvector boost when available)
        query_tokens = tokenize(query)
        doc_tokens = [tokenize(c.content) for c in chunks]
        bm25 = _bm25_scores(query_tokens, doc_tokens)

        pg_fts_scores: dict[int, float] = {}
        if dialect_name == "postgresql" and query.strip():
            try:
                fts_rows = self.session.execute(
                    text(
                        "SELECT id, ts_rank_cd(to_tsvector('english', content), "
                        "websearch_to_tsquery('english', :q)) AS rnk "
                        "FROM document_chunks "
                        "WHERE to_tsvector('english', content) @@ websearch_to_tsquery('english', :q)"
                    ),
                    {"q": query},
                ).all()
                for cid, rnk in fts_rows:
                    pg_fts_scores[int(cid)] = float(rnk)
            except Exception:
                pg_fts_scores = {}

        combined_kw = [
            bm25[i] + 2.0 * pg_fts_scores.get(chunks[i].id, 0.0)
            for i in range(len(chunks))
        ]

        # 3. Reciprocal Rank Fusion (RRF)
        dense_order = sorted(range(len(chunks)), key=lambda i: dense_scores[i], reverse=True)
        kw_order = sorted(range(len(chunks)), key=lambda i: combined_kw[i], reverse=True)

        dense_rank_map = {idx: rank for rank, idx in enumerate(dense_order, start=1)}
        kw_rank_map = {idx: rank for rank, idx in enumerate(kw_order, start=1)}

        rrf_k = 60.0
        lowered_query = query.lower().strip()
        results: list[RetrievedChunk] = []

        for i, chunk in enumerate(chunks):
            d_rank = pg_dense_ranks.get(chunk.id, dense_rank_map[i])
            k_rank = kw_rank_map[i]
            rrf_score = (1.0 / (rrf_k + d_rank)) + (1.0 / (rrf_k + k_rank))

            # 4. Lightweight Entity & Exact-Phrase Reranking
            content_lower = chunk.content.lower()
            section_lower = chunk.section_title.lower()
            rerank_boost = 0.0

            if lowered_query and lowered_query in content_lower:
                rerank_boost += 0.025
            for qt in query_tokens:
                if qt in section_lower:
                    rerank_boost += 0.008
            if docs_by_id[chunk.id].source_path == "data/profile.json":
                rerank_boost += 0.004

            # Penalize empty keyword + zero dense matches slightly
            if combined_kw[i] == 0.0 and dense_scores[i] <= 0.05:
                rrf_score *= 0.5

            doc = docs_by_id[chunk.id]
            results.append(
                RetrievedChunk(
                    chunk_id=chunk.id,
                    document_title=doc.title,
                    source_path=doc.source_path,
                    category=chunk.category,
                    section_title=chunk.section_title,
                    project_id=chunk.project_id,
                    content=chunk.content,
                    score=rrf_score + rerank_boost,
                    dense_score=dense_scores[i],
                    keyword_score=combined_kw[i],
                )
            )

        results.sort(key=lambda r: r.score, reverse=True)
        return results[:top_k]
