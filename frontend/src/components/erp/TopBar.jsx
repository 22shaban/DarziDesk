import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Moon, Plus, Search, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'

const AVATAR_COLORS = ['bg-[#B5CBF9]', 'bg-[#F5B8A8]', 'bg-[#D4B5F9]', 'bg-[#B7E4C7]']

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'T'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function TopBar({
  onOpenCmd,
  notifications,
  onRefreshNotifications,
  employees = [],
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef(null)

  const readyAlertsCount = notifications.filter((n) => n.type === 'notification').length
  const visibleStaff = employees.slice(0, 3)
  const extraStaff = Math.max(0, employees.length - 3)

  useEffect(() => {
    setNotifOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="no-print sticky top-0 z-30 h-[56px] border-b-[1.5px] border-[var(--dd-border)] bg-[var(--dd-canvas)] px-6 flex items-center justify-between gap-4 shrink-0">
      {/* Left: Wide Rounded ⌘K Search Input */}
      <button
        type="button"
        onClick={onOpenCmd}
        aria-label="Open command palette"
        className="h-9 w-full max-w-[380px] px-3.5 border-[1.5px] border-[var(--dd-border)] rounded-[12px] bg-[var(--dd-surface)] hover:border-[var(--dd-border-strong)] inline-flex items-center justify-between gap-2 text-[12.5px] font-medium text-[var(--dd-muted)] hover:text-[var(--dd-ink)] transition-colors"
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Search orders, customers, fabrics...</span>
        </span>
        <kbd className="font-mono-num text-[10.5px] font-bold px-1.5 py-0.5 border border-[var(--dd-border-soft)] rounded-[6px] bg-[var(--dd-tint)] text-[var(--dd-ink)] shrink-0">
          ⌘K
        </kbd>
      </button>

      {/* Right: Local Pill, Tailor Avatar Stack, Theme Toggle, Bell, + New Order */}
      <div className="flex items-center gap-2.5 shrink-0">
        <span className="hidden md:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border-[1.25px] border-[#18181B] bg-[var(--dd-mint)] text-[#18181B] text-[11px] font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-[#18181B]" />
          <span>Local</span>
        </span>

        {employees.length > 0 && (
          <button
            type="button"
            onClick={() => navigate('/employees')}
            title="Workshop tailors"
            className="hidden sm:flex items-center -space-x-2 pr-1"
          >
            {visibleStaff.map((emp, idx) => (
              <span
                key={emp.id}
                className={`w-7 h-7 rounded-full border-[1.5px] border-[#18181B] text-[#18181B] text-[10px] font-extrabold flex items-center justify-center ${
                  AVATAR_COLORS[idx % AVATAR_COLORS.length]
                }`}
              >
                {initials(emp.name)}
              </span>
            ))}
            {extraStaff > 0 && (
              <span className="w-7 h-7 rounded-full border-[1.5px] border-[#18181B] bg-[var(--dd-tint)] text-[10px] font-bold flex items-center justify-center">
                +{extraStaff}
              </span>
            )}
          </button>
        )}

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
          className="dd-btn-primary h-8 px-3.5 inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>New Order</span>
        </button>
      </div>
    </header>
  )
}
