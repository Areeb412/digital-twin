"""Generate an ATS-friendly single-page PDF CV matching Areeb_Sajid_Escalo_AI_CV.tex."""

from __future__ import annotations

from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

BASE_DIR = Path(__file__).resolve().parents[1]
TWIN_ROOT = BASE_DIR.parent
OUTPUT_PATHS = [
    BASE_DIR / "resume.pdf",
    TWIN_ROOT / "frontend" / "public" / "resume.pdf",
]


def build_styles() -> dict[str, ParagraphStyle]:
    base = getSampleStyleSheet()
    ink = colors.HexColor("#111827")
    muted = colors.HexColor("#374151")

    return {
        "name": ParagraphStyle(
            "CVName",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=17,
            leading=20,
            alignment=TA_CENTER,
            textColor=ink,
            spaceAfter=2,
        ),
        "subtitle": ParagraphStyle(
            "CVSubtitle",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=10.5,
            leading=13,
            alignment=TA_CENTER,
            textColor=muted,
            spaceAfter=2,
        ),
        "contact": ParagraphStyle(
            "CVContact",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.8,
            leading=11.5,
            alignment=TA_CENTER,
            textColor=muted,
            spaceAfter=4,
        ),
        "section": ParagraphStyle(
            "CVSection",
            parent=base["Normal"],
            fontName="Helvetica-Bold",
            fontSize=10.5,
            leading=13,
            alignment=TA_LEFT,
            textColor=ink,
            spaceBefore=6,
            spaceAfter=2,
        ),
        "body": ParagraphStyle(
            "CVBody",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=9,
            leading=12,
            textColor=ink,
            spaceAfter=2,
        ),
        "entry_left": ParagraphStyle(
            "CVEntryLeft",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=9.2,
            leading=12,
            textColor=ink,
        ),
        "entry_right": ParagraphStyle(
            "CVEntryRight",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=9,
            leading=12,
            alignment=2,  # right
            textColor=muted,
        ),
        "bullet": ParagraphStyle(
            "CVBullet",
            parent=base["Normal"],
            fontName="Helvetica",
            fontSize=8.8,
            leading=11.5,
            leftIndent=12,
            firstLineIndent=-8,
            textColor=ink,
            spaceAfter=1.5,
        ),
    }


def add_section_header(story: list, title: str, styles: dict[str, ParagraphStyle]) -> None:
    story.append(Paragraph(title, styles["section"]))
    story.append(
        HRFlowable(
            width="100%",
            thickness=0.6,
            color=colors.HexColor("#111827"),
            spaceBefore=0,
            spaceAfter=4,
        )
    )


def add_entry_row(
    story: list,
    left_html: str,
    right_text: str,
    styles: dict[str, ParagraphStyle],
    avail_width: float,
) -> None:
    table = Table(
        [[Paragraph(left_html, styles["entry_left"]), Paragraph(right_text, styles["entry_right"])]],
        colWidths=[avail_width * 0.75, avail_width * 0.25],
    )
    table.setStyle(
        TableStyle(
            [
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 1),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    story.append(table)


def generate_pdf(output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    margin = 0.55 * inch
    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        leftMargin=margin,
        rightMargin=margin,
        topMargin=0.48 * inch,
        bottomMargin=0.45 * inch,
        title="Muhammad Rana Areeb Sajid - AI/ML Engineer CV",
        author="Muhammad Rana Areeb Sajid",
    )
    avail_width = A4[0] - 2 * margin
    styles = build_styles()
    story: list = []

    # Header
    story.append(Paragraph("Muhammad Rana Areeb Sajid", styles["name"]))
    story.append(Paragraph("AI/ML Engineer | Generative &amp; Agentic AI", styles["subtitle"]))
    story.append(
        Paragraph(
            'Sialkot, Pakistan (open to remote) &nbsp;|&nbsp; '
            '<a href="mailto:areeb.sajid1@gmail.com">areeb.sajid1@gmail.com</a> &nbsp;|&nbsp; '
            '+92 302 8673727<br/>'
            '<a href="https://linkedin.com/in/muhammad-rana-areeb-sajid">linkedin.com/in/muhammad-rana-areeb-sajid</a>'
            ' &nbsp;|&nbsp; '
            '<a href="https://github.com/Areeb412">github.com/Areeb412</a>',
            styles["contact"],
        )
    )

    # Summary
    add_section_header(story, "Summary", styles)
    story.append(
        Paragraph(
            "AI/ML engineer building Python applications that use LLMs to retrieve evidence, answer questions, "
            "and automate workflows through tool calling. Hands-on experience with LangGraph, FastAPI, Docker, "
            "and AWS, with an applied ML background in manufacturing computer vision.",
            styles["body"],
        )
    )

    # Technical Skills
    add_section_header(story, "Technical Skills", styles)
    skills = [
        ("Generative AI:", "Python, LangChain, LangGraph, RAG, prompt engineering, function calling, MCP, OpenAI, Ollama"),
        ("Machine Learning:", "PyTorch, TensorFlow, Hugging Face Transformers, QLoRA, YOLOv8, OpenCV"),
        ("Retrieval &amp; Data:", "Pinecone, FAISS, ChromaDB, PostgreSQL, Supabase"),
        ("APIs &amp; Deployment:", "FastAPI, Flask, REST APIs, Docker, Git, GitHub Actions, AWS (Bedrock, S3, ECR, EC2)"),
        ("Application Integration:", "React, Next.js, JavaScript, n8n, JWT verification, role-based access control"),
    ]
    for label, value in skills:
        story.append(Paragraph(f"<b>{label}</b> {value}", styles["body"]))

    # Experience
    add_section_header(story, "Experience", styles)

    add_entry_row(story, "<b>LLM Engineer / AI Engineer</b> &nbsp;|&nbsp; Rasovate", "Oct 2025 – Present", styles, avail_width)
    for b in [
        "Developed RAG pipelines with LangChain, Pinecone, and OpenAI, using hybrid retrieval and prompt tuning to improve answer grounding.",
        "Built multi-step LangGraph agents that call tools and integrate with internal APIs, databases, and external SaaS applications through containerized FastAPI services.",
        "Optimized LLM inference through prompt compression, response caching, and retrieval improvements.",
    ]:
        story.append(Paragraph(f"&bull; {b}", styles["bullet"]))
    story.append(Spacer(1, 3))

    add_entry_row(story, "<b>Co-Founder &amp; Systems Lead</b> &nbsp;|&nbsp; Rastify Ltd", "Feb 2023 – Present", styles, avail_width)
    story.append(
        Paragraph(
            "&bull; Automated order management, supplier coordination, and production tracking for an apparel manufacturer.",
            styles["bullet"],
        )
    )
    story.append(Spacer(1, 3))

    add_entry_row(story, "<b>Digitalization Executive</b> &nbsp;|&nbsp; Forward Sport Ltd", "Sep 2022 – Jan 2024", styles, avail_width)
    story.append(
        Paragraph(
            "&bull; Deployed YOLOv8 object detection and CNN classifiers for real-time inspection and manufacturing quality control.",
            styles["bullet"],
        )
    )

    # Selected Projects
    add_section_header(story, "Selected Projects", styles)

    add_entry_row(story, "<b>Atlas Enterprise AI</b> &nbsp;|&nbsp; FastAPI, LangGraph, AWS Bedrock, Pinecone, Docker", "", styles, avail_width)
    for b in [
        "Built a reference RAG assistant over S3 documents with source citations, PostgreSQL conversation memory, input/output guardrails, and a human review queue for sensitive requests.",
        "Configured GitHub Actions to build Docker images, push them to Amazon ECR, and deploy to EC2.",
    ]:
        story.append(Paragraph(f"&bull; {b}", styles["bullet"]))
    story.append(Spacer(1, 3))

    add_entry_row(story, "<b>HR Policy Copilot</b> &nbsp;|&nbsp; FastAPI, LangGraph, Pinecone, OpenAI, Tavily", "", styles, avail_width)
    story.append(
        Paragraph(
            "&bull; Built a portfolio copilot that checks retrieved policy evidence, rewrites weak queries, and uses web search as a fallback when internal documents are insufficient.",
            styles["bullet"],
        )
    )
    story.append(Spacer(1, 3))

    add_entry_row(story, "<b>OmniZo&eacute; LMS</b> &nbsp;|&nbsp; FastAPI, React, Supabase, AWS S3", "", styles, avail_width)
    story.append(
        Paragraph(
            "&bull; Developed a French/English learning platform with JWT verification and role-based API access for students, instructors, and administrators.",
            styles["bullet"],
        )
    )
    story.append(Spacer(1, 3))

    add_entry_row(
        story,
        '<b><a href="https://github.com/Areeb412/handwriting-ocr-nlp-pipeline">Handwriting OCR–NLP Pipeline</a></b> &nbsp;|&nbsp; Python, EasyOCR, GPT-4o, FastAPI',
        "",
        styles,
        avail_width,
    )
    story.append(
        Paragraph(
            "&bull; Combined OCR with a two-agent sentence classifier and code-enforced routing to process noisy handwritten inputs.",
            styles["bullet"],
        )
    )

    # Education & Certifications
    add_section_header(story, "Education &amp; Certifications", styles)
    add_entry_row(story, "<b>Bachelor of Engineering in Mechatronics</b>, University of Wah", "2018 – 2022", styles, avail_width)
    story.append(Paragraph("Gold Medalist (2018 intake)", styles["body"]))
    story.append(
        Paragraph(
            "<b>Selected training:</b> AIFT (Adonan), AI Engineer Core, Production and Agentic tracks, Deep Learning Specialization",
            styles["body"],
        )
    )

    doc.build(story)


def main() -> None:
    for out in OUTPUT_PATHS:
        generate_pdf(out)
        print(f"Generated CV PDF: {out} ({out.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
