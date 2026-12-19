import { Logo } from '../components/Logo'
import { Footer } from '../components/Footer'
import { ForgotForm } from './ForgotForm'

export const metadata = { title: 'Reset your password' }

export default function Forgot() {
  return (
    <div className="auth">
      <div className="side">
        <Logo />
        <h1>Reset your password</h1>
        <p className="muted" style={{ marginBottom: 28 }}>Enter the email you signed up with and we'll send you a link to choose a new password.</p>
        <ForgotForm />
        <p className="small muted" style={{ marginTop: 20 }}><a href="/login">Back to login</a></p>
      </div>
      <div className="pic" />
      <div className="authfoot"><Footer /></div>
    </div>
  )
}
