// The public address the visitor used (e.g. https://www.tequilavaultmember.com).
// Behind Render's proxy, request.url points at the internal server (http://localhost:10000),
// so redirects must be built from the forwarded host instead.
export function siteOrigin(req: Request) {
  const h = req.headers
  const host = h.get('x-forwarded-host')?.split(',')[0].trim() || h.get('host')
  if (host && !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
    const proto = h.get('x-forwarded-proto')?.split(',')[0].trim() || 'https'
    return `${proto}://${host}`
  }
  return process.env.NEXT_PUBLIC_SITE_URL || 'https://www.tequilavaultmember.com'
}
