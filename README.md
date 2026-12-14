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


## Authentication setup (Clerk)

Arcnoids AI uses Clerk for phone-based sign-in and protected workspace/API routes.

1. Create a Clerk application at https://dashboard.clerk.com/.
2. In the Clerk dashboard, enable **Phone number** as a sign-in identifier and enable **Phone verification**. Enable SMS as the verification method. Disable email/password sign-in if you want the phone-only experience.
3. In Clerk's domain settings, add the production domain: `arcnoid-ai.vercel.app`.
4. In the Clerk API keys page, copy the publishable key and secret key.
5. In Vercel → Arcnoids AI → Settings → Environment Variables, add:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (Production, Preview, Development)
   - `CLERK_SECRET_KEY` (Production, Preview, Development)
6. Redeploy the latest production deployment.

Never paste secret keys into chat or commit them to Git. SMS delivery and phone verification availability/pricing depend on the Clerk plan and configured SMS settings.

The app's `/workspace` page and `/api/chat` endpoint require a valid Clerk session. The homepage and `/sign-in` remain public.


## Agent runtime foundation (in progress)

The backend now includes an isolated persistence and policy layer in `app/agent_runtime.py`:

- Per-agent Markdown memory and daily journal files under a dedicated data directory.
- Durable task records, approval records and an append-only audit event table in SQLite.
- Explicit approval gates for outbound messages, calls, purchases, bookings, cancellations and account changes.
- Agent IDs are validated before filesystem access to prevent workspace traversal.

This is the storage and safety foundation, **not yet a running autonomous agent**. It does not launch a browser, execute queued tasks, connect external accounts, or run a background scheduler. Those capabilities require the agent loop and a provisioned computer provider. For production, mount a persistent volume at the configured data directory; do not use ephemeral serverless filesystem storage for user memory.
