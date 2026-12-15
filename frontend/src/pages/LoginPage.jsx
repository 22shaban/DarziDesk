import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { FiLock, FiScissors, FiUser } from 'react-icons/fi'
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
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
            style={{ width: 52, height: 52, backgroundColor: '#0f2140', color: '#c8a24d' }}
          >
            <FiScissors size={24} />
          </div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            DarziDesk
          </h1>
          <p className="text-muted small mb-0">Tailor Shop Management System</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 px-3 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="username" className="form-label small fw-semibold text-secondary">
              Username
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <FiUser />
              </span>
              <input
                id="username"
                type="text"
                className="form-control border-start-0"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="password" className="form-label small fw-semibold text-secondary">
              Password
            </label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0 text-muted">
                <FiLock />
              </span>
              <input
                id="password"
                type="password"
                className="form-control border-start-0"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-navy w-100" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top text-center">
          <span className="text-muted small">
            Local dev credentials: <code>admin</code> / <code>admin123</code>
          </span>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
