# TWIN 2.0 — Agentic RAG Pipeline

## 1. Authoritative Knowledge Sources
All portfolio and chatbot answers are grounded in `backend/data/profile.json` and curated source documents:
- `backend/data/profile.json` (single authoritative structured profile for frontend & backend)
- `backend/data/cv/Areeb_Sajid_Escalo_AI_CV.tex` (latest LaTeX CV)
- `backend/resume.pdf` (generated ATS-friendly PDF CV)
- `backend/data/summary.txt` & `backend/data/style.txt`
- `backend/data/me/*.md` (`about.md`, `cv_summary.md`, `projects.md`, `technical_expertise.md`, `faq.md`, `linkedin.md`)

## 2. Ingestion & Incremental Indexing
1. **Parsing (`app/rag/parsers.py`)**: Extracts clean structured sections per format (LaTeX `\section*`/`\entry`/`\item`, Markdown headings, JSON project/experience entries, PDF pages, plain text).
2. **Structure-Aware Chunking (`app/rag/chunker.py`)**: Keeps cohesive units intact up to 850 chars; splits longer sections with 120-char overlap and prepends `[Document Title | CATEGORY | Section Title]` headers.
3. **Embeddings (`app/rag/embeddings.py`)**: Calls Ollama `/api/embed` with `nomic-embed-text` (768-dim, L2-normalized). Falls back to deterministic 768-dim feature hashing (`fallback-hash-768`) if Ollama is temporarily offline; subsequent runs automatically re-embed fallback chunks once Ollama is online.
4. **Incremental Reindexing (`app/rag/indexer.py`)**: Tracks `content_hash` (SHA-256) and `embedding_model` per `KnowledgeDocument`, skipping unchanged documents unless `--force` is passed.

## 3. Hybrid Retrieval & Reciprocal Rank Fusion (`app/rag/retriever.py`)
1. **Dense Vector Search**: Native PostgreSQL `pgvector` cosine distance (`<=>`) or NumPy cosine dot product on SQLite fallback.
2. **Keyword / Full-Text Search**: PostgreSQL `ts_rank_cd` over GIN-indexed `to_tsvector('english', content)` combined with BM25 lexical scoring.
3. **Reciprocal Rank Fusion (RRF)**: Combines dense rank $r_d$ and keyword rank $r_k$ via $\frac{1}{60 + r_d} + \frac{1}{60 + r_k}$.
4. **Entity & Phrase Reranking**: Boosts exact query phrase matches, section-title keyword hits, and `profile.json` authoritative records.

## 4. Bounded Agent Workflow (`app/agent/orchestrator.py`)
`User question` $\rightarrow$ `Prompt-injection & input guard` $\rightarrow$ `Intent & entity planner` $\rightarrow$ `Bounded validated tools (max 3/turn)` $\rightarrow$ `Grounded Ollama generation with <untrusted_reference_data> citations` $\rightarrow$ `Persistent DB save`.

Available validated tools (`app/agent/tools.py`):
- `search_cv`, `search_projects`, `search_experience`, `search_skills`, `get_project_details`
- `download_cv`, `capture_contact` (consent + dedupe), `get_booking_link`, `get_contact_information`, `fetch_linkedin`
