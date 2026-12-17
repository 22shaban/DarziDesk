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
    <div className="min-h-screen bg-[#FAF8F2] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-[16px] border-[1.5px] border-[#18181B] bg-white text-[#18181B] p-8 shadow-[3px_3px_0px_#18181B]">
        <div className="flex flex-col items-center text-center mb-6 pb-5 border-b-[1.5px] border-[#18181B]">
          <div className="px-2.5 py-0.5 rounded-full border-[1.25px] border-[#18181B] bg-[#F6E266] text-[10px] font-mono-num font-bold uppercase tracking-[0.14em] text-[#18181B] mb-2">
            DARZIDESK
          </div>
          <h1 className="text-[22px] font-extrabold tracking-tight text-[#18181B]">
            Sign in to DarziDesk
          </h1>
          <p className="text-[12px] font-medium text-[#6B6963] mt-1">
            Tailor Shop Operations &amp; Inventory
          </p>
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
