import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arcnoids — Your personal AI operator",
  description: "A personal AI agent that remembers, reasons and gets work done.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
