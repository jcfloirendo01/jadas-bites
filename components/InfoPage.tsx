// Simple text pages (About, Contact, Privacy): server-rendered so people and agents get the full text without JavaScript.
import Link from "next/link";

export default function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="info-page">
      <Link href="/" className="info-home"><img src="/assets/logo-icon.png" alt="" width={36} height={36} />Jada&apos;s Bites</Link>
      <h1 className="display">{title}</h1>
      <div className="info-body">{children}</div>
      <nav className="info-nav" aria-label="More">
        <Link href="/">Menu</Link><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link>
      </nav>
    </main>
  );
}
