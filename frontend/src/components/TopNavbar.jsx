import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  FiBell,
  FiChevronDown,
  FiKey,
  FiLogOut,
  FiPlus,
  FiSearch,
  FiShoppingBag,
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
          <FiSearch className="text-muted" size={16} />
          <input
            type="text"
            className="search-input"
            placeholder="Global search (customers, orders, fabrics)..."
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
              <div className="px-3 py-2 text-muted small">No matching records found.</div>
            ) : (
              <>
                {searchResults.customers?.length > 0 && (
                  <div className="mb-2">
                    <div className="px-2 py-1 text-uppercase text-muted fw-semibold" style={{ fontSize: '0.7rem' }}>
                      Customers
                    </div>
                    {searchResults.customers.map((c) => (
                      <button
                        key={`c-${c.id}`}
                        type="button"
                        className="dropdown-item rounded px-2 py-1 small"
                        onClick={() => {
                          setSearchOpen(false)
                          navigate('/customers')
                        }}
                      >
                        {c.name} <span className="text-muted">({c.phone})</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchResults.orders?.length > 0 && (
                  <div className="mb-2">
                    <div className="px-2 py-1 text-uppercase text-muted fw-semibold" style={{ fontSize: '0.7rem' }}>
                      Orders
                    </div>
                    {searchResults.orders.map((o) => (
                      <button
                        key={`o-${o.id}`}
                        type="button"
                        className="dropdown-item rounded px-2 py-1 small"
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
                    <div className="px-2 py-1 text-uppercase text-muted fw-semibold" style={{ fontSize: '0.7rem' }}>
                      Fabrics
                    </div>
                    {searchResults.fabrics.map((f) => (
                      <button
                        key={`f-${f.id}`}
                        type="button"
                        className="dropdown-item rounded px-2 py-1 small"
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
            className="btn btn-light position-relative border rounded-circle d-inline-flex align-items-center justify-content-center"
            style={{ width: 38, height: 38 }}
            onClick={() => {
              if (!notifOpen) refreshNotifications()
              setNotifOpen((prev) => !prev)
            }}
            aria-label="Notifications"
          >
            <FiBell size={17} />
            {readyAlertsCount > 0 && (
              <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill"
                style={{ backgroundColor: '#c8a24d', color: '#0a162b', fontSize: '0.68rem' }}
              >
                {readyAlertsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="dropdown-menu dropdown-menu-end show shadow-sm p-2"
              style={{ width: 320, right: 0, left: 'auto', marginTop: 8 }}
            >
              <div className="px-2 py-1 border-bottom fw-semibold small" style={{ color: '#0f2140' }}>
                Notifications &amp; Activity
              </div>
              {notifications.length === 0 ? (
                <div className="px-2 py-3 text-muted small text-center">No recent notifications.</div>
              ) : (
                <div className="d-flex flex-column gap-1 mt-1">
                  {notifications.map((item) => (
                    <div key={item.id} className="px-2 py-2 rounded bg-light small">
                      <div className="fw-medium text-dark">{item.message}</div>
                      <div className="text-muted" style={{ fontSize: '0.72rem' }}>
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
          className="btn-gold"
          onClick={() => navigate('/orders?new=1')}
        >
          <FiPlus size={16} />
          <span>New Order</span>
        </button>

        <div className="position-relative" ref={shopMenuRef}>
          <button
            type="button"
            className="btn btn-light border d-inline-flex align-items-center gap-2 px-3 py-2"
            style={{ borderRadius: 8, fontSize: '0.88rem', fontWeight: 600, color: '#0f2140' }}
            onClick={() => setShopMenuOpen((prev) => !prev)}
          >
            <FiShoppingBag size={15} style={{ color: '#c8a24d' }} />
            <span>{shopName}</span>
            <FiChevronDown size={15} />
          </button>

          {shopMenuOpen && (
            <div
              className="dropdown-menu dropdown-menu-end show shadow-sm"
              style={{ right: 0, left: 'auto', marginTop: 8, minWidth: 190 }}
            >
              <button
                type="button"
                className="dropdown-item d-flex align-items-center gap-2 small py-2"
                onClick={() => {
                  setShopMenuOpen(false)
                  navigate('/settings')
                }}
              >
                <FiUser size={14} />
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
                <FiKey size={14} />
                <span>Change Password</span>
              </button>
              <div className="dropdown-divider" />
              <button
                type="button"
                className="dropdown-item d-flex align-items-center gap-2 small py-2 text-danger"
                onClick={handleLogout}
              >
                <FiLogOut size={14} />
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
