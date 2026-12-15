import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  FiBell,
  FiChevronDown,
  FiKey,
  FiLogOut,
  FiPlus,
  FiSearch,
  FiUser,
} from 'react-icons/fi'
import apiClient, { authStorage } from '../api/client'

function TopNavbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [shopMenuOpen, setShopMenuOpen] = useState(false)
  const [notifications, setNotifications] = useState([])

  const searchRef = useRef(null)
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
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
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
    }, 250)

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
    <header className="top-navbar">
      <div className="search-wrapper" ref={searchRef}>
        <div className="search-input-box">
          <FiSearch style={{ color: '#6e6a63' }} size={15} />
          <input
            type="text"
            className="search-input"
            placeholder="Search customers, orders, fabrics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (searchResults) setSearchOpen(true)
            }}
          />
        </div>

        {searchOpen && searchResults && (
          <div className="search-dropdown">
            {!hasSearchResults ? (
              <div className="px-3 py-2 small" style={{ color: '#6e6a63' }}>
                No matching records found.
              </div>
            ) : (
              <>
                {searchResults.customers?.length > 0 && (
                  <div className="mb-2">
                    <div className="px-2 py-1 micro-label">Customers</div>
                    {searchResults.customers.map((c) => (
                      <button
                        key={`c-${c.id}`}
                        type="button"
                        className="dropdown-item px-2 py-2 small"
                        onClick={() => {
                          setSearchOpen(false)
                          navigate('/customers')
                        }}
                      >
                        {c.name} <span style={{ color: '#6e6a63' }}>({c.phone})</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.orders?.length > 0 && (
                  <div className="mb-2">
                    <div className="px-2 py-1 micro-label">Orders</div>
                    {searchResults.orders.map((o) => (
                      <button
                        key={`o-${o.id}`}
                        type="button"
                        className="dropdown-item px-2 py-2 small"
                        onClick={() => {
                          setSearchOpen(false)
                          navigate('/orders')
                        }}
                      >
                        {o.order_number} — {o.customer_name} ({o.garment_type})
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.fabrics?.length > 0 && (
                  <div>
                    <div className="px-2 py-1 micro-label">Fabrics</div>
                    {searchResults.fabrics.map((f) => (
                      <button
                        key={`f-${f.id}`}
                        type="button"
                        className="dropdown-item px-2 py-2 small"
                        onClick={() => {
                          setSearchOpen(false)
                          navigate('/inventory')
                        }}
                      >
                        {f.name} ({f.color}) — {f.quantity_meters}m
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="d-flex align-items-center gap-3">
        <div className="position-relative" ref={notifRef}>
          <button
            type="button"
            className="btn-atelier-outline position-relative"
            style={{ padding: '8px 12px', borderColor: '#d9d5cd' }}
            onClick={() => {
              if (!notifOpen) refreshNotifications()
              setNotifOpen((prev) => !prev)
            }}
            aria-label="Notifications"
          >
            <FiBell size={15} />
            {readyAlertsCount > 0 && (
              <span className="tabular-nums" style={{ fontSize: '10px' }}>
                {readyAlertsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="dropdown-menu dropdown-menu-end show p-3"
              style={{ width: 340, right: 0, left: 'auto', marginTop: 8 }}
            >
              <div className="pb-2 mb-2 micro-label" style={{ borderBottom: '1px solid #d9d5cd', color: '#0d0d0d' }}>
                Notifications &amp; Activity
              </div>
              {notifications.length === 0 ? (
                <div className="py-3 small text-center" style={{ color: '#6e6a63' }}>
                  No recent notifications.
                </div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="pb-2 small"
                      style={{ borderBottom: '1px solid #e5e1d8' }}
                    >
                      <div style={{ color: '#0d0d0d' }}>{item.message}</div>
                      <div className="micro-label mt-1" style={{ fontSize: '9px' }}>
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
          className="btn-atelier"
          onClick={() => navigate('/orders?new=1')}
        >
          <FiPlus size={14} />
          <span>New Order</span>
        </button>

        <div className="position-relative" ref={shopMenuRef}>
          <button
            type="button"
            className="btn-atelier-outline"
            style={{ borderColor: '#d9d5cd', padding: '9px 14px' }}
            onClick={() => setShopMenuOpen((prev) => !prev)}
          >
            <span>{shopName}</span>
            <FiChevronDown size={13} />
          </button>

          {shopMenuOpen && (
            <div
              className="dropdown-menu dropdown-menu-end show"
              style={{ right: 0, left: 'auto', marginTop: 8, minWidth: 200 }}
            >
              <button
                type="button"
                className="dropdown-item d-flex align-items-center gap-2 small py-2"
                onClick={() => {
                  setShopMenuOpen(false)
                  navigate('/settings')
                }}
              >
                <FiUser size={13} />
                <span>Store Profile</span>
              </button>
              <button
                type="button"
                className="dropdown-item d-flex align-items-center gap-2 small py-2"
                onClick={() => {
                  setShopMenuOpen(false)
                  navigate('/settings')
                }}
              >
                <FiKey size={13} />
                <span>Change Password</span>
              </button>
              <div className="dropdown-divider" style={{ borderColor: '#d9d5cd' }} />
              <button
                type="button"
                className="dropdown-item d-flex align-items-center gap-2 small py-2"
                style={{ color: '#7f1d1d' }}
                onClick={handleLogout}
              >
                <FiLogOut size={13} />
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
