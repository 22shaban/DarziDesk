import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import apiClient, { authStorage } from '../api/client'
import { CommandPalette } from '../components/erp/CommandPalette'
import { TopBar } from '../components/erp/TopBar'
import { ALL_NAV_MODULES } from '../constants/navigation'

function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [notifications, setNotifications] = useState([])
  const [cmdOpen, setCmdOpen] = useState(false)

  const refreshNotifications = useCallback(() => {
    apiClient
      .get('/dashboard/summary')
      .then((res) => {
        if (Array.isArray(res.data?.recent_activity)) {
          setNotifications(res.data.recent_activity.slice(0, 6))
        }
      })
      .catch(() => {})
  }, [])

  const loadStoreProfile = useCallback(() => {
    apiClient
      .get('/store-profile')
      .then((res) => {
        if (res.data?.shop_name) {
          setShopName(res.data.shop_name)
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    loadStoreProfile()
    const handleProfileUpdated = () => loadStoreProfile()
    window.addEventListener('darzidesk:profile-updated', handleProfileUpdated)
    return () => window.removeEventListener('darzidesk:profile-updated', handleProfileUpdated)
  }, [loadStoreProfile])

  useEffect(() => {
    refreshNotifications()
  }, [location.pathname, refreshNotifications])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
        return
      }

      const tag = e.target?.tagName
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        e.target?.isContentEditable ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        cmdOpen
      ) {
        return
      }

      const match = ALL_NAV_MODULES.find((item) => item.shortcut === e.key)
      if (match) {
        e.preventDefault()
        navigate(match.to)
        return
      }

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault()
        navigate('/orders?new=1')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigate, cmdOpen])

  const handleLogout = () => {
    authStorage.clearAuth()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--dd-canvas)] text-[var(--dd-ink)]">
      <TopBar
        shopName={shopName}
        onLogout={handleLogout}
        onOpenCmd={() => setCmdOpen(true)}
        notifications={notifications}
        onRefreshNotifications={refreshNotifications}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-8 py-6">
        <Outlet />
      </main>

      <footer className="no-print py-3.5 px-8 border-t-[1.5px] border-[var(--dd-border-soft)] max-w-[1440px] w-full mx-auto flex items-center justify-between text-[10.5px] font-mono-num uppercase tracking-[0.12em] text-[var(--dd-muted)]">
        <span>DarziDesk // 02</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          SQLite · Local Workspace
        </span>
      </footer>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </div>
  )
}

export default AppLayout
