from datetime import datetime, timezone
from uuid import uuid4

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Arcnoids AI API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class TaskCreate(BaseModel):
    instruction: str = Field(min_length=1, max_length=4000)

class Task(BaseModel):
    id: str
    instruction: str
    status: str
    created_at: str

# Temporary in-memory store for the first local milestone.
tasks: list[Task] = []

@app.get("/health")
def health():
    return {"ok": True, "service": "arcnoids-api", "version": "0.1.0"}

@app.get("/api/tasks")
def list_tasks():
    return {"tasks": tasks}

@app.post("/api/tasks", status_code=201)
def create_task(payload: TaskCreate):
    task = Task(
        id=str(uuid4()),
        instruction=payload.instruction.strip(),
        status="queued",
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    tasks.insert(0, task)
    return {"task": task, "message": "Task queued. Execution is not enabled yet."}
