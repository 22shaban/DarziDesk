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

export const PRIMARY_NAV = [
  { label: '01 Overview', shortLabel: 'Overview', to: '/dashboard', icon: LayoutDashboard, shortcut: '1' },
  { label: '02 Orders', shortLabel: 'Orders', to: '/orders', icon: ClipboardList, shortcut: '2' },
  { label: '03 Customers', shortLabel: 'Customers', to: '/customers', icon: Users, shortcut: '3' },
  { label: '04 Measurements', shortLabel: 'Measurements', to: '/measurements', icon: Ruler, shortcut: '4' },
  { label: '05 Inventory', shortLabel: 'Fabric Stock', to: '/inventory', icon: Layers, shortcut: '5' },
]

export const MORE_NAV = [
  { label: 'Employees', to: '/employees', icon: UserCheck, shortcut: '6' },
  { label: 'Invoices', to: '/invoices', icon: FileText, shortcut: '7' },
  { label: 'Reports', to: '/reports', icon: BarChart3, shortcut: '8' },
  { label: 'Settings', to: '/settings', icon: Settings, shortcut: '9' },
]

export const ALL_NAV_MODULES = [...PRIMARY_NAV, ...MORE_NAV]
