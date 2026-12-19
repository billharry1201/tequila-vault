import { Logo } from '../components/Logo'
import { AuthForm } from '../components/AuthForm'
import { Footer } from '../components/Footer'

export const metadata = { title: 'Request access' }

export default function Signup() {
  return (
    <div className="auth">
      <div className="side">
        <Logo />
        <h1>Request access</h1>
        <p className="muted" style={{ marginBottom: 28 }}>Create your login. Our team reviews each request, then reaches out to schedule a phone or video call.</p>
        <AuthForm mode="signup" />
        <p className="small muted" style={{ marginTop: 16 }}>By requesting access you confirm you are 21 or older and agree to our <a href="/terms">Terms of Use</a> and <a href="/privacy">Privacy Policy</a>.</p>
        <p className="small muted" style={{ marginTop: 12 }}>Already approved? <a href="/login">Log in</a></p>
      </div>
      <div className="pic" />
      <div className="authfoot"><Footer /></div>
    </div>
  )
}
