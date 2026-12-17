import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, Lock, User } from 'lucide-react'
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
    <div className="min-h-screen bg-[#000000] flex items-center justify-center p-6">
      <div className="w-full max-w-md border border-[#1F1F1F] bg-[#0A0A0A] text-[#FAFAFA] p-8">
        <div className="flex flex-col items-center text-center mb-6 pb-5 border-b border-[#1F1F1F]">
          <div className="text-[10px] font-mono-num font-semibold uppercase tracking-[0.2em] text-[#3b82f6] mb-1.5">
            DARZIDESK ERP
          </div>
          <h1 className="text-[20px] font-semibold tracking-tight text-[#FAFAFA]">
            Sign in to DarziDesk
          </h1>
          <p className="text-[12px] text-[#8E8E93] mt-1">Tailor Shop Operations &amp; Inventory</p>
        </div>

        {error && (
          <div
            className="mb-4 px-3 py-2 border border-rose-500/40 bg-rose-500/10 text-rose-400 text-xs font-medium"
            role="alert"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="username"
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93] mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#8E8E93] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="username"
                type="text"
                className="w-full h-10 pl-9 pr-3 border border-[#1F1F1F] bg-[#000000] text-sm text-[#FAFAFA] placeholder-[#8E8E93]/50 focus:border-[#FAFAFA] outline-none transition-colors"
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
              className="block text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#8E8E93] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                className="w-full h-10 pl-9 pr-3 border border-[#1F1F1F] bg-[#000000] text-sm text-[#FAFAFA] placeholder-[#8E8E93]/50 focus:border-[#FAFAFA] outline-none transition-colors"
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
            className="w-full h-10 bg-[#FAFAFA] hover:bg-[#E4E2DC] text-[#000000] text-xs font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center gap-2 mt-2 transition-colors"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#1F1F1F] text-center text-xs text-[#8E8E93]">
          Local dev credentials:{' '}
          <code className="font-mono-num font-semibold text-[#FAFAFA]">admin</code> /{' '}
          <code className="font-mono-num font-semibold text-[#FAFAFA]">admin123</code>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
