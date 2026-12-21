// Transactional emails sent by the site itself (request received, approved, denied), through Resend.
// Needs RESEND_API_KEY in the Render environment. Without it, emails are skipped and logged.
// Sign-up confirmation, password reset and email change emails are sent by Supabase (see supabase/email-templates).

export const CONTACT = 'info@tequilavaultmember.com'
const SITE = 'https://www.tequilavaultmember.com'
const FROM = 'Tequila Vault <no-reply@tequilavaultmember.com>'

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

export function layout(heading: string, paras: string[], cta?: { label: string; href: string }) {
  const p = paras.map(t => `<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#2b2f31">${t}</p>`).join('')
  const button = cta ? `<p style="margin:28px 0"><a href="${cta.href}" style="display:inline-block;background:#c49a58;color:#15191b;padding:14px 28px;border-radius:999px;text-decoration:none;font-family:Arial,Helvetica,sans-serif;font-weight:bold;font-size:15px">${cta.label}</a></p>` : ''
  return `<!doctype html><html><body style="margin:0;background:#f4efe6;padding:32px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fbf8f2;border-radius:18px">
<tr><td style="background:#15191b;border-radius:18px 18px 0 0;padding:22px 32px;font-family:Georgia,serif;font-size:22px;color:#c49a58">Tequila Vault</td></tr>
<tr><td style="padding:32px">
<h1 style="margin:0 0 18px;font-family:Georgia,serif;font-weight:normal;font-size:26px;color:#171b1d">${heading}</h1>
${p}${button}
<p style="margin:24px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#5d5a53">Questions? Email us at <a href="mailto:${CONTACT}" style="color:#8f6a2e">${CONTACT}</a>.</p>
</td></tr></table>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#8a857b;margin:18px 0 0">A private barrel program of House of Brands, LLC</p>
</td></tr></table></body></html>`
}

const hi = (name?: string | null) => `Hi ${esc((name || '').trim().split(' ')[0] || 'there')},`

export const templates = {
  received: (name?: string | null) => ({
    subject: 'We received your Tequila Vault request',
    html: layout('Thank you, we have your request.', [
      hi(name),
      'Thanks for confirming your email. Your request for access to the Tequila Vault investor portal is now with our team.',
      'We review every request personally and will get back to you within <b>48 hours</b>.',
    ]),
  }),
  approved: (name?: string | null) => ({
    subject: 'Your Tequila Vault access is approved',
    html: layout('Welcome to Tequila Vault.', [
      hi(name),
      'Good news: your account has been approved. You can now log in to your investor portal to see your barrels, payments and documents.',
    ], { label: 'Log in to your portal', href: `${SITE}/login` }),
  }),
  denied: (name?: string | null) => ({
    subject: 'An update on your Tequila Vault request',
    html: layout('An update on your request.', [
      hi(name),
      'Thank you for your interest in Tequila Vault. After reviewing your request, we are not able to approve access to the investor portal at this time.',
      `If you have any questions, or think this may be a mistake, please reach out to us directly at <a href="mailto:${CONTACT}" style="color:#8f6a2e">${CONTACT}</a>.`,
    ]),
  }),
  revoked: (name?: string | null) => ({
    subject: 'Your Tequila Vault portal access has changed',
    html: layout('Your portal access is paused.', [
      hi(name),
      'Access to your Tequila Vault investor portal has been paused.',
      `If you have any questions, please reach out to us directly at <a href="mailto:${CONTACT}" style="color:#8f6a2e">${CONTACT}</a>.`,
    ]),
  }),
}

/** Where new-request alerts go: ADMIN_NOTIFY_EMAIL on Render (comma-separated for several), else the contact address. */
export const adminNotifyEmails = () => (process.env.ADMIN_NOTIFY_EMAIL || CONTACT).split(',').map(s => s.trim()).filter(Boolean)

export const adminTemplates = {
  newRequest: (p: { id: string; name?: string | null; email: string; phone?: string | null }) => ({
    subject: `New access request: ${(p.name || p.email).trim()}`,
    html: layout('New access request', [
      'Someone just confirmed their email and is waiting for approval.',
      `<b>Name:</b> ${esc(p.name || '—')}<br><b>Email:</b> ${esc(p.email)}<br><b>Phone:</b> ${esc(p.phone || '—')}`,
      'They were told we will get back to them within 48 hours.',
    ], { label: 'Review in the admin panel', href: `${SITE}/admin/investors/${p.id}` }),
  }),
}

export async function sendEmail(to: string | string[], msg: { subject: string; html: string }) {
  const key = process.env.RESEND_API_KEY
  if (!key) { console.warn(`[email] RESEND_API_KEY not set; skipped "${msg.subject}" to ${to}`); return false }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: Array.isArray(to) ? to : [to], reply_to: CONTACT, subject: msg.subject, html: msg.html }),
    })
    if (!r.ok) console.error(`[email] Resend ${r.status}: ${await r.text()}`)
    return r.ok
  } catch (e) {
    console.error('[email] send failed', e)
    return false
  }
}
