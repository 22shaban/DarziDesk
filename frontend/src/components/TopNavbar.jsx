import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  KeyRound,
  LogOut,
  Moon,
  Plus,
  Search,
  Store,
  Sun,
  User,
} from 'lucide-react'
import apiClient, { authStorage } from '../api/client'
import { useTheme } from '../context/ThemeContext'

function TopNavbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()

  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [shopMenuOpen, setShopMenuOpen] = useState(false)
  const [notifications, setNotifications] = useState([])

  const searchRef = useRef(null)
  const searchInputRef = useRef(null)
  const notifRef = useRef(null)
  const shopMenuRef = useRef(null)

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
        searchInputRef.current?.focus()
      }
    }
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false)
      }
      if (shopMenuRef.current && !shopMenuRef.current.contains(event.target)) {
        setShopMenuOpen(false)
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
      setSearchOpen(false)
      return
    }

    const timer = setTimeout(async () => {
      try {
        const res = await apiClient.get('/search', { params: { q: trimmed } })
        setSearchResults(res.data)
        setSearchOpen(true)
      } catch {
        setSearchResults(null)
      }
    }, 200)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleLogout = () => {
    authStorage.clearAuth()
    navigate('/login', { replace: true })
  }

  const readyAlertsCount = notifications.filter((n) => n.type === 'notification').length
  const hasSearchResults =
    searchResults &&
    (searchResults.customers?.length > 0 ||
      searchResults.orders?.length > 0 ||
      searchResults.fabrics?.length > 0)

  return (
    <header className="no-print sticky top-0 z-20 h-14 px-6 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-[#09090B]/85 backdrop-blur-md flex items-center justify-between gap-4">
      {/* Command-style Global Search */}
      <div className="relative w-80 md:w-96" ref={searchRef}>
        <div className="flex items-center gap-2 h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#111114] focus-within:border-indigo-500 transition-colors">
          <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" strokeWidth={1.75} />
          <input
            ref={searchInputRef}
            type="text"
            className="w-full bg-transparent text-[13px] text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 outline-none"
            placeholder="Search customers, orders, fabrics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (searchResults) setSearchOpen(true)
            }}
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-zinc-400 bg-zinc-200/70 dark:bg-zinc-800 rounded border border-zinc-300 dark:border-zinc-700">
            Ctrl K
          </kbd>
        </div>

        {searchOpen && searchResults && (
          <div className="absolute top-11 left-0 right-0 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-2xl p-2 max-h-80 overflow-y-auto z-50">
            {!hasSearchResults ? (
              <div className="px-3 py-3 text-xs text-zinc-500">No matching records found.</div>
            ) : (
              <div className="space-y-2">
                {searchResults.customers?.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Customers
                    </div>
                    {searchResults.customers.map((c) => (
                      <button
                        key={`c-${c.id}`}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false)
                          navigate('/customers')
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between"
                      >
                        <span className="font-medium">{c.name}</span>
                        <span className="font-mono-num text-zinc-400">{c.phone}</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.orders?.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Orders
                    </div>
                    {searchResults.orders.map((o) => (
                      <button
                        key={`o-${o.id}`}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false)
                          navigate('/orders')
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between"
                      >
                        <span>
                          <span className="font-mono-num font-semibold text-indigo-500 dark:text-indigo-400">
                            {o.order_number}
                          </span>{' '}
                          · {o.customer_name}
                        </span>
                        <span className="text-zinc-400">{o.garment_type}</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.fabrics?.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                      Fabrics
                    </div>
                    {searchResults.fabrics.map((f) => (
                      <button
                        key={`f-${f.id}`}
                        type="button"
                        onClick={() => {
                          setSearchOpen(false)
                          navigate('/inventory')
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-between"
                      >
                        <span>
                          {f.name} <span className="text-zinc-400">({f.color})</span>
                        </span>
                        <span className="font-mono-num text-zinc-400">{f.quantity_meters} m</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="h-9 w-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <Moon className="w-4 h-4" strokeWidth={1.75} />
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
            className="relative h-9 w-9 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center justify-center transition-colors"
          >
            <Bell className="w-4 h-4" strokeWidth={1.75} />
            {readyAlertsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-zinc-950 font-mono-num text-[10px] font-bold flex items-center justify-center">
                {readyAlertsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-2xl p-3 z-50">
              <div className="pb-2 mb-2 border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                Notifications &amp; Activity
              </div>
              {notifications.length === 0 ? (
                <div className="py-4 text-center text-xs text-zinc-500">
                  No recent notifications.
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800/80 text-xs"
                    >
                      <div className="text-zinc-800 dark:text-zinc-200">{item.message}</div>
                      <div className="mt-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                        {item.type === 'notification' ? 'Ready Notification' : 'Activity'}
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
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span>New Order</span>
        </button>

        <div className="relative" ref={shopMenuRef}>
          <button
            type="button"
            onClick={() => setShopMenuOpen((prev) => !prev)}
            className="h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] text-zinc-800 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium inline-flex items-center gap-2 transition-colors"
          >
            <Store className="w-3.5 h-3.5 text-indigo-500" strokeWidth={1.75} />
            <span className="max-w-[140px] truncate">{shopName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
          </button>

          {shopMenuOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-2xl p-1.5 z-50">
              <button
                type="button"
                onClick={() => {
                  setShopMenuOpen(false)
                  navigate('/settings')
                }}
                className="w-full text-left px-2.5 py-2 rounded-lg text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2"
              >
                <User className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
                <span>Store Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShopMenuOpen(false)
                  navigate('/settings')
                }}
                className="w-full text-left px-2.5 py-2 rounded-lg text-xs text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 flex items-center gap-2"
              >
                <KeyRound className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
                <span>Change Password</span>
              </button>
              <div className="my-1 border-t border-zinc-200 dark:border-zinc-800" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-2.5 py-2 rounded-lg text-xs text-rose-500 hover:bg-rose-500/10 flex items-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default TopNavbar
