# TWIN 2.0 — Step-by-Step Render + Neon Cloud Deployment Guide

> **Cost:** \$0/month using Render Free Web Service + Render Static Site + Neon Free PostgreSQL (`pgvector`) + OpenRouter Free / Groq Free LLMs + Free Push Notifications (`ntfy.sh` / Telegram / Discord).

---

## Step 1 — Push Repository to GitHub
1. Commit your updated `twin/` folder (`frontend/`, `backend/`, `render.yaml`) to GitHub (keep `.env` out of Git — it is already ignored by `.gitignore`).

## Step 2 — Create Free Neon PostgreSQL Database (`pgvector`)
1. Go to [https://neon.tech](https://neon.tech) and create a free project.
2. In the Neon **SQL Editor**, run:
   ```sql
   CREATE EXTENSION IF NOT EXISTS vector;
   ```
3. Copy your Neon **Connection String** (`postgresql://user:pass@ep-...neon.tech/neondb?sslmode=require`).
   - Our backend automatically normalizes `postgres://` and `postgresql://` into `postgresql+psycopg://` on startup and auto-creates all tables & RAG indexes on first boot.

## Step 3 — Choose a 100% Free Push Notification Channel (No Pushover Needed)
Pick **any** one (or all three — `ntfy.sh` is the fastest replacement for Pushover):
- **Option A — `ntfy.sh` (Recommended, 100% Free):**
  1. Install the free **ntfy** app (iOS / Android) or open `https://ntfy.sh/app`.
  2. Subscribe to a unique private topic name (e.g., `areeb-twin-leads-9f4x`).
  3. Set `NTFY_TOPIC=areeb-twin-leads-9f4x` in your `.env` and Render env vars.
- **Option B — Telegram Bot (100% Free):**
  1. Message `@BotFather` → `/newbot` to get `TELEGRAM_BOT_TOKEN`.
  2. Message `@userinfobot` to get your `TELEGRAM_CHAT_ID`.
- **Option C — Discord Webhook (100% Free):**
  1. Channel Settings → Integrations → Webhooks → Copy URL → set `DISCORD_WEBHOOK_URL`.

## Step 4 — Deploy Backend & Frontend on Render
You can either click **New → Blueprint** in Render (it reads `render.yaml` automatically) or create two services manually:

### A. Backend Service (Render Web Service — Python)
- **Root Directory:** `backend`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `DATABASE_URL` = *(your Neon connection string)*
  - `ALLOW_SQLITE_FALLBACK` = `false`
  - `LLM_PROVIDER_ORDER` = `openrouter,groq,ollama`
  - `OPENROUTER_API_KEY` = *(your OpenRouter key)*
  - `OPENROUTER_FREE_MODEL` = `openrouter/free`
  - `GROQ_API_KEY` = *(your Groq key — automatic failover if OpenRouter fails or rate-limits)*
  - `GROQ_MODEL` = `qwen/qwen3.8-27b`
  - `BOOKING_LINK` = `https://api.leadconnectorhq.com/widget/bookings/areeb-sajid-ai-discovery`
  - `NTFY_TOPIC` = *(your private ntfy topic, or Telegram/Discord vars)*
  - `CORS_ORIGINS` = `https://<your-frontend-service>.onrender.com` *(update after Frontend URL is created)*

### B. Frontend Service (Render Static Site)
- **Root Directory:** `frontend`
- **Build Command:** `npm ci && npm run build`
- **Publish Directory:** `out`
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL` = `https://<your-backend-service>.onrender.com`

## Step 5 — Verify Deployment
1. Open `https://<your-backend>.onrender.com/health` — verify `"status": "healthy"`, `"active_provider": "openrouter"` (or `"groq"`), and `"paid_pushover_required": false`.
2. Open your Render Static Site URL, test scrolling, download résumé, and ask the **AI Digital Twin** to verify live streaming answers and GoHighLevel booking links.
