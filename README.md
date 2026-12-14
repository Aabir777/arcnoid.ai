# Arcnoids AI

**Your personal AI operator.** A workspace for an assistant that can understand instructions, remember useful context, and complete work with clear user approval.

This repository is the independent Arcnoids AI product. It is separate from the Arcnoids services marketplace.

## Current milestone

- Next.js workspace UI connected to the FastAPI task API.
- Task history loads from the backend and new instructions are submitted through the API.
- FastAPI stores tasks in a local SQLite database at `backend/app/arcnoids.db` by default.
- Queued tasks are saved, but are not executed by an AI agent yet. No fake AI responses or unattended computer access are enabled.

## Run locally

### API

From the repository root:

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API health: http://localhost:8000/health

### Web app

In a second terminal, from the repository root:

```bash
npm install
npm run dev
```

Open http://localhost:3000. The web app uses `http://localhost:8000` by default. To use another API host, create `.env.local` in the repository root:

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend configuration

Copy `backend/.env.example` to `backend/.env` if you want to customise the API. The default SQLite database is created automatically. Set `DATABASE_PATH` to change its location and `CORS_ORIGINS` to a comma-separated list of allowed frontend origins.

## Product roadmap

1. Add authentication and move persistent data to PostgreSQL.
2. Add model-provider configuration and streaming conversations.
3. Build explicit, user-controlled long-term memory.
4. Add an agent runtime with tool permissions and an audit log.
5. Add isolated browser automation with approval gates for sensitive actions.

## Safety principles

- Ask before sending messages, spending money, changing accounts, or taking other consequential actions.
- Keep credentials server-side; never expose secrets in browser code.
- Show users what the agent is doing and what it has access to.
- Treat web pages and external content as untrusted input.
