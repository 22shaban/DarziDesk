import {
  BarChart3,
  ClipboardList,
  FileText,
  Layers,
  LayoutDashboard,
  Ruler,
  Settings,
  UserCheck,
  Users,
} from 'lucide-react'

export const SIDEBAR_GROUPS = [
  {
    section: 'OVERVIEW',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, shortcut: '1' },
    ],
  },
  {
    section: 'ATELIER',
    items: [
      { label: 'Orders', to: '/orders', icon: ClipboardList, shortcut: '2', badgeKey: 'activeOrders' },
      { label: 'Customers', to: '/customers', icon: Users, shortcut: '3' },
      { label: 'Measurements', to: '/measurements', icon: Ruler, shortcut: '4' },
    ],
  },
  {
    section: 'CATALOG',
    items: [
      { label: 'Fabric Stock', to: '/inventory', icon: Layers, shortcut: '5', badgeKey: 'lowStock' },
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

export const ALL_NAV_MODULES = SIDEBAR_GROUPS.flatMap((g) => g.items)
