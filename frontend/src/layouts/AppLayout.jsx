import { useCallback, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import apiClient, { authStorage } from '../api/client'
import { CommandPalette } from '../components/erp/CommandPalette'
import { ShortcutsModal } from '../components/erp/ShortcutsModal'
import { Sidebar } from '../components/erp/Sidebar'
import { TopBar } from '../components/erp/TopBar'
import { ALL_NAV_MODULES } from '../constants/navigation'

function AppLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [ownerName, setOwnerName] = useState('Master Owner')
  const [counts, setCounts] = useState({ activeOrders: 0, lowStock: 0 })
  const [employees, setEmployees] = useState([])
  const [notifications, setNotifications] = useState([])
  const [cmdOpen, setCmdOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)

  const refreshShellData = useCallback(() => {
    Promise.all([
      apiClient.get('/dashboard/summary'),
      apiClient.get('/employees'),
    ])
      .then(([sumRes, empRes]) => {
        const kpis = sumRes.data?.kpis || {}
        setCounts({
          activeOrders: Number(kpis.active_orders ?? 0),
          lowStock: Number(kpis.low_stock_count ?? 0),
        })
        if (Array.isArray(sumRes.data?.recent_activity)) {
          setNotifications(sumRes.data.recent_activity.slice(0, 6))
        }
        setEmployees(empRes.data?.employees || [])
      })
      .catch(() => {})
  }, [])

  const loadStoreProfile = useCallback(() => {
    apiClient
      .get('/store-profile')
      .then((res) => {
        if (res.data?.shop_name) setShopName(res.data.shop_name)
        if (res.data?.owner_name) setOwnerName(res.data.owner_name)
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
    refreshShellData()
  }, [location.pathname, refreshShellData])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
        return
      }

      const tag = e.target?.tagName
      const hasOpenDialog = Boolean(document.querySelector('[role="dialog"]'))
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        e.target?.isContentEditable ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        cmdOpen ||
        (hasOpenDialog && e.key !== '?')
      ) {
        return
      }

      if (e.key === '?') {
        e.preventDefault()
        if (!hasOpenDialog || shortcutsOpen) {
          setShortcutsOpen((prev) => !prev)
        }
        return
      }

      if (shortcutsOpen) return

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
  }, [navigate, cmdOpen, shortcutsOpen])

  const handleLogout = () => {
    authStorage.clearAuth()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen flex bg-[var(--dd-canvas)] text-[var(--dd-ink)]">
      <Sidebar
        shopName={shopName}
        ownerName={ownerName}
        counts={counts}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          onOpenCmd={() => setCmdOpen(true)}
          onOpenShortcuts={() => setShortcutsOpen(true)}
          notifications={notifications}
          onRefreshNotifications={refreshShellData}
          employees={employees}
        />

        <main className="flex-1 w-full px-6 py-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.12, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
    </div>
  )
}

export default AppLayout
