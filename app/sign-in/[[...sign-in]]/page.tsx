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
  const [info, setInfo] = useState("");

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
    setInfo("");
    const client = getSupabase();
    if (!client) {
      setError("Email login is not configured yet. Please try again later.");
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\\S+@\\S+\\.\\S+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    const { error: authError } = await client.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${APP_URL}/sign-in`,
      },
    });
    setBusy(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setSent(true);
    setInfo(`A secure sign-in link has been sent to ${normalizedEmail}. Open that email on this device to finish signing in.`);
  }

  return (
    <main className="auth-page">
      <div className="auth-top">
        <a className="auth-brand" href="/">
          <span className="auth-brand-mark">a</span>
          arcnoids<span>.ai</span>
        </a>
      </div>
      <section className="auth-content">
        <div className="auth-setup">
          <h1>{sent ? "Check your inbox." : "Your AI workspace awaits."}</h1>
          <p>{sent
            ? "Use the secure sign-in link in your email. You don't need to enter a code."
            : "Enter your email address and we'll send you a secure one-time sign-in link."}</p>
          <form onSubmit={sendLink}>
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              value={email}
              onChange={(event) => { setEmail(event.target.value); setSent(false); setInfo(""); }}
              placeholder="you@example.com"
              className="auth-email-input"
            />
            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? "Sending link..." : sent ? "Send another link" : "Continue with email"}
            </button>
          </form>
          {info && <p role="status">{info}</p>}
          {error && <p role="alert" className="auth-error">{error}</p>}
        </div>
      </section>
      <p className="auth-legal">By continuing, you agree to Arcnoids AI’s Terms and Privacy Policy.</p>
    </main>
  );
}
