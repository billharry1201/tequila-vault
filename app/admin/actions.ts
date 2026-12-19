'use server'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'
import { sendEmail, templates } from '@/lib/email'

const str = (f: FormData, k: string) => { const v = String(f.get(k) ?? '').trim(); return v || null }
const num = (f: FormData, k: string) => { const v = str(f, k); return v == null ? null : Number(v.replace(/[$,]/g, '')) }
const done = (id?: string) => { revalidatePath('/admin'); if (id) revalidatePath(`/admin/investors/${id}`); revalidatePath('/portal') }

export async function setStatus(f: FormData) {
  const { sb, user } = await requireAdmin()
  const id = str(f, 'id')!, status = str(f, 'status')!
  if (!['pending', 'approved', 'revoked'].includes(status)) throw new Error('Bad status')
  if (id === user.id && status !== 'approved') throw new Error('You cannot revoke your own access.')
  const { data: before } = await sb.from('profiles').select('email,full_name,status').eq('id', id).single()
  const { error } = await sb.from('profiles').update({ status, status_changed_at: new Date().toISOString() }).eq('id', id)
  if (error) throw new Error(error.message)
  // Tell the investor: approved, denied (was pending) or access paused (was approved).
  if (before?.email && before.status !== status) {
    const t = status === 'approved' ? templates.approved
      : status === 'revoked' ? (before.status === 'pending' ? templates.denied : templates.revoked) : null
    if (t) await sendEmail(before.email, t(before.full_name))
  }
  done(id)
}

export async function setRole(f: FormData) {
  const { sb, user } = await requireAdmin()
  const id = str(f, 'id')!, role = str(f, 'role')!
  if (!['investor', 'admin'].includes(role)) throw new Error('Bad role')
  if (id === user.id) throw new Error('You cannot change your own role.')
  const { error } = await sb.from('profiles').update({ role }).eq('id', id)
  if (error) throw new Error(error.message)
  done(id)
}

export async function saveNote(f: FormData) {
  const { sb } = await requireAdmin()
  const id = str(f, 'id')!
  const { error } = await sb.from('profiles').update({ admin_note: str(f, 'admin_note') }).eq('id', id)
  if (error) throw new Error(error.message)
  done(id)
}

export async function addHolding(f: FormData) {
  const { sb } = await requireAdmin()
  const investor_id = str(f, 'investor_id')!
  const { error } = await sb.from('holdings').insert({
    investor_id, lot_label: str(f, 'lot_label') ?? 'Lot', barrel_numbers: str(f, 'barrel_numbers'),
    barrels: num(f, 'barrels') ?? 20, liters_per_barrel: num(f, 'liters_per_barrel') ?? 200,
    fill_date: str(f, 'fill_date'), amount_paid: num(f, 'amount_paid'), notes: str(f, 'notes'),
  })
  if (error) throw new Error(error.message)
  done(investor_id)
}

export async function addPayment(f: FormData) {
  const { sb } = await requireAdmin()
  const investor_id = str(f, 'investor_id')!
  const { data: pay, error } = await sb.from('payments').insert({
    investor_id, amount: num(f, 'amount'), method: str(f, 'method') ?? 'wire',
    received_on: str(f, 'received_on') ?? undefined, reference: str(f, 'reference'), notes: str(f, 'notes'),
  }).select('id').single()
  if (error) throw new Error(error.message)
  const file = f.get('file')
  if (file instanceof File && file.size > 0) await storeDoc(sb, investor_id, file, 'receipt', `Receipt · ${str(f, 'reference') ?? 'payment'}`, pay.id)
  done(investor_id)
}

export async function uploadDocument(f: FormData) {
  const { sb } = await requireAdmin()
  const investor_id = str(f, 'investor_id')!
  const file = f.get('file')
  if (!(file instanceof File) || !file.size) throw new Error('Choose a file to upload.')
  await storeDoc(sb, investor_id, file, str(f, 'kind') ?? 'other', str(f, 'title') ?? file.name, null)
  done(investor_id)
}

async function storeDoc(sb: Awaited<ReturnType<typeof requireAdmin>>['sb'], investor_id: string, file: File, kind: string, title: string, payment_id: string | null) {
  const safe = file.name.replace(/[^\w.\-]+/g, '_').slice(-80)
  const path = `${investor_id}/${Date.now()}-${safe}`
  const up = await sb.storage.from('documents').upload(path, file, { contentType: file.type || 'application/octet-stream' })
  if (up.error) throw new Error(up.error.message)
  const { error } = await sb.from('documents').insert({ investor_id, kind, title, storage_path: path, payment_id })
  if (error) { await sb.storage.from('documents').remove([path]); throw new Error(error.message) }
}

export async function deleteRow(f: FormData) {
  const { sb } = await requireAdmin()
  const table = str(f, 'table')!, id = str(f, 'id')!, investor_id = str(f, 'investor_id')!
  if (!['holdings', 'payments', 'documents'].includes(table)) throw new Error('Bad table')
  if (table === 'documents') {
    const { data } = await sb.from('documents').select('storage_path').eq('id', id).single()
    if (data) await sb.storage.from('documents').remove([data.storage_path])
  }
  const { error } = await sb.from(table).delete().eq('id', id)
  if (error) throw new Error(error.message)
  done(investor_id)
}

export async function saveSettings(f: FormData) {
  const { sb } = await requireAdmin()
  const keys = ['price_per_liter', 'liters_per_barrel', 'barrels_per_lot', 'hold_months', 'exit_low', 'exit_high', 'evaporation_pct', 'lots_available']
  const row: Record<string, number | string> = { updated_at: new Date().toISOString() }
  for (const k of keys) { const v = num(f, k); if (v == null || Number.isNaN(v) || v < 0) throw new Error(`Check the value for ${k}.`); row[k] = v }
  const { error } = await sb.from('settings').update(row).eq('id', 1)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/settings'); revalidatePath('/portal')
}

export async function setMessageHandled(f: FormData) {
  const { sb } = await requireAdmin()
  const { error } = await sb.from('contact_messages').update({ handled: str(f, 'handled') === 'true' }).eq('id', str(f, 'id')!)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/messages')
}

export async function deleteMessage(f: FormData) {
  const { sb } = await requireAdmin()
  const { error } = await sb.from('contact_messages').delete().eq('id', str(f, 'id')!)
  if (error) throw new Error(error.message)
  revalidatePath('/admin/messages')
}
