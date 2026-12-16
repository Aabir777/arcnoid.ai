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

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    const client = getSupabase();
    if (!client) return;
    client.auth.getSession().then(({ data }) => {
      if (data.session) window.location.replace("/workspace");
    });
  }, []);

  async function sendCode(event: FormEvent) {
    event.preventDefault();
    setError("");
    setInfo("");
    const client = getSupabase();
    if (!client) {
      setError("Email login is not configured yet. Please try again later.");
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
        // Keep any email action links on the deployed app, never localhost.
        emailRedirectTo: `${window.location.origin}/sign-in`,
      },
    });
    setBusy(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setStep("code");
    setInfo(`A sign-in code has been sent to ${normalizedEmail}.`);
  }

  async function verifyCode(event: FormEvent) {
    event.preventDefault();
    setError("");
    const client = getSupabase();
    if (!client) return setError("Email login is not configured yet.");
    setBusy(true);
    const { error: authError } = await client.auth.verifyOtp({
      email: email.trim().toLowerCase(),
      token: code.trim(),
      type: "email",
    });
    setBusy(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    window.location.replace("/workspace");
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
          <h1>{step === "email" ? "Your AI workspace awaits." : "Check your inbox."}</h1>
          <p>{step === "email"
            ? "Enter your email address to continue. We'll send you a one-time sign-in code."
            : `Enter the verification code sent to ${email.trim().toLowerCase()}.`}</p>
          <form onSubmit={step === "email" ? sendCode : verifyCode}>
            {step === "email" ? (
              <input
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="auth-email-input"
              />
            ) : (
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                minLength={6}
                maxLength={8}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                placeholder="Enter verification code"
                className="auth-email-input"
              />
            )}
            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? "Please wait..." : step === "email" ? "Continue with email" : "Verify and continue"}
            </button>
          </form>
          {info && <p role="status">{info}</p>}
          {error && <p role="alert" className="auth-error">{error}</p>}
          {step === "code" && <button className="auth-back" type="button" onClick={() => { setStep("email"); setCode(""); setInfo(""); setError(""); }}>Change email address</button>}
        </div>
      </section>
      <p className="auth-legal">By continuing, you agree to Arcnoids AI’s Terms and Privacy Policy.</p>
    </main>
  );
}
