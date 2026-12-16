import { Logo } from '../components/Logo'
import { AuthForm } from '../components/AuthForm'

export const metadata = { title: 'Request access' }

export default function Signup() {
  return (
    <div className="auth">
      <div className="side">
        <Logo />
        <h1>Request access</h1>
        <p className="muted" style={{ marginBottom: 28 }}>Create your login. Our team reviews each request, then reaches out to schedule a phone or video call.</p>
        <AuthForm mode="signup" />
        <p className="small muted" style={{ marginTop: 20 }}>Already approved? <a href="/login">Log in</a></p>
      </div>
      <div className="pic" />
    </div>
  )
}
