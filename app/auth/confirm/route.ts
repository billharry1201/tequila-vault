import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { supabaseServer } from '@/lib/supabase/server'
import { siteOrigin } from '@/lib/origin'
import { sendEmail, templates, adminTemplates, adminNotifyEmails } from '@/lib/email'

// Landing point for links in Supabase emails: sign-up confirmation, password reset and email change.
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const origin = siteOrigin(req)
  const sb = await supabaseServer()
  const code = url.searchParams.get('code')
  const token_hash = url.searchParams.get('token_hash')
  const type = url.searchParams.get('type') as EmailOtpType | null
  const nextParam = url.searchParams.get('next') || ''
  const next = nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/portal'

  let ok = false
  if (code) ok = !(await sb.auth.exchangeCodeForSession(code)).error
  else if (token_hash && type) ok = !(await sb.auth.verifyOtp({ token_hash, type })).error
  if (!ok) return NextResponse.redirect(new URL('/login?link=expired', origin))

  // A newly confirmed sign-up: let them know their request is in.
  if (type === 'email' || type === 'signup') {
    const { data: { user } } = await sb.auth.getUser()
    if (user?.email) {
      const { data: p } = await sb.from('profiles').select('full_name,phone,status').eq('id', user.id).single()
      if (p?.status === 'pending') {
        await sendEmail(user.email, templates.received(p.full_name))
        await sendEmail(adminNotifyEmails(), adminTemplates.newRequest({ id: user.id, name: p.full_name, email: user.email, phone: p.phone }))
      }
    }
  }
  return NextResponse.redirect(new URL(next, origin))
}
