// Run: node scripts/email-templates.ts
// Writes the Supabase auth email templates (same look as the site's own emails) to supabase/email-templates/.
// They are applied to the Supabase project under Authentication → Emails (or via the Management API).
import { writeFileSync } from 'node:fs'
import { layout } from '../lib/email.ts'

const link = (type: string, next?: string) =>
  `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=${type}${next ? `&next=${encodeURIComponent(next)}` : ''}`

export const supabaseTemplates = {
  confirmation: {
    subject: 'Confirm your Tequila Vault account',
    html: layout('Please confirm your email.', [
      'Thanks for requesting access to Tequila Vault.',
      'Please confirm your email address to finish creating your account. Once confirmed, our team will review your request and get back to you within 48 hours.',
    ], { label: 'Confirm email address', href: link('email') }),
  },
  recovery: {
    subject: 'Reset your Tequila Vault password',
    html: layout('Reset your password.', [
      'We received a request to reset the password for your Tequila Vault account.',
      'Use the button below to choose a new one. This link can only be used once and expires soon.',
      "If you didn't ask for this, you can safely ignore this email. Your password won't change.",
    ], { label: 'Choose a new password', href: link('recovery', '/account?reset=1') }),
  },
  email_change: {
    subject: 'Confirm your new email address',
    html: layout('Confirm your new email address.', [
      'We received a request to change the email address on your Tequila Vault account from {{ .Email }} to {{ .NewEmail }}.',
      'Use the button below to confirm the change.',
      "If you didn't ask for this, please contact us right away.",
    ], { label: 'Confirm email change', href: link('email_change', '/account?email=changed') }),
  },
}

if (process.argv[1]?.endsWith('email-templates.ts')) {
  for (const [k, v] of Object.entries(supabaseTemplates)) {
    writeFileSync(new URL(`../supabase/email-templates/${k}.html`, import.meta.url), v.html)
    writeFileSync(new URL(`../supabase/email-templates/${k}.subject.txt`, import.meta.url), v.subject + '\n')
  }
  console.log('Wrote supabase/email-templates/')
}
