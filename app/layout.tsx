import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arcnoids — Your personal AI operator",
  description: "A personal AI agent that remembers, reasons and gets work done.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const app = <>{children}</>;

  return (
    <html lang="en">
      <body>
        {process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY
          ? <ClerkProvider>{app}</ClerkProvider>
          : app}
      </body>
    </html>
  );
}
