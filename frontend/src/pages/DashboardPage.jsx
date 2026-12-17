import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowRight,
  ChevronRight,
  ExternalLink,
  Layers,
  MessageCircle,
  Plus,
  RefreshCw,
} from 'lucide-react'
import apiClient from '../api/client'
import { EmptyState, ErrorState, LoadingButton, TableSkeleton } from '../components/erp/States'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  ORDER_STATUSES,
  buildReadyWhatsAppUrl,
  formatCurrency,
} from '../constants/tailoring'

function formatTime(isoString) {
  if (!isoString) return '—'
  try {
    const d = new Date(isoString)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  } catch {
    return '—'
  }
}

function getDueMeta(deliveryDate, status) {
  if (!deliveryDate || status === 'Delivered') {
    return { label: deliveryDate || '—', overdue: false, today: false }
  }
  const todayStr = new Date().toISOString().slice(0, 10)
  if (deliveryDate < todayStr) return { label: `${deliveryDate} · Overdue`, overdue: true, today: false }
  if (deliveryDate === todayStr) return { label: `${deliveryDate} · Today`, overdue: false, today: true }
  return { label: deliveryDate, overdue: false, today: false }
}

function StageProgressBar({ status }) {
  const idx = ORDER_STATUSES.indexOf(status)
  const pct = idx >= 0 ? Math.round(((idx + 1) / ORDER_STATUSES.length) * 100) : 14
  return (
    <div
      className="w-16 h-2.5 rounded-full border-[1.25px] border-[#18181B] bg-[#F4F1EA] overflow-hidden"
      title={`Stage ${idx + 1} of ${ORDER_STATUSES.length}: ${status}`}
    >
      <div className="h-full bg-[#18181B] rounded-full" style={{ width: `${pct}%` }} />
    </div>
  )
}

function DashboardPage() {
  const navigate = useNavigate()
  const [summary, setSummary] = useState(null)
  const [orders, setOrders] = useState([])
  const [fabrics, setFabrics] = useState([])
  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('due') // 'due' | 'production' | 'recent'
  const [advancingId, setAdvancingId] = useState(null)
  const [quickOrder, setQuickOrder] = useState(null)

  const loadDashboard = useCallback(async () => {
    setError('')
    try {
      const [sumRes, ordRes, fabRes, profRes] = await Promise.all([
        apiClient.get('/dashboard/summary'),
        apiClient.get('/orders'),
        apiClient.get('/fabrics'),
        apiClient.get('/store-profile'),
      ])
      setSummary(sumRes.data)
      setOrders(Array.isArray(ordRes.data) ? ordRes.data : ordRes.data?.orders || [])
      setFabrics(Array.isArray(fabRes.data) ? fabRes.data : fabRes.data?.fabrics || [])
      if (profRes.data?.shop_name) setShopName(profRes.data.shop_name)
    } catch {
      setError('Unable to load operational summary.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleAdvanceOrder = async (order, e) => {
    if (e) e.stopPropagation()
    const idx = ORDER_STATUSES.indexOf(order.status)
    if (idx < 0 || idx >= ORDER_STATUSES.length - 1) return
    const nextStatus = ORDER_STATUSES[idx + 1]
    setAdvancingId(order.id)
    try {
      const res = await apiClient.patch(`/orders/${order.id}/status`, { status: nextStatus })
      toast.success(`${order.order_number} moved to ${nextStatus}`)
      if (quickOrder?.id === order.id) {
        setQuickOrder(res.data)
      }
      await loadDashboard()
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to advance order stage')
    } finally {
      setAdvancingId(null)
    }
  }

  const todayStr = new Date().toISOString().slice(0, 10)

  const queueRows = useMemo(() => {
    if (activeTab === 'due') {
      return orders.filter(
        (o) => o.status !== 'Delivered' && o.delivery_date && o.delivery_date <= todayStr
      )
    }
    if (activeTab === 'production') {
      return orders.filter((o) =>
        ['New', 'Measurements', 'Cutting', 'Stitching', 'Quality Check'].includes(o.status)
      )
    }
    return orders.slice(0, 15)
  }, [orders, activeTab, todayStr])

  const lowStockItems = useMemo(() => {
    return fabrics.filter((f) => {
      const threshold = Number(f.low_stock_threshold ?? 10)
      return Number(f.quantity_meters ?? 0) <= threshold
    })
  }, [fabrics])

  const pipelineCounts = useMemo(() => {
    const stages = ['New', 'Cutting', 'Stitching', 'Quality Check', 'Ready']
    const total = Math.max(1, orders.filter((o) => o.status !== 'Delivered').length)
    return stages.map((st) => {
      const count = orders.filter((o) => o.status === st).length
      return { stage: st, count, pct: Math.round((count / total) * 100) }
    })
  }, [orders])

  if (error && !summary) {
    return (
      <div className="dd-surface">
        <ErrorState message={error} onRetry={loadDashboard} />
      </div>
    )
  }

  const kpis = summary?.kpis || {}
  const readyForPickup = summary?.ready_for_pickup || []
  const recentActivity = summary?.recent_activity || []

  const quickNextStatus = quickOrder
    ? (() => {
        const idx = ORDER_STATUSES.indexOf(quickOrder.status)
        return idx >= 0 && idx < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[idx + 1] : null
      })()
    : null

  return (
    <div className="space-y-4">
      {/* 1. Top 4 Pastel KPI Cards */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
      >
        <div className="rounded-[16px] border-[1.5px] border-[#18181B] bg-[var(--dd-coral)] text-[#18181B] p-4 flex flex-col justify-between min-h-[92px]">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] opacity-80">
            Monthly Revenue
          </span>
          <div className="font-mono-num text-[24px] font-extrabold tracking-tight leading-none mt-2">
            {loading ? '—' : formatCurrency(kpis.monthly_revenue ?? 0)}
          </div>
        </div>

        <div className="rounded-[16px] border-[1.5px] border-[#18181B] bg-[var(--dd-periwinkle)] text-[#18181B] p-4 flex flex-col justify-between min-h-[92px]">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] opacity-80">
            Active Orders
          </span>
          <div className="font-mono-num text-[24px] font-extrabold tracking-tight leading-none mt-2">
            {loading ? '—' : String(kpis.active_orders ?? 0).padStart(2, '0')}
          </div>
        </div>

        <div className="rounded-[16px] border-[1.5px] border-[#18181B] bg-[var(--dd-lavender)] text-[#18181B] p-4 flex flex-col justify-between min-h-[92px]">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] opacity-80">
            Inventory Value
          </span>
          <div className="font-mono-num text-[24px] font-extrabold tracking-tight leading-none mt-2">
            {loading ? '—' : formatCurrency(kpis.inventory_value ?? 0)}
          </div>
        </div>

        <div className="rounded-[16px] border-[1.5px] border-[#18181B] bg-[var(--dd-butter)] text-[#18181B] p-4 flex flex-col justify-between min-h-[92px]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.06em] opacity-80">
              Ready / Low Stock
            </span>
          </div>
          <div className="flex items-baseline gap-2.5 mt-2">
            <span className="font-mono-num text-[24px] font-extrabold tracking-tight leading-none">
              {loading ? '—' : String(readyForPickup.length).padStart(2, '0')}
            </span>
            <span className="text-[11.5px] font-bold opacity-80">
              ready · {loading ? '—' : kpis.low_stock_count ?? 0} low stock
            </span>
          </div>
        </div>
      </section>

      {/* 2. Main 2-Column Workspace (65% Left / 35% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left (65% -> 8 cols): Priority Orders */}
        <section className="lg:col-span-8 dd-surface overflow-hidden">
          <div className="px-4 py-2.5 border-b-[1.5px] border-[var(--dd-border)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Work queue filter">
              {[
                { id: 'due', label: 'Due Today / Overdue' },
                { id: 'production', label: 'In Production' },
                { id: 'recent', label: 'All Recent' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-7 px-3 rounded-[9px] text-[11.5px] font-bold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[var(--dd-butter)] text-[#18181B] border-[1.5px] border-[#18181B]'
                      : 'text-[var(--dd-muted)] border-[1.5px] border-transparent hover:bg-[var(--dd-tint)] hover:text-[var(--dd-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadDashboard}
                title="Refresh queue"
                className="dd-btn-outline h-7 w-7 inline-flex items-center justify-center"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <Link
                to="/orders"
                className="dd-btn-outline h-7 px-2.5 text-[11.5px] inline-flex items-center gap-1"
              >
                <span>All Orders</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {loading ? (
            <TableSkeleton rows={7} cols={6} />
          ) : queueRows.length === 0 ? (
            <EmptyState
              title={
                activeTab === 'due'
                  ? 'No overdue or due-today orders'
                  : 'No orders in this queue'
              }
              description={
                activeTab === 'due'
                  ? 'All active tailoring jobs are on schedule. Switch to In Production or create a new order.'
                  : 'Create a new tailoring order to populate the production queue.'
              }
              actionLabel={
                <span className="inline-flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" />
                  New Order
                </span>
              }
              onAction={() => navigate('/orders?new=1')}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="h-9 border-b-[1.5px] border-[var(--dd-border)] bg-[var(--dd-tint)] text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                    <th className="px-3.5">Order</th>
                    <th className="px-3">Customer</th>
                    <th className="px-3">Stage</th>
                    <th className="px-3">Due</th>
                    <th className="px-3 text-right">Balance</th>
                    <th className="px-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--dd-border-soft)]">
                  {queueRows.map((order) => {
                    const due = getDueMeta(order.delivery_date, order.status)
                    const idx = ORDER_STATUSES.indexOf(order.status)
                    const canAdvance = idx >= 0 && idx < ORDER_STATUSES.length - 1
                    const balance = Number(order.remaining_amount || 0)

                    return (
                      <tr
                        key={order.id}
                        onClick={() => setQuickOrder(order)}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setQuickOrder(order)
                          }
                        }}
                        className={`h-10 cursor-pointer transition-colors ${
                          due.overdue
                            ? 'bg-[#F5B8A8]/20 hover:bg-[#F5B8A8]/35'
                            : 'hover:bg-[var(--dd-tint)]'
                        }`}
                      >
                        <td className="px-3.5 font-mono-num text-[12px] font-bold whitespace-nowrap">
                          {order.order_number}
                        </td>
                        <td className="px-3 min-w-[140px]">
                          <div className="text-[12.5px] font-semibold truncate max-w-[180px]">
                            {order.customer_name}
                          </div>
                        </td>
                        <td className="px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <StageProgressBar status={order.status} />
                            <StatusBadge status={order.status} />
                          </div>
                        </td>
                        <td className="px-3 font-mono-num text-[11.5px] whitespace-nowrap">
                          <span
                            className={
                              due.overdue
                                ? 'text-rose-700 dark:text-rose-400 font-bold'
                                : due.today
                                ? 'text-amber-700 dark:text-amber-400 font-bold'
                                : 'text-[var(--dd-muted)]'
                            }
                          >
                            {due.label}
                          </span>
                        </td>
                        <td className="px-3 font-mono-num text-[12px] text-right whitespace-nowrap">
                          {balance > 0 ? (
                            <span className="text-rose-700 dark:text-rose-400 font-bold">
                              {formatCurrency(balance)}
                            </span>
                          ) : (
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                              Paid
                            </span>
                          )}
                        </td>
                        <td className="px-3.5 text-right whitespace-nowrap">
                          {canAdvance ? (
                            <LoadingButton
                              type="button"
                              loading={advancingId === order.id}
                              onClick={(e) => handleAdvanceOrder(order, e)}
                              className="dd-btn-outline h-6.5 px-2.5 text-[11px]"
                            >
                              <span>Advance</span>
                              <ArrowRight className="w-3 h-3" />
                            </LoadingButton>
                          ) : (
                            <span className="text-[11px] font-semibold text-[var(--dd-muted)]">
                              Done
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Right (35% -> 4 cols): Ready for Pickup, Pipeline & Low Stock, Activity */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Ready for Pickup */}
          <section className="dd-surface overflow-hidden">
            <div className="px-4 py-2.5 border-b-[1.5px] border-[var(--dd-border)] flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em]">
                Ready for Pickup
              </span>
              <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full bg-[var(--dd-mint)] text-[#18181B] border-[1.25px] border-[#18181B]">
                {readyForPickup.length}
              </span>
            </div>

            {loading ? (
              <TableSkeleton rows={3} cols={3} />
            ) : readyForPickup.length === 0 ? (
              <div className="p-4 text-[12px] text-[var(--dd-muted)]">
                No orders currently waiting for pickup.
              </div>
            ) : (
              <div className="p-3 space-y-2">
                {readyForPickup.map((item) => {
                  const waUrl = buildReadyWhatsAppUrl({
                    phone: item.customer_phone,
                    customerName: item.customer_name,
                    garmentType: item.garment_type,
                    orderNumber: item.order_number,
                    shopName,
                  })
                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-[12px] border-[1.5px] border-[#18181B] bg-[var(--dd-mint)] text-[#18181B] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-bold truncate">
                          <span className="font-mono-num">{item.order_number}</span> ·{' '}
                          {item.customer_name}
                        </div>
                        <div className="text-[11px] font-medium opacity-80 truncate">
                          {item.garment_type}
                          {Number(item.remaining_amount || 0) > 0 && (
                            <span className="font-mono-num font-bold ml-1.5">
                              · Due {formatCurrency(item.remaining_amount)}
                            </span>
                          )}
                        </div>
                      </div>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="h-7 px-2.5 rounded-[8px] border-[1.5px] border-[#18181B] bg-[var(--dd-butter)] text-[#18181B] text-[11px] font-bold inline-flex items-center gap-1 shrink-0 shadow-[1.5px_1.5px_0px_#18181B]"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>WhatsApp</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Order Pipeline & Low Stock */}
          <section className="dd-surface overflow-hidden">
            <div className="px-4 py-2.5 border-b-[1.5px] border-[var(--dd-border)] flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em]">
                Order Pipeline &amp; Stock
              </span>
              <span className="font-mono-num text-[11px] font-bold text-[var(--dd-muted)]">
                {lowStockItems.length} alerts
              </span>
            </div>

            <div className="p-3.5 space-y-3">
              {/* Chunky Outlined Pipeline Bars */}
              <div className="space-y-2">
                {pipelineCounts.map((p) => (
                  <div key={p.stage} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span>{p.stage}</span>
                      <span className="font-mono-num font-bold">{p.count}</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full border-[1.25px] border-[#18181B] bg-[var(--dd-tint)] overflow-hidden">
                      <div
                        className="h-full bg-[#18181B] dark:bg-[#FAFAFA] rounded-full transition-all"
                        style={{ width: `${Math.max(p.count > 0 ? 8 : 0, p.pct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Low Stock Alerts */}
              {lowStockItems.length === 0 ? (
                <div className="pt-2 border-t-[1.5px] border-[var(--dd-border-soft)] text-[12px] text-[var(--dd-muted)] flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5" />
                  <span>All fabrics above threshold.</span>
                </div>
              ) : (
                <div className="pt-2.5 border-t-[1.5px] border-[var(--dd-border-soft)] space-y-2">
                  {lowStockItems.slice(0, 4).map((fab) => (
                    <div
                      key={fab.id}
                      className="p-2.5 rounded-[10px] border-[1.5px] border-[#18181B] bg-[var(--dd-coral)] text-[#18181B] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[12px] font-bold truncate">
                          {fab.name} ({fab.color})
                        </div>
                        <div className="font-mono-num text-[11px] font-semibold">
                          {fab.quantity_meters} m left
                        </div>
                      </div>
                      <Link
                        to={`/inventory?q=${encodeURIComponent(fab.name)}`}
                        className="h-6.5 px-2 rounded-[8px] border-[1.5px] border-[#18181B] bg-white text-[#18181B] text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Restock</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Live Activity Log */}
          <section className="dd-surface overflow-hidden">
            <div className="px-4 py-2.5 border-b-[1.5px] border-[var(--dd-border)] flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.06em]">
                Live Activity Log
              </span>
              <span className="font-mono-num text-[10.5px] font-semibold text-[var(--dd-muted)]">
                Recent
              </span>
            </div>

            {loading ? (
              <TableSkeleton rows={4} cols={2} />
            ) : recentActivity.length === 0 ? (
              <div className="p-4 text-[12px] text-[var(--dd-muted)]">No activity logged yet.</div>
            ) : (
              <div className="divide-y divide-[var(--dd-border-soft)] max-h-56 overflow-y-auto">
                {recentActivity.slice(0, 6).map((act) => (
                  <div key={act.id} className="px-4 py-2.5 flex items-start justify-between gap-2">
                    <span className="text-[12px] font-medium leading-snug">{act.message}</span>
                    <span className="font-mono-num text-[10.5px] font-semibold text-[var(--dd-muted)] shrink-0">
                      {formatTime(act.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>

      {/* Quick Order Inspector Drawer */}
      <Modal
        open={Boolean(quickOrder)}
        onClose={() => setQuickOrder(null)}
        title={quickOrder ? `Order ${quickOrder.order_number}` : ''}
        subtitle={quickOrder ? `${quickOrder.customer_name} · ${quickOrder.garment_type}` : ''}
      >
        {quickOrder && (
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={quickOrder.status} />
              <span className="font-mono-num text-[12px] font-semibold text-[var(--dd-muted)]">
                Due {quickOrder.delivery_date || '—'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 rounded-[12px] border-[1.5px] border-[var(--dd-border)] bg-[var(--dd-tint)] font-mono-num text-[12px]">
              <div>
                <div className="text-[10px] font-bold uppercase text-[var(--dd-muted)]">Total</div>
                <div className="font-bold mt-0.5">{formatCurrency(quickOrder.total_amount)}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-[var(--dd-muted)]">Advance</div>
                <div className="font-bold mt-0.5">{formatCurrency(quickOrder.advance_payment)}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold uppercase text-[var(--dd-muted)]">Balance</div>
                <div className="font-bold mt-0.5">{formatCurrency(quickOrder.remaining_amount)}</div>
              </div>
            </div>

            {Array.isArray(quickOrder.items) && quickOrder.items.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                  Garment Items ({quickOrder.items.length})
                </div>
                <div className="dd-surface divide-y divide-[var(--dd-border-soft)]">
                  {quickOrder.items.map((item, i) => (
                    <div key={item.id || i} className="px-3 py-2 flex items-center justify-between text-[12px]">
                      <div>
                        <span className="font-bold">{item.garment_type}</span>
                        <span className="text-[var(--dd-muted)] ml-2 text-[11px]">
                          {item.fabric_source}
                        </span>
                      </div>
                      <span className="font-mono-num font-bold">
                        {formatCurrency(item.item_price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-2">
              {quickNextStatus && (
                <LoadingButton
                  type="button"
                  loading={advancingId === quickOrder.id}
                  onClick={() => handleAdvanceOrder(quickOrder)}
                  className="dd-btn-primary h-8 px-3.5"
                >
                  <span>Advance to {quickNextStatus}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </LoadingButton>
              )}
              <Link
                to={`/orders?selected=${quickOrder.id}`}
                onClick={() => setQuickOrder(null)}
                className="dd-btn-outline h-8 px-3.5 inline-flex items-center gap-1.5"
              >
                <span>Open in Orders</span>
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export default DashboardPage
