// Sends one test copy of every Tequila Vault email to an address.
// Run on the Render service (it has RESEND_API_KEY):  node scripts/send-test-emails.ts you@example.com
import { sendEmail, templates, adminTemplates } from '../lib/email.ts'
import { supabaseTemplates } from './email-templates.ts'

const to = process.argv[2]
if (!to) { console.error('Usage: node scripts/send-test-emails.ts <email>'); process.exit(1) }
const SITE = 'https://www.tequilavaultmember.com'
const fill = (h: string) => h.replaceAll('{{ .SiteURL }}', SITE).replaceAll('{{ .TokenHash }}', 'TEST-LINK-DOES-NOT-WORK')
  .replaceAll('{{ .Email }}', 'old@example.com').replaceAll('{{ .NewEmail }}', 'new@example.com')

const all = [
  ['Sign-up confirmation', supabaseTemplates.confirmation.subject, fill(supabaseTemplates.confirmation.html)],
  ['Password reset', supabaseTemplates.recovery.subject, fill(supabaseTemplates.recovery.html)],
  ['Email change', supabaseTemplates.email_change.subject, fill(supabaseTemplates.email_change.html)],
  ['Request received', templates.received('Scott').subject, templates.received('Scott').html],
  ['Approved', templates.approved('Scott').subject, templates.approved('Scott').html],
  ['Denied', templates.denied('Scott').subject, templates.denied('Scott').html],
  ['Access paused', templates.revoked('Scott').subject, templates.revoked('Scott').html],
  ['Admin: new request', adminTemplates.newRequest({ id: 'test', name: 'Jane Sample', email: 'jane@example.com', phone: '555-0100' }).subject, adminTemplates.newRequest({ id: 'test', name: 'Jane Sample', email: 'jane@example.com', phone: '555-0100' }).html],
] as const

let n = 0
for (const [label, subject, html] of all) {
  const ok = await sendEmail(to, { subject: `[TEST ${++n}/${all.length}: ${label}] ${subject}`, html })
  console.log(`${ok ? 'sent' : 'FAILED'}: ${label}`)
  await new Promise(r => setTimeout(r, 600)) // stay under Resend's rate limit
}
