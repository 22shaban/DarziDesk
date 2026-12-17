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
  STATUS_COLORS,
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
  if (!deliveryDate || status === 'Delivered') return { label: deliveryDate || '—', overdue: false, today: false }
  const todayStr = new Date().toISOString().slice(0, 10)
  if (deliveryDate < todayStr) return { label: `${deliveryDate} (Overdue)`, overdue: true, today: false }
  if (deliveryDate === todayStr) return { label: `${deliveryDate} (Today)`, overdue: false, today: true }
  return { label: deliveryDate, overdue: false, today: false }
}

function StageProgressBar({ status }) {
  const idx = ORDER_STATUSES.indexOf(status)
  return (
    <div className="flex items-center gap-0.5" title={`Stage ${idx + 1} of ${ORDER_STATUSES.length}: ${status}`}>
      {ORDER_STATUSES.map((st, i) => (
        <span
          key={st}
          className="h-1.5 w-3 rounded-[1px]"
          style={{
            backgroundColor: i <= idx ? STATUS_COLORS[st] || 'var(--dd-accent)' : 'var(--dd-border)',
          }}
        />
      ))}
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
      setError('Unable to load ERP operational summary.')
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
      toast.success(`${order.order_number} advanced to ${nextStatus}`)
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
      {/* 1. Compact 48px Single-Line KPI Strip */}
      <section
        aria-label="Key Performance Indicators"
        className="dd-surface h-12 flex items-center divide-x divide-[var(--dd-border)] overflow-x-auto"
      >
        <div className="flex-1 min-w-[140px] px-4 flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--dd-muted)]">
            Active Orders
          </span>
          <span className="font-mono-num text-[14px] font-bold">
            {loading ? '—' : String(kpis.active_orders ?? 0).padStart(2, '0')}
          </span>
        </div>

        <div className="flex-1 min-w-[160px] px-4 flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--dd-muted)]">
            Monthly Revenue
          </span>
          <span className="font-mono-num text-[14px] font-bold">
            {loading ? '—' : formatCurrency(kpis.monthly_revenue ?? 0)}
          </span>
        </div>

        <div className="flex-1 min-w-[160px] px-4 flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--dd-muted)]">
            Inventory Value
          </span>
          <span className="font-mono-num text-[14px] font-bold">
            {loading ? '—' : formatCurrency(kpis.inventory_value ?? 0)}
          </span>
        </div>

        <div className="flex-1 min-w-[130px] px-4 flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--dd-muted)]">
            Low Stock
          </span>
          <span
            className={`font-mono-num text-[14px] font-bold ${
              (kpis.low_stock_count ?? 0) > 0 ? 'text-rose-600 dark:text-rose-400' : ''
            }`}
          >
            {loading ? '—' : String(kpis.low_stock_count ?? 0).padStart(2, '0')}
          </span>
        </div>

        <div className="flex-1 min-w-[150px] px-4 flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.06em] font-semibold text-[var(--dd-muted)]">
            Ready Pickup
          </span>
          <span
            className={`font-mono-num text-[14px] font-bold ${
              readyForPickup.length > 0 ? 'text-emerald-600 dark:text-emerald-400' : ''
            }`}
          >
            {loading ? '—' : String(readyForPickup.length).padStart(2, '0')}
          </span>
        </div>
      </section>

      {/* 2. Actionable Operational Queues (65% Left / 35% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left (65% -> 8 cols on 12-col grid): Priority Work Queue */}
        <section className="lg:col-span-8 dd-surface overflow-hidden">
          <div className="px-4 h-10 border-b border-[var(--dd-border)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-1" role="tablist" aria-label="Work queue filter">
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
                  className={`h-7 px-2.5 rounded-[3px] text-[11.5px] font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[var(--dd-accent-soft)] text-[var(--dd-accent)] font-semibold'
                      : 'text-[var(--dd-muted)] hover:text-[var(--dd-ink)] hover:bg-[var(--dd-hover)]'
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
                className="h-7 w-7 rounded-[3px] border border-[var(--dd-border)] inline-flex items-center justify-center text-[var(--dd-muted)] hover:text-[var(--dd-ink)] hover:border-[var(--dd-border-strong)]"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <Link
                to="/orders"
                className="text-[11.5px] font-medium text-[var(--dd-accent)] hover:underline inline-flex items-center gap-1"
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
                  <tr className="h-8 border-b border-[var(--dd-border)] bg-[var(--dd-canvas)]/60 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                    <th className="px-3">Order</th>
                    <th className="px-3">Customer</th>
                    <th className="px-3">Stage</th>
                    <th className="px-3">Due</th>
                    <th className="px-3 text-right">Balance</th>
                    <th className="px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--dd-border)]">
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
                        className="h-9 hover:bg-[var(--dd-hover)] cursor-pointer transition-colors"
                      >
                        <td className="px-3 font-mono-num text-[12px] font-semibold whitespace-nowrap">
                          {order.order_number}
                        </td>
                        <td className="px-3 min-w-[140px]">
                          <div className="text-[12.5px] font-medium truncate max-w-[180px]">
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
                                ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                : due.today
                                ? 'text-amber-600 dark:text-amber-400 font-semibold'
                                : 'text-[var(--dd-muted)]'
                            }
                          >
                            {due.label}
                          </span>
                        </td>
                        <td className="px-3 font-mono-num text-[12px] text-right whitespace-nowrap">
                          {balance > 0 ? (
                            <span className="text-rose-600 dark:text-rose-400 font-semibold">
                              {formatCurrency(balance)}
                            </span>
                          ) : (
                            <span className="text-emerald-600 dark:text-emerald-400">Paid</span>
                          )}
                        </td>
                        <td className="px-3 text-right whitespace-nowrap">
                          {canAdvance ? (
                            <LoadingButton
                              type="button"
                              loading={advancingId === order.id}
                              onClick={(e) => handleAdvanceOrder(order, e)}
                              className="dd-btn-outline h-6 px-2 text-[11px]"
                            >
                              <span>Advance</span>
                              <ArrowRight className="w-3 h-3" />
                            </LoadingButton>
                          ) : (
                            <span className="text-[11px] text-[var(--dd-muted)]">Done</span>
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

        {/* Right (35% -> 4 cols): Pickup & Alerts Rail */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Ready for Pickup */}
          <section className="dd-surface overflow-hidden">
            <div className="px-3.5 h-9 border-b border-[var(--dd-border)] flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                Ready for Pickup
              </span>
              <span className="font-mono-num text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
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
              <div className="divide-y divide-[var(--dd-border)]">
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
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-[var(--dd-hover)]"
                    >
                      <div className="min-w-0">
                        <div className="text-[12.5px] font-medium truncate">
                          <span className="font-mono-num font-semibold">{item.order_number}</span>{' '}
                          · {item.customer_name}
                        </div>
                        <div className="text-[11px] text-[var(--dd-muted)] truncate">
                          {item.garment_type}
                          {Number(item.remaining_amount || 0) > 0 && (
                            <span className="font-mono-num text-rose-600 dark:text-rose-400 ml-1.5">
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
                          className="h-6 px-2 rounded-[3px] border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-medium inline-flex items-center gap-1 shrink-0 hover:bg-emerald-500/20"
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

          {/* Low Stock Alerts */}
          <section className="dd-surface overflow-hidden">
            <div className="px-3.5 h-9 border-b border-[var(--dd-border)] flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                Low Stock Alerts
              </span>
              <span
                className={`font-mono-num text-[11px] font-semibold ${
                  lowStockItems.length > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--dd-muted)]'
                }`}
              >
                {lowStockItems.length}
              </span>
            </div>

            {loading ? (
              <TableSkeleton rows={2} cols={3} />
            ) : lowStockItems.length === 0 ? (
              <div className="p-4 text-[12px] text-[var(--dd-muted)] flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-emerald-500" />
                <span>All fabrics above threshold.</span>
              </div>
            ) : (
              <div className="divide-y divide-[var(--dd-border)]">
                {lowStockItems.slice(0, 5).map((fab) => (
                  <div
                    key={fab.id}
                    className="px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-[var(--dd-hover)]"
                  >
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-medium truncate">
                        {fab.name} <span className="text-[var(--dd-muted)]">({fab.color})</span>
                      </div>
                      <div className="font-mono-num text-[11px] text-rose-600 dark:text-rose-400">
                        {fab.quantity_meters} m left
                      </div>
                    </div>
                    <Link
                      to={`/inventory?q=${encodeURIComponent(fab.name)}`}
                      className="dd-btn-outline h-6 px-2 text-[11px] inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Restock</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Live Activity Log */}
          <section className="dd-surface overflow-hidden">
            <div className="px-3.5 h-9 border-b border-[var(--dd-border)] flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                Live Activity Log
              </span>
              <span className="font-mono-num text-[10px] text-[var(--dd-muted)]">Recent</span>
            </div>

            {loading ? (
              <TableSkeleton rows={4} cols={2} />
            ) : recentActivity.length === 0 ? (
              <div className="p-4 text-[12px] text-[var(--dd-muted)]">No activity logged yet.</div>
            ) : (
              <div className="divide-y divide-[var(--dd-border)] max-h-60 overflow-y-auto">
                {recentActivity.slice(0, 8).map((act) => (
                  <div key={act.id} className="px-3.5 py-2 flex items-start justify-between gap-2">
                    <span className="text-[12px] leading-snug">{act.message}</span>
                    <span className="font-mono-num text-[10.5px] text-[var(--dd-muted)] shrink-0">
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
              <span className="font-mono-num text-[12px] text-[var(--dd-muted)]">
                Due {quickOrder.delivery_date || '—'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 p-3 dd-surface bg-[var(--dd-canvas)] font-mono-num text-[12px]">
              <div>
                <div className="text-[10px] uppercase text-[var(--dd-muted)]">Total</div>
                <div className="font-semibold mt-0.5">{formatCurrency(quickOrder.total_amount)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[var(--dd-muted)]">Advance</div>
                <div className="font-semibold mt-0.5">{formatCurrency(quickOrder.advance_payment)}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[var(--dd-muted)]">Balance</div>
                <div
                  className={`font-semibold mt-0.5 ${
                    Number(quickOrder.remaining_amount || 0) > 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {formatCurrency(quickOrder.remaining_amount)}
                </div>
              </div>
            </div>

            {Array.isArray(quickOrder.items) && quickOrder.items.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                  Garment Items ({quickOrder.items.length})
                </div>
                <div className="dd-surface divide-y divide-[var(--dd-border)]">
                  {quickOrder.items.map((item, i) => (
                    <div key={item.id || i} className="px-3 py-2 flex items-center justify-between text-[12px]">
                      <div>
                        <span className="font-medium">{item.garment_type}</span>
                        <span className="text-[var(--dd-muted)] ml-2 text-[11px]">
                          {item.fabric_source}
                        </span>
                      </div>
                      <span className="font-mono-num font-semibold">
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
