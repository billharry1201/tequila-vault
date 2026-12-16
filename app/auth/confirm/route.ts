import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { supabaseServer } from '@/lib/supabase/server'

// Landing point for the email confirmation link.
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const sb = await supabaseServer()
  const code = url.searchParams.get('code')
  const token_hash = url.searchParams.get('token_hash')
  const type = url.searchParams.get('type') as EmailOtpType | null
  let ok = false
  if (code) ok = !(await sb.auth.exchangeCodeForSession(code)).error
  else if (token_hash && type) ok = !(await sb.auth.verifyOtp({ token_hash, type })).error
  return NextResponse.redirect(new URL(ok ? '/portal' : '/login', url.origin))
}
