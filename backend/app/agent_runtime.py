"""Persistent per-agent state and approval primitives for Arcnoids AI.

This module deliberately does not execute external actions. Integrations must call
require_approval() before consequential operations and record the outcome in audit.
"""
from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from uuid import uuid4

SENSITIVE_ACTIONS = {
    "send_message", "send_email", "make_call", "purchase", "payment",
    "book", "cancel_booking", "change_account", "delete_data",
}
TERMINAL_TASK_STATES = {"completed", "failed", "cancelled"}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


class AgentRuntime:
    """Durable storage primitives scoped to one agent/user identity."""

    def __init__(self, database_path: str | Path, data_root: str | Path):
        self.database_path = Path(database_path)
        self.data_root = Path(data_root)
        self.database_path.parent.mkdir(parents=True, exist_ok=True)
        self.data_root.mkdir(parents=True, exist_ok=True)
        self._initialise()

    def _connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.database_path, timeout=15)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA journal_mode=WAL")
        connection.execute("PRAGMA foreign_keys=ON")
        return connection

    def _initialise(self) -> None:
        with self._connect() as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS agent_tasks (
                    id TEXT PRIMARY KEY,
                    agent_id TEXT NOT NULL,
                    instruction TEXT NOT NULL,
                    status TEXT NOT NULL CHECK(status IN
                      ('queued','running','waiting_approval','completed','failed','cancelled')),
                    result TEXT,
                    error TEXT,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_agent_tasks_owner
                    ON agent_tasks(agent_id, created_at DESC);
                CREATE TABLE IF NOT EXISTS agent_approvals (
                    id TEXT PRIMARY KEY,
                    task_id TEXT NOT NULL REFERENCES agent_tasks(id),
                    agent_id TEXT NOT NULL,
                    action TEXT NOT NULL,
                    details_json TEXT NOT NULL,
                    status TEXT NOT NULL CHECK(status IN ('pending','approved','denied','expired')),
                    created_at TEXT NOT NULL,
                    resolved_at TEXT
                );
                CREATE INDEX IF NOT EXISTS idx_agent_approvals_owner
                    ON agent_approvals(agent_id, status, created_at DESC);
                CREATE TABLE IF NOT EXISTS agent_audit (
                    id TEXT PRIMARY KEY,
                    agent_id TEXT NOT NULL,
                    task_id TEXT,
                    event TEXT NOT NULL,
                    details_json TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_agent_audit_owner
                    ON agent_audit(agent_id, created_at DESC);
            """)

    def _agent_dir(self, agent_id: str) -> Path:
        # IDs are opaque identifiers, never paths supplied by a client.
        safe_id = "".join(c for c in agent_id if c.isalnum() or c in "-_")
        if not safe_id or safe_id != agent_id:
            raise ValueError("Invalid agent identifier.")
        folder = (self.data_root / safe_id).resolve()
        if self.data_root.resolve() not in folder.parents:
            raise ValueError("Invalid agent workspace.")
        (folder / "memory" / "journal").mkdir(parents=True, exist_ok=True)
        return folder

    def read_memory(self, agent_id: str) -> str:
        folder = self._agent_dir(agent_id)
        memory_file = folder / "memory" / "MEMORY.md"
        return memory_file.read_text(encoding="utf-8") if memory_file.exists() else ""

    def write_memory(self, agent_id: str, content: str) -> None:
        if len(content) > 20_000:
            raise ValueError("Memory is limited to 20,000 characters.")
        folder = self._agent_dir(agent_id)
        target = folder / "memory" / "MEMORY.md"
        temp = target.with_suffix(".tmp")
        temp.write_text(content, encoding="utf-8")
        temp.replace(target)
        self.audit(agent_id, "memory.updated", {"characters": len(content)})

    def append_journal(self, agent_id: str, content: str) -> Path:
        if len(content) > 10_000:
            raise ValueError("Journal entry is too long.")
        folder = self._agent_dir(agent_id)
        day = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        target = folder / "memory" / "journal" / f"{day}.md"
        with target.open("a", encoding="utf-8") as handle:
            handle.write(content.rstrip() + "\n")
        self.audit(agent_id, "memory.journal_appended", {"date": day})
        return target

    def create_task(self, agent_id: str, instruction: str) -> dict[str, Any]:
        instruction = instruction.strip()
        if not instruction or len(instruction) > 12_000:
            raise ValueError("Instruction must contain 1–12,000 characters.")
        self._agent_dir(agent_id)
        task = {
            "id": str(uuid4()), "agent_id": agent_id, "instruction": instruction,
            "status": "queued", "result": None, "error": None,
            "created_at": utc_now(), "updated_at": utc_now(),
        }
        with self._connect() as db:
            db.execute("""INSERT INTO agent_tasks
                (id,agent_id,instruction,status,created_at,updated_at)
                VALUES (:id,:agent_id,:instruction,:status,:created_at,:updated_at)""", task)
        self.audit(agent_id, "task.queued", {"instruction_length": len(instruction)}, task["id"])
        return task

    def get_task(self, agent_id: str, task_id: str) -> dict[str, Any] | None:
        with self._connect() as db:
            row = db.execute("SELECT * FROM agent_tasks WHERE id=? AND agent_id=?",
                             (task_id, agent_id)).fetchone()
        return dict(row) if row else None

    def list_tasks(self, agent_id: str, limit: int = 50) -> list[dict[str, Any]]:
        with self._connect() as db:
            rows = db.execute("""SELECT * FROM agent_tasks WHERE agent_id=?
                ORDER BY created_at DESC LIMIT ?""", (agent_id, max(1, min(limit, 100)))).fetchall()
        return [dict(row) for row in rows]

    def require_approval(self, agent_id: str, task_id: str, action: str,
                         details: dict[str, Any]) -> dict[str, Any] | None:
        """Create an approval for consequential actions; return None for safe actions."""
        if action not in SENSITIVE_ACTIONS:
            self.audit(agent_id, "policy.allowed_without_approval", {"action": action}, task_id)
            return None
        task = self.get_task(agent_id, task_id)
        if not task:
            raise ValueError("Task not found for this agent.")
        approval = {
            "id": str(uuid4()), "task_id": task_id, "agent_id": agent_id,
            "action": action, "details_json": json.dumps(details, ensure_ascii=False),
            "status": "pending", "created_at": utc_now(),
        }
        with self._connect() as db:
            db.execute("""INSERT INTO agent_approvals
                (id,task_id,agent_id,action,details_json,status,created_at)
                VALUES (:id,:task_id,:agent_id,:action,:details_json,:status,:created_at)""",
                       approval)
            db.execute("UPDATE agent_tasks SET status='waiting_approval',updated_at=? WHERE id=? AND agent_id=?",
                       (utc_now(), task_id, agent_id))
        self.audit(agent_id, "approval.requested", {"approval_id": approval["id"], "action": action}, task_id)
        approval["details"] = details
        del approval["details_json"]
        return approval

    def resolve_approval(self, agent_id: str, approval_id: str, approved: bool) -> dict[str, Any]:
        status = "approved" if approved else "denied"
        now = utc_now()
        with self._connect() as db:
            row = db.execute("SELECT * FROM agent_approvals WHERE id=? AND agent_id=?",
                             (approval_id, agent_id)).fetchone()
            if not row:
                raise ValueError("Approval not found.")
            if row["status"] != "pending":
                raise ValueError("This approval has already been resolved.")
            db.execute("UPDATE agent_approvals SET status=?,resolved_at=? WHERE id=?",
                       (status, now, approval_id))
            if not approved:
                db.execute("UPDATE agent_tasks SET status='cancelled',updated_at=? WHERE id=?",
                           (now, row["task_id"]))
        self.audit(agent_id, f"approval.{status}", {"approval_id": approval_id}, row["task_id"])
        return {"id": approval_id, "task_id": row["task_id"], "status": status}

    def audit(self, agent_id: str, event: str, details: dict[str, Any],
              task_id: str | None = None) -> None:
        with self._connect() as db:
            db.execute("""INSERT INTO agent_audit
                (id,agent_id,task_id,event,details_json,created_at)
                VALUES (?,?,?,?,?,?)""",
                (str(uuid4()), agent_id, task_id, event,
                 json.dumps(details, ensure_ascii=False), utc_now()))

    def list_audit(self, agent_id: str, limit: int = 100) -> list[dict[str, Any]]:
        with self._connect() as db:
            rows = db.execute("""SELECT * FROM agent_audit WHERE agent_id=?
                ORDER BY created_at DESC LIMIT ?""", (agent_id, max(1, min(limit, 200)))).fetchall()
        result = []
        for row in rows:
            item = dict(row)
            item["details"] = json.loads(item.pop("details_json"))
            result.append(item)
        return result
