"""Structure-aware text chunking with section context headers."""

from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any

from app.rag.parsers import ParsedDocument, ParsedSection


@dataclass
class ChunkDraft:
    chunk_index: int
    section_title: str
    category: str
    project_id: str | None
    content: str
    token_count: int
    metadata_json: str


def estimate_tokens(text: str) -> int:
    return max(1, len(text.split()))


def _split_long_text(text: str, max_chars: int = 750, overlap: int = 120) -> list[str]:
    cleaned = text.strip()
    if len(cleaned) <= max_chars:
        return [cleaned] if cleaned else []

    chunks: list[str] = []
    start = 0
    while start < len(cleaned):
        end = min(len(cleaned), start + max_chars)
        if end < len(cleaned):
            split_pos = cleaned.rfind("\n", start + max_chars // 2, end)
            if split_pos == -1:
                split_pos = cleaned.rfind(" ", start + max_chars // 2, end)
            if split_pos > start:
                end = split_pos
        piece = cleaned[start:end].strip()
        if piece:
            chunks.append(piece)
        if end >= len(cleaned):
            break
        start = max(start + 1, end - overlap)
    return chunks


def chunk_document(doc: ParsedDocument, max_chars: int = 850, overlap: int = 120) -> list[ChunkDraft]:
    drafts: list[ChunkDraft] = []
    idx = 0

    for section in doc.sections:
        parts = _split_long_text(section.content, max_chars=max_chars, overlap=overlap)
        for part_num, part in enumerate(parts):
            header = f"[{doc.title} | {section.category.upper()} | {section.section_title}]"
            full_text = f"{header}\n{part}"
            meta: dict[str, Any] = {
                "source_path": doc.source_path,
                "doc_type": doc.doc_type,
                "part": part_num + 1,
                "total_parts": len(parts),
                **section.metadata,
            }
            drafts.append(
                ChunkDraft(
                    chunk_index=idx,
                    section_title=section.section_title,
                    category=section.category,
                    project_id=section.project_id,
                    content=full_text,
                    token_count=estimate_tokens(full_text),
                    metadata_json=json.dumps(meta, ensure_ascii=True),
                )
            )
            idx += 1

    return drafts
