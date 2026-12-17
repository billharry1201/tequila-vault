import { Logo } from './Logo'
import type { Profile } from '@/lib/auth'

export function Shell({ profile, active, children }: { profile: Profile; active: 'portal' | 'admin' | 'messages' | 'settings'; children: React.ReactNode }) {
  const isAdmin = profile.role === 'admin' && profile.status === 'approved'
  const cur = (k: string) => (active === k ? { 'aria-current': 'page' as const } : {})
  return (
    <>
      <header className="top">
        <div className="in">
          <Logo href="/" />
          <nav>
            <a href="/portal" {...cur('portal')}>Portal</a>
            {isAdmin && <a href="/admin" {...cur('admin')}>Investors</a>}
            {isAdmin && <a href="/admin/messages" {...cur('messages')}>Messages</a>}
            {isAdmin && <a href="/admin/settings" {...cur('settings')}>Settings</a>}
            <form action="/auth/signout" method="post" className="inline">
              <button className="btn line sm">Sign out</button>
            </form>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </>
  )
}
