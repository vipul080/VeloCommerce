import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ApiError, errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'

// Set VITE_DEMO_LOGIN=true when building for a backend running with DEMO_MODE=true.
const DEMO_ENABLED = import.meta.env.VITE_DEMO_LOGIN === 'true'

const SHOWCASE = [
  '1505740420928-5e560c06d30e',
  '1551537482-f2075a1d41f2',
  '1495474472287-4d71bcdd2085',
  '1546868871-7041f2a55e12',
]

export default function AuthPage({ mode }) {
  const { user, login, demoLogin, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={from} replace />

  const isRegister = mode === 'register'

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      if (isRegister) await register({ name, email, password })
      else await login({ email, password })
      navigate(from, { replace: true })
    } catch (err) {
      setError(
        !isRegister && err instanceof ApiError && err.status !== 0
          ? 'Invalid email or password.'
          : errorMessage(err),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDemo = async () => {
    setError(null)
    setSubmitting(true)
    try {
      await demoLogin()
      navigate(from, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-split">
      <aside className="auth-showcase" aria-hidden="true">
        <div className="showcase-grid">
          {SHOWCASE.map((id) => (
            <img
              key={id}
              src={`https://images.unsplash.com/photo-${id}?w=400&h=400&fit=crop&auto=format&q=70`}
              alt=""
            />
          ))}
        </div>
        <div className="showcase-copy">
          <h2>Shop smarter with VeloCommerce</h2>
          <p>Real products, a real cart and real orders, backed by a Spring Boot API.</p>
        </div>
      </aside>

      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted">
          {isRegister ? 'Start shopping in under a minute.' : 'Log in to continue shopping.'}
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        {DEMO_ENABLED && (
          <>
            <button
              type="button"
              className="btn btn-demo btn-block"
              disabled={submitting}
              onClick={handleDemo}
            >
              Try the demo — no sign-up needed
            </button>
            <div className="divider">
              <span>or {isRegister ? 'create your own account' : 'log in with your account'}</span>
            </div>
          </>
        )}

        {isRegister && (
          <label className="field">
            <span>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
          </label>
        )}
        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus={!isRegister}
            autoComplete="email"
          />
        </label>
        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={isRegister ? 6 : undefined}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
          />
        </label>

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Please wait…' : isRegister ? 'Create account' : 'Log in'}
        </button>

        <p className="muted center">
          {isRegister ? (
            <>
              Already have an account? <Link to="/login">Log in</Link>
            </>
          ) : (
            <>
              New here? <Link to="/register">Create an account</Link>
            </>
          )}
        </p>
      </form>
    </div>
  )
}
