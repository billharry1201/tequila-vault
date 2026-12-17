import { requireAdmin } from '@/lib/auth'
import { Shell } from '../../components/Shell'
import { day } from '@/lib/format'
import { setMessageHandled, deleteMessage } from '../actions'

export const metadata = { title: 'Messages' }
export const dynamic = 'force-dynamic'

type Msg = { id: string; name: string; email: string; phone: string | null; message: string; handled: boolean; created_at: string }

export default async function Messages({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const { sb, profile } = await requireAdmin()
  const { show = 'open' } = await searchParams
  const { data } = await sb.from('contact_messages').select('*').order('created_at', { ascending: false }).returns<Msg[]>()
  const all = data ?? []
  const open = all.filter(m => !m.handled)
  const list = show === 'all' ? all : open

  return (
    <Shell profile={profile} active="messages">
      <div className="row"><h1>Messages</h1></div>
      <p className="muted">Sent from the contact form on the home page.</p>
      <nav className="tabs" aria-label="Filter messages">
        <a href="/admin/messages?show=open" {...(show !== 'all' ? { 'aria-current': 'page' as const } : {})}>New · {open.length}</a>
        <a href="/admin/messages?show=all" {...(show === 'all' ? { 'aria-current': 'page' as const } : {})}>All · {all.length}</a>
      </nav>
      {list.length ? list.map(m => (
        <div key={m.id} className="card" style={{ marginBottom: 14, opacity: m.handled ? 0.7 : 1 }}>
          <div className="row">
            <div>
              <b>{m.name}</b>
              <div className="small muted"><a href={`mailto:${m.email}`}>{m.email}</a>{m.phone ? ` · ${m.phone}` : ''} · {day(m.created_at)}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <form action={setMessageHandled} className="inline">
                <input type="hidden" name="id" value={m.id} />
                <button name="handled" value={m.handled ? 'false' : 'true'} className={`btn sm ${m.handled ? 'line' : 'gold'}`}>{m.handled ? 'Mark as new' : 'Mark handled'}</button>
              </form>
              <form action={deleteMessage} className="inline">
                <input type="hidden" name="id" value={m.id} />
                <button className="btn line sm">Delete</button>
              </form>
            </div>
          </div>
          <p style={{ whiteSpace: 'pre-wrap', marginTop: 12 }}>{m.message}</p>
        </div>
      )) : <div className="card"><p className="muted">{show === 'all' ? 'No messages yet.' : 'No new messages.'}</p></div>}
    </Shell>
  )
}
