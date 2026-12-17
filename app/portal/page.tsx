import { requireUser } from '@/lib/auth'
import { Shell } from '../components/Shell'
import { usd, day, stage, litersAtExit, type Settings } from '@/lib/format'

export const metadata = { title: 'Your portfolio' }
export const dynamic = 'force-dynamic'

const KIND: Record<string, string> = { receipt: 'Receipt', bill_of_sale: 'Bill of sale', report: 'Quarterly report', other: 'Document' }

export default async function Portal() {
  const { sb, profile } = await requireUser()

  if (profile.status !== 'approved') {
    const pending = profile.status === 'pending'
    return (
      <Shell profile={profile} active="portal">
        <div className="state card">
          <span className={`tag ${profile.status}`}>{pending ? 'Under review' : 'Access paused'}</span>
          <h1>{pending ? 'Thanks, we have your request.' : 'Your portal access is paused.'}</h1>
          <p className="muted">{pending
            ? 'Our team reviews every new investor. We will reach out to schedule a phone or video call, and your portal opens once your account is approved.'
            : 'Please contact our team if you think this is a mistake.'}</p>
          <p className="small muted" style={{ marginTop: 18 }}>Questions? Email <a href="mailto:info@tequilavaultmember.com">info@tequilavaultmember.com</a></p>
        </div>
      </Shell>
    )
  }

  const [{ data: holdings }, { data: payments }, { data: docs }, { data: s }] = await Promise.all([
    sb.from('holdings').select('*').eq('investor_id', profile.id).order('fill_date', { ascending: true }),
    sb.from('payments').select('*').eq('investor_id', profile.id).order('received_on', { ascending: false }),
    sb.from('documents').select('*').eq('investor_id', profile.id).order('created_at', { ascending: false }),
    sb.from('settings').select('*').eq('id', 1).single<Settings>(),
  ])

  const paths = (docs ?? []).map(d => d.storage_path)
  const signed = paths.length ? (await sb.storage.from('documents').createSignedUrls(paths, 3600)).data ?? [] : []
  const urlFor = (p: string) => signed.find(x => x.path === p)?.signedUrl

  const barrels = (holdings ?? []).reduce((a, h) => a + h.barrels, 0)
  const paid = (payments ?? []).reduce((a, p) => a + Number(p.amount), 0)
  const exitLiters = s ? (holdings ?? []).reduce((a, h) => a + h.barrels * litersAtExit(s, Number(h.liters_per_barrel)), 0) : 0

  return (
    <Shell profile={profile} active="portal">
      <p className="muted">Welcome back{profile.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</p>
      <h1>Your portfolio</h1>

      <div className="kpis">
        <div><small>Barrels owned</small><b>{barrels}</b></div>
        <div><small>Paid in</small><b>{usd(paid)}</b></div>
        <div><small>Projected at exit</small><b>{s && barrels ? `${usd(exitLiters * s.exit_low)}–${usd(exitLiters * s.exit_high)}` : '—'}</b></div>
      </div>
      {s && barrels > 0 && <p className="small muted">Projection at ${s.exit_low}–{s.exit_high}/L on about {Math.round(litersAtExit(s))} L per barrel after {s.hold_months} months. Projections, not guarantees.</p>}

      <section className="sec">
        <h2>Your barrels</h2>
        <div className="card scroll">
          {holdings?.length ? (
            <table>
              <thead><tr><th>Lot</th><th>Barrel numbers</th><th className="num">Barrels</th><th>Filled</th><th>Stage</th></tr></thead>
              <tbody>{holdings.map(h => { const st = stage(h.fill_date); return (
                <tr key={h.id}><td>{h.lot_label}</td><td>{h.barrel_numbers || '—'}</td><td className="num">{h.barrels}</td><td>{day(h.fill_date)}</td>
                  <td>{h.fill_date ? `${st.name} · month ${st.months}` : st.name}</td></tr>) })}</tbody>
            </table>
          ) : <p className="muted">Your barrels will appear here once they are assigned to you.</p>}
        </div>
      </section>

      <section className="sec">
        <h2>Payment history</h2>
        <div className="card scroll">
          {payments?.length ? (
            <table>
              <thead><tr><th>Date</th><th>Method</th><th>Reference</th><th className="num">Amount</th></tr></thead>
              <tbody>{payments.map(p => (
                <tr key={p.id}><td>{day(p.received_on)}</td><td>{p.method === 'ach' ? 'ACH' : p.method === 'wire' ? 'Wire' : 'Other'}</td><td>{p.reference || '—'}</td><td className="num">{usd(p.amount)}</td></tr>))}</tbody>
            </table>
          ) : <p className="muted">No payments recorded yet. Payments are made by wire or ACH, and we record them here when they arrive.</p>}
        </div>
      </section>

      <section className="sec">
        <h2>Receipts and documents</h2>
        <div className="card scroll">
          {docs?.length ? (
            <table>
              <thead><tr><th>Document</th><th>Type</th><th>Added</th><th></th></tr></thead>
              <tbody>{docs.map(d => { const u = urlFor(d.storage_path); return (
                <tr key={d.id}><td>{d.title}</td><td>{KIND[d.kind] ?? 'Document'}</td><td>{day(d.created_at)}</td>
                  <td className="num">{u ? <a className="btn line sm" href={u} target="_blank" rel="noopener">Open</a> : '—'}</td></tr>) })}</tbody>
            </table>
          ) : <p className="muted">Receipts, bills of sale and quarterly reports will appear here.</p>}
        </div>
      </section>
    </Shell>
  )
}
