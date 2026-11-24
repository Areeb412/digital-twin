"""Local entrypoint exporting FastAPI app from app.main."""

from __future__ import annotations

import os

import uvicorn

from app.main import app

__all__ = ["app"]

if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("app.main:app", host=host, port=port, reload=False)
