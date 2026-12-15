import {
  BarChart3,
  Briefcase,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  Layers,
  LayoutDashboard,
  Package,
  Ruler,
  Scissors,
  Settings,
  Users,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Orders', to: '/orders', icon: Package },
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Measurements', to: '/measurements', icon: Ruler },
  { label: 'Inventory', to: '/inventory', icon: Layers },
  { label: 'Employees', to: '/employees', icon: Briefcase },
  { label: 'Invoices', to: '/invoices', icon: FileText },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
  { label: 'Settings', to: '/settings', icon: Settings },
]

function Sidebar({ collapsed, onToggle }) {
  return (
    <aside
      aria-label="Main navigation"
      className={`no-print sticky top-0 h-screen flex flex-col shrink-0 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D0D10] transition-all duration-150 z-30 ${
        collapsed ? 'w-[68px]' : 'w-[240px]'
      }`}
    >
      <div className="h-14 px-3.5 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
        {!collapsed && (
          <NavLink to="/dashboard" className="flex items-center gap-2.5 group">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm">
              <Scissors className="w-4 h-4" strokeWidth={1.75} />
            </div>
            <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              DarziDesk
            </span>
          </NavLink>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label="Toggle sidebar"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`p-1.5 rounded-md text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/70 transition-colors ${
            collapsed ? 'mx-auto' : ''
          }`}
        >
          {collapsed ? (
            <ChevronsRight className="w-4 h-4" strokeWidth={1.75} />
          ) : (
            <ChevronsLeft className="w-4 h-4" strokeWidth={1.75} />
          )}
        </button>
      </div>

      <nav className="flex-1 py-3 px-2.5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                collapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-zinc-50'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-indigo-500" />
                )}
                <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                {!collapsed && <span className="truncate">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
