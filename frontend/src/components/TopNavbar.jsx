import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  ChevronDown,
  LogOut,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react'
import apiClient, { authStorage } from '../api/client'
import { useTheme } from '../context/ThemeContext'

const PRIMARY_NAV = [
  { label: '01 Overview', to: '/dashboard' },
  { label: '02 Orders', to: '/orders' },
  { label: '03 Customers', to: '/customers' },
  { label: '04 Measurements', to: '/measurements' },
  { label: '05 Inventory', to: '/inventory' },
]

const MORE_NAV = [
  { label: 'Employees', to: '/employees' },
  { label: 'Invoices', to: '/invoices' },
  { label: 'Reports', to: '/reports' },
  { label: 'Settings', to: '/settings' },
]

function TopNavbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [moreOpen, setMoreOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [cmdOpen, setCmdOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [notifications, setNotifications] = useState([])

  const moreRef = useRef(null)
  const notifRef = useRef(null)
  const cmdInputRef = useRef(null)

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
    setMoreOpen(false)
    setNotifOpen(false)
  }, [location.pathname, refreshNotifications])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen(true)
        setTimeout(() => cmdInputRef.current?.focus(), 40)
      }
      if (e.key === 'Escape') {
        setCmdOpen(false)
        setMoreOpen(false)
        setNotifOpen(false)
      }
    }
    const handleClickOutside = (event) => {
      if (moreRef.current && !moreRef.current.contains(event.target)) {
        setMoreOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  useEffect(() => {
    const trimmed = searchQuery.trim()
    if (!trimmed) {
      setSearchResults(null)
      return
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiClient.get('/search', { params: { q: trimmed } })
        setSearchResults(res.data)
      } catch {
        setSearchResults(null)
      }
    }, 180)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleLogout = () => {
    authStorage.clearAuth()
    navigate('/login', { replace: true })
  }

  const readyAlertsCount = notifications.filter((n) => n.type === 'notification').length
  const isMoreActive = MORE_NAV.some((item) => location.pathname === item.to)

  return (
    <>
      <header className="no-print sticky top-0 z-30 h-14 border-b border-[#203228]/20 dark:border-[#F7E4E8]/15 bg-[#F7E4E8]/95 dark:bg-[#141F19]/95 backdrop-blur-sm">
        <div className="h-full max-w-[1440px] mx-auto px-8 flex items-center justify-between gap-6">
          {/* Left: Brand Wordmark + Shop Name */}
          <div className="flex items-center gap-3 shrink-0">
            <NavLink
              to="/dashboard"
              className="font-mono-num text-xs font-bold tracking-[0.14em] uppercase text-[#203228] dark:text-[#F7E4E8]"
            >
              DARZIDESK // 02
            </NavLink>
            <span className="text-[#203228]/25 dark:text-[#F7E4E8]/25">/</span>
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#52635A] dark:text-[#B8C4BD] truncate max-w-[180px]">
              {shopName}
            </span>
          </div>

          {/* Center: Horizontal Architectural Navigation */}
          <nav aria-label="Primary navigation" className="h-full flex items-center gap-6">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `h-full inline-flex items-center text-[11px] uppercase tracking-[0.12em] font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-[#203228] dark:border-[#F7E4E8] text-[#203228] dark:text-[#F7E4E8]'
                      : 'border-transparent text-[#52635A] dark:text-[#B8C4BD] hover:text-[#203228] dark:hover:text-[#F7E4E8]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {/* 06 More Dropdown */}
            <div className="relative h-full flex items-center" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((prev) => !prev)}
                className={`h-full inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.12em] font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  isMoreActive
                    ? 'border-[#203228] dark:border-[#F7E4E8] text-[#203228] dark:text-[#F7E4E8]'
                    : 'border-transparent text-[#52635A] dark:text-[#B8C4BD] hover:text-[#203228] dark:hover:text-[#F7E4E8]'
                }`}
              >
                <span>06 More</span>
                <ChevronDown className="w-3 h-3" strokeWidth={2} />
              </button>

              {moreOpen && (
                <div className="sonder-card absolute top-14 left-0 w-48 py-1.5 z-50">
                  {MORE_NAV.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `block px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] font-semibold transition-colors ${
                          isActive
                            ? 'bg-[#203228] text-[#F7E4E8] dark:bg-[#F7E4E8] dark:text-[#141F19]'
                            : 'hover:bg-[#E8DFE1] dark:hover:bg-[#21332A]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                  <div className="my-1 border-t border-[#203228]/15 dark:border-[#F7E4E8]/15" />
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full text-left px-3.5 py-2 text-[11px] uppercase tracking-[0.12em] font-semibold text-[#824953] dark:text-rose-400 hover:bg-[#824953]/10 inline-flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </nav>

          {/* Right: ⌘K Search, Theme Toggle, Notifications, + NEW ORDER */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCmdOpen(true)
                setTimeout(() => cmdInputRef.current?.focus(), 40)
              }}
              aria-label="Open command search"
              className="h-8 px-2.5 border border-[#203228]/25 dark:border-[#F7E4E8]/20 rounded-[2px] inline-flex items-center gap-2 text-[11px] font-mono-num text-[#52635A] dark:text-[#B8C4BD] hover:border-[#203228] dark:hover:border-[#F7E4E8] hover:text-[#203228] dark:hover:text-[#F7E4E8] transition-colors"
            >
              <Search className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="h-8 w-8 border border-[#203228]/25 dark:border-[#F7E4E8]/20 rounded-[2px] inline-flex items-center justify-center text-[#203228] dark:text-[#F7E4E8] hover:bg-[#203228] hover:text-[#F7E4E8] dark:hover:bg-[#F7E4E8] dark:hover:text-[#141F19] transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
              ) : (
                <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
            </button>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  if (!notifOpen) refreshNotifications()
                  setNotifOpen((prev) => !prev)
                }}
                aria-label="Notifications"
                className="relative h-8 w-8 border border-[#203228]/25 dark:border-[#F7E4E8]/20 rounded-[2px] inline-flex items-center justify-center text-[#203228] dark:text-[#F7E4E8] hover:bg-[#203228] hover:text-[#F7E4E8] dark:hover:bg-[#F7E4E8] dark:hover:text-[#141F19] transition-colors"
              >
                <Bell className="w-3.5 h-3.5" strokeWidth={1.75} />
                {readyAlertsCount > 0 && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                )}
              </button>

              {notifOpen && (
                <div className="sonder-card absolute right-0 mt-2 w-80 p-3 z-50">
                  <div className="pb-2 mb-2 border-b border-[#203228]/15 dark:border-[#F7E4E8]/15 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em]">
                    <span>Notifications</span>
                    <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
                      {readyAlertsCount} ready
                    </span>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="py-4 text-center text-xs opacity-60">No recent activity.</div>
                  ) : (
                    <div className="divide-y divide-[#203228]/10 dark:divide-[#F7E4E8]/10 max-h-72 overflow-y-auto">
                      {notifications.map((item) => (
                        <div key={item.id} className="py-2 text-xs">
                          <div>{item.message}</div>
                          <div className="mt-0.5 text-[10px] uppercase tracking-wider opacity-55">
                            {item.type === 'notification' ? 'Ready Alert' : 'Log'}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigate('/orders?new=1')}
              className="sonder-btn-primary h-8 px-3.5 text-[11px] inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>New Order</span>
            </button>
          </div>
        </div>
      </header>

      {/* Command Palette Search Overlay */}
      <AnimatePresence>
        {cmdOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              onClick={() => setCmdOpen(false)}
              className="fixed inset-0 bg-[#203228]/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="sonder-card relative z-10 w-full max-w-xl overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 h-12 border-b border-[#203228]/20 dark:border-[#F7E4E8]/15">
                <Search className="w-4 h-4 opacity-60 shrink-0" />
                <input
                  ref={cmdInputRef}
                  type="text"
                  className="w-full bg-transparent text-sm outline-none"
                  placeholder="Search orders, customers, or fabrics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setCmdOpen(false)}
                  aria-label="Close search"
                  className="p-1 opacity-60 hover:opacity-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 max-h-80 overflow-y-auto">
                {!searchQuery.trim() ? (
                  <div className="py-6 text-center text-xs opacity-60">
                    Type a customer name, order number (e.g. ORD-101), or fabric name.
                  </div>
                ) : !searchResults ||
                  (!searchResults.customers?.length &&
                    !searchResults.orders?.length &&
                    !searchResults.fabrics?.length) ? (
                  <div className="py-6 text-center text-xs opacity-60">
                    No matching records found.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {searchResults.orders?.length > 0 && (
                      <div>
                        <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest opacity-55">
                          Orders
                        </div>
                        {searchResults.orders.map((o) => (
                          <button
                            key={`o-${o.id}`}
                            type="button"
                            onClick={() => {
                              setCmdOpen(false)
                              navigate('/orders')
                            }}
                            className="w-full text-left px-2.5 py-2 text-xs hover:bg-[#E8DFE1] dark:hover:bg-[#21332A] flex items-center justify-between"
                          >
                            <span>
                              <span className="font-mono-num font-semibold">{o.order_number}</span>{' '}
                              · {o.customer_name}
                            </span>
                            <span className="opacity-70">{o.garment_type}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.customers?.length > 0 && (
                      <div>
                        <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest opacity-55">
                          Customers
                        </div>
                        {searchResults.customers.map((c) => (
                          <button
                            key={`c-${c.id}`}
                            type="button"
                            onClick={() => {
                              setCmdOpen(false)
                              navigate('/customers')
                            }}
                            className="w-full text-left px-2.5 py-2 text-xs hover:bg-[#E8DFE1] dark:hover:bg-[#21332A] flex items-center justify-between"
                          >
                            <span className="font-medium">{c.name}</span>
                            <span className="font-mono-num opacity-70">{c.phone}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchResults.fabrics?.length > 0 && (
                      <div>
                        <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest opacity-55">
                          Fabrics
                        </div>
                        {searchResults.fabrics.map((f) => (
                          <button
                            key={`f-${f.id}`}
                            type="button"
                            onClick={() => {
                              setCmdOpen(false)
                              navigate('/inventory')
                            }}
                            className="w-full text-left px-2.5 py-2 text-xs hover:bg-[#E8DFE1] dark:hover:bg-[#21332A] flex items-center justify-between"
                          >
                            <span>
                              {f.name} ({f.color})
                            </span>
                            <span className="font-mono-num opacity-70">{f.quantity_meters} m</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export default TopNavbar
