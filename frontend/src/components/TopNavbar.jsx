import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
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
    <header className="no-print sticky top-0 z-20 h-14 px-6 border-b border-[#355342]/25 dark:border-[#D7DDD9]/15 bg-[#F7E4E8]/90 dark:bg-[#141F19]/90 backdrop-blur-md flex items-center justify-between gap-4">
      {/* Command-style Global Search */}
      <div className="relative w-80 md:w-96" ref={searchRef}>
        <div className="flex items-center gap-2 h-9 px-3 rounded-lg border border-[#355342]/30 dark:border-[#D7DDD9]/20 bg-white/80 dark:bg-[#1B2A22] focus-within:border-[#355342] dark:focus-within:border-[#F7E4E8] transition-colors">
          <Search className="w-3.5 h-3.5 text-[#355342] dark:text-[#D7DDD9] shrink-0" strokeWidth={1.75} />
          <input
            ref={searchInputRef}
            type="text"
            className="w-full bg-transparent text-[13px] text-[#203228] dark:text-[#F7E4E8] placeholder-[#203228]/50 dark:placeholder-[#D7DDD9]/50 outline-none"
            placeholder="Search customers, orders, fabrics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (searchResults) setSearchOpen(true)
            }}
          />
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono text-[#355342] dark:text-[#D7DDD9] bg-[#D7DDD9]/60 dark:bg-[#23362C] rounded border border-[#355342]/25">
            Ctrl K
          </kbd>
        </div>

        {searchOpen && searchResults && (
          <div className="sonder-card absolute top-11 left-0 right-0 shadow-2xl p-2 max-h-80 overflow-y-auto z-50">
            {!hasSearchResults ? (
              <div className="px-3 py-3 text-xs opacity-60">No matching records found.</div>
            ) : (
              <div className="space-y-2">
                {searchResults.customers?.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider opacity-60">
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
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-[#D7DDD9]/50 dark:hover:bg-[#23362C] flex items-center justify-between"
                      >
                        <span className="font-medium">{c.name}</span>
                        <span className="font-mono-num opacity-70">{c.phone}</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.orders?.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider opacity-60">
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
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-[#D7DDD9]/50 dark:hover:bg-[#23362C] flex items-center justify-between"
                      >
                        <span>
                          <span className="font-mono-num font-semibold text-[#355342] dark:text-[#F7E4E8]">
                            {o.order_number}
                          </span>{' '}
                          · {o.customer_name}
                        </span>
                        <span className="opacity-70">{o.garment_type}</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.fabrics?.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider opacity-60">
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
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-[#D7DDD9]/50 dark:hover:bg-[#23362C] flex items-center justify-between"
                      >
                        <span>
                          {f.name} <span className="opacity-70">({f.color})</span>
                        </span>
                        <span className="font-mono-num opacity-70">{f.quantity_meters} m</span>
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
          title={theme === 'dark' ? 'Switch to Sonder Light' : 'Switch to Botanical Dark'}
          className="h-9 w-9 rounded-lg border border-[#355342]/30 dark:border-[#D7DDD9]/20 bg-white/80 dark:bg-[#1B2A22] text-[#203228] dark:text-[#F7E4E8] hover:bg-[#D7DDD9] dark:hover:bg-[#23362C] flex items-center justify-center transition-colors"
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
            className="relative h-9 w-9 rounded-lg border border-[#355342]/30 dark:border-[#D7DDD9]/20 bg-white/80 dark:bg-[#1B2A22] text-[#203228] dark:text-[#F7E4E8] hover:bg-[#D7DDD9] dark:hover:bg-[#23362C] flex items-center justify-center transition-colors"
          >
            <Bell className="w-4 h-4" strokeWidth={1.75} />
            {readyAlertsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#824953] text-[#F7E4E8] font-mono-num text-[10px] font-bold flex items-center justify-center">
                {readyAlertsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="sonder-card absolute right-0 mt-2 w-80 shadow-2xl p-3 z-50">
              <div className="pb-2 mb-2 border-b border-[#355342]/20 text-xs font-semibold uppercase tracking-wider">
                Notifications &amp; Activity
              </div>
              {notifications.length === 0 ? (
                <div className="py-4 text-center text-xs opacity-60">
                  No recent notifications.
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="p-2.5 rounded-lg bg-[#D7DDD9]/45 dark:bg-[#23362C] border border-[#355342]/15 text-xs"
                    >
                      <div>{item.message}</div>
                      <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider opacity-60">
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
          className="sonder-btn-primary h-9 px-3.5 text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
          <span>New Order</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
        </button>

        <div className="relative" ref={shopMenuRef}>
          <button
            type="button"
            onClick={() => setShopMenuOpen((prev) => !prev)}
            className="h-9 px-3 rounded-lg border border-[#355342]/30 dark:border-[#D7DDD9]/20 bg-white/80 dark:bg-[#1B2A22] text-[#203228] dark:text-[#F7E4E8] hover:bg-[#D7DDD9] dark:hover:bg-[#23362C] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Store className="w-3.5 h-3.5 text-[#355342] dark:text-[#D7DDD9]" strokeWidth={1.75} />
            <span className="max-w-[140px] truncate">{shopName}</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-60" strokeWidth={1.75} />
          </button>

          {shopMenuOpen && (
            <div className="sonder-card absolute right-0 mt-2 w-48 shadow-2xl p-1.5 z-50">
              <button
                type="button"
                onClick={() => {
                  setShopMenuOpen(false)
                  navigate('/settings')
                }}
                className="w-full text-left px-2.5 py-2 rounded-lg text-xs hover:bg-[#D7DDD9]/50 dark:hover:bg-[#23362C] flex items-center gap-2"
              >
                <User className="w-3.5 h-3.5 opacity-70" strokeWidth={1.75} />
                <span>Store Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShopMenuOpen(false)
                  navigate('/settings')
                }}
                className="w-full text-left px-2.5 py-2 rounded-lg text-xs hover:bg-[#D7DDD9]/50 dark:hover:bg-[#23362C] flex items-center gap-2"
              >
                <KeyRound className="w-3.5 h-3.5 opacity-70" strokeWidth={1.75} />
                <span>Change Password</span>
              </button>
              <div className="my-1 border-t border-[#355342]/20" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-2.5 py-2 rounded-lg text-xs text-[#824953] dark:text-rose-400 hover:bg-[#824953]/10 flex items-center gap-2"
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
