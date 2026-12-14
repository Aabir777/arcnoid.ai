"use client";

import { FormEvent, useState } from "react";

type Task = { id: number; title: string; status: "Queued" | "Needs approval" | "Completed"; time: string };

const starters = ["Research the latest updates on a project", "Organise my priorities for today", "Draft a thoughtful follow-up email"];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "Welcome to your Arcnoids workspace", status: "Completed", time: "Just now" },
  ]);
  const [notice, setNotice] = useState("Your workspace is ready. Connect an AI provider to enable live task execution.");

  function submit(e: FormEvent) {
    e.preventDefault();
    const clean = prompt.trim();
    if (!clean) return;
    setTasks(current => [{ id: Date.now(), title: clean, status: "Queued", time: "Just now" }, ...current]);
    setPrompt("");
    setNotice("Task saved locally. Live AI execution will be enabled when the backend and model provider are configured.");
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">a</span><span>arcnoids<span className="brand-ai">.ai</span></span></a>
        <div className="workspace-label">WORKSPACE</div>
        <button className="nav-item active"><span>◫</span> Overview</button>
        <button className="nav-item" onClick={() => setNotice("Your task history will appear here.")}><span>↗</span> Activity</button>
        <button className="nav-item" onClick={() => setNotice("Memory controls are part of the next build milestone.")}><span>◉</span> Memory</button>
        <button className="nav-item" onClick={() => setNotice("Integrations will be configured here.")}><span>⌘</span> Integrations</button>
        <div className="sidebar-bottom"><div className="avatar">A</div><div><strong>Your workspace</strong><small>Personal account</small></div><span className="more">···</span></div>
      </aside>

      <section className="main">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> Overview</div><div className="top-actions"><span className="status-dot" /> Personal agent <span className="top-avatar">A</span></div></header>
        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow">YOUR PERSONAL AI OPERATOR</div><h1>Make room for<br/><em>what matters.</em></h1><p className="subhead">Think out loud. Hand off the busywork. Arcnoids is here to help you move things forward.</p></div><div className="orb-wrap"><div className="orb"><div className="orb-core">a</div></div><span className="orb-caption">ALWAYS LEARNING <i /></span></div></div>

          <section className="composer-card"><div className="composer-top"><span className="spark">✳</span><div><strong>What can I take off your plate?</strong><p>Give Arcnoids a task or just start with a thought.</p></div><span className="model-pill"><i/> Workspace</span></div><form onSubmit={submit}><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Tell Arcnoids what you need..." rows={3}/><div className="composer-footer"><span className="hint">↵ Submit a task</span><button className="send" type="submit" disabled={!prompt.trim()}>Add task <span>↗</span></button></div></form><div className="suggestions">{starters.map(s=><button key={s} onClick={()=>setPrompt(s)}>{s}<span>↗</span></button>)}</div></section>

          <div className="section-heading"><div><div className="eyebrow">YOUR WORK, IN MOTION</div><h2>Activity</h2></div><span className="count">{tasks.length} ITEMS</span></div>
          <div className="activity-card">{tasks.map(task=><div className="task-row" key={task.id}><div className="task-icon">{task.status==="Completed"?"✓":"↗"}</div><div className="task-info"><strong>{task.title}</strong><small>{task.time}</small></div><span className={"task-status "+task.status.toLowerCase().replace(" ","-")}>{task.status}</span></div>)}</div>
          <div className="notice"><span>✳</span>{notice}</div>
          <footer>ARCNOIDS AI <span>·</span> BUILT TO WORK WITH YOU</footer>
        </div>
      </section>
    </main>
  );
}
