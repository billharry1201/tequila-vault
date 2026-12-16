'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase/client'

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true); setErr('')
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email')).trim(), password = String(f.get('password'))
    const sb = supabaseBrowser()
    if (mode === 'login') {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      if (error) { setErr(error.message); setBusy(false); return }
      router.replace('/portal'); router.refresh()
      return
    }
    const site = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin
    const { data, error } = await sb.auth.signUp({
      email, password,
      options: {
        emailRedirectTo: `${site}/auth/confirm`,
        data: { full_name: String(f.get('full_name')).trim(), phone: String(f.get('phone')).trim() },
      },
    })
    if (error) { setErr(error.message); setBusy(false); return }
    if (data.session) { router.replace('/portal'); router.refresh(); return }
    setSent(true); setBusy(false)
  }

  if (sent) return (
    <div className="msg ok">Check your email to confirm your address. After that, our team will review your request and reach out to schedule a call.</div>
  )

  return (
    <form className="f" onSubmit={submit}>
      {mode === 'signup' && <>
        <label>Full name<input name="full_name" autoComplete="name" required /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" /></label>
      </>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" minLength={8} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
      {err && <div className="msg err" role="alert">{err}</div>}
      <button className="btn gold" disabled={busy}>{busy ? 'One moment…' : mode === 'login' ? 'Log in' : 'Request access'}</button>
    </form>
  )
}
