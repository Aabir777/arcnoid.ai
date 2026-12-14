"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };
type ChatResult = { answer?: string; provider?: string; model?: string; error?: string };

const starters = [
  "Help me plan my priorities for today.",
  "Research a new idea and explain the opportunity.",
  "Draft a professional follow-up email.",
];

export default function Workspace() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [provider, setProvider] = useState("");
  const [notice, setNotice] = useState("Your conversations stay in this browser session for now.");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function sendMessage(event?: FormEvent, text?: string) {
    event?.preventDefault();
    const content = (text ?? prompt).trim();
    if (!content || loading) return;
    const nextMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setPrompt("");
    setLoading(true);
    setNotice("Arcnoids is thinking...");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-30) }),
      });
      const data: ChatResult = await response.json();
      if (!response.ok) throw new Error(data.error || "The assistant couldn't respond.");
      if (!data.answer) throw new Error("The assistant returned an empty response.");
      setMessages([...nextMessages, { role: "assistant", content: data.answer }]);
      setProvider(data.provider ? `${data.provider} · ${data.model || "model"}` : "AI connected");
      setNotice("Reply generated. Arcnoids has not taken any external action.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      setNotice(message);
      setMessages([...nextMessages, { role: "assistant", content: message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="ai-workspace">
      <aside className="ai-sidebar">
        <a className="ai-brand" href="/"><span className="ai-brand-mark">a</span>arcnoids<span>.ai</span></a>
        <div className="ai-nav-label">WORKSPACE</div>
        <a className="ai-nav active" href="/workspace">◫ <span>Assistant</span></a>
        <button className="ai-nav" onClick={() => setNotice("Conversation history and activity tracking are coming in a later milestone.")}>↗ <span>Activity</span></button>
        <button className="ai-nav" onClick={() => setNotice("Persistent personal memory is not enabled yet.")}>◉ <span>Memory</span></button>
        <button className="ai-nav" onClick={() => setNotice("External integrations are not connected yet.")}>⌘ <span>Integrations</span></button>
        <div className="ai-sidebar-bottom"><div className="ai-avatar">A</div><div><strong>Personal workspace</strong><small>Arcnoids AI</small></div></div>
      </aside>

      <section className="ai-main">
        <header className="ai-topbar"><span>Workspace <i>/</i> Assistant</span><div><span className="ai-live-dot" /> {provider || "Model connection pending"}</div></header>
        <div className="ai-chat-layout">
          <div className="ai-chat-heading">
            <div className="ai-eyebrow">YOUR PERSONAL AI OPERATOR</div>
            <h1>What’s on your mind?</h1>
            <p>Think out loud. Ask questions. Work through the things that matter.</p>
          </div>

          <div className="ai-messages">
            {messages.length === 0 ? (
              <div className="ai-empty">
                <div className="ai-empty-mark">a</div>
                <h2>How can I help?</h2>
                <p>Start with a task, a question, or an idea.</p>
                <div className="ai-starters">{starters.map((item) => <button key={item} onClick={() => void sendMessage(undefined, item)}>{item}<span>↗</span></button>)}</div>
              </div>
            ) : messages.map((message, index) => (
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
          <footer className="ai-disclaimer">Arcnoids can make mistakes. Check important information. External actions and long-term memory are not enabled yet.</footer>
        </div>
      </section>
    </main>
  );
}
