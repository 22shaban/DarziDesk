import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  LogOut,
  Moon,
  Plus,
  Search,
  Sun,
} from 'lucide-react'
import { MORE_NAV, PRIMARY_NAV } from '../../constants/navigation'
import { useTheme } from '../../context/ThemeContext'

function TailorMark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="4" cy="12" r="2.1" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="2.1" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5.4 10.3L11.5 2.2M10.6 10.3L4.5 2.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function TopBar({
  shopName,
  onLogout,
  onOpenCmd,
  notifications,
  onRefreshNotifications,
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [moreOpen, setMoreOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const moreRef = useRef(null)
  const notifRef = useRef(null)

  const readyAlertsCount = notifications.filter((n) => n.type === 'notification').length
  const isMoreActive = MORE_NAV.some((item) => location.pathname.startsWith(item.to))

  useEffect(() => {
    setMoreOpen(false)
    setNotifOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) {
        setMoreOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="no-print sticky top-0 z-30 h-[60px] border-b-[1.5px] border-[var(--dd-border)] bg-[var(--dd-canvas)]">
      <div className="h-full max-w-[1440px] mx-auto px-8 flex items-center justify-between gap-4">
        {/* Left: TailorMark + DARZIDESK // 02 + Shop Name */}
        <div className="flex items-center gap-2.5 shrink-0">
          <NavLink
            to="/dashboard"
            className="inline-flex items-center gap-2 font-mono-num text-[12px] font-extrabold tracking-[0.1em] uppercase text-[var(--dd-ink)]"
          >
            <span className="w-7 h-7 rounded-[9px] bg-[var(--dd-butter)] text-[#18181B] border-[1.5px] border-[#18181B] flex items-center justify-center">
              <TailorMark />
            </span>
            <span>DARZIDESK // 02</span>
          </NavLink>
          <span className="hidden xl:inline-block px-2 py-0.5 rounded-full border border-[var(--dd-border-soft)] bg-[var(--dd-tint)] text-[10.5px] font-semibold text-[var(--dd-muted)] truncate max-w-[150px]">
            {shopName}
          </span>
        </div>

        {/* Center: Horizontal Architectural Navigation */}
        <nav aria-label="Primary navigation" className="flex items-center gap-1.5 overflow-x-auto">
          {PRIMARY_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={`Press ${item.shortcut}`}
              className={({ isActive }) =>
                `h-8 px-2.5 rounded-[10px] inline-flex items-center text-[11.5px] font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-[var(--dd-butter)] text-[#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] dark:shadow-[2px_2px_0px_#FAFAFA]'
                    : 'text-[var(--dd-muted)] border-[1.5px] border-transparent hover:bg-[var(--dd-tint)] hover:text-[var(--dd-ink)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          {/* 06 More Dropdown */}
          <div className="relative" ref={moreRef}>
            <button
              type="button"
              onClick={() => setMoreOpen((prev) => !prev)}
              className={`h-8 px-2.5 rounded-[10px] inline-flex items-center gap-1 text-[11.5px] font-bold whitespace-nowrap transition-all ${
                isMoreActive
                  ? 'bg-[var(--dd-butter)] text-[#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] dark:shadow-[2px_2px_0px_#FAFAFA]'
                  : 'text-[var(--dd-muted)] border-[1.5px] border-transparent hover:bg-[var(--dd-tint)] hover:text-[var(--dd-ink)]'
              }`}
            >
              <span>06 More</span>
              <ChevronDown className="w-3.5 h-3.5" strokeWidth={2.2} />
            </button>

            {moreOpen && (
              <div className="dd-popover absolute top-10 left-0 w-48 p-1.5 z-50 space-y-0.5">
                {MORE_NAV.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `px-3 py-2 rounded-[9px] text-[12px] font-bold flex items-center justify-between transition-colors ${
                          isActive
                            ? 'bg-[var(--dd-butter)] text-[#18181B] border border-[#18181B]'
                            : 'text-[var(--dd-ink)] hover:bg-[var(--dd-tint)]'
                        }`
                      }
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono-num text-[10px] opacity-60">{item.shortcut}</span>
                    </NavLink>
                  )
                })}
                <div className="my-1 border-t-[1.5px] border-[var(--dd-border-soft)]" />
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full text-left px-3 py-2 rounded-[9px] text-[12px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 inline-flex items-center gap-2"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Right: ⌘K Pill, Theme Toggle, Notifications, + New Order */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCmd}
            aria-label="Open command palette"
            className="h-8 px-2.5 border-[1.5px] border-[var(--dd-border)] rounded-[10px] bg-[var(--dd-surface)] hover:border-[var(--dd-border-strong)] inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[var(--dd-muted)] hover:text-[var(--dd-ink)] transition-colors"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <kbd className="font-mono-num text-[10.5px] font-bold text-[var(--dd-ink)]">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === 'dark' ? 'Switch to Warm Cream Light' : 'Switch to AMOLED Dark'}
            className="h-8 w-8 border-[1.5px] border-[var(--dd-border)] rounded-[10px] bg-[var(--dd-surface)] inline-flex items-center justify-center text-[var(--dd-ink)] hover:bg-[var(--dd-tint)] transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" strokeWidth={2} />
            ) : (
              <Moon className="w-4 h-4" strokeWidth={2} />
            )}
          </button>

          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                if (!notifOpen) onRefreshNotifications()
                setNotifOpen((prev) => !prev)
              }}
              aria-label="Notifications"
              className="relative h-8 w-8 border-[1.5px] border-[var(--dd-border)] rounded-[10px] bg-[var(--dd-surface)] inline-flex items-center justify-center text-[var(--dd-ink)] hover:bg-[var(--dd-tint)] transition-colors"
            >
              <Bell className="w-4 h-4" strokeWidth={2} />
              {readyAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--dd-coral)] border-[1.5px] border-[#18181B]" />
              )}
            </button>

            {notifOpen && (
              <div className="dd-popover absolute right-0 mt-2 w-80 p-3.5 z-50">
                <div className="pb-2 mb-2 border-b-[1.5px] border-[var(--dd-border-soft)] flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.08em]">
                  <span>Notifications</span>
                  <span className="font-mono-num px-2 py-0.5 rounded-full bg-[var(--dd-mint)] text-[#18181B] border border-[#18181B] text-[10px]">
                    {readyAlertsCount} ready
                  </span>
                </div>
                {notifications.length === 0 ? (
                  <div className="py-4 text-center text-[12px] text-[var(--dd-muted)]">
                    No recent activity.
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--dd-border-soft)] max-h-72 overflow-y-auto">
                    {notifications.map((item) => (
                      <div key={item.id} className="py-2 text-[12px]">
                        <div className="font-medium">{item.message}</div>
                        <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--dd-muted)]">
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
            title="New Order (Press N)"
            className="dd-btn-primary h-8 px-3 inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>New Order</span>
            <kbd className="font-mono-num text-[9.5px] px-1 border border-[#18181B]/35 rounded-[4px] bg-white/40">
              N
            </kbd>
          </button>
        </div>
      </div>
    </header>
  )
}
