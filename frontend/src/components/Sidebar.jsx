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
      className={`no-print sticky top-0 h-screen flex flex-col shrink-0 bg-[#203228] text-[#F7E4E8] border-r border-[#355342] transition-all duration-150 z-30 ${
        collapsed ? 'w-[68px]' : 'w-[240px]'
      }`}
    >
      <div className="h-14 px-3.5 flex items-center justify-between border-b border-[#355342]/70">
        {!collapsed && (
          <NavLink to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#355342] border border-[#F7E4E8]/25 flex items-center justify-center text-[#F7E4E8]">
              <Scissors className="w-3.5 h-3.5" strokeWidth={1.75} />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-[#F7E4E8]">
              DarziDesk
            </span>
          </NavLink>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-label="Toggle sidebar"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`p-1.5 rounded-lg text-[#D7DDD9] hover:text-white hover:bg-[#355342] transition-colors ${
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
              `relative flex items-center gap-3 px-2.5 py-2 rounded-lg text-[12px] font-medium uppercase tracking-wider transition-colors ${
                collapsed ? 'justify-center' : ''
              } ${
                isActive
                  ? 'bg-[#355342] text-[#F7E4E8] font-semibold'
                  : 'text-[#D7DDD9]/80 hover:text-[#F7E4E8] hover:bg-[#355342]/45'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#F7E4E8]" />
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
