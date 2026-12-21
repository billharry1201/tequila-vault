import { NextResponse, type NextRequest } from 'next/server'
import { supabaseServer } from '@/lib/supabase/server'
import { siteOrigin } from '@/lib/origin'

export async function POST(req: NextRequest) {
  const sb = await supabaseServer()
  await sb.auth.signOut()
  return NextResponse.redirect(new URL('/', siteOrigin(req)), { status: 303 })
}
