import { requireUser } from '@/lib/auth'
import { Shell } from '../components/Shell'
import { AccountForms } from './AccountForms'

export const metadata = { title: 'Your account' }
export const dynamic = 'force-dynamic'

export default async function Account({ searchParams }: { searchParams: Promise<{ reset?: string; email?: string }> }) {
  const { user, profile } = await requireUser()
  const { reset, email } = await searchParams
  return (
    <Shell profile={profile} active="account">
      <div className="row"><h1>Your account</h1></div>
      {reset && <div className="msg ok" style={{ marginTop: 12 }}>You're signed in. Choose a new password below.</div>}
      {email === 'changed' && <div className="msg ok" style={{ marginTop: 12 }}>Your email address has been updated.</div>}
      <AccountForms email={user.email ?? profile.email} reset={!!reset} />
    </Shell>
  )
}
