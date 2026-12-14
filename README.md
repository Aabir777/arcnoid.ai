# Arcnoids AI

**Your personal AI operator.** A workspace for an assistant that can understand instructions, remember useful context, and complete work with clear user approval.

This repository is the independent Arcnoids AI product. It is separate from the Arcnoids services marketplace.

## Current milestone

- Next.js workspace UI with a task composer and activity feed.
- FastAPI backend with health and task endpoints.
- Clear separation between queued tasks and actual execution. No fake AI responses or unattended computer access are enabled yet.

## Run locally

### Web app

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### API

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API health: http://localhost:8000/health

## Product roadmap

1. Connect the workspace UI to the API.
2. Add authentication and PostgreSQL persistence.
3. Add model-provider configuration and streaming conversations.
4. Build explicit, user-controlled long-term memory.
5. Add an agent runtime with tool permissions and an audit log.
6. Add isolated browser automation with approval gates for sensitive actions.

## Safety principles

- Ask before sending messages, spending money, changing accounts, or taking other consequential actions.
- Keep credentials server-side; never expose secrets in browser code.
- Show users what the agent is doing and what it has access to.
- Treat web pages and external content as untrusted input.
