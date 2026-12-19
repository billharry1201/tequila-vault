'use client'
import { useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/client'

type State = { busy: boolean; ok: string; err: string }
const idle: State = { busy: false, ok: '', err: '' }

export function AccountForms({ email, reset }: { email: string; reset: boolean }) {
  const [pw, setPw] = useState<State>(idle)
  const [em, setEm] = useState<State>(idle)

  async function changePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget, f = new FormData(form)
    const a = String(f.get('password')), b = String(f.get('confirm'))
    if (a !== b) { setPw({ ...idle, err: "The two passwords don't match." }); return }
    setPw({ ...idle, busy: true })
    const { error } = await supabaseBrowser().auth.updateUser({ password: a })
    if (error) { setPw({ ...idle, err: error.message }); return }
    form.reset(); setPw({ ...idle, ok: 'Your password has been updated.' })
  }

  async function changeEmail(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const next = String(new FormData(form).get('email')).trim()
    if (next.toLowerCase() === email.toLowerCase()) { setEm({ ...idle, err: 'That is already your email.' }); return }
    setEm({ ...idle, busy: true })
    const { error } = await supabaseBrowser().auth.updateUser({ email: next }, { emailRedirectTo: `${window.location.origin}/account?email=changed` })
    if (error) { setEm({ ...idle, err: error.message }); return }
    form.reset(); setEm({ ...idle, ok: `Check ${next} for a link to confirm the change. Your email stays the same until you confirm.` })
  }

  return (
    <div className="two sec">
      <div className="card">
        <h2>{reset ? 'Choose a new password' : 'Change password'}</h2>
        <form className="f" onSubmit={changePassword} style={{ marginTop: 14 }}>
          <label>New password<input name="password" type="password" minLength={8} required autoComplete="new-password" autoFocus={reset} /></label>
          <label>Confirm new password<input name="confirm" type="password" minLength={8} required autoComplete="new-password" /></label>
          {pw.err && <div className="msg err" role="alert">{pw.err}</div>}
          {pw.ok && <div className="msg ok">{pw.ok}</div>}
          <button className="btn gold" disabled={pw.busy}>{pw.busy ? 'Saving…' : 'Save password'}</button>
        </form>
      </div>
      <div className="card">
        <h2>Change email</h2>
        <p className="small muted" style={{ marginTop: 6 }}>Currently {email}</p>
        <form className="f" onSubmit={changeEmail} style={{ marginTop: 14 }}>
          <label>New email<input name="email" type="email" required autoComplete="email" /></label>
          {em.err && <div className="msg err" role="alert">{em.err}</div>}
          {em.ok && <div className="msg ok">{em.ok}</div>}
          <button className="btn line" disabled={em.busy}>{em.busy ? 'Sending…' : 'Send confirmation link'}</button>
        </form>
      </div>
    </div>
  )
}
