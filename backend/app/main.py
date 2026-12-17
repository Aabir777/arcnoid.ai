import logging
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

logger = logging.getLogger("arcnoids.ai")

APP_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.getenv("DATABASE_PATH", str(APP_DIR / "arcnoids.db")))

app = FastAPI(title="Arcnoids AI API", version="0.2.0")

allowed_origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins if origin.strip()],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@contextmanager
def database():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()


def initialise_database():
    with database() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS tasks (
                id TEXT PRIMARY KEY,
                instruction TEXT NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


@app.on_event("startup")
def on_startup():
    initialise_database()


class TaskCreate(BaseModel):
    instruction: str = Field(min_length=1, max_length=4000)


def task_from_row(row: sqlite3.Row) -> dict:
    return {
        "id": row["id"],
        "instruction": row["instruction"],
        "status": row["status"],
        "created_at": row["created_at"],
    }


@app.get("/health")
def health():
    return {"ok": True, "service": "arcnoids-api", "version": "0.2.0"}


@app.get("/api/tasks")
def list_tasks():
    with database() as connection:
        rows = connection.execute(
            "SELECT id, instruction, status, created_at FROM tasks ORDER BY created_at DESC"
        ).fetchall()
    return {"tasks": [task_from_row(row) for row in rows]}


@app.post("/api/tasks", status_code=201)
def create_task(payload: TaskCreate):
    instruction = payload.instruction.strip()
    if not instruction:
        raise HTTPException(status_code=422, detail="Instruction cannot be empty.")

    task = {
        "id": str(uuid4()),
        "instruction": instruction,
        "status": "queued",
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    with database() as connection:
        connection.execute(
            "INSERT INTO tasks (id, instruction, status, created_at) VALUES (?, ?, ?, ?)",
            (task["id"], task["instruction"], task["status"], task["created_at"]),
        )
    return {"task": task, "message": "Task saved. AI execution is not enabled yet."}


class AgentChat(BaseModel):
    message: str = Field(min_length=1, max_length=12000)
    source: str | None = None
    conversation_id: str | None = None
    context: dict[str, str] | None = None


@app.post("/chat")
def agent_chat(payload: AgentChat):
    """Maritime agent chat contract. Model credentials are injected as env vars."""
    message = payload.message.strip()
    if not message:
        raise HTTPException(status_code=422, detail="Message cannot be empty.")

    if not os.getenv("OPENAI_API_KEY") or not os.getenv("OPENAI_BASE_URL"):
        raise HTTPException(
            status_code=503,
            detail="Model access is not configured. Enable 'Use Maritime LLM' in this agent's Env tab, then restart it.",
        )

    try:
        from openai import OpenAI

        client = OpenAI(\n            api_key=os.environ["OPENAI_API_KEY"],\n            base_url=os.environ["OPENAI_BASE_URL"].rstrip("/") + "/",\n            timeout=25.0,\n            max_retries=0,\n        )
        result = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-5.4"),
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are Arcnoid AI, a helpful personal AI assistant. "
                        "Be clear about what you can and cannot do. Do not claim to have "
                        "performed external actions unless a connected tool confirms success. "
                        "Ask for approval before consequential actions."
                    ),
                },
                {"role": "user", "content": message},
            ],
        )
        answer = result.choices[0].message.content
        if not answer:
            raise HTTPException(status_code=502, detail="The model returned an empty response.")
        return {"response": answer}
    except HTTPException:
        raise
    except Exception as exc:
        # Log provider diagnostics server-side, but never expose credentials to the browser.
        status_code = getattr(exc, "status_code", None)
        provider_message = None

        # OpenAI SDK APIStatusError exposes the parsed response body in .body.
        body = getattr(exc, "body", None)
        if isinstance(body, dict):
            error_data = body.get("error", body)
            if isinstance(error_data, dict):
                provider_message = (
                    error_data.get("message")
                    or error_data.get("error_description")
                    or error_data.get("detail")
                )
            elif isinstance(error_data, str):
                provider_message = error_data

        if not provider_message:
            provider_message = str(exc) or type(exc).__name__

        # Redact common credential formats and keep the response short.
        import re
        provider_message = re.sub(
            r"(?i)(bearer\\s+)[^\\s,;]+", r"\\1[redacted]", provider_message
        )
        provider_message = re.sub(
            r"(?i)(api[_ -]?key[\\"'=:\\s]+)[^\\s,;]+",
            r"\\1[redacted]",
            provider_message,
        )
        api_key = os.getenv("OPENAI_API_KEY", "")
        if api_key:
            provider_message = provider_message.replace(api_key, "[redacted]")
        provider_message = provider_message[:400]

        logger.exception(
            "AI provider request failed: type=%s status=%s message=%s",
            type(exc).__name__,
            status_code,
            provider_message,
        )
        status_label = f"HTTP {status_code}" if status_code else type(exc).__name__
        raise HTTPException(
            status_code=502,
            detail=f"AI provider request failed ({status_label}): {provider_message}",
        )
