import { Logo } from './Logo'
import { Footer } from './Footer'

// Shared frame for the Terms of Use and Privacy Policy pages.
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <header className="top">
        <div className="in">
          <Logo href="/" />
          <nav>
            <a href="/">Home</a>
            <a href="/login">Investor login</a>
          </nav>
        </div>
      </header>
      <main className="legal">
        <h1>{title}</h1>
        <p className="muted small">Last updated {updated}</p>
        {children}
      </main>
      <Footer />
    </>
  )
}
