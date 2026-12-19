import { Logo } from './Logo'
import { Footer } from './Footer'
import type { Profile } from '@/lib/auth'

export function Shell({ profile, active, children }: { profile: Profile; active: 'portal' | 'admin' | 'messages' | 'settings' | 'account'; children: React.ReactNode }) {
  const isAdmin = profile.role === 'admin' && profile.status === 'approved'
  const cur = (k: string) => (active === k ? { 'aria-current': 'page' as const } : {})
  const links = (
    <>
      <a href="/portal" {...cur('portal')}>Portal</a>
      {isAdmin && <a href="/admin" {...cur('admin')}>Investors</a>}
      {isAdmin && <a href="/admin/messages" {...cur('messages')}>Messages</a>}
      {isAdmin && <a href="/admin/settings" {...cur('settings')}>Settings</a>}
      <a href="/account" {...cur('account')}>Account</a>
      <form action="/auth/signout" method="post" className="inline">
        <button className="btn line sm">Sign out</button>
      </form>
    </>
  )
  return (
    <>
      <header className="top">
        <div className="in">
          <Logo href="/" />
          <nav className="desk">{links}</nav>
          <details className="menu">
            <summary aria-label="Menu"><span /><span /><span /></summary>
            <nav>{links}</nav>
          </details>
        </div>
      </header>
      <main>{children}</main>
      <Footer />
    </>
  )
}
