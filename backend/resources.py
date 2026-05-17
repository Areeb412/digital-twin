from __future__ import annotations

import json
from pathlib import Path

from pypdf import PdfReader


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
ME_DIR = DATA_DIR / "me"


def repair_text(value: str) -> str:
    if not any(token in value for token in ("\u00e2", "\u00c2", "\u00f0")):
        return value

    try:
        return value.encode("latin-1").decode("utf-8")
    except UnicodeError:
        return value


def read_text_file(path: Path, fallback: str = "") -> str:
    try:
        return repair_text(path.read_text(encoding="utf-8")).strip()
    except FileNotFoundError:
        return fallback


def load_linkedin_pdf() -> str:
    pdf_candidates = [
        DATA_DIR / "linkedin.pdf",
        DATA_DIR / "linkedin.pdf.pdf",
    ]

    for pdf_path in pdf_candidates:
        if not pdf_path.exists():
            continue

        reader = PdfReader(str(pdf_path))
        pages: list[str] = []
        for page in reader.pages:
            text = page.extract_text() or ""
            cleaned_text = repair_text(text).strip()
            if cleaned_text:
                pages.append(cleaned_text)
        if pages:
            return "\n\n".join(pages)

    return "LinkedIn PDF profile not available."


def load_identity_sections() -> str:
    if not ME_DIR.exists():
        return "Identity markdown files are not available."

    sections: list[str] = []
    for filepath in sorted(ME_DIR.glob("*.md")):
        title = filepath.stem.replace("_", " ").title()
        content = read_text_file(filepath)
        if content:
            sections.append(f"## {title}\n{content}")

    return "\n\n---\n\n".join(sections) if sections else "Identity markdown files are empty."


linkedin = load_linkedin_pdf()
summary = read_text_file(DATA_DIR / "summary.txt", "Summary notes not available.")
style = read_text_file(DATA_DIR / "style.txt", "Style notes not available.")
facts = json.loads(read_text_file(DATA_DIR / "facts.json", "{}"))
identity = load_identity_sections()
