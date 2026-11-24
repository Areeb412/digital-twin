"""Document parsers for Markdown, PDF, TXT, JSON, and LaTeX."""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from pypdf import PdfReader


@dataclass
class ParsedSection:
    section_title: str
    content: str
    category: str
    project_id: str | None = None
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass
class ParsedDocument:
    source_path: str
    title: str
    doc_type: str
    category: str
    raw_text: str
    sections: list[ParsedSection]


def repair_text(value: str) -> str:
    if not any(token in value for token in ("\u00e2", "\u00c2", "\u00f0")):
        return value
    try:
        return value.encode("latin-1").decode("utf-8")
    except UnicodeError:
        return value


def parse_markdown(path: Path, category: str) -> ParsedDocument:
    text = repair_text(path.read_text(encoding="utf-8")).strip()
    sections: list[ParsedSection] = []
    current_title = path.stem.replace("_", " ").title()
    buffer: list[str] = []

    for line in text.splitlines():
        heading_match = re.match(r"^(#{1,3})\s+(.+)$", line.strip())
        if heading_match:
            if buffer:
                body = "\n".join(buffer).strip()
                if body:
                    sections.append(
                        ParsedSection(
                            section_title=current_title,
                            content=body,
                            category=category,
                        )
                    )
                buffer = []
            current_title = heading_match.group(2).strip()
        else:
            buffer.append(line)

    if buffer:
        body = "\n".join(buffer).strip()
        if body:
            sections.append(
                ParsedSection(
                    section_title=current_title,
                    content=body,
                    category=category,
                )
            )

    if not sections and text:
        sections.append(ParsedSection(section_title=current_title, content=text, category=category))

    return ParsedDocument(
        source_path=path.name,
        title=path.stem.replace("_", " ").title(),
        doc_type="markdown",
        category=category,
        raw_text=text,
        sections=sections,
    )


def parse_txt(path: Path, category: str) -> ParsedDocument:
    text = repair_text(path.read_text(encoding="utf-8")).strip()
    title = path.stem.replace("_", " ").title()
    return ParsedDocument(
        source_path=path.name,
        title=title,
        doc_type="txt",
        category=category,
        raw_text=text,
        sections=[ParsedSection(section_title=title, content=text, category=category)] if text else [],
    )


def parse_pdf(path: Path, category: str = "cv") -> ParsedDocument:
    reader = PdfReader(str(path))
    pages: list[str] = []
    sections: list[ParsedSection] = []
    for idx, page in enumerate(reader.pages, start=1):
        extracted = repair_text(page.extract_text() or "").strip()
        if extracted:
            pages.append(extracted)
            sections.append(
                ParsedSection(
                    section_title=f"{path.stem} (Page {idx})",
                    content=extracted,
                    category=category,
                )
            )
    return ParsedDocument(
        source_path=path.name,
        title="Updated CV PDF",
        doc_type="pdf",
        category=category,
        raw_text="\n\n".join(pages),
        sections=sections,
    )


def _clean_latex_inline(text: str) -> str:
    text = re.sub(r"\\href\{([^}]*)\}\{([^}]*)\}", r"\2 (\1)", text)
    text = re.sub(r"\\textbf\{([^}]*)\}", r"\1", text)
    text = re.sub(r"\\textit\{([^}]*)\}", r"\1", text)
    text = re.sub(r"\\textbar\{\}|\\textbar\b", "|", text)
    text = re.sub(r"\\&", "&", text)
    text = re.sub(r"\\enspace|\\hfill|\\par|\\vspace\{[^}]*\}|\\\\", " ", text)
    text = text.replace("---", " — ").replace("--", " – ").replace("\\'e", "é")
    text = re.sub(r"\\[a-zA-Z]+\*?(\[[^\]]*\])?(\{[^}]*\})?", " ", text)
    text = text.replace("{", "").replace("}", "")
    return re.sub(r"[ \t]+", " ", text).strip()


def parse_latex(path: Path, category: str = "cv") -> ParsedDocument:
    raw = repair_text(path.read_text(encoding="utf-8"))
    body = raw.split(r"\begin{document}", 1)[-1]
    body = body.split(r"\end{document}", 1)[0]

    sections: list[ParsedSection] = []
    current_title = "Header & Contact"
    current_lines: list[str] = []

    for line in body.splitlines():
        stripped = line.strip()
        if not stripped or stripped.startswith("%"):
            continue
        sec_match = re.match(r"\\section\*?\{([^}]+)\}", stripped)
        if sec_match:
            if current_lines:
                cleaned = "\n".join(l for l in current_lines if l).strip()
                if cleaned:
                    sections.append(
                        ParsedSection(
                            section_title=current_title,
                            content=cleaned,
                            category=category,
                        )
                    )
                current_lines = []
            current_title = _clean_latex_inline(sec_match.group(1))
            continue

        entry_match = re.match(r"\\entry\{([^}]*)\}\{([^}]*)\}\{([^}]*)\}", stripped)
        if entry_match:
            left = _clean_latex_inline(entry_match.group(1))
            mid = _clean_latex_inline(entry_match.group(2))
            right = _clean_latex_inline(entry_match.group(3))
            parts = [p for p in (left, mid, right) if p]
            current_lines.append(" | ".join(parts))
            continue

        if stripped.startswith(r"\item"):
            item_text = _clean_latex_inline(stripped[5:])
            if item_text:
                current_lines.append(f"- {item_text}")
            continue

        if stripped in (r"\begin{itemize}", r"\end{itemize}", r"\begin{center}", r"\end{center}"):
            continue

        cleaned_line = _clean_latex_inline(stripped)
        if cleaned_line:
            current_lines.append(cleaned_line)

    if current_lines:
        cleaned = "\n".join(l for l in current_lines if l).strip()
        if cleaned:
            sections.append(
                ParsedSection(
                    section_title=current_title,
                    content=cleaned,
                    category=category,
                )
            )

    return ParsedDocument(
        source_path=path.name,
        title="Escalo AI CV (LaTeX Source)",
        doc_type="latex",
        category=category,
        raw_text="\n\n".join(f"{s.section_title}\n{s.content}" for s in sections),
        sections=sections,
    )


def parse_profile_json(path: Path) -> ParsedDocument:
    raw = repair_text(path.read_text(encoding="utf-8"))
    data: dict[str, Any] = json.loads(raw)
    sections: list[ParsedSection] = []

    personal = data.get("personal", {})
    summary = data.get("summary", "")
    sections.append(
        ParsedSection(
            section_title="Personal & Summary",
            category="profile",
            content=(
                f"Name: {personal.get('full_name', '')} ({personal.get('short_name', '')})\n"
                f"Title: {personal.get('title', '')}\n"
                f"Location: {personal.get('location', '')} ({personal.get('location_tag', '')})\n"
                f"Email: {personal.get('email', '')} | Phone: {personal.get('phone', '')}\n"
                f"LinkedIn: {personal.get('linkedin', '')} | GitHub: {personal.get('github', '')}\n"
                f"Booking Link: {personal.get('booking_link', '')}\n"
                f"Summary: {summary}"
            ).strip(),
        )
    )

    for exp in data.get("experience", []):
        bullets = "\n".join(f"- {b}" for b in exp.get("bullets", []))
        sections.append(
            ParsedSection(
                section_title=f"Experience: {exp.get('role')} at {exp.get('company')}",
                category="experience",
                content=(
                    f"Company: {exp.get('company')}\n"
                    f"Role: {exp.get('role')}\n"
                    f"Period: {exp.get('period')} | Location: {exp.get('location')}\n"
                    f"Responsibilities:\n{bullets}"
                ).strip(),
                metadata={"company": exp.get("company"), "period": exp.get("period")},
            )
        )

    for edu in data.get("education", []):
        sections.append(
            ParsedSection(
                section_title=f"Education: {edu.get('degree')}",
                category="education",
                content=(
                    f"Degree: {edu.get('degree')}\n"
                    f"Institution: {edu.get('institution')}\n"
                    f"Period: {edu.get('period')}\n"
                    f"Honors: {edu.get('honors')}"
                ).strip(),
            )
        )

    certs = data.get("certifications", [])
    if certs:
        sections.append(
            ParsedSection(
                section_title="Certifications & Training",
                category="education",
                content="Selected Training & Certifications:\n" + "\n".join(f"- {c}" for c in certs),
            )
        )

    for grp in data.get("skill_groups", []):
        sections.append(
            ParsedSection(
                section_title=f"Skills: {grp.get('category')}",
                category="skills",
                content=f"{grp.get('category')}: {', '.join(grp.get('items', []))}",
                metadata={"skill_category": grp.get("category")},
            )
        )

    for proj in data.get("projects", []):
        stack_str = ", ".join(proj.get("stack", []))
        sections.append(
            ParsedSection(
                section_title=f"Project: {proj.get('name')}",
                category="projects",
                project_id=proj.get("id"),
                content=(
                    f"Project Name: {proj.get('name')}\n"
                    f"Status: {proj.get('status')} | Category: {proj.get('category')}\n"
                    f"Tagline: {proj.get('tagline')}\n"
                    f"Stack: {stack_str}\n"
                    f"Description: {proj.get('description')}\n"
                    f"Architecture: {proj.get('architecture')}\n"
                    f"Outcome: {proj.get('outcome')}\n"
                    f"Repository / URL: {proj.get('href') or 'Private / Internal'}"
                ).strip(),
                metadata={"project_id": proj.get("id"), "status": proj.get("status")},
            )
        )

    return ParsedDocument(
        source_path=path.name,
        title="Authoritative Structured Profile",
        doc_type="json",
        category="profile",
        raw_text=raw,
        sections=sections,
    )
