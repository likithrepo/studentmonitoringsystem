import { useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { getErrorMessage } from '../api/axios'
import Loader from '../components/ui/Loader'
import { useAuth } from '../hooks/useAuth'
import { validateLogin, type LoginErrors } from '../utils/validation'
import '../styles/login.css'

const LoginPage = () => {
  const { user, loading, login } = useAuth()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  // Wait for the session check, then skip the form for people who are already logged in.
  // This is also the redirect after a successful login: login() sets `user`, which renders this.
  if (loading) return <Loader fullPage />
  if (user) {
    // Return to the page that sent them here (saved by ProtectedRoute), never back to an auth page
    const from = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from
    const target = from?.pathname && !/^\/(login|signup|forgot-password|reset-password)/.test(from.pathname)
      ? `${from.pathname}${from.search ?? ''}`
      : '/dashboard'
    return <Navigate to={target} replace />
  }

  // Check one field when the user leaves it, so errors appear without waiting for submit
  const checkField = (field: keyof LoginErrors) =>
    setErrors((prev) => ({ ...prev, [field]: validateLogin(email, password)[field] }))

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitError(null)

    const found = validateLogin(email, password)
    setErrors(found)
    if (found.email) return emailRef.current?.focus()
    if (found.password) return passwordRef.current?.focus()

    setSubmitting(true)
    try {
      await login(email.trim(), password)
    } catch (err) {
      setSubmitError(getErrorMessage(err))
      setPassword('')
      passwordRef.current?.focus()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <h1 className="login-card__title">Student Monitoring System</h1>
        <p className="login-card__subtitle">Sign in to your account</p>

        <form onSubmit={handleSubmit} noValidate className="login-form">
          {submitError && (
            <div className="form-banner" role="alert">
              {submitError}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input
              ref={emailRef}
              id="email"
              type="email"
              autoComplete="username"
              value={email}
              placeholder="you@school.edu"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? 'email-error' : undefined}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
              }}
              onBlur={() => checkField('email')}
            />
            {errors.email && (
              <p id="email-error" className="form-error">
                {errors.email}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input
              ref={passwordRef}
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? 'password-error' : undefined}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) setErrors((p) => ({ ...p, password: undefined }))
              }}
              onBlur={() => checkField('password')}
            />
            {errors.password && (
              <p id="password-error" className="form-error">
                {errors.password}
              </p>
            )}
          </div>

          <button type="submit" className="btn-primary login-form__submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="login-card__footer">
          <Link to="/forgot-password">Forgot password?</Link>
        </p>
        <p className="login-card__footer login-card__footer--tight">
          New here? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </main>
  )
}

export default LoginPage
