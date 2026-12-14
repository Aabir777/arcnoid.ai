import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  const clerkConfigured = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
  );

  return (
    <main className="auth-page">
      <div className="auth-top">
        <a className="auth-brand" href="/">
          <span className="auth-brand-mark">a</span>
          arcnoids<span>.ai</span>
        </a>
      </div>
      <section className="auth-content">
        {clerkConfigured ? (
          <SignIn
            routing="path"
            path="/sign-in"
            forceRedirectUrl="/workspace"
            signUpForceRedirectUrl="/workspace"
            appearance={{
              variables: {
                colorPrimary: "#171717",
                colorBackground: "#ffffff",
                borderRadius: "10px",
                fontFamily: "Inter, Arial, sans-serif",
              },
              elements: {
                rootBox: "auth-clerk-root",
                card: "auth-clerk-card",
                headerTitle: "auth-clerk-title",
                headerSubtitle: "auth-clerk-subtitle",
                formButtonPrimary: "auth-clerk-primary",
                footer: "auth-clerk-footer",
              },
            }}
          />
        ) : (
          <div className="auth-setup">
            <h1>Sign in to Arcnoids AI</h1>
            <p>Phone sign-in is being configured. Add your Clerk API keys in Vercel to activate SMS verification.</p>
            <a href="https://dashboard.clerk.com/" target="_blank" rel="noreferrer">Open Clerk Dashboard ↗</a>
          </div>
        )}
      </section>
      <p className="auth-legal">By continuing, you agree to Arcnoids AI’s Terms and Privacy Policy.</p>
    </main>
  );
}
