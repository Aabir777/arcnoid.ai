"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export default function AuthCallbackPage() {
  const [message, setMessage] = useState("Verifying your sign-in link...");

  useEffect(() => {
    let active = true;
    async function completeSignIn() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          if (active) setMessage("This sign-in link may have expired. Please request a new one.");
          return;
        }
      }
      const { data, error } = await supabase.auth.getSession();
      if (!active) return;
      if (error || !data.session) {
        setMessage("We couldn't verify this link. Please request a new sign-in link.");
        return;
      }
      window.location.replace("/workspace");
    }
    void completeSignIn();
    return () => { active = false; };
  }, []);

  return (
    <main className="instinct-auth-page">
      <section className="instinct-auth-main">
        <div className="instinct-auth-card">
          <div className="instinct-auth-mark">a</div>
          <h1>Signing you in</h1>
          <p className="instinct-auth-description">{message}</p>
          <a className="instinct-auth-secondary" href="/sign-in">Back to sign in</a>
        </div>
      </section>
    </main>
  );
}
