'use client'
import { useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/client'

export function ForgotForm() {
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [err, setErr] = useState('')

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true); setErr('')
    const email = String(new FormData(e.currentTarget).get('email')).trim()
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/account?reset=1` })
    setBusy(false)
    if (error) { setErr(error.message); return }
    setSent(true)
  }

  if (sent) return <div className="msg ok">If there's an account for that email, a link to reset your password is on its way. Check your inbox.</div>
  return (
    <form className="f" onSubmit={submit}>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      {err && <div className="msg err" role="alert">{err}</div>}
      <button className="btn gold" disabled={busy}>{busy ? 'One moment…' : 'Send reset link'}</button>
    </form>
  )
}
