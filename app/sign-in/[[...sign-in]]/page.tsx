"use client";

import { FormEvent, useEffect, useState } from "react";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

let supabase: SupabaseClient | null = null;
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  if (!supabase) supabase = createClient(url, key);
  return supabase;
}

const APP_URL = "https://arcnoid-ai.vercel.app";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    client.auth.getSession().then(({ data }) => {
      if (data.session) window.location.replace("/workspace");
    });
    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (session) window.location.replace("/workspace");
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  async function sendLink(event: FormEvent) {
    event.preventDefault();
    setError("");
    const client = getSupabase();
    if (!client) {
      setError("Sign-in is temporarily unavailable. Please try again later.");
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    const { error: authError } = await client.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${APP_URL}/auth/callback`,
      },
    });
    setBusy(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setSent(true);
  }

  return (
    <main className="instinct-auth-page">
      <header className="instinct-auth-header">
        <a className="instinct-auth-brand" href="/">
          <span className="instinct-auth-symbol">a</span>
          <span>arcnoid</span>
        </a>
      </header>

      <section className="instinct-auth-main">
        <div className="instinct-auth-card">
          <div className="instinct-auth-mark">a</div>
          {sent ? (
            <>
              <h1>Check your email</h1>
              <p className="instinct-auth-description">
                We sent a sign-in link to <strong>{email.trim()}</strong>. Open it to continue to your workspace.
              </p>
              <button className="instinct-auth-secondary" type="button" onClick={() => setSent(false)}>
                Use a different email
              </button>
            </>
          ) : (
            <>
              <h1>Welcome to Arcnoid</h1>
              <p className="instinct-auth-description">
                Your personal AI, ready when you are.
              </p>
              <form className="instinct-auth-form" onSubmit={sendLink}>
                <label htmlFor="arcnoid-email">Email address</label>
                <input
                  id="arcnoid-email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                />
                <button className="instinct-auth-submit" type="submit" disabled={busy}>
                  {busy ? "Sending link..." : "Continue with email"}
                  {!busy && <span aria-hidden="true">→</span>}
                </button>
              </form>
              {error && <p className="instinct-auth-error" role="alert">{error}</p>}
              <div className="instinct-auth-divider"><span>PRIVATE BY DESIGN</span></div>
              <p className="instinct-auth-footnote">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </>
          )}
        </div>
      </section>
      <footer className="instinct-auth-footer">
        <span>© 2026 Arcnoid</span>
        <span>Personal intelligence, in one place.</span>
      </footer>
    </main>
  );
}
