"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

type ApiTask = {
  id: string;
  instruction: string;
  status: string;
  created_at: string;
};

type Task = {
  id: string;
  title: string;
  status: "Queued" | "Needs approval" | "Completed";
  time: string;
};

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const STORAGE_KEY = "arcnoids-ai-tasks";
const starters = [
  "Research the latest updates on a project",
  "Organise my priorities for today",
  "Draft a thoughtful follow-up email",
];

function formatTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function mapTask(task: ApiTask): Task {
  const status = task.status === "completed"
    ? "Completed"
    : task.status === "needs_approval"
      ? "Needs approval"
      : "Queued";

  return {
    id: task.id,
    title: task.instruction,
    status,
    time: formatTime(task.created_at),
  };
}

function readLocalTasks(): Task[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as Task[] : [];
  } catch {
    return [];
  }
}

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notice, setNotice] = useState("Your personal workspace is ready.");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiOnline, setApiOnline] = useState(false);

  const loadTasks = useCallback(async () => {
    if (!API_URL) {
      setTasks(readLocalTasks());
      setApiOnline(false);
      setNotice("Browser workspace is ready. Tasks are saved on this device.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/tasks`, { cache: "no-store" });
      if (!response.ok) throw new Error("The workspace API returned an error.");
      const data: { tasks: ApiTask[] } = await response.json();
      setTasks(data.tasks.map(mapTask));
      setApiOnline(true);
      setNotice("Your tasks are synced with the Arcnoids workspace.");
    } catch {
      setApiOnline(false);
      setTasks(readLocalTasks());
      setNotice("The cloud API is unavailable. Showing tasks saved on this device.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const instruction = prompt.trim();
    if (!instruction || submitting) return;

    setSubmitting(true);
    setNotice("Adding your task...");
    try {
      if (API_URL) {
        const response = await fetch(`${API_URL}/api/tasks`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ instruction }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Couldn't save this task.");
        const nextTasks = [mapTask(data.task), ...tasks];
        setTasks(nextTasks);
        setApiOnline(true);
        setNotice("Task saved to your Arcnoids workspace. AI execution is not enabled yet.");
      } else {
        const task: Task = {
          id: window.crypto.randomUUID(),
          title: instruction,
          status: "Queued",
          time: formatTime(new Date().toISOString()),
        };
        const nextTasks = [task, ...tasks];
        setTasks(nextTasks);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks));
        setApiOnline(false);
        setNotice("Task added. It's saved in this browser; AI execution is coming next.");
      }
      setPrompt("");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Couldn't save this task.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">a</span><span>arcnoids<span className="brand-ai">.ai</span></span></a>
        <div className="workspace-label">WORKSPACE</div>
        <button className="nav-item active"><span>◫</span> Overview</button>
        <button className="nav-item" onClick={() => setNotice("Your saved task history is shown in Activity below.")}><span>↗</span> Activity</button>
        <button className="nav-item" onClick={() => setNotice("Memory controls are part of a future build milestone.")}><span>◉</span> Memory</button>
        <button className="nav-item" onClick={() => setNotice("Integrations will be configured in a future build milestone.")}><span>⌘</span> Integrations</button>
        <div className="sidebar-bottom"><div className="avatar">A</div><div><strong>Your workspace</strong><small>Personal account</small></div><span className="more">···</span></div>
      </aside>

      <section className="main">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Overview</div><div className="top-actions"><span className="status-dot" /> {API_URL ? (apiOnline ? "API connected" : "API offline") : "Browser workspace"} <span className="top-avatar">A</span></div></header>
        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow">YOUR PERSONAL AI OPERATOR</div><h1>Make room for<br/><em>what matters.</em></h1><p className="subhead">Think out loud. Hand off the busywork. Arcnoids is here to help you move things forward.</p></div><div className="orb-wrap"><div className="orb"><div className="orb-core">a</div></div><span className="orb-caption">ALWAYS LEARNING <i /></span></div></div>

          <section className="composer-card"><div className="composer-top"><span className="spark">✳</span><div><strong>What can I take off your plate?</strong><p>Give Arcnoids a task or just start with a thought.</p></div><span className="model-pill"><i/> Workspace</span></div><form onSubmit={submit}><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Tell Arcnoids what you need..." rows={3}/><div className="composer-footer"><span className="hint">↵ Submit a task</span><button className="send" type="submit" disabled={!prompt.trim() || submitting}>{submitting ? "Saving..." : "Add task"} <span>↗</span></button></div></form><div className="suggestions">{starters.map(s=><button key={s} onClick={()=>setPrompt(s)}>{s}<span>↗</span></button>)}</div></section>

          <div className="section-heading"><div><div className="eyebrow">YOUR WORK, IN MOTION</div><h2>Activity</h2></div><span className="count">{tasks.length} ITEMS</span></div>
          <div className="activity-card">
            {loading ? <div className="task-row"><div className="task-info"><strong>Loading your activity...</strong></div></div> :
              tasks.length === 0 ? <div className="task-row"><div className="task-info"><strong>No tasks yet</strong><small>Give Arcnoids your first instruction above.</small></div></div> :
              tasks.map(task=><div className="task-row" key={task.id}><div className="task-icon">{task.status==="Completed"?"✓":"↗"}</div><div className="task-info"><strong>{task.title}</strong><small>{task.time}</small></div><span className={"task-status "+task.status.toLowerCase().replace(" ", "-")}>{task.status}</span></div>)
            }
          </div>
          <div className="notice"><span>✳</span>{notice}<button type="button" onClick={() => { setLoading(true); void loadTasks(); }}>Refresh</button></div>
          <footer>ARCNOIDS AI <span>·</span> BUILT TO WORK WITH YOU</footer>
        </div>
      </section>
    </main>
  );
}
