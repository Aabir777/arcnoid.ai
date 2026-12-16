"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type Message = { role: "user" | "assistant"; content: string };
type Thread = { id: string; title: string; updatedAt: number; messages: Message[] };
type ChatResult = { answer?: string; provider?: string; model?: string; error?: string; activities?: { kind: string; label: string }[] };

const THREADS_KEY = "arcnoids.ai.threads.v1";
const MEMORY_KEY = "arcnoids.ai.memory.v1";
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL || "https://example.supabase.co", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "missing-key");
const starters = [
  { title: "Plan my day", prompt: "Help me plan my priorities for today. Ask me what you need to know." },
  { title: "Research an idea", prompt: "Help me research a business idea. Structure the opportunity, users, risks and first steps." },
  { title: "Write something", prompt: "Help me draft a clear, professional message. Ask me for the context first." },
];

function makeThread(): Thread {
  return { id: crypto.randomUUID(), title: "New conversation", updatedAt: Date.now(), messages: [] };
}

export default function Workspace() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeId, setActiveId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState("");
  const [notice, setNotice] = useState("Your chats are saved in this browser.");
  const [memory, setMemory] = useState("");
  const [panel, setPanel] = useState<"chat" | "memory" | "settings">("chat");
  const [memoryDraft, setMemoryDraft] = useState("");
  const [selectedApp, setSelectedApp] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active && !data.session) window.location.replace("/sign-in");
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) window.location.replace("/sign-in");
    });
    return () => { active = false; authListener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THREADS_KEY);
      const parsed = saved ? JSON.parse(saved) as Thread[] : [];
      const safe = Array.isArray(parsed) ? parsed.filter((t) => t && typeof t.id === "string" && Array.isArray(t.messages)) : [];
      const initial = safe.length ? safe : [makeThread()];
      setThreads(initial);
      setActiveId(initial[0].id);
      const savedMemory = localStorage.getItem(MEMORY_KEY) || "";
      setMemory(savedMemory);
      setMemoryDraft(savedMemory);
    } catch {
      const initial = [makeThread()];
      setThreads(initial);
      setActiveId(initial[0].id);
    }
  }, []);

  useEffect(() => {
    if (threads.length) localStorage.setItem(THREADS_KEY, JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeId, threads, loading]);

  const activeThread = useMemo(() => threads.find((thread) => thread.id === activeId) || null, [threads, activeId]);
  const messages = activeThread?.messages || [];

  function updateActiveMessages(next: Message[]) {
    if (!activeId) return;
    setThreads((current) => current.map((thread) => thread.id === activeId
      ? { ...thread, messages: next, updatedAt: Date.now(), title: thread.messages.length === 0 && next[0]?.role === "user" ? next[0].content.slice(0, 38) : thread.title }
      : thread));
  }

  function newConversation() {
    const thread = makeThread();
    setThreads((current) => [thread, ...current]);
    setActiveId(thread.id);
    setPanel("chat");
    setPrompt("");
    setNotice("New conversation started.");
  }

  function deleteConversation(id: string) {
    const remaining = threads.filter((thread) => thread.id !== id);
    const next = remaining.length ? remaining : [makeThread()];
    setThreads(next);
    if (activeId === id) setActiveId(next[0].id);
    setNotice("Conversation deleted from this browser.");
  }

  async function sendMessage(event?: FormEvent, text?: string) {
    event?.preventDefault();
    const content = (text ?? prompt).trim();
    if (!content || loading || !activeThread) return;
    const nextMessages: Message[] = [...messages, { role: "user", content }];
    updateActiveMessages(nextMessages);
    setPrompt("");
    setLoading(true);
    setPanel("chat");
    setNotice("Arcnoids is thinking...");
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) throw new Error("Your session expired. Please sign in again.");
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify({ messages: nextMessages.slice(-24), memory, conversationId: activeId }),
      });
      const data: ChatResult = await response.json();
      if (!response.ok) throw new Error(data.error || "The assistant couldn't respond.");
      if (!data.answer) throw new Error("The assistant returned an empty response.");
      updateActiveMessages([...nextMessages, { role: "assistant", content: data.answer }]);
      setProvider(data.provider ? `${data.provider} · ${data.model || "model"}` : "AI connected");
      setNotice(data.activities?.length ? `Completed: ${data.activities.map((item) => item.label).join(" · ")}. Private app actions are not connected yet.` : "Response ready. Public web research and sandboxed calculations are available; private app actions are not connected yet.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      setNotice(message);
      updateActiveMessages([...nextMessages, { role: "assistant", content: message }]);
    } finally {
      setLoading(false);
    }
  }

  function saveMemory() {
    const value = memoryDraft.trim().slice(0, 6000);
    setMemory(value);
    localStorage.setItem(MEMORY_KEY, value);
    setNotice("Your personal notes have been saved in this browser.");
    setPanel("chat");
  }

  return (
    <main className="ai-workspace">
      <aside className="ai-sidebar">
        <a className="ai-brand" href="/"><span className="ai-brand-mark">a</span>arcnoids<span>.ai</span></a>
        <button className="ai-new-chat" onClick={newConversation}>＋ <span>New conversation</span></button>
        <div className="ai-nav-label">WORKSPACE</div>
        <button className={`ai-nav ${panel === "chat" ? "active" : ""}`} onClick={() => setPanel("chat")}>◫ <span>Assistant</span></button>
        <button className={`ai-nav ${panel === "memory" ? "active" : ""}`} onClick={() => { setMemoryDraft(memory); setPanel("memory"); }}>◉ <span>Memory</span></button>
        <button className={`ai-nav ${panel === "settings" ? "active" : ""}`} onClick={() => setPanel("settings")}>⚙ <span>Settings</span></button>
        <button className="ai-nav" onClick={() => { setSelectedApp(""); setNotice("Choose an app from the connections panel to see its setup status."); }}>⌘ <span>Connected apps</span></button>
        <div className="ai-history-heading">RECENT</div>
        <div className="ai-thread-list">
          {threads.slice().sort((a,b) => b.updatedAt - a.updatedAt).map((thread) => (
            <div className={`ai-thread-row ${thread.id === activeId && panel === "chat" ? "selected" : ""}`} key={thread.id}>
              <button onClick={() => { setActiveId(thread.id); setPanel("chat"); }} title={thread.title}>{thread.title}</button>
              <button className="ai-thread-delete" aria-label="Delete conversation" onClick={() => deleteConversation(thread.id)}>×</button>
            </div>
          ))}
        </div>
        <div className="ai-sidebar-bottom"><div className="ai-avatar">A</div><div><strong>Personal workspace</strong><small>Arcnoids AI · Preview</small></div><button onClick={async () => { await supabase.auth.signOut(); window.location.replace("/sign-in"); }}>Sign out</button></div>
      </aside>

      <section className="ai-main">
        <header className="ai-topbar">
          <span>Workspace <i>/</i> {panel === "chat" ? "Assistant" : panel === "memory" ? "Memory" : "Settings"}</span>
          <div><span className="ai-live-dot" /> {provider || "Model connection pending"}</div>
        </header>

        {panel === "chat" && <div className="ai-chat-layout">
          <div className="ai-chat-heading">
            <div className="ai-eyebrow">YOUR PERSONAL AI ASSISTANT</div>
            <h1>{messages.length ? "Let's work through it." : "What’s on your mind?"}</h1>
            <p>Think out loud. Ask questions. Work through the things that matter.</p>
          </div>
          <div className="ai-messages">
            {messages.length === 0 ? <div className="ai-empty">
              <div className="ai-empty-mark">a</div><h2>How can I help?</h2><p>Start with a task, a question, or an idea.</p>
              <div className="ai-starters">{starters.map((item) => <button key={item.title} onClick={() => void sendMessage(undefined, item.prompt)}><strong>{item.title}</strong><span>{item.prompt}</span></button>)}</div>
            </div> : messages.map((message, index) => (
              <article className={`ai-message ${message.role}`} key={index}>
                <div className="ai-message-avatar">{message.role === "assistant" ? "a" : "You"}</div>
                <div className="ai-message-body"><div className="ai-message-name">{message.role === "assistant" ? "Arcnoids" : "You"}</div><p>{message.content}</p></div>
              </article>
            ))}
            {loading && <div className="ai-thinking"><span /><span /><span /> <small>Arcnoids is thinking</small></div>}
            <div ref={bottomRef} />
          </div>
          <form className="ai-composer" onSubmit={(event) => void sendMessage(event)}>
            <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(undefined); } }} placeholder="Message Arcnoids..." rows={2} maxLength={12000} />
            <div className="ai-composer-bottom"><span>Enter to send · Shift + Enter for a new line</span><button type="submit" disabled={!prompt.trim() || loading}>{loading ? "Thinking..." : "Send"} <b>↗</b></button></div>
          </form>
          <div className="ai-notice"><span>✳</span>{notice}</div>
          <footer className="ai-disclaimer">Chats and notes are stored in this browser only. Arcnoids cannot yet access external accounts or perform bookings and payments.</footer>
        </div>}

        {panel === "memory" && <div className="ai-settings-panel">
          <div className="ai-eyebrow">PERSONAL CONTEXT</div><h1>Memory</h1>
          <p className="ai-panel-intro">Add details you want Arcnoids to consider in future conversations. These notes are saved only in this browser and included with your chat requests.</p>
          <label htmlFor="memory-notes">Your notes</label>
          <textarea id="memory-notes" value={memoryDraft} onChange={(event) => setMemoryDraft(event.target.value)} maxLength={6000} placeholder="For example: I prefer concise answers. I work in product research. My timezone is IST." />
          <div className="ai-panel-meta">{memoryDraft.length}/6000 characters · Stored locally on this device</div>
          <div className="ai-panel-actions"><button onClick={() => { setMemoryDraft(""); }}>Clear</button><button className="primary" onClick={saveMemory}>Save memory</button></div>
        </div>}

        {panel === "settings" && <div className="ai-settings-panel">
          <div className="ai-eyebrow">PREFERENCES</div><h1>Settings</h1>
          <p className="ai-panel-intro">This is an early preview build. Your conversations and memory stay in this browser; no account sync is configured yet.</p>
          <div className="ai-setting-card"><div><strong>AI provider</strong><p>Selected by the server using its environment configuration.</p></div><span>{provider || "Not connected"}</span></div>
          <div className="ai-setting-card"><div><strong>Conversation storage</strong><p>Browser local storage on this device.</p></div><span>Local only</span></div>
          <div className="ai-setting-card"><div><strong>External actions</strong><p>Browser automation, email, calendar, calls and payments are not connected.</p></div><span>Not enabled</span></div>
          <div className="ai-panel-actions"><button onClick={() => { if (confirm("Delete all conversations and personal notes from this browser?")) { localStorage.removeItem(THREADS_KEY); localStorage.removeItem(MEMORY_KEY); const t = makeThread(); setThreads([t]); setActiveId(t.id); setMemory(""); setMemoryDraft(""); setPanel("chat"); setNotice("Local data cleared."); } }}>Clear local data</button></div>
        </div>}
      </section>

      <aside className="ai-integrations-panel">
        <div className="ai-integrations-head"><div><div className="ai-eyebrow">YOUR WORKSPACE</div><h2>Connected apps</h2></div><span className="ai-app-count">0 connected</span></div>
        <p className="ai-integrations-intro">Connect the tools you use every day. You control what Arcnoids can access.</p>
        <div className="ai-integration-group">GOOGLE WORKSPACE</div>
        {[
          {name:"Gmail",desc:"Read, search and draft emails",mark:"M",tone:"gmail"},
          {name:"Google Calendar",desc:"View and manage your schedule",mark:"31",tone:"calendar"},
          {name:"Google Drive",desc:"Find and work with your files",mark:"▲",tone:"drive"},
        ].map((app) => <div className={`ai-integration-card ${selectedApp === app.name ? "chosen" : ""}`} key={app.name}>
          <div className={`ai-app-icon ${app.tone}`}>{app.mark}</div><div className="ai-app-copy"><strong>{app.name}</strong><small>{app.desc}</small><em>Not connected</em></div>
          <button onClick={() => { setSelectedApp(app.name); setNotice(`${app.name} OAuth connection is not configured yet. No account has been connected.`); }}>Connect</button>
        </div>)}
        <div className="ai-integration-group">MESSAGING</div>
        {[
          {name:"WhatsApp",desc:"Message your assistant",mark:"◉",tone:"whatsapp"},
          {name:"Telegram",desc:"Chat with your assistant",mark:"➤",tone:"telegram"},
        ].map((app) => <div className={`ai-integration-card ${selectedApp === app.name ? "chosen" : ""}`} key={app.name}>
          <div className={`ai-app-icon ${app.tone}`}>{app.mark}</div><div className="ai-app-copy"><strong>{app.name}</strong><small>{app.desc}</small><em>Not connected</em></div>
          <button onClick={() => { setSelectedApp(app.name); setNotice(`${app.name} connection setup is not configured yet. No account has been connected.`); }}>Connect</button>
        </div>)}
        <div className="ai-integrations-foot"><span className="ai-lock">▣</span><p>Connections will require your permission. You can revoke access at any time.</p></div>
      </aside>
    </main>
  );
}
