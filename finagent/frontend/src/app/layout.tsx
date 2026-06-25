import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinAgent — AI Financial Research",
  description: "Multi-agent AI financial research powered by Gemini & Groq",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg-primary text-text-primary antialiased">{children}</body>
    </html>
  );
}
