# AIFIDE — AI Financial Intelligence & Fraud Detection Engine

Production-oriented foundation for the platform described in the AIFIDE PRD: real-time transaction scoring, a rule-first decision matrix, alert and case persistence, optional LLM-backed explanations, and an analyst-facing web UI.

## Stack

| Layer | Technology |
|--------|------------|
| API | Python 3.12, FastAPI, Uvicorn |
| Data | PostgreSQL 16, SQLAlchemy 2 |
| Scoring | Policy rules + scikit-learn Isolation Forest (stand-in for full ensemble) |
| UI | React 18, Vite, TypeScript, Tailwind CSS, React Router |
| Runtime | Docker, Docker Compose |

## Repository layout

- `backend/` — FastAPI application and `Dockerfile`
- `frontend/` — React SPA and `Dockerfile` (multi-stage build, served by nginx)
- `docker-compose.yml` — PostgreSQL, API, and UI
- `.env` / `.env.example` — configuration and secrets (see below)

## Quick start (Docker Compose)

From the repository root:

```bash
docker compose up --build
```

Then open:

- **UI:** [http://localhost:5173](http://localhost:5173) (nginx on port 80 inside the container is mapped to `5173` on the host by default)
- **API docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
- **Health:** [http://localhost:8000/v1/health](http://localhost:8000/v1/health)

The browser loads the SPA from the frontend container but calls the API at `VITE_API_URL` (default `http://localhost:8000`), which is correct when ports are published to the host as in this compose file.

### Web app: landing, sign-up, and workspace

- **`/`** — Public marketing-style landing page (plain-language product overview).
- **`/register`** and **`/login`** — Create an account or sign in; the UI stores a JWT in `localStorage`.
- **`/app`** — Signed-in workspace (overview, check payment, alerts, cases). Scoring and case APIs require a valid `Authorization: Bearer` token.

Set a strong random **`JWT_SECRET_KEY`** in `.env` for any shared or production environment.

## Configuration and secrets

1. Copy `.env.example` to `.env` if you are starting fresh.
2. Edit `.env` for your environment. Important variables:

| Variable | Purpose |
|----------|---------|
| `POSTGRES_*` | Database credentials and port for the `db` service |
| `DATABASE_URL` | SQLAlchemy URL; use host `db` inside Docker, `localhost` when running the API on the host |
| `CORS_ORIGINS` | Comma-separated browser origins allowed by the API |
| `VITE_API_URL` | Base URL baked into the frontend build for API calls (must be reachable from the **browser**) |
| `LLM_PROVIDER` | `groq` (recommended), `anthropic`, `openai`, or `none` for narrative explanations |
| `GROQ_API_KEY` / `GROQ_MODEL` | [Groq](https://console.groq.com/) API key; model defaults to `meta-llama/llama-4-scout-17b-16e-instruct` |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | Alternative LLM providers when not using Groq |
| `JWT_SECRET_KEY` | Secret for signing session tokens (required for auth in multi-instance / production setups) |

`.env` is listed in `.gitignore` so real secrets are not committed. Keep production keys in a secret manager (Vault, cloud secret store, CI variables) and inject them at deploy time.

## Local development (without Docker for app code)

**Database:** run PostgreSQL (for example `docker compose up db -d`) and set `DATABASE_URL=postgresql://aifide:aifide@localhost:5432/aifide` in `.env` at the repo root (the backend loads `.env` from the project root or `backend/`).

**Backend:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend:**

```bash
cd frontend
npm install
npm run dev
```

With the default Vite config, requests to `/v1/*` are proxied to `http://127.0.0.1:8000`, so you can leave `VITE_API_URL` empty during dev.

## Auth API

- `POST /v1/auth/register` — `{ "email", "password", "full_name?" }` → JWT + user profile
- `POST /v1/auth/login` — `{ "email", "password" }` → JWT + user profile
- `GET /v1/auth/me` — current user (requires `Authorization: Bearer <token>`)

## Primary API (PRD Appendix A)

`POST /v1/transactions/score` accepts a transaction payload and returns `decision`, `fraud_score`, `risk_tier`, `confidence`, `explanation`, optional `case_id`, `action_taken`, and `latency_ms`. **Requires authentication.**

Additional read endpoints (also **authenticated**):

- `GET /v1/transactions/alerts` — alert queue (prioritized)
- `GET /v1/cases` — fraud cases opened for higher-risk scores

## Roadmap alignment

This codebase implements a **Phase 1–style** slice: decision API, persistence, basic anomaly signal, and analyst UI. The PRD’s Kafka streaming, Feast, full ensemble, LangGraph agents, and MLOps planes can be added behind the same API contracts; see `ARCHITECTURE.md`.

## License

Use and modify according to your organization’s policy. The PRD is marked confidential; do not redistribute that document without authorization.
