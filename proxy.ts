import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { siteOrigin } from './lib/origin'

// Keeps the Supabase session cookie fresh and sends signed-out visitors
// of the portal and admin panel to the login page.
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })
  const sb = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    },
  )
  const { data: { user } } = await sb.auth.getUser()
  const p = request.nextUrl.pathname
  if (!user && (p.startsWith('/portal') || p.startsWith('/admin') || p.startsWith('/account'))) {
    return NextResponse.redirect(new URL('/login', siteOrigin(request)))
  }
  return response
}

export const config = {
  matcher: ['/portal/:path*', '/admin/:path*', '/account/:path*', '/login', '/signup', '/auth/:path*'],
}
