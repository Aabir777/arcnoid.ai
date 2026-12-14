"use client";

import Link from "next/link";

export default function Home() {
  return (
    <main className="instinct-home">
      <header className="instinct-nav">
        <Link className="instinct-brand" href="/">
          <span className="instinct-mark">a</span>
          <span>arcnoids<span className="instinct-ai">.ai</span></span>
        </Link>
        <Link className="instinct-signin" href="/workspace">Workspace <span>↗</span></Link>
      </header>

      <section className="instinct-hero">
        <div className="instinct-kicker"><span /> A PERSONAL AI AGENT</div>
        <h1>Your life,<br /><em>with a little more help.</em></h1>
        <p>
          Arcnoids is your personal AI agent. Tell it what you need, give it
          context, and let it help handle the work across your digital life.
        </p>
        <Link className="instinct-cta" href="/workspace">Explore the workspace <span>↗</span></Link>
        <div className="instinct-footnote">A new way to get things done. Coming soon.</div>
      </section>

      <footer className="instinct-footer">
        <span>ARCNOIDS AI</span>
        <span>BUILT FOR EVERYDAY LIFE</span>
      </footer>
    </main>
  );
}
