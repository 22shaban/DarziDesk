import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Check, ChevronDown, Keyboard, Palette, Plus, Search } from 'lucide-react'
import { THEME_OPTIONS, useTheme } from '../../context/ThemeContext'

const AVATAR_COLORS = ['bg-[#B5CBF9]', 'bg-[#F5B8A8]', 'bg-[#D4B5F9]', 'bg-[#B7E4C7]']

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'T'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function TopBar({
  onOpenCmd,
  onOpenShortcuts,
  notifications,
  onRefreshNotifications,
  employees = [],
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const { theme, setTheme } = useTheme()
  const isStoqo = theme === 'stoqo'
  const [notifOpen, setNotifOpen] = useState(false)
  const [themeOpen, setThemeOpen] = useState(false)
  const notifRef = useRef(null)
  const themeRef = useRef(null)

  const readyAlertsCount = notifications.filter((n) => n.type === 'notification').length
  const visibleStaff = employees.slice(0, 3)
  const extraStaff = Math.max(0, employees.length - 3)
  const activeThemeOpt = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[0]

  useEffect(() => {
    setNotifOpen(false)
    setThemeOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header
      style={{
        backgroundColor: 'var(--bg-canvas)',
        borderBottom: 'var(--border-width) solid var(--border-color)',
      }}
      className="no-print sticky top-0 z-30 h-[56px] px-6 flex items-center justify-between gap-4 shrink-0"
    >
      {/* Left: Wide Rounded ⌘K Search Input */}
      <button
        type="button"
        onClick={onOpenCmd}
        aria-label="Open command palette"
        style={
          isStoqo
            ? { backgroundColor: '#F3F3F1', border: '1px solid transparent' }
            : { border: 'var(--border-width) solid var(--border-color)' }
        }
        className={`h-9 w-full max-w-[380px] px-3.5 ${
          isStoqo ? 'rounded-full' : 'rounded-[12px] bg-[var(--bg-surface)]'
        } hover:border-[var(--dd-border-strong)] inline-flex items-center justify-between gap-2 text-[12.5px] font-medium text-[var(--dd-muted)] hover:text-[var(--dd-ink)] transition-colors`}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Search orders, customers, fabrics...</span>
        </span>
        <kbd
          className={`font-mono-num text-[10.5px] font-bold px-1.5 py-0.5 rounded-[6px] text-[var(--dd-ink)] shrink-0 ${
            isStoqo
              ? 'bg-white border border-[#E5E5E0]'
              : 'border border-[var(--dd-border-soft)] bg-[var(--bg-subtle)]'
          }`}
        >
          ⌘K
        </kbd>
      </button>

      {/* Right: Local Pill, Tailor Avatar Stack, Theme Switcher, Bell, + New Order */}
      <div className="flex items-center gap-2.5 shrink-0">
        <span
          style={{
            backgroundColor: 'var(--badge-mint-bg)',
            color: 'var(--badge-mint-text)',
            border: 'var(--badge-border)',
          }}
          className="hidden md:inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-bold"
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: 'var(--badge-mint-text)' }}
          />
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
                style={isStoqo ? undefined : { border: 'var(--badge-border)' }}
                className={`w-7 h-7 rounded-full text-[#18181B] text-[10px] font-extrabold flex items-center justify-center ${
                  isStoqo ? 'ring-2 ring-white' : ''
                } ${AVATAR_COLORS[idx % AVATAR_COLORS.length]}`}
              >
                {initials(emp.name)}
              </span>
            ))}
            {extraStaff > 0 && (
              <span
                style={isStoqo ? undefined : { border: 'var(--badge-border)' }}
                className={`w-7 h-7 rounded-full bg-[var(--bg-subtle)] text-[10px] font-bold flex items-center justify-center ${
                  isStoqo ? 'ring-2 ring-white' : ''
                }`}
              >
                +{extraStaff}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onOpenShortcuts}
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (?)"
          className="dd-btn-outline h-8 w-8 inline-flex items-center justify-center"
        >
          <Keyboard className="w-4 h-4" strokeWidth={2} />
        </button>

        {/* 3-Theme Switcher Dropdown */}
        <div className="relative" ref={themeRef}>
          <button
            type="button"
            onClick={() => setThemeOpen((prev) => !prev)}
            aria-label="Switch theme"
            aria-expanded={themeOpen}
            className="dd-btn-outline h-8 px-2.5 inline-flex items-center gap-1.5 text-[11.5px]"
          >
            <Palette className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{activeThemeOpt.label}</span>
            <ChevronDown className="w-3 h-3 opacity-70" />
          </button>

          {themeOpen && (
            <div className="dd-popover absolute right-0 mt-2 w-44 p-1.5 z-50 space-y-0.5">
              {THEME_OPTIONS.map((opt) => {
                const selected = theme === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTheme(opt.id)
                      setThemeOpen(false)
                    }}
                    className={`w-full px-2.5 py-1.5 rounded-[9px] text-[12px] font-semibold flex items-center justify-between transition-colors ${
                      selected
                        ? 'dd-nav-active'
                        : 'text-[var(--dd-ink)] hover:bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              if (!notifOpen) onRefreshNotifications()
              setNotifOpen((prev) => !prev)
            }}
            aria-label="Notifications"
            className="dd-btn-outline relative h-8 w-8 inline-flex items-center justify-center"
          >
            <Bell className="w-4 h-4" strokeWidth={2} />
            {readyAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[var(--dd-coral)] border border-[#18181B]" />
            )}
          </button>

          {notifOpen && (
            <div className="dd-popover absolute right-0 mt-2 w-80 p-3.5 z-50">
              <div className="pb-2 mb-2 border-b border-[var(--dd-border-soft)] flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.08em]">
                <span>Notifications</span>
                <span
                  style={{
                    backgroundColor: 'var(--badge-mint-bg)',
                    color: 'var(--badge-mint-text)',
                    border: 'var(--badge-border)',
                  }}
                  className="font-mono-num px-2 py-0.5 rounded-full text-[10px]"
                >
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
