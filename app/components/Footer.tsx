// Site-wide footer with the legal links. Used on the portal, admin,
// login, signup and legal pages. The landing page (public/landing.html)
// has the same links in its own footer.
export function Footer() {
  return (
    <footer className="foot">
      <div className="in">
        <nav aria-label="Legal">
          <a href="/">Home</a>
          <a href="/terms">Terms of Use</a>
          <a href="/privacy">Privacy Policy</a>
          <a href="mailto:info@tequilavaultmember.com">Contact</a>
        </nav>
        <p>© {new Date().getFullYear()} House of Brands, LLC. All rights reserved. Must be 21 or older. Please enjoy responsibly.</p>
      </div>
    </footer>
  )
}
