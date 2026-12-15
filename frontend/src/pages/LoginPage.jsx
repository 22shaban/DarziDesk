import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, Scissors, User } from 'lucide-react'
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
    <div className="min-h-screen bg-[#203228] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-[#355342] bg-[#F7E4E8] text-[#203228] p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-7 pb-5 border-b border-[#355342]/25">
          <div className="w-11 h-11 rounded-lg bg-[#355342] text-[#F7E4E8] flex items-center justify-center mb-3">
            <Scissors className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#355342] mb-1">
            Bespoke Atelier
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#203228]">
            DarziDesk
          </h1>
          <p className="text-xs text-[#203228]/70 mt-1">Tailor Shop Management System</p>
        </div>

        {error && (
          <div
            className="mb-4 px-3 py-2 rounded-lg border border-[#824953]/40 bg-[#824953]/10 text-[#824953] text-xs font-medium"
            role="alert"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="username"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#355342] mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#355342]/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="username"
                type="text"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#355342]/30 bg-white text-sm text-[#203228] placeholder-[#203228]/40 focus:border-[#355342] outline-none transition-colors"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#355342] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#355342]/60 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#355342]/30 bg-white text-sm text-[#203228] placeholder-[#203228]/40 focus:border-[#355342] outline-none transition-colors"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="sonder-btn-primary w-full h-10 text-xs inline-flex items-center justify-center gap-2 mt-2"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#355342]/20 text-center text-xs text-[#203228]/70">
          Local dev credentials:{' '}
          <code className="font-mono-num font-semibold bg-[#D7DDD9] px-1.5 py-0.5 rounded">
            admin
          </code>{' '}
          /{' '}
          <code className="font-mono-num font-semibold bg-[#D7DDD9] px-1.5 py-0.5 rounded">
            admin123
          </code>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
