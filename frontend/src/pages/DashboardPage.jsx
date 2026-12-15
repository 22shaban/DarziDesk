import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts'
import apiClient from '../api/client'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  ORDER_STATUSES,
  STATUS_COLORS,
  buildReadyWhatsAppUrl,
  formatCurrency,
} from '../constants/tailoring'
import { useTheme } from '../context/ThemeContext'

function formatTime(isoString) {
  if (!isoString) return ''
  try {
    const d = new Date(isoString)
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  } catch {
    return ''
  }
}

function getDueUrgency(deliveryDate, status) {
  if (!deliveryDate || status === 'Delivered') return null
  const today = new Date().toISOString().slice(0, 10)
  if (deliveryDate < today) return { label: 'Overdue', urgent: true }
  if (deliveryDate === today) return { label: 'Due Today', urgent: true }
  return { label: `Due ${deliveryDate}`, urgent: false }
}

function DashboardPage() {
  const { theme } = useTheme()
  const [summary, setSummary] = useState(null)
  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quickOrder, setQuickOrder] = useState(null)
  const [advancing, setAdvancing] = useState(false)

  const loadDashboard = useCallback(() => {
    return Promise.all([apiClient.get('/dashboard/summary'), apiClient.get('/store-profile')])
      .then(([sumRes, profRes]) => {
        setSummary(sumRes.data)
        if (profRes.data?.shop_name) setShopName(profRes.data.shop_name)
        setLoading(false)
      })
      .catch(() => {
        setError('Unable to load dashboard summary.')
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const handleAdvanceQuickOrder = async () => {
    if (!quickOrder) return
    const idx = ORDER_STATUSES.indexOf(quickOrder.status)
    if (idx < 0 || idx >= ORDER_STATUSES.length - 1) return
    const nextStatus = ORDER_STATUSES[idx + 1]
    setAdvancing(true)
    try {
      const res = await apiClient.patch(`/orders/${quickOrder.id}/status`, { status: nextStatus })
      setQuickOrder(res.data)
      await loadDashboard()
    } finally {
      setAdvancing(false)
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center text-xs uppercase tracking-[0.14em] text-[var(--dd-muted)]">
        Loading atelier workspace...
      </div>
    )
  }

  if (error || !summary) {
    return (
      <div
        className="p-4 border border-rose-500/40 bg-rose-500/10 text-xs text-rose-500"
        role="alert"
      >
        {error || 'Dashboard data unavailable.'}
      </div>
    )
  }

  const {
    kpis,
    revenue_overview: revenueOverview = [],
    recent_orders: recentOrders = [],
    recent_activity: recentActivity = [],
    ready_for_pickup: readyForPickup = [],
  } = summary

  const sparkData =
    revenueOverview.length > 1
      ? revenueOverview
      : [
          { month: 'Prev', revenue: Math.round((kpis.monthly_revenue || 0) * 0.72) },
          ...(revenueOverview.length
            ? revenueOverview
            : [{ month: 'Current', revenue: kpis.monthly_revenue || 0 }]),
        ]

  const activeOrdersPadded = String(kpis.active_orders ?? 0).padStart(2, '0')
  const lowStockPadded = String(kpis.low_stock_count ?? 0).padStart(2, '0')
  const strokeColor = theme === 'dark' ? '#FAFAFA' : '#111111'

  const quickNextStatus = quickOrder
    ? (() => {
        const idx = ORDER_STATUSES.indexOf(quickOrder.status)
        return idx >= 0 && idx < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[idx + 1] : null
      })()
    : null

  const quickWaUrl =
    quickOrder && quickOrder.status === 'Ready'
      ? buildReadyWhatsAppUrl({
          phone: quickOrder.customer_phone,
          customerName: quickOrder.customer_name,
          garmentType: quickOrder.garment_type,
          orderNumber: quickOrder.order_number,
          shopName,
        })
      : null

  return (
    <>
      <div className="dd-surface">
        {/* BAND 1: Asymmetric Editorial Hero (60% / 40% split) with Tailor's Stitch dashed bottom rule */}
        <section className="grid grid-cols-[1.5fr_1fr] border-b border-dashed border-[var(--dd-border-strong)]/35">
          {/* Left 60%: Oversized Primary Revenue + Inline Sparkline */}
          <div className="p-8 flex flex-col justify-between border-r border-[var(--dd-border)]">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dd-muted)] mb-3">
                01 / Monthly Revenue · {shopName}
              </div>
              <div className="font-mono-num text-[64px] leading-none font-bold tracking-tight">
                {formatCurrency(kpis.monthly_revenue)}
              </div>
            </div>

            <div className="mt-8 h-20 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="atelierSpark" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={strokeColor} stopOpacity={0.18} />
                      <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    formatter={(val) => formatCurrency(val)}
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#0A0A0A' : '#FFFFFF',
                      border: `1px solid ${strokeColor}`,
                      borderRadius: '2px',
                      fontSize: '11px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke={strokeColor}
                    strokeWidth={2}
                    fill="url(#atelierSpark)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right 40%: Three Stacked Hairline Metric Rows */}
          <div className="flex flex-col divide-y divide-[var(--dd-border)]">
            <div className="flex-1 px-7 py-5 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dd-muted)]">
                  Active Orders
                </div>
                <div className="text-xs text-[var(--dd-muted)] mt-1">
                  {readyForPickup.length} ready for pickup
                </div>
              </div>
              <div className="font-mono-num text-3xl font-bold tracking-tight">
                {activeOrdersPadded}
              </div>
            </div>

            <div className="flex-1 px-7 py-5 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dd-muted)]">
                  Inventory Value
                </div>
                <div className="text-xs text-[var(--dd-muted)] mt-1">Shop fabric valuation</div>
              </div>
              <div className="font-mono-num text-3xl font-bold tracking-tight">
                {formatCurrency(kpis.inventory_value)}
              </div>
            </div>

            <div className="flex-1 px-7 py-5 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dd-muted)]">
                  Low Stock Alerts
                </div>
                <Link
                  to="/inventory"
                  className="inline-block text-xs font-medium underline underline-offset-4 mt-1 hover:opacity-75"
                >
                  {kpis.low_stock_count > 0 ? 'Restock needed →' : 'View inventory →'}
                </Link>
              </div>
              <div
                className={`font-mono-num text-3xl font-bold tracking-tight ${
                  kpis.low_stock_count > 0 ? 'text-[#E11D48]' : ''
                }`}
              >
                {lowStockPadded}
              </div>
            </div>
          </div>
        </section>

        {/* BAND 2: Asymmetric 65% / 35% Split Workspace */}
        <section className="grid grid-cols-[1.85fr_1fr]">
          {/* Left 65%: The Atelier Ledger (Recent Orders) */}
          <div className="p-8 border-r border-[var(--dd-border)]">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dd-muted)]">
                02 / The Atelier Ledger · Recent Orders
              </h2>
              <Link
                to="/orders"
                className="text-[11px] font-semibold uppercase tracking-[0.12em] hover:underline underline-offset-4"
              >
                View All Orders →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--dd-border)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--dd-muted)]">
                    <th className="py-2.5 pr-3">Order</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Garment</th>
                    <th className="py-2.5 pr-3">Stage</th>
                    <th className="py-2.5 pr-3 text-right">Amount</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--dd-border)] text-xs">
                  {recentOrders.map((order) => {
                    const stageIdx = ORDER_STATUSES.indexOf(order.status) + 1
                    const due = getDueUrgency(order.delivery_date, order.status)
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setQuickOrder(order)}
                        className="cursor-pointer hover:bg-[var(--dd-hover)] transition-colors"
                      >
                        <td className="py-3.5 pr-3 font-mono-num font-semibold">
                          {order.order_number}
                        </td>
                        <td className="py-3.5 pr-3 font-medium">{order.customer_name}</td>
                        <td className="py-3.5 pr-3">
                          <div>{order.garment_type}</div>
                          {due && (
                            <div
                              className={`font-mono-num text-[10px] mt-0.5 ${
                                due.urgent ? 'text-[#E11D48] font-semibold' : 'text-[var(--dd-muted)]'
                              }`}
                            >
                              {due.label}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 pr-3 w-24">
                          <div className="flex items-center gap-0.5">
                            {ORDER_STATUSES.map((st, idx) => (
                              <span
                                key={st}
                                className="h-1 flex-1"
                                style={{
                                  backgroundColor:
                                    idx < stageIdx
                                      ? STATUS_COLORS[order.status] || strokeColor
                                      : 'rgba(142, 142, 147, 0.22)',
                                }}
                              />
                            ))}
                          </div>
                        </td>
                        <td className="py-3.5 pr-3 text-right font-mono-num">
                          <div className="font-semibold">{formatCurrency(order.total_amount)}</div>
                          {order.remaining_amount > 0 && (
                            <div className="text-[10px] text-[#E11D48]">
                              {formatCurrency(order.remaining_amount)} due
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 text-right">
                          <StatusBadge status={order.status} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right 35%: Pinned Action Rail */}
          <div className="flex flex-col divide-y divide-[var(--dd-border)]">
            {/* Top: READY FOR PICKUP */}
            <div className="p-7">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dd-muted)]">
                  03 / Ready for Pickup
                </h2>
                <span className="font-mono-num text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  {String(readyForPickup.length).padStart(2, '0')}
                </span>
              </div>

              {readyForPickup.length === 0 ? (
                <div className="py-4 text-xs text-[var(--dd-muted)]">
                  No orders awaiting pickup.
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
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{item.customer_name}</div>
                          <div className="text-[11px] text-[var(--dd-muted)] font-mono-num">
                            {item.garment_type} · {item.order_number}
                          </div>
                        </div>
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dd-btn-primary shrink-0 px-3 py-1.5 text-[10px]"
                          >
                            WhatsApp ↗
                          </a>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Bottom: LIVE ACTIVITY */}
            <div className="p-7 flex-1">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dd-muted)] mb-4">
                04 / Live Activity
              </h2>
              <div className="divide-y divide-[var(--dd-border)]">
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-start justify-between gap-3 text-xs"
                  >
                    <span className="leading-snug">{item.message}</span>
                    <span className="font-mono-num text-[10px] text-[var(--dd-muted)] shrink-0 pt-0.5">
                      {formatTime(item.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Order Quick-View Slide-Over Drawer */}
      <Modal
        open={Boolean(quickOrder)}
        onClose={() => setQuickOrder(null)}
        title={quickOrder ? `Order ${quickOrder.order_number}` : ''}
        subtitle={quickOrder ? `${quickOrder.customer_name} · ${quickOrder.garment_type}` : ''}
      >
        {quickOrder && (
          <div className="flex-1 flex flex-col justify-between">
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[var(--dd-border)]">
                <StatusBadge status={quickOrder.status} />
                {quickOrder.delivery_date && (
                  <span className="font-mono-num text-xs text-[var(--dd-muted)]">
                    Delivery: {quickOrder.delivery_date}
                  </span>
                )}
              </div>

              {/* 7-Step Stage Tracker */}
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--dd-muted)] mb-3">
                  7-Step Workflow
                </div>
                <div className="space-y-2">
                  {ORDER_STATUSES.map((st, idx) => {
                    const currentIdx = ORDER_STATUSES.indexOf(quickOrder.status)
                    const done = idx <= currentIdx
                    return (
                      <div key={st} className="flex items-center gap-3 text-xs">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: done
                              ? STATUS_COLORS[quickOrder.status] || strokeColor
                              : 'rgba(142, 142, 147, 0.25)',
                          }}
                        />
                        <span className={done ? 'font-semibold' : 'text-[var(--dd-muted)]'}>
                          {String(idx + 1).padStart(2, '0')} · {st}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Line Items Breakdown */}
              {quickOrder.items?.length > 0 && (
                <div className="border-t border-[var(--dd-border)] pt-4">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--dd-muted)] mb-2">
                    Garments ({quickOrder.items.length})
                  </div>
                  <div className="divide-y divide-[var(--dd-border)] text-xs">
                    {quickOrder.items.map((it) => (
                      <div key={it.id} className="py-2 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-medium">{it.garment_type}</div>
                          <div className="text-[11px] text-[var(--dd-muted)]">
                            {it.fabric_source}
                            {it.fabric_name ? ` · ${it.fabric_name} (${it.fabric_meters_used}m)` : ''}
                          </div>
                        </div>
                        <span className="font-mono-num font-semibold">
                          {formatCurrency(it.item_price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fabric & Billing */}
              <div className="border-t border-[var(--dd-border)] pt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--dd-muted)]">Fabric Source</span>
                  <span className="font-medium">
                    {quickOrder.fabric_source}
                    {quickOrder.fabric_name ? ` (${quickOrder.fabric_name})` : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--dd-muted)]">Assigned Tailor</span>
                  <span className="font-medium">{quickOrder.employee_name || 'Unassigned'}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[var(--dd-border)]">
                  <span className="text-[var(--dd-muted)]">Total Amount</span>
                  <span className="font-mono-num font-semibold">
                    {formatCurrency(quickOrder.total_amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--dd-muted)]">Advance Paid</span>
                  <span className="font-mono-num text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(quickOrder.advance_payment)}
                  </span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Balance Due</span>
                  <span
                    className={`font-mono-num ${
                      quickOrder.remaining_amount > 0 ? 'text-[#E11D48]' : ''
                    }`}
                  >
                    {formatCurrency(quickOrder.remaining_amount)}
                  </span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[var(--dd-border)] flex items-center justify-between gap-3">
              {quickWaUrl ? (
                <a
                  href={quickWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dd-btn-outline px-4 py-2 text-[11px]"
                >
                  WhatsApp ↗
                </a>
              ) : (
                <span />
              )}
              {quickNextStatus ? (
                <button
                  type="button"
                  disabled={advancing}
                  onClick={handleAdvanceQuickOrder}
                  className="dd-btn-primary px-4 py-2 text-[11px]"
                >
                  {advancing ? 'Updating...' : `Advance to ${quickNextStatus} →`}
                </button>
              ) : (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Order Delivered
                </span>
              )}
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}

export default DashboardPage
