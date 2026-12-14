import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="auth-page">
      <div className="auth-top">
        <a className="auth-brand" href="/">
          <span className="auth-brand-mark">a</span>
          arcnoids<span>.ai</span>
        </a>
      </div>
      <section className="auth-content">
        <SignIn
          routing="path"
          path="/sign-in"
          forceRedirectUrl="/workspace"
          signUpForceRedirectUrl="/workspace"
          appearance={{
            layout: {
              socialButtonsPlacement: "bottom",
              showOptionalFields: false,
            },
            variables: {
              colorPrimary: "#171717",
              colorText: "#171717",
              colorTextSecondary: "#777772",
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
      </section>
      <p className="auth-legal">By continuing, you agree to Arcnoids AI’s Terms and Privacy Policy.</p>
    </main>
  );
}
