import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import apiClient, { authStorage } from '../api/client'
import { CommandPalette } from '../components/erp/CommandPalette'
import { ModuleRail, NAV_GROUPS } from '../components/erp/ModuleRail'
import { TopBar } from '../components/erp/TopBar'

const ALL_SHORTCUTS = NAV_GROUPS.flatMap((g) => g.items)

function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('darzidesk_rail_collapsed') === '1'
  })
  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [notifications, setNotifications] = useState([])
  const [cmdOpen, setCmdOpen] = useState(false)

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev
      localStorage.setItem('darzidesk_rail_collapsed', next ? '1' : '0')
      return next
    })
  }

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

      const match = ALL_SHORTCUTS.find((item) => item.shortcut === e.key)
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
    <div className="min-h-screen flex bg-[var(--dd-canvas)] text-[var(--dd-ink)]">
      <ModuleRail
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        shopName={shopName}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          onOpenCmd={() => setCmdOpen(true)}
          notifications={notifications}
          onRefreshNotifications={refreshNotifications}
        />

        <main className="flex-1 w-full px-5 py-4">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </div>
  )
}

export default AppLayout
