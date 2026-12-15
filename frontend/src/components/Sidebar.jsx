import {
  FiBarChart2,
  FiBriefcase,
  FiChevronsLeft,
  FiChevronsRight,
  FiFileText,
  FiHome,
  FiLayers,
  FiPackage,
  FiScissors,
  FiSettings,
  FiSliders,
  FiUsers,
} from 'react-icons/fi'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: FiHome },
  { label: 'Orders', to: '/orders', icon: FiPackage },
  { label: 'Customers', to: '/customers', icon: FiUsers },
  { label: 'Measurements', to: '/measurements', icon: FiSliders },
  { label: 'Fabric & Inventory', to: '/inventory', icon: FiLayers },
  { label: 'Employees', to: '/employees', icon: FiBriefcase },
  { label: 'Invoices', to: '/invoices', icon: FiFileText },
  { label: 'Reports', to: '/reports', icon: FiBarChart2 },
  { label: 'Settings', to: '/settings', icon: FiSettings },
]

function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`} aria-label="Main navigation">
      <div className="sidebar-header">
        {!collapsed && (
          <NavLink to="/dashboard" className="sidebar-brand">
            <FiScissors className="sidebar-brand-accent" size={20} />
            <span>DarziDesk</span>
          </NavLink>
        )}
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={onToggle}
          aria-label="Toggle sidebar"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <FiChevronsRight size={16} /> : <FiChevronsLeft size={16} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            title={collapsed ? label : undefined}
          >
            <Icon className="sidebar-link-icon" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
