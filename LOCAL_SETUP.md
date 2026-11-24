# TWIN 2.0 — Local Windows Setup Guide

## Prerequisites
- **Windows 11 / 10** with PowerShell 5.1+ or PowerShell 7+
- **Python 3.12+**
- **Node.js 20+** and **npm**
- **Docker Desktop** (for local PostgreSQL + `pgvector` and containerized Ollama)

## Hardware & Selected Local Models
- **Chat model:** `qwen2.5:3b` (~1.9 GB)
- **Embedding model:** `nomic-embed-text` (~274 MB, 768 dimensions)
- Selected for fast CPU/4 GB VRAM execution on local Windows hardware without requiring paid APIs or cloud GPUs.

## Quick Setup
From `D:\Rasovate Setup\twin`:

```powershell
.\scripts\setup-local.ps1
```

This script:
1. Creates missing `.env` / `backend/.env` / `frontend/.env.local` files from `.env.example` without overwriting existing secrets.
2. Creates/repairs `backend\.venv` using Python 3.12 and installs `backend\requirements.txt`.
3. Generates the updated CV PDF (`backend\resume.pdf` and `frontend\public\resume.pdf`).
4. Starts PostgreSQL (`pgvector/pgvector:pg16` on `127.0.0.1:5435`) and Ollama (`ollama/ollama:latest` on `127.0.0.1:11434`).
5. Pulls `nomic-embed-text` and `qwen2.5:3b`.
6. Runs Alembic migrations (`alembic upgrade head`), imports legacy `memory/*.json*` records idempotently, and indexes the knowledge base.

## Start Local Services

```powershell
.\scripts\start-local.ps1
```

If ports `3000` or `8000` are occupied by another local project, pass `-AutoSelectFreePorts`:

```powershell
.\scripts\start-local.ps1 -AutoSelectFreePorts
```

Default URLs:
- **Frontend:** `http://localhost:3000`
- **Backend:** `http://localhost:8000`
- **API Docs:** `http://localhost:8000/docs`
- **Ollama:** `http://localhost:11434`
- **PostgreSQL:** `127.0.0.1:5435`

## Stop Local Services

```powershell
.\scripts\stop-local.ps1
# Or also stop Docker Postgres/Ollama containers:
.\scripts\stop-local.ps1 -StopDocker
```

## Updating Your CV & Reindexing Knowledge

1. Update `D:\Rasovate Setup\twin\backend\data\cv\Areeb_Sajid_Escalo_AI_CV.tex` and `backend\data\profile.json`.
2. Regenerate the PDF CV:
   ```powershell
   .\backend\.venv\Scripts\python.exe .\backend\scripts\generate_cv_pdf.py
   ```
3. Reindex knowledge chunks:
   ```powershell
   .\scripts\reindex-knowledge.ps1
   # Use -Force to rebuild all chunks and embeddings
   .\scripts\reindex-knowledge.ps1 -Force
   ```

## Running Tests

```powershell
.\scripts\test-local.ps1
```
