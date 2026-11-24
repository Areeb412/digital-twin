# TWIN 2.0 — Step-by-Step Terminal & Render + Neon Deployment Guide

> **Cost:** \$0/month using Render Free Web Service + Render Static Site + Neon Free PostgreSQL (`pgvector`) + OpenRouter Free / Groq Free LLMs + Free Push Notifications (`ntfy.sh` / Telegram / Discord).

---

## Step 1 — Push Repository to GitHub
Your repository remote is already configured at `https://github.com/Areeb412/digital-twin`.

From `d:\Rasovate Setup\twin`, stage, commit, and push your updated code (`frontend/`, `backend/`, `render.yaml` — keep `.env` out of Git):

```powershell
git add -A
git commit -m "Update projects, skill icons, and Render blueprint"
git push origin main
```

---

## Step 2 — Create Free Neon PostgreSQL Database (`pgvector`)
1. Go to [https://neon.tech](https://neon.tech) and create a free project.
2. In the Neon **SQL Editor**, run:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
3. Copy your Neon **Connection String** (`postgresql://user:pass@ep-...neon.tech/neondb?sslmode=require`).
   - The backend automatically converts `postgres://` / `postgresql://` into `postgresql+psycopg://` on startup and creates all tables & RAG indexes automatically on first boot.

---

## Step 3 — Choose a 100% Free Push Notification Channel (No Pushover Needed)
Pick any **one** option (`ntfy.sh` is fastest):
- **Option A — `ntfy.sh` (Recommended, 100% Free):**
  1. Install the free **ntfy** mobile app or open `https://ntfy.sh/app`.
  2. Subscribe to a unique private topic (e.g., `areeb-twin-leads-9f4x`).
  3. Set `NTFY_TOPIC=areeb-twin-leads-9f4x` in Render env vars.
- **Option B — Telegram Bot (100% Free):** Message `@BotFather` (`/newbot` → `TELEGRAM_BOT_TOKEN`) and `@userinfobot` (`TELEGRAM_CHAT_ID`).
- **Option C — Discord Webhook (100% Free):** Server Channel Settings → Integrations → Webhooks → `DISCORD_WEBHOOK_URL`.

---

## Step 4 — Connect Render Directly from the Terminal (Render CLI)
Official Render CLI (`Render.CLI`) lets you validate `render.yaml`, trigger deploys, inspect service status, and stream logs right from PowerShell:

1. **Install & verify Render CLI** (restart terminal if `render` isn't on PATH yet):
   ```powershell
   winget install --id Render.CLI -e
   render --version
   ```
2. **Authenticate & select workspace from terminal:**
   ```powershell
   render login
   render workspace set
   ```
   *(Browser opens once to authorize the CLI, then pick your Render workspace. Alternatively set `$env:RENDER_API_KEY` for headless CI/terminal usage.)*
3. **Validate `render.yaml` from `d:\Rasovate Setup\twin`:**
   ```powershell
   render blueprints validate ./render.yaml
   ```

---

## Step 5 — Initial Blueprint Link & Secret Env Vars (One-Time Setup)
> Note: Render creates Blueprints from your GitHub repo once via the Blueprint sync page (the CLI triggers deploys & manages services once linked):

1. Open the one-click Blueprint import link in your browser:
   `https://dashboard.render.com/blueprint/new?repo=https://github.com/Areeb412/digital-twin`
2. Render automatically reads `render.yaml` and creates two free services:
   - **`areeb-twin-backend`** (Python `3.12.8` Web Service, root `backend`, health `/health`)
   - **`areeb-twin-frontend`** (Node `22.14.0` Static Site, root `frontend`, publish `out`)
3. Prompted secret variables (never committed to Git) — paste your values:
   - `DATABASE_URL` = *(your Neon PostgreSQL connection string)*
   - `OPENROUTER_API_KEY` = *(your OpenRouter key)*
   - `GROQ_API_KEY` = *(your Groq key — automatic failover)*
   - `NTFY_TOPIC` = *(or `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`, or `DISCORD_WEBHOOK_URL`)*
4. After both services receive their live `https://*.onrender.com` URLs, verify:
   - On `areeb-twin-backend`: `CORS_ORIGINS` matches your exact frontend URL (e.g. `https://areeb-twin-frontend.onrender.com`).
   - On `areeb-twin-frontend`: `NEXT_PUBLIC_API_URL` matches your exact backend URL (e.g. `https://areeb-twin-backend.onrender.com`). *(Static sites bake `NEXT_PUBLIC_API_URL` at build time, so redeploy frontend if you change the backend URL.)*

---

## Step 6 — Deploy, Monitor & Tail Logs Directly from Terminal
Once linked, deploy and inspect everything from PowerShell without touching the browser dashboard:

```powershell
# List your Render services and grab their service IDs (srv-...)
render services -o json

# Trigger a deploy and wait for live completion
render deploys create <BACKEND_SERVICE_ID> --wait
render deploys create <FRONTEND_SERVICE_ID> --wait

# Tail build / runtime logs in your terminal
render logs -r <BACKEND_SERVICE_ID> --tail
```

---

## Step 7 — Verify Live Deployment
1. Check backend health:
   ```powershell
   curl.exe https://<your-backend>.onrender.com/health
   ```
   Confirm `"status": "healthy"`, `"active_provider": "openrouter"` (or `"groq"`), and `"paid_pushover_required": false`.
2. Open `https://<your-frontend>.onrender.com`, test 3D scrolling, résumé download (`/resume.pdf`), and ask **Talk to AI Twin** a project question to confirm live SSE answers and GoHighLevel booking handoff.
