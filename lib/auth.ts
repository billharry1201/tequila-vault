import { redirect } from 'next/navigation'
import { supabaseServer } from './supabase/server'

export type Profile = {
  id: string; email: string; full_name: string | null; phone: string | null
  role: 'investor' | 'admin'; status: 'pending' | 'approved' | 'revoked'
  admin_note: string | null; created_at: string; status_changed_at: string | null
}

/** Signed-in user and profile, or a redirect to /login. */
export async function requireUser() {
  const sb = await supabaseServer()
  const { data: { user } } = await sb.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await sb.from('profiles').select('*').eq('id', user.id).single<Profile>()
  if (!profile) redirect('/login')
  return { sb, user, profile }
}

/** Approved admin, or a redirect to the portal. */
export async function requireAdmin() {
  const ctx = await requireUser()
  if (ctx.profile.role !== 'admin' || ctx.profile.status !== 'approved') redirect('/portal')
  return ctx
}
