import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Lock, Scissors, User } from 'lucide-react'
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
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#111114] p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-7">
          <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-white mb-4 shadow-lg shadow-indigo-600/20">
            <Scissors className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-zinc-50">DarziDesk</h1>
          <p className="text-xs text-zinc-400 mt-1">Tailor Shop Management System</p>
        </div>

        {error && (
          <div
            className="mb-4 px-3 py-2 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs"
            role="alert"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="username"
                type="text"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-zinc-800 bg-[#09090B] text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 outline-none transition-colors"
                placeholder="Enter username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-zinc-800 bg-[#09090B] text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 outline-none transition-colors"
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
            className="w-full h-10 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold transition-colors mt-2"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-zinc-800/80 text-center text-xs text-zinc-500">
          Local dev credentials:{' '}
          <code className="font-mono-num text-zinc-300 bg-zinc-900 px-1.5 py-0.5 rounded">
            admin
          </code>{' '}
          /{' '}
          <code className="font-mono-num text-zinc-300 bg-zinc-900 px-1.5 py-0.5 rounded">
            admin123
          </code>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
