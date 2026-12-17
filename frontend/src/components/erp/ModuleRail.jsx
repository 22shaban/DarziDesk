import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  ClipboardList,
  FileText,
  Layers,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Ruler,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react'

export const NAV_GROUPS = [
  {
    section: 'OPERATIONS',
    items: [
      { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, shortcut: '1' },
      { label: 'Orders', to: '/orders', icon: ClipboardList, shortcut: '2' },
      { label: 'Customers', to: '/customers', icon: Users, shortcut: '3' },
      { label: 'Measurements', to: '/measurements', icon: Ruler, shortcut: '4' },
    ],
  },
  {
    section: 'INVENTORY',
    items: [
      { label: 'Fabric Stock', to: '/inventory', icon: Layers, shortcut: '5' },
    ],
  },
  {
    section: 'FINANCE',
    items: [
      { label: 'Invoices', to: '/invoices', icon: FileText, shortcut: '6' },
      { label: 'Reports', to: '/reports', icon: BarChart3, shortcut: '7' },
    ],
  },
  {
    section: 'SYSTEM',
    items: [
      { label: 'Employees', to: '/employees', icon: UserCheck, shortcut: '8' },
      { label: 'Settings', to: '/settings', icon: Settings, shortcut: '9' },
    ],
  },
]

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
      <circle cx="4" cy="12" r="2.1" stroke="currentColor" strokeWidth="1.35" />
      <circle cx="12" cy="12" r="2.1" stroke="currentColor" strokeWidth="1.35" />
      <path
        d="M5.4 10.3L11.5 2.2M10.6 10.3L4.5 2.2"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function ModuleRail({ collapsed, onToggleCollapse, shopName, onLogout }) {
  return (
    <aside
      aria-label="ERP Module Rail"
      className={`no-print shrink-0 h-screen sticky top-0 flex flex-col border-r border-[var(--dd-border)] bg-[var(--dd-surface)] transition-[width] duration-150 ${
        collapsed ? 'w-[56px]' : 'w-[200px]'
      }`}
    >
      {/* Brand + Shop Header (44px matching TopBar) */}
      <div className="h-11 px-3 border-b border-[var(--dd-border)] flex items-center gap-2.5 shrink-0">
        <div className="w-6 h-6 rounded-[3px] bg-[var(--dd-accent)] text-[var(--dd-accent-ink)] flex items-center justify-center shrink-0">
          <TailorMark />
        </div>
        {!collapsed && (
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-bold tracking-tight truncate leading-none">
              DarziDesk
            </div>
            <div className="text-[10px] text-[var(--dd-muted)] truncate mt-0.5 leading-none">
              {shopName}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.section}>
            {!collapsed ? (
              <div className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--dd-muted)]">
                {group.section}
              </div>
            ) : (
              <div className="mx-2 mb-1.5 border-t border-[var(--dd-border)] first:hidden" />
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={collapsed ? `${item.label} (${item.shortcut})` : `Press ${item.shortcut}`}
                    className={({ isActive }) =>
                      `h-8 px-2 rounded-[3px] flex items-center gap-2.5 text-[12.5px] font-medium transition-colors ${
                        collapsed ? 'justify-center px-0' : ''
                      } ${
                        isActive
                          ? 'bg-[var(--dd-accent-soft)] text-[var(--dd-accent)] font-semibold'
                          : 'text-[var(--dd-muted)] hover:bg-[var(--dd-hover)] hover:text-[var(--dd-ink)]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                    {!collapsed && (
                      <>
                        <span className="truncate flex-1">{item.label}</span>
                        <span className="font-mono-num text-[10px] opacity-45">
                          {item.shortcut}
                        </span>
                      </>
                    )}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer: DB Status + Collapse + Logout */}
      <div className="border-t border-[var(--dd-border)] p-2 space-y-1 shrink-0">
        {!collapsed && (
          <div className="px-2 py-1.5 flex items-center justify-between text-[10px] font-mono-num text-[var(--dd-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>SQLite · Local</span>
            </span>
          </div>
        )}
        <div className={`flex items-center gap-1 ${collapsed ? 'flex-col' : 'justify-between'}`}>
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="h-7 px-2 rounded-[3px] flex items-center gap-2 text-[11px] text-[var(--dd-muted)] hover:text-[var(--dd-ink)] hover:bg-[var(--dd-hover)] transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-3.5 h-3.5" />
            ) : (
              <>
                <PanelLeftClose className="w-3.5 h-3.5" />
                <span>Collapse</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            aria-label="Sign out"
            className="h-7 px-2 rounded-[3px] flex items-center gap-1.5 text-[11px] text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  )
}
