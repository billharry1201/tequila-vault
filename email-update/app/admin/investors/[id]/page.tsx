import { notFound } from 'next/navigation'
import { requireAdmin, type Profile } from '@/lib/auth'
import { Shell } from '../../../components/Shell'
import { usd, day, stage } from '@/lib/format'
import { setStatus, setRole, saveNote, addHolding, addPayment, uploadDocument, deleteRow } from '../../actions'

export const metadata = { title: 'Investor' }
export const dynamic = 'force-dynamic'

const KIND: Record<string, string> = { receipt: 'Receipt', bill_of_sale: 'Bill of sale', report: 'Quarterly report', other: 'Other' }

function Del({ table, id, investor }: { table: string; id: string; investor: string }) {
  return (
    <form action={deleteRow} className="inline">
      <input type="hidden" name="table" value={table} /><input type="hidden" name="id" value={id} /><input type="hidden" name="investor_id" value={investor} />
      <button className="btn line sm" aria-label="Delete">Delete</button>
    </form>
  )
}

export default async function Investor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { sb, profile: me, user } = await requireAdmin()
  const { data: p } = await sb.from('profiles').select('*').eq('id', id).single<Profile>()
  if (!p) notFound()

  const [{ data: holdings }, { data: payments }, { data: docs }] = await Promise.all([
    sb.from('holdings').select('*').eq('investor_id', id).order('fill_date'),
    sb.from('payments').select('*').eq('investor_id', id).order('received_on', { ascending: false }),
    sb.from('documents').select('*').eq('investor_id', id).order('created_at', { ascending: false }),
  ])
  const paths = (docs ?? []).map(d => d.storage_path)
  const signed = paths.length ? (await sb.storage.from('documents').createSignedUrls(paths, 3600)).data ?? [] : []
  const urlFor = (s: string) => signed.find(x => x.path === s)?.signedUrl
  const today = new Date().toLocaleDateString('en-CA')
  const self = p.id === user.id

  return (
    <Shell profile={me} active="admin">
      <p className="small"><a href="/admin">← All investors</a></p>
      <div className="row" style={{ marginTop: 10 }}>
        <div>
          <h1>{p.full_name || p.email}</h1>
          <p className="muted">{p.email}{p.phone ? ` · ${p.phone}` : ''} · joined {day(p.created_at)}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <span className={`tag ${p.status}`}>{p.status}</span>
          {!self && <form action={setStatus} className="inline"><input type="hidden" name="id" value={p.id} />
            {p.status !== 'approved' && <button name="status" value="approved" className="btn gold sm">Approve</button>}{' '}
            {p.status !== 'revoked' && <button name="status" value="revoked" className="btn danger sm">{p.status === 'pending' ? 'Deny' : 'Revoke access'}</button>}
          </form>}
          {!self && <form action={setRole} className="inline"><input type="hidden" name="id" value={p.id} />
            <button name="role" value={p.role === 'admin' ? 'investor' : 'admin'} className="btn line sm">{p.role === 'admin' ? 'Remove admin' : 'Make admin'}</button>
          </form>}
        </div>
      </div>

      <div className="two sec">
        <div className="card">
          <div className="row"><h2>Barrels</h2></div>
          <div className="scroll">
            {holdings?.length ? (
              <table className="tight"><thead><tr><th>Lot</th><th>Barrel numbers</th><th className="num">Barrels</th><th>Filled</th><th>Stage</th><th></th></tr></thead>
                <tbody>{holdings.map(h => { const s = stage(h.fill_date); return (
                  <tr key={h.id}><td>{h.lot_label}</td><td>{h.barrel_numbers || '—'}</td><td className="num">{h.barrels}</td><td>{day(h.fill_date)}</td><td>{h.fill_date ? `${s.name} · mo ${s.months}` : '—'}</td>
                    <td className="num"><Del table="holdings" id={h.id} investor={p.id} /></td></tr>) })}</tbody></table>
            ) : <p className="muted" style={{ margin: '10px 0' }}>No barrels assigned yet.</p>}
          </div>
          <details className="add" style={{ marginTop: 16 }}><summary className="btn sm">Add barrels</summary>
            <form action={addHolding} className="f"><input type="hidden" name="investor_id" value={p.id} />
              <div className="cols">
                <label>Lot<input name="lot_label" placeholder="Lot 07" required /></label>
                <label>Barrel numbers<input name="barrel_numbers" placeholder="121–140" /></label>
                <label>Barrels<input name="barrels" type="number" min="1" defaultValue={20} required /></label>
                <label>Liters per barrel<input name="liters_per_barrel" type="number" step="0.1" defaultValue={200} /></label>
                <label>Fill date<input name="fill_date" type="date" /></label>
                <label>Price paid<input name="amount_paid" inputMode="decimal" placeholder="80000" /></label>
              </div>
              <label>Notes<input name="notes" /></label>
              <button className="btn gold">Save barrels</button>
            </form>
          </details>
        </div>

        <div className="card">
          <h2>Admin note</h2>
          <p className="small muted" style={{ margin: '6px 0 12px' }}>Only admins see this.</p>
          <form action={saveNote} className="f"><input type="hidden" name="id" value={p.id} />
            <textarea name="admin_note" defaultValue={p.admin_note ?? ''} aria-label="Admin note" />
            <button className="btn sm">Save note</button>
          </form>
        </div>
      </div>

      <div className="two sec">
        <div className="card">
          <h2>Payments</h2>
          <div className="scroll">
            {payments?.length ? (
              <table><thead><tr><th>Date</th><th>Method</th><th>Reference</th><th className="num">Amount</th><th></th></tr></thead>
                <tbody>{payments.map(x => (
                  <tr key={x.id}><td>{day(x.received_on)}</td><td>{x.method.toUpperCase()}</td><td>{x.reference || '—'}</td><td className="num">{usd(x.amount)}</td>
                    <td className="num"><Del table="payments" id={x.id} investor={p.id} /></td></tr>))}</tbody></table>
            ) : <p className="muted" style={{ margin: '10px 0' }}>No payments recorded.</p>}
          </div>
          <details className="add" style={{ marginTop: 16 }}><summary className="btn sm">Record a payment</summary>
            <form action={addPayment} className="f"><input type="hidden" name="investor_id" value={p.id} />
              <div className="cols">
                <label>Amount<input name="amount" inputMode="decimal" placeholder="80000" required /></label>
                <label>Method<select name="method" defaultValue="wire"><option value="wire">Wire</option><option value="ach">ACH</option><option value="other">Other</option></select></label>
                <label>Received on<input name="received_on" type="date" defaultValue={today} required /></label>
                <label>Reference<input name="reference" placeholder="Bank reference" /></label>
              </div>
              <label>Receipt (optional)<input name="file" type="file" accept=".pdf,image/*" /></label>
              <label>Notes<input name="notes" /></label>
              <button className="btn gold">Save payment</button>
            </form>
          </details>
        </div>

        <div className="card">
          <h2>Documents</h2>
          {docs?.length ? (
            <div className="scroll"><table><tbody>{docs.map(d => { const u = urlFor(d.storage_path); return (
              <tr key={d.id}><td>{u ? <a href={u} target="_blank" rel="noopener">{d.title}</a> : d.title}<div className="small muted">{KIND[d.kind]} · {day(d.created_at)}</div></td>
                <td className="num"><Del table="documents" id={d.id} investor={p.id} /></td></tr>) })}</tbody></table></div>
          ) : <p className="muted" style={{ margin: '10px 0' }}>No documents yet.</p>}
          <details className="add" style={{ marginTop: 16 }}><summary className="btn sm">Upload a document</summary>
            <form action={uploadDocument} className="f"><input type="hidden" name="investor_id" value={p.id} />
              <label>Type<select name="kind" defaultValue="receipt">{Object.entries(KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <label>Title<input name="title" placeholder="Q4 2026 gauging report" /></label>
              <label>File<input name="file" type="file" accept=".pdf,image/*" required /></label>
              <button className="btn gold">Upload</button>
            </form>
          </details>
        </div>
      </div>
    </Shell>
  )
}
