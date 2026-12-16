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
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "code">("phone");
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

  const normalizedPhone = phone.trim().startsWith("+")
    ? phone.trim().replace(/[^+\\d]/g, "")
    : `+91${phone.trim().replace(/\\D/g, "")}`;

  async function sendCode(event: FormEvent) {
    event.preventDefault();
    setError("");
    setInfo("");
    const client = getSupabase();
    if (!client) {
      setError("Phone login is not configured yet. Please try again later.");
      return;
    }
    if (normalizedPhone.length < 9 || normalizedPhone.length > 16) {
      setError("Enter a valid phone number with country code.");
      return;
    }
    setBusy(true);
    const { error: authError } = await client.auth.signInWithOtp({
      phone: normalizedPhone,
      options: { shouldCreateUser: true },
    });
    setBusy(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    setStep("code");
    setInfo(`A verification code has been sent to ${normalizedPhone} by SMS.`);
  }

  async function verifyCode(event: FormEvent) {
    event.preventDefault();
    setError("");
    const client = getSupabase();
    if (!client) return setError("Phone login is not configured yet.");
    setBusy(true);
    const { error: authError } = await client.auth.verifyOtp({
      phone: normalizedPhone,
      token: code.trim(),
      type: "sms",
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
          <h1>{step === "phone" ? "Your AI workspace awaits." : "Verify your number."}</h1>
          <p>{step === "phone"
            ? "Enter your phone number to continue. We'll send you a one-time verification code."
            : `Enter the verification code sent to ${normalizedPhone}.`}</p>
          <form onSubmit={step === "phone" ? sendCode : verifyCode}>
            {step === "phone" ? (
              <input
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+91 98765 43210"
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
                onChange={(event) => setCode(event.target.value.replace(/\\D/g, ""))}
                placeholder="Enter verification code"
                className="auth-email-input"
              />
            )}
            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? "Please wait..." : step === "phone" ? "Continue with phone" : "Verify and continue"}
            </button>
          </form>
          {info && <p role="status">{info}</p>}
          {error && <p role="alert" className="auth-error">{error}</p>}
          {step === "code" && <button className="auth-back" type="button" onClick={() => { setStep("phone"); setCode(""); setInfo(""); setError(""); }}>Change phone number</button>}
        </div>
      </section>
      <p className="auth-legal">By continuing, you agree to Arcnoids AI’s Terms and Privacy Policy.</p>
    </main>
  );
}
