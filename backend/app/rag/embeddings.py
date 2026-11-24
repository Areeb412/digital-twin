"""Local Ollama embeddings with deterministic hash fallback when Ollama is offline."""

from __future__ import annotations

import hashlib
import logging
import math
import re
import time
from typing import Sequence

import httpx
import numpy as np

from app.config import get_settings

logger = logging.getLogger("twin.embeddings")

TOKEN_PATTERN = re.compile(r"[a-z0-9_+#.-]+")
_OLLAMA_COOLDOWN_UNTIL: dict[str, float] = {}
_OLLAMA_COOLDOWN_SECONDS = 300.0


def normalize_vector(values: Sequence[float], dim: int = 768) -> list[float]:
    arr = np.asarray(values, dtype=np.float32)
    if arr.size < dim:
        arr = np.pad(arr, (0, dim - arr.size))
    elif arr.size > dim:
        arr = arr[:dim]
    norm = float(np.linalg.norm(arr))
    if norm > 1e-12:
        arr = arr / norm
    return [float(x) for x in arr.tolist()]


def deterministic_hash_embedding(text: str, dim: int = 768) -> list[float]:
    """Offline fallback embedding using signed feature hashing over tokens & char 3-grams."""
    vec = np.zeros(dim, dtype=np.float32)
    lowered = text.lower()
    tokens = TOKEN_PATTERN.findall(lowered)

    features: list[tuple[str, float]] = [(tok, 1.5) for tok in tokens]
    for tok in tokens:
        if len(tok) >= 4:
            for i in range(len(tok) - 2):
                features.append((f"g:{tok[i:i+3]}", 0.45))

    for feat, weight in features:
        digest = hashlib.blake2b(feat.encode("utf-8"), digest_size=8).digest()
        val = int.from_bytes(digest, "little")
        bucket = val % dim
        sign = 1.0 if ((val >> 63) & 1) == 0 else -1.0
        vec[bucket] += sign * weight

    norm = float(math.sqrt(float(np.dot(vec, vec))))
    if norm > 1e-12:
        vec /= norm
    return [float(x) for x in vec.tolist()]


class EmbeddingService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._ollama_offline = False

    def embed_texts(self, texts: list[str]) -> tuple[list[list[float]], str]:
        """Return normalized 768-dim vectors and the actual model label used."""
        if not texts:
            return [], self.settings.ollama_embed_model

        dim = self.settings.embedding_dimensions
        base_url = self.settings.ollama_base_url.rstrip("/")

        if (
            self.settings.environment.lower() == "production"
            and ("127.0.0.1" in base_url or "localhost" in base_url)
        ):
            return [deterministic_hash_embedding(t, dim=dim) for t in texts], f"fallback-hash-{dim}"

        if self._ollama_offline or time.monotonic() < _OLLAMA_COOLDOWN_UNTIL.get(base_url, 0.0):
            return [deterministic_hash_embedding(t, dim=dim) for t in texts], f"fallback-hash-{dim}"

        model = self.settings.ollama_embed_model

        try:
            with httpx.Client(timeout=httpx.Timeout(6.0, connect=1.5)) as client:
                # Ollama /api/embed supports batch input
                resp = client.post(
                    f"{base_url}/api/embed",
                    json={"model": model, "input": texts},
                )
                if resp.status_code == 200:
                    data = resp.json()
                    raw_vectors = data.get("embeddings") or []
                    if len(raw_vectors) == len(texts):
                        return [normalize_vector(v, dim=dim) for v in raw_vectors], model

                # Fallback to single /api/embeddings endpoint
                vectors: list[list[float]] = []
                for item in texts:
                    single = client.post(
                        f"{base_url}/api/embeddings",
                        json={"model": model, "prompt": item},
                    )
                    single.raise_for_status()
                    vectors.append(normalize_vector(single.json()["embedding"], dim=dim))
                return vectors, model
        except Exception as exc:
            self._ollama_offline = True
            _OLLAMA_COOLDOWN_UNTIL[base_url] = time.monotonic() + _OLLAMA_COOLDOWN_SECONDS
            logger.warning(
                "Ollama embeddings unavailable (%s). Using deterministic offline hash vectors.",
                exc,
            )
            return [deterministic_hash_embedding(t, dim=dim) for t in texts], f"fallback-hash-{dim}"

    def embed_query(self, query: str) -> tuple[list[float], str]:
        vectors, model = self.embed_texts([query])
        return vectors[0], model
