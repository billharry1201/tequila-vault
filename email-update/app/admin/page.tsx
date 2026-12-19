import { requireAdmin, type Profile } from '@/lib/auth'
import { Shell } from '../components/Shell'
import { usd, day } from '@/lib/format'
import { setStatus } from './actions'

export const metadata = { title: 'Investors' }
export const dynamic = 'force-dynamic'

const TABS = [['all', 'All'], ['pending', 'Waiting for approval'], ['approved', 'Approved'], ['revoked', 'Revoked']] as const

export default async function Admin({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const { sb, profile, user } = await requireAdmin()
  const { status = 'all', q = '' } = await searchParams

  const [{ data: people }, { data: holdings }, { data: payments }] = await Promise.all([
    sb.from('profiles').select('*').order('created_at', { ascending: false }).returns<Profile[]>(),
    sb.from('holdings').select('investor_id,barrels'),
    sb.from('payments').select('investor_id,amount'),
  ])
  const all = people ?? []
  const count = (s: string) => (s === 'all' ? all.length : all.filter(p => p.status === s).length)
  const needle = q.toLowerCase()
  const list = all.filter(p => (status === 'all' || p.status === status) &&
    (!needle || `${p.full_name ?? ''} ${p.email} ${p.phone ?? ''}`.toLowerCase().includes(needle)))
  const barrels = (id: string) => (holdings ?? []).filter(h => h.investor_id === id).reduce((a, h) => a + h.barrels, 0)
  const paid = (id: string) => (payments ?? []).filter(p => p.investor_id === id).reduce((a, p) => a + Number(p.amount), 0)
  const totalPaid = (payments ?? []).reduce((a, p) => a + Number(p.amount), 0)
  const totalBarrels = (holdings ?? []).reduce((a, h) => a + h.barrels, 0)

  return (
    <Shell profile={profile} active="admin">
      <div className="row"><h1>Investors</h1>
        <form className="f" style={{ display: 'flex', gap: 8 }}>
          <input type="hidden" name="status" value={status} />
          <input name="q" defaultValue={q} placeholder="Search name, email or phone" aria-label="Search investors" style={{ minWidth: 240 }} />
          <button className="btn sm">Search</button>
        </form>
      </div>

      <div className="kpis">
        <div><small>Waiting for approval</small><b>{count('pending')}</b></div>
        <div><small>Approved investors</small><b>{count('approved')}</b></div>
        <div><small>Barrels assigned</small><b>{totalBarrels}</b></div>
        <div><small>Payments recorded</small><b>{usd(totalPaid)}</b></div>
      </div>

      <nav className="tabs" aria-label="Filter by status">
        {TABS.map(([k, label]) => (
          <a key={k} href={`/admin?status=${k}`} {...(status === k ? { 'aria-current': 'page' as const } : {})}>{k === 'pending' ? <><span className="long">{label}</span><span className="short">Pending</span></> : label} · {count(k)}</a>
        ))}
      </nav>

      <div className="card scroll">
        {list.length ? (
          <table>
            <thead><tr><th>Investor</th><th>Status</th><th>Joined</th><th className="num">Barrels</th><th className="num">Paid</th><th className="num">Access</th></tr></thead>
            <tbody>{list.map(p => (
              <tr key={p.id}>
                <td><a href={`/admin/investors/${p.id}`}><b>{p.full_name || p.email}</b></a>
                  <div className="small muted">{p.email}{p.phone ? ` · ${p.phone}` : ''}{p.role === 'admin' ? ' · Admin' : ''}</div></td>
                <td><span className={`tag ${p.status}`}>{p.status === 'pending' ? 'Pending' : p.status === 'approved' ? 'Approved' : 'Revoked'}</span></td>
                <td>{day(p.created_at)}</td>
                <td className="num">{barrels(p.id)}</td>
                <td className="num">{usd(paid(p.id))}</td>
                <td className="num">
                  {p.id !== user.id && (
                    <form action={setStatus} className="inline">
                      <input type="hidden" name="id" value={p.id} />
                      {p.status === 'approved'
                        ? <button name="status" value="revoked" className="btn line sm">Revoke</button>
                        : <button name="status" value="approved" className="btn gold sm">Approve</button>}
                      {p.status === 'pending' && <>{' '}<button name="status" value="revoked" className="btn line sm">Deny</button></>}
                    </form>
                  )}
                </td>
              </tr>))}</tbody>
          </table>
        ) : <p className="muted">No investors here yet.</p>}
      </div>
    </Shell>
  )
}
