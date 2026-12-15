import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import apiClient, { authStorage } from '../api/client'

function LoginPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (authStorage.isAuthenticated()) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const res = await apiClient.post('/auth/login', { username, password })
      authStorage.setAuth(res.data.token, res.data.user)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to sign in. Please check your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="text-center mb-4 pb-3" style={{ borderBottom: '1px solid #d9d5cd' }}>
          <div className="micro-label mb-2">Bespoke Atelier</div>
          <h1 className="page-title mb-1" style={{ fontSize: '2.5rem' }}>
            DarziDesk
          </h1>
          <p className="small mb-0" style={{ color: '#6e6a63' }}>
            Tailor Shop Management System
          </p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="username" className="form-label micro-label">
              Username
            </label>
            <input
              id="username"
              type="text"
              className="form-control"
              placeholder="Enter username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="form-label micro-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-atelier w-100" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 pt-3 text-center" style={{ borderTop: '1px solid #d9d5cd' }}>
          <span className="small" style={{ color: '#6e6a63' }}>
            Local dev credentials: <code>admin</code> / <code>admin123</code>
          </span>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
