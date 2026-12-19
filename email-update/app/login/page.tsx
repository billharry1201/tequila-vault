import { Logo } from '../components/Logo'
import { AuthForm } from '../components/AuthForm'
import { Footer } from '../components/Footer'

export const metadata = { title: 'Investor login' }

export default function Login() {
  return (
    <div className="auth">
      <div className="side">
        <Logo />
        <h1>Investor login</h1>
        <p className="muted" style={{ marginBottom: 28 }}>Your portal opens once our team has approved your account.</p>
        <AuthForm mode="login" />
        <p className="small muted" style={{ marginTop: 20 }}><a href="/forgot">Forgot your password?</a></p>
        <p className="small muted" style={{ marginTop: 8 }}>New here? <a href="/signup">Request access</a></p>
      </div>
      <div className="pic" />
      <div className="authfoot"><Footer /></div>
    </div>
  )
}
