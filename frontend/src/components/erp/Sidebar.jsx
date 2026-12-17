import { NavLink } from 'react-router-dom'
import { LogOut, Store } from 'lucide-react'
import { SIDEBAR_GROUPS } from '../../constants/navigation'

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

function getInitials(name = 'Owner') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'OW'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function Sidebar({
  shopName,
  ownerName,
  counts = { activeOrders: 0, lowStock: 0 },
  onLogout,
}) {
  return (
    <aside
      aria-label="Workspace Navigation"
      className="no-print w-[230px] shrink-0 h-screen sticky top-0 flex flex-col border-r-[1.5px] border-[var(--dd-border)] bg-[var(--dd-canvas)]"
    >
      {/* Top Brand + Shop Switcher Card */}
      <div className="p-3.5 space-y-2.5 border-b-[1.5px] border-[var(--dd-border-soft)] shrink-0">
        <div className="flex items-center gap-2.5 px-1">
          <span className="w-7 h-7 rounded-[9px] bg-[var(--dd-butter)] text-[#18181B] border-[1.5px] border-[#18181B] flex items-center justify-center shrink-0">
            <TailorMark />
          </span>
          <span className="text-[16px] font-extrabold tracking-tight">DarziDesk</span>
        </div>

        <div className="px-3 py-2 rounded-[12px] border-[1.5px] border-[var(--dd-border)] bg-[var(--dd-surface)] flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-[8px] bg-[var(--dd-periwinkle)] text-[#18181B] border-[1.25px] border-[#18181B] flex items-center justify-center shrink-0">
            <Store className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold truncate leading-tight">{shopName}</div>
            <div className="text-[10.5px] font-medium text-[var(--dd-muted)] leading-tight mt-0.5">
              Local Atelier
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.section}>
            <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--dd-muted)]">
              {group.section}
            </div>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon
                const badgeVal = item.badgeKey ? counts[item.badgeKey] : 0
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `h-9 px-2.5 rounded-[10px] flex items-center justify-between gap-2 text-[12.5px] transition-all ${
                        isActive
                          ? 'bg-[var(--dd-butter)] text-[#18181B] font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] dark:shadow-[2px_2px_0px_#FAFAFA]'
                          : 'font-semibold text-[var(--dd-muted)] border-[1.5px] border-transparent hover:bg-[var(--dd-tint)] hover:text-[var(--dd-ink)]'
                      }`
                    }
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" strokeWidth={2} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {badgeVal > 0 && (
                      <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#18181B] text-[#FAF8F2] leading-none">
                        {badgeVal}
                      </span>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Footer: SQLite Status Card + Owner Profile Row */}
      <div className="p-3 border-t-[1.5px] border-[var(--dd-border-soft)] space-y-2.5 shrink-0">
        <div className="px-3 py-2 rounded-[12px] border-[1.5px] border-[var(--dd-border)] bg-[var(--dd-tint)]">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 border border-[#18181B]" />
            <span>Local DB Ready</span>
          </div>
          <div className="font-mono-num text-[10px] text-[var(--dd-muted)] mt-0.5">
            SQLite · darzidesk.db
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full border-[1.5px] border-[#18181B] bg-[var(--dd-coral)] text-[#18181B] font-extrabold text-[11px] flex items-center justify-center shrink-0">
              {getInitials(ownerName)}
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-bold truncate leading-tight">{ownerName}</div>
              <div className="text-[10.5px] font-medium text-[var(--dd-muted)] leading-tight">
                Owner
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="h-7 w-7 rounded-[8px] border-[1.5px] border-transparent hover:border-[var(--dd-border)] hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 inline-flex items-center justify-center shrink-0 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
