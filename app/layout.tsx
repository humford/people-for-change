import type { Metadata } from "next";
import Link from "next/link";

import "./globals.css";

export const metadata: Metadata = {
  title: "People for Change",
  description: "Propose, debate, and vote on California ballot initiative ideas.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000")
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="page-shell">
          <header className="site-header">
            <div className="brand-lockup">
              <Link href="/" className="brand-link">
                <span className="brand-mark" aria-hidden="true">
                  CA
                </span>
                <span>
                  <strong>People for Change</strong>
                  <span className="brand-subtitle">California ballot idea lab</span>
                </span>
              </Link>
            </div>
            <nav className="site-nav">
              <Link href="/">Home</Link>
              <Link href="/submit">Submit</Link>
              <Link href="/about">About</Link>
            </nav>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
