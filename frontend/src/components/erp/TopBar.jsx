import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, Moon, Plus, Search, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { NAV_GROUPS } from './ModuleRail'

function resolveBreadcrumb(pathname) {
  for (const group of NAV_GROUPS) {
    const match = group.items.find((item) => pathname.startsWith(item.to))
    if (match) {
      const sectionTitle =
        group.section.charAt(0) + group.section.slice(1).toLowerCase()
      return { section: sectionTitle, page: match.label }
    }
  }
  return { section: 'Operations', page: 'Overview' }
}

export function TopBar({ onOpenCmd, notifications, onRefreshNotifications }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [notifOpen, setNotifOpen] = useState(false)
  const notifRef = useRef(null)

  const breadcrumb = resolveBreadcrumb(location.pathname)
  const readyAlertsCount = notifications.filter((n) => n.type === 'notification').length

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
    <header className="no-print sticky top-0 z-30 h-11 border-b border-[var(--dd-border)] bg-[var(--dd-surface)] px-5 flex items-center justify-between gap-4 shrink-0">
      {/* Left: Live Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] min-w-0">
        <span className="text-[var(--dd-muted)] font-medium">{breadcrumb.section}</span>
        <ChevronRight className="w-3.5 h-3.5 text-[var(--dd-muted)] shrink-0" />
        <span className="font-semibold text-[var(--dd-ink)] truncate">{breadcrumb.page}</span>
      </nav>

      {/* Right: cmdk Trigger, Theme Toggle, Notifications, + New Order */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenCmd}
          aria-label="Open command palette"
          className="h-7 px-2.5 border border-[var(--dd-border)] rounded-[3px] bg-[var(--dd-canvas)] hover:border-[var(--dd-border-strong)] inline-flex items-center gap-2 text-[11.5px] text-[var(--dd-muted)] hover:text-[var(--dd-ink)] transition-colors"
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline">Search orders, customers, or jump...</span>
          <kbd className="font-mono-num text-[10px] px-1 py-0.2 border border-[var(--dd-border)] rounded-[2px] bg-[var(--dd-surface)] text-[var(--dd-muted)]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={theme === 'dark' ? 'Switch to Off-White Light' : 'Switch to AMOLED Dark'}
          className="h-7 w-7 border border-[var(--dd-border)] rounded-[3px] inline-flex items-center justify-center text-[var(--dd-ink)] hover:border-[var(--dd-border-strong)] hover:bg-[var(--dd-hover)] transition-colors"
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
              if (!notifOpen) onRefreshNotifications()
              setNotifOpen((prev) => !prev)
            }}
            aria-label="Notifications"
            className="relative h-7 w-7 border border-[var(--dd-border)] rounded-[3px] inline-flex items-center justify-center text-[var(--dd-ink)] hover:border-[var(--dd-border-strong)] hover:bg-[var(--dd-hover)] transition-colors"
          >
            <Bell className="w-3.5 h-3.5" strokeWidth={1.75} />
            {readyAlertsCount > 0 && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
            )}
          </button>

          {notifOpen && (
            <div className="dd-popover absolute right-0 mt-1.5 w-80 p-3 z-50">
              <div className="pb-2 mb-2 border-b border-[var(--dd-border)] flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em]">
                <span>Notifications</span>
                <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
                  {readyAlertsCount} ready
                </span>
              </div>
              {notifications.length === 0 ? (
                <div className="py-4 text-center text-[12px] text-[var(--dd-muted)]">
                  No recent activity.
                </div>
              ) : (
                <div className="divide-y divide-[var(--dd-border)] max-h-72 overflow-y-auto">
                  {notifications.map((item) => (
                    <div key={item.id} className="py-2 text-[12px]">
                      <div>{item.message}</div>
                      <div className="mt-0.5 text-[10px] uppercase tracking-wider text-[var(--dd-muted)]">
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
          className="dd-btn-primary h-7 px-3 inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
          <span>New Order</span>
          <kbd className="font-mono-num text-[9px] px-1 border border-white/30 rounded-[2px] opacity-80">
            N
          </kbd>
        </button>
      </div>
    </header>
  )
}
