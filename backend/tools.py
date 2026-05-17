from __future__ import annotations

import json
import mimetypes
import os
import re
import smtplib
import urllib.parse
import urllib.request
from inspect import signature
from datetime import datetime
from email.message import EmailMessage
from pathlib import Path
from typing import Any

from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
DATA_DIR = BASE_DIR / "data"
load_dotenv(PROJECT_ROOT / ".env")
load_dotenv()


def now_iso() -> str:
    return datetime.now().isoformat()


def env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


def get_calendly_link() -> str:
    return env("CALENDLY_LINK")


def get_linkedin_url() -> str:
    return env("LINKEDIN_URL")


def get_owner_email() -> str:
    return env("OWNER_EMAIL")


def get_pushover_user_key() -> str:
    return env("PUSHOVER_USER_KEY")


def get_pushover_app_token() -> str:
    return env("PUSHOVER_APP_TOKEN")


def get_smtp_user() -> str:
    return env("SMTP_USER")


def get_smtp_pass() -> str:
    return env("SMTP_PASS").replace(" ", "")


def get_smtp_host() -> str:
    return env("SMTP_HOST", "smtp.gmail.com")


def get_smtp_port() -> int:
    return int(env("SMTP_PORT", "587"))


def get_smtp_from() -> str:
    return env("SMTP_FROM") or get_smtp_user()


def get_memory_dir() -> Path:
    return (BASE_DIR / env("MEMORY_DIR", "../memory")).resolve()


def resolve_path(raw_path: str, default_path: Path) -> Path:
    if not raw_path:
        return default_path

    candidate = Path(raw_path)
    if candidate.is_absolute():
        return candidate

    project_candidate = (PROJECT_ROOT / candidate).resolve()
    if project_candidate.exists():
        return project_candidate

    backend_candidate = (BASE_DIR / candidate).resolve()
    if backend_candidate.exists():
        return backend_candidate

    return project_candidate


def get_resume_path() -> Path:
    return resolve_path(env("RESUME_PATH", ""), BASE_DIR / "resume.pdf")


LINKEDIN_MARKDOWN_PATH = DATA_DIR / "me" / "linkedin.md"


def get_contacts_log_path() -> Path:
    return get_memory_dir() / "contacts.jsonl"


def get_conversation_log_path() -> Path:
    return get_memory_dir() / "tool_logs.jsonl"


def ensure_memory_dir() -> None:
    get_memory_dir().mkdir(parents=True, exist_ok=True)


def append_jsonl(path: Path, payload: dict[str, Any]) -> None:
    ensure_memory_dir()
    with path.open("a", encoding="utf-8") as file:
        file.write(json.dumps(payload, ensure_ascii=True) + "\n")


def read_text(path: Path, fallback: str = "") -> str:
    try:
        return path.read_text(encoding="utf-8").strip()
    except FileNotFoundError:
        return fallback


EMAIL_PATTERN = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE_PATTERN = re.compile(r"(?:(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{2,4}\)?[-.\s]?)?\d{3,4}[-.\s]?\d{3,4})")


def extract_contact_points(text: str) -> dict[str, list[str]]:
    emails = list(dict.fromkeys(EMAIL_PATTERN.findall(text)))
    phones = []
    for match in PHONE_PATTERN.findall(text):
        normalized = re.sub(r"[^\d+]", "", match)
        if len(normalized.replace("+", "")) >= 7:
            phones.append(match.strip())

    return {
        "emails": emails,
        "phones": list(dict.fromkeys(phones)),
    }


def extract_possible_name(text: str) -> str | None:
    patterns = [
        r"\bmy name is ([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})",
        r"\bi am ([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})",
        r"\bi'm ([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})",
    ]
    for pattern in patterns:
        match = re.search(pattern, text, flags=re.IGNORECASE)
        if match:
            candidate = match.group(1).strip()
            candidate = re.sub(r"\b(and|to|for)$", "", candidate, flags=re.IGNORECASE).strip(" ,.")
            return candidate
    return None


def wants_real_human(text: str) -> bool:
    lowered = text.lower()
    triggers = [
        "talk to the real",
        "speak to the real",
        "talk to areeb",
        "speak to areeb",
        "talk to you directly",
        "speak to you directly",
        "connect with the real you",
        "human follow up",
        "real person",
    ]
    return any(trigger in lowered for trigger in triggers)


def response_needs_human_followup(text: str) -> bool:
    lowered = text.lower()
    triggers = [
        "i don't know",
        "i do not know",
        "not in the provided materials",
        "not in the provided material",
        "i'm not sure",
        "i am not sure",
        "i would need to check",
        "i'd need to check",
        "i cannot answer that confidently",
        "i can't answer that confidently",
        "i don't have enough information",
        "i do not have enough information",
    ]
    return any(trigger in lowered for trigger in triggers)


def send_pushover_message(title: str, message: str, priority: int = 0) -> dict[str, Any]:
    pushover_app_token = get_pushover_app_token()
    pushover_user_key = get_pushover_user_key()

    if not pushover_app_token or not pushover_user_key:
        return {
            "status": "skipped",
            "reason": "Pushover credentials are not configured.",
        }

    payload = urllib.parse.urlencode(
        {
            "token": pushover_app_token,
            "user": pushover_user_key,
            "title": title[:250],
            "message": message[:1024],
            "priority": priority,
        }
    ).encode("utf-8")

    request = urllib.request.Request(
        "https://api.pushover.net/1/messages.json",
        data=payload,
        method="POST",
    )

    with urllib.request.urlopen(request, timeout=20) as response:
        body = json.loads(response.read().decode("utf-8"))
        return {
            "status": "sent",
            "response": body,
        }


def notify_owner(title: str, message: str, priority: int = 0) -> dict[str, Any]:
    result = send_pushover_message(title=title, message=message, priority=priority)
    return {
        "ok": result.get("status") == "sent",
        "channel": "pushover",
        "title": title,
        "status": result.get("status"),
        "detail": result,
    }


def capture_contact(
    name: str,
    email: str,
    company: str | None = None,
    purpose: str | None = None,
    session_id: str | None = None,
) -> dict[str, Any]:
    record = {
        "timestamp": now_iso(),
        "name": name,
        "email": email,
        "company": company or "",
        "purpose": purpose or "",
        "session_id": session_id or "",
    }
    append_jsonl(get_contacts_log_path(), record)
    return {
        "ok": True,
        "message": f"Captured contact details for {name}.",
        "contact": record,
    }


def log_conversation(
    session_id: str,
    summary: str,
    user_message: str | None = None,
    assistant_response: str | None = None,
    event_type: str = "conversation",
) -> dict[str, Any]:
    record = {
        "timestamp": now_iso(),
        "event_type": event_type,
        "session_id": session_id,
        "summary": summary,
        "user_message": user_message or "",
        "assistant_response": assistant_response or "",
    }
    append_jsonl(get_conversation_log_path(), record)
    return {
        "ok": True,
        "message": "Conversation log recorded.",
        "record": record,
    }


def fetch_linkedin(query: str | None = None) -> dict[str, Any]:
    source_text = read_text(
        LINKEDIN_MARKDOWN_PATH,
        fallback="LinkedIn markdown profile is not available locally.",
    )

    if query:
        lowered_query = query.lower()
        matching_sections = [
            line for line in source_text.splitlines()
            if lowered_query in line.lower()
        ]
        snippet = "\n".join(matching_sections[:12]).strip()
        if not snippet:
            snippet = source_text[:1800]
    else:
        snippet = source_text[:1800]

    return {
        "ok": True,
        "linkedin_url": get_linkedin_url(),
        "content": snippet,
        "source": str(LINKEDIN_MARKDOWN_PATH),
    }


def book_meeting(
    name: str,
    email: str,
    purpose: str,
    company: str | None = None,
    session_id: str | None = None,
) -> dict[str, Any]:
    capture_result = capture_contact(
        name=name,
        email=email,
        company=company,
        purpose=purpose,
        session_id=session_id,
    )

    notification_message = (
        f"New meeting request from {name} ({email}). "
        f"Company: {company or 'N/A'}. Purpose: {purpose}"
    )
    notification_result = notify_owner(
        title="Twin meeting request",
        message=notification_message,
        priority=1,
    )

    calendly_link = get_calendly_link()

    if calendly_link:
        user_message = (
            f"I've captured your details and notified Areeb. "
            f"Here is the booking link: {calendly_link}"
        )
    else:
        user_message = (
            "I've captured your details and notified Areeb, but the Calendly link is not configured yet."
        )

    return {
        "ok": True,
        "message": user_message,
        "calendly_link": calendly_link,
        "capture": capture_result,
        "notification": notification_result,
    }


def send_resume(
    recruiter_name: str,
    recruiter_email: str,
    company: str | None = None,
    note: str | None = None,
    session_id: str | None = None,
) -> dict[str, Any]:
    capture_contact(
        name=recruiter_name,
        email=recruiter_email,
        company=company,
        purpose=note or "Requested resume",
        session_id=session_id,
    )

    fallback_url = env("PUBLIC_RESUME_URL", "https://d1d2o6ormomas3.cloudfront.net/")
    smtp_user = get_smtp_user()
    smtp_pass = get_smtp_pass()
    smtp_from = get_smtp_from()
    owner_email = get_owner_email()
    resume_path = get_resume_path()
    calendly_link = get_calendly_link()

    subject = "Areeb Sajid | Resume"
    body = (
        f"Hi {recruiter_name},\n\n"
        f"Thanks for your interest. Areeb Sajid's resume is attached.\n\n"
        f"You can also book a call directly here: {calendly_link or 'Calendly link not configured'}\n\n"
        f"Best,\nAreeb Sajid's AI Twin\n"
        f"{smtp_from or owner_email}"
    )

    if not smtp_user or not smtp_pass:
        return {
            "ok": False,
            "message": (
                f"SMTP is not configured yet. "
                f"Use the public resume link instead: {fallback_url or 'not configured'}"
            ),
        }

    if not resume_path.exists():
        return {
            "ok": False,
            "message": (
                f"The resume file is missing locally at {resume_path}. "
                f"Use the public resume link instead: {fallback_url or 'not configured'}"
            ),
        }

    email_message = EmailMessage()
    email_message["Subject"] = subject
    email_message["From"] = smtp_from or smtp_user
    email_message["To"] = recruiter_email
    email_message.set_content(body)

    mime_type, _ = mimetypes.guess_type(str(resume_path))
    maintype, subtype = (mime_type or "application/pdf").split("/", 1)
    email_message.add_attachment(
        resume_path.read_bytes(),
        maintype=maintype,
        subtype=subtype,
        filename=resume_path.name,
    )

    with smtplib.SMTP(get_smtp_host(), get_smtp_port(), timeout=30) as smtp:
        smtp.starttls()
        smtp.login(smtp_user, smtp_pass)
        smtp.send_message(email_message)

    notify_owner(
        title="Twin sent resume",
        message=(
            f"Resume sent to {recruiter_name} ({recruiter_email}). "
            f"Company: {company or 'N/A'}."
        ),
        priority=0,
    )

    return {
        "ok": True,
        "message": f"I've emailed the resume to {recruiter_email}.",
        "sent_to": recruiter_email,
    }


CHAT_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "book_meeting",
            "description": "Capture recruiter details, notify Areeb, and return the Calendly booking link.",
            "parameters": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "email": {"type": "string"},
                    "purpose": {"type": "string"},
                    "company": {"type": "string"},
                    "session_id": {"type": "string"},
                },
                "required": ["name", "email", "purpose"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "send_resume",
            "description": "Email Areeb's resume to a recruiter or hiring manager.",
            "parameters": {
                "type": "object",
                "properties": {
                    "recruiter_name": {"type": "string"},
                    "recruiter_email": {"type": "string"},
                    "company": {"type": "string"},
                    "note": {"type": "string"},
                    "session_id": {"type": "string"},
                },
                "required": ["recruiter_name", "recruiter_email"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "fetch_linkedin",
            "description": "Fetch LinkedIn profile content from the local profile source for grounding.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string"},
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "capture_contact",
            "description": "Save a visitor's contact details locally for follow-up.",
            "parameters": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "email": {"type": "string"},
                    "company": {"type": "string"},
                    "purpose": {"type": "string"},
                    "session_id": {"type": "string"},
                },
                "required": ["name", "email"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "notify_owner",
            "description": "Send a direct Pushover notification to Areeb.",
            "parameters": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "message": {"type": "string"},
                    "priority": {"type": "integer"},
                },
                "required": ["title", "message"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "log_conversation",
            "description": "Write an exceptional structured local log entry. Routine turn logging already happens automatically.",
            "parameters": {
                "type": "object",
                "properties": {
                    "session_id": {"type": "string"},
                    "summary": {"type": "string"},
                    "user_message": {"type": "string"},
                    "assistant_response": {"type": "string"},
                    "event_type": {"type": "string"},
                },
                "required": ["session_id", "summary"],
            },
        },
    },
]


def execute_tool_call(tool_name: str, arguments: dict[str, Any]) -> dict[str, Any]:
    tool_map = {
        "book_meeting": book_meeting,
        "send_resume": send_resume,
        "fetch_linkedin": fetch_linkedin,
        "capture_contact": capture_contact,
        "notify_owner": notify_owner,
        "log_conversation": log_conversation,
    }

    if tool_name not in tool_map:
        raise ValueError(f"Unknown tool: {tool_name}")

    target = tool_map[tool_name]
    accepted_parameters = signature(target).parameters
    filtered_arguments = {
        key: value for key, value in arguments.items()
        if key in accepted_parameters
    }
    return target(**filtered_arguments)
