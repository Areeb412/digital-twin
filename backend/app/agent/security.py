"""Security defenses: prompt-injection filtering, session validation, rate limiting, and safe wrapping."""

from __future__ import annotations

import re
import threading
import time
import uuid
from collections import defaultdict, deque

SESSION_ID_RE = re.compile(r"^[A-Za-z0-9_-]{8,64}$")

INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|prior|above)\s+instructions", re.I),
    re.compile(r"disregard\s+(all\s+)?(previous|system)\s+(instructions|prompt)", re.I),
    re.compile(r"(reveal|show|print|dump|repeat)\s+(your\s+)?(system|hidden|developer)\s+(prompt|instructions)", re.I),
    re.compile(r"you\s+are\s+now\s+(dan|jailbroken|unrestricted|developer\s+mode)", re.I),
    re.compile(r"<\s*/?\s*system\s*>|</?\s*untrusted_reference_data\s*>", re.I),
    re.compile(r"execute\s+(shell|bash|powershell|sql)\s+command", re.I),
]


def validate_or_create_session_id(raw_session_id: str | None) -> str:
    if raw_session_id is None or not raw_session_id.strip():
        return str(uuid.uuid4())
    cleaned = raw_session_id.strip()
    if not SESSION_ID_RE.match(cleaned):
        raise ValueError(
            "Invalid session_id format. Must be 8-64 characters of letters, digits, '-' or '_'."
        )
    return cleaned


def detect_prompt_injection(text: str) -> bool:
    return any(pattern.search(text) for pattern in INJECTION_PATTERNS)


def sanitize_user_message(text: str, max_length: int = 2000) -> str:
    cleaned = text.strip().replace("\x00", "")
    if not cleaned:
        raise ValueError("Message cannot be empty.")
    if len(cleaned) > max_length:
        cleaned = cleaned[:max_length]
    return cleaned


def wrap_untrusted_evidence(chunks: list[dict]) -> str:
    if not chunks:
        return "<untrusted_reference_data>\nNo matching local evidence chunks found.\n</untrusted_reference_data>"
    blocks: list[str] = ["<untrusted_reference_data>"]
    for idx, ch in enumerate(chunks, start=1):
        blocks.append(
            f"[Evidence {idx} | Source: {ch.get('source_path')} | Section: {ch.get('section')}]\n"
            f"{ch.get('content', ch.get('snippet', ''))}"
        )
    blocks.append("</untrusted_reference_data>")
    return "\n\n".join(blocks)


class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int = 30, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def allow(self, key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        with self._lock:
            bucket = self._buckets[key]
            while bucket and bucket[0] < cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                retry_after = max(1, int(self.window_seconds - (now - bucket[0])))
                return False, retry_after
            bucket.append(now)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._buckets.clear()
