import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Command } from 'cmdk'
import {
  ArrowRight,
  Layers,
  Moon,
  Plus,
  Scissors,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react'
import apiClient from '../../api/client'
import { useTheme } from '../../context/ThemeContext'
import { NAV_GROUPS } from './ModuleRail'

export function CommandPalette({ open, onOpenChange }) {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState(null)
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    if (!open) {
      setQuery('')
      setResults(null)
    }
  }, [open])

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setResults(null)
      setSearching(false)
      return
    }
    setSearching(true)
    const timer = setTimeout(async () => {
      try {
        const res = await apiClient.get('/search', { params: { q: trimmed } })
        setResults(res.data)
      } catch {
        setResults(null)
      } finally {
        setSearching(false)
      }
    }, 160)
    return () => clearTimeout(timer)
  }, [query])

  const runAction = (fn) => {
    onOpenChange(false)
    fn()
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="DarziDesk Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4"
    >
      <div
        className="fixed inset-0 bg-black/50"
        onClick={() => onOpenChange(false)}
        aria-hidden="true"
      />
      <div className="dd-popover relative z-10 w-full max-w-[560px] overflow-hidden text-[var(--dd-ink)]">
        <div className="flex items-center gap-2.5 px-4 h-12 border-b-[1.5px] border-[var(--dd-border)]">
          <Search className="w-4 h-4 text-[var(--dd-muted)] shrink-0" />
          <Command.Input
            value={query}
            onValueChange={setQuery}
            placeholder="Search orders, customers, fabrics, or jump to module..."
            className="w-full bg-transparent text-[13px] font-medium outline-none placeholder:text-[var(--dd-muted)]"
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close command palette"
            className="p-1 rounded-[8px] text-[var(--dd-muted)] hover:text-[var(--dd-ink)] hover:bg-[var(--dd-tint)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <Command.List className="max-h-[360px] overflow-y-auto p-2.5 space-y-2">
          <Command.Empty className="py-8 text-center text-[12px] text-[var(--dd-muted)]">
            {searching ? 'Searching records...' : 'No matching modules or records found.'}
          </Command.Empty>

          {results?.orders?.length > 0 && (
            <Command.Group
              heading="Orders"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.1em] [&_[cmdk-group-heading]]:text-[var(--dd-muted)]"
            >
              {results.orders.map((o) => (
                <Command.Item
                  key={`order-${o.id}`}
                  value={`order ${o.order_number} ${o.customer_name} ${o.garment_type}`}
                  onSelect={() => runAction(() => navigate(`/orders?selected=${o.id}`))}
                  className="px-3 py-2 rounded-[10px] text-[12.5px] font-medium flex items-center justify-between cursor-pointer aria-selected:bg-[var(--dd-butter)] aria-selected:text-[#18181B]"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Scissors className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-mono-num font-bold">{o.order_number}</span>
                    <span className="truncate">{o.customer_name}</span>
                  </span>
                  <span className="text-[11px] font-mono-num opacity-75 shrink-0 ml-2">
                    {o.garment_type} · {o.status}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {results?.customers?.length > 0 && (
            <Command.Group
              heading="Customers"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.1em] [&_[cmdk-group-heading]]:text-[var(--dd-muted)]"
            >
              {results.customers.map((c) => (
                <Command.Item
                  key={`customer-${c.id}`}
                  value={`customer ${c.name} ${c.phone}`}
                  onSelect={() => runAction(() => navigate(`/customers?selected=${c.id}`))}
                  className="px-3 py-2 rounded-[10px] text-[12.5px] font-medium flex items-center justify-between cursor-pointer aria-selected:bg-[var(--dd-butter)] aria-selected:text-[#18181B]"
                >
                  <span className="inline-flex items-center gap-2">
                    <User className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-semibold">{c.name}</span>
                  </span>
                  <span className="font-mono-num text-[11px] opacity-75">{c.phone}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}

          {results?.fabrics?.length > 0 && (
            <Command.Group
              heading="Fabric Inventory"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.1em] [&_[cmdk-group-heading]]:text-[var(--dd-muted)]"
            >
              {results.fabrics.map((f) => (
                <Command.Item
                  key={`fabric-${f.id}`}
                  value={`fabric ${f.name} ${f.color}`}
                  onSelect={() => runAction(() => navigate(`/inventory?q=${encodeURIComponent(f.name)}`))}
                  className="px-3 py-2 rounded-[10px] text-[12.5px] font-medium flex items-center justify-between cursor-pointer aria-selected:bg-[var(--dd-butter)] aria-selected:text-[#18181B]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {f.name} ({f.color})
                    </span>
                  </span>
                  <span className="font-mono-num text-[11px] opacity-75">
                    {f.quantity_meters} m
                  </span>
                </Command.Item>
              ))}
            </Command.Group>
          )}

          <Command.Group
            heading="Quick Actions"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.1em] [&_[cmdk-group-heading]]:text-[var(--dd-muted)]"
          >
            <Command.Item
              value="new order create order"
              onSelect={() => runAction(() => navigate('/orders?new=1'))}
              className="px-3 py-2 rounded-[10px] text-[12.5px] font-semibold flex items-center justify-between cursor-pointer aria-selected:bg-[var(--dd-butter)] aria-selected:text-[#18181B]"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>Create New Order</span>
              </span>
              <kbd className="font-mono-num text-[10px] px-1.5 py-0.5 border border-current/25 rounded-[6px]">
                N
              </kbd>
            </Command.Item>

            <Command.Item
              value="toggle theme dark light amoled"
              onSelect={() => runAction(() => toggleTheme())}
              className="px-3 py-2 rounded-[10px] text-[12.5px] font-semibold flex items-center justify-between cursor-pointer aria-selected:bg-[var(--dd-butter)] aria-selected:text-[#18181B]"
            >
              <span className="inline-flex items-center gap-2">
                {theme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>Switch to {theme === 'dark' ? 'Warm Cream Light' : 'AMOLED Dark'} Mode</span>
              </span>
            </Command.Item>
          </Command.Group>

          <Command.Group
            heading="Go to Module"
            className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.1em] [&_[cmdk-group-heading]]:text-[var(--dd-muted)]"
          >
            {NAV_GROUPS.flatMap((g) =>
              g.items.map((item) => {
                const Icon = item.icon
                return (
                  <Command.Item
                    key={item.to}
                    value={`${g.section} ${item.label} ${item.to}`}
                    onSelect={() => runAction(() => navigate(item.to))}
                    className="px-3 py-1.5 rounded-[10px] text-[12.5px] font-semibold flex items-center justify-between cursor-pointer aria-selected:bg-[var(--dd-butter)] aria-selected:text-[#18181B]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                      <span className="text-[10px] uppercase tracking-wider opacity-60">
                        {g.section}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-num opacity-70">
                      <span>{item.shortcut}</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </Command.Item>
                )
              })
            )}
          </Command.Group>
        </Command.List>

        <div className="px-4 py-2 border-t-[1.5px] border-[var(--dd-border-soft)] flex items-center justify-between text-[10.5px] font-mono-num text-[var(--dd-muted)]">
          <span>↑↓ Navigate · ↵ Open · 1–9 Modules · N New Order</span>
          <span>ESC Close</span>
        </div>
      </div>
    </Command.Dialog>
  )
}
