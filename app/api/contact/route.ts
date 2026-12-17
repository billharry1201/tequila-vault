import { NextResponse, type NextRequest } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'

const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n)

// General contact form on the home page. Messages are saved for admins to read in /admin/messages.
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }) }
  if (clip(body.website, 200)) return NextResponse.json({ ok: true }) // honeypot: bots fill hidden fields
  const name = clip(body.name, 200), email = clip(body.email, 320), phone = clip(body.phone, 50), message = clip(body.message, 5000)
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return NextResponse.json({ error: 'Please add your name, a valid email and a message.' }, { status: 400 })
  const sb = await supabaseServer()
  const { error } = await sb.from('contact_messages').insert({ name, email, phone: phone || null, message })
  if (error) return NextResponse.json({ error: 'Something went wrong. Please email info@tequilavaultmember.com.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
