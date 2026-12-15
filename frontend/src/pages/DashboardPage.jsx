import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts'
import apiClient from '../api/client'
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

function DashboardPage() {
  const { theme } = useTheme()
  const [summary, setSummary] = useState(null)
  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([apiClient.get('/dashboard/summary'), apiClient.get('/store-profile')])
      .then(([sumRes, profRes]) => {
        if (active) {
          setSummary(sumRes.data)
          if (profRes.data?.shop_name) setShopName(profRes.data.shop_name)
          setLoading(false)
        }
      })
      .catch(() => {
        if (active) {
          setError('Unable to load dashboard summary.')
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="py-16 text-center text-xs uppercase tracking-[0.14em] opacity-60">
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
  const strokeColor = theme === 'dark' ? '#F7E4E8' : '#203228'

  return (
    <div className="border border-[#203228]/20 dark:border-[#F7E4E8]/15 bg-white dark:bg-[#192720]">
      {/* BAND 1: Asymmetric Editorial Hero (60% / 40% split) */}
      <section className="grid grid-cols-[1.5fr_1fr] border-b border-[#203228]/20 dark:border-[#F7E4E8]/15">
        {/* Left 60%: Oversized Primary Revenue + Inline Sparkline */}
        <div className="p-8 flex flex-col justify-between border-r border-[#203228]/20 dark:border-[#F7E4E8]/15">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52635A] dark:text-[#B8C4BD] mb-3">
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
                    <stop offset="5%" stopColor={strokeColor} stopOpacity={0.22} />
                    <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  formatter={(val) => formatCurrency(val)}
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#141F19' : '#FFFFFF',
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
        <div className="flex flex-col divide-y divide-[#203228]/20 dark:divide-[#F7E4E8]/15">
          <div className="flex-1 px-7 py-5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52635A] dark:text-[#B8C4BD]">
                Active Orders
              </div>
              <div className="text-xs opacity-70 mt-1">
                {readyForPickup.length} ready for pickup
              </div>
            </div>
            <div className="font-mono-num text-3xl font-bold tracking-tight">
              {activeOrdersPadded}
            </div>
          </div>

          <div className="flex-1 px-7 py-5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52635A] dark:text-[#B8C4BD]">
                Inventory Value
              </div>
              <div className="text-xs opacity-70 mt-1">Shop fabric valuation</div>
            </div>
            <div className="font-mono-num text-3xl font-bold tracking-tight">
              {formatCurrency(kpis.inventory_value)}
            </div>
          </div>

          <div className="flex-1 px-7 py-5 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#52635A] dark:text-[#B8C4BD]">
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
        <div className="p-8 border-r border-[#203228]/20 dark:border-[#F7E4E8]/15">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52635A] dark:text-[#B8C4BD]">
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
                <tr className="border-b border-[#203228]/25 dark:border-[#F7E4E8]/20 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#52635A] dark:text-[#B8C4BD]">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">Garment</th>
                  <th className="py-2.5 pr-3">Stage</th>
                  <th className="py-2.5 pr-3 text-right">Amount</th>
                  <th className="py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#203228]/15 dark:divide-[#F7E4E8]/10 text-xs">
                {recentOrders.map((order) => {
                  const stageIdx = ORDER_STATUSES.indexOf(order.status) + 1
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#F7E4E8]/45 dark:hover:bg-[#21332A]/60 transition-colors"
                    >
                      <td className="py-3.5 pr-3 font-mono-num font-semibold">
                        {order.order_number}
                      </td>
                      <td className="py-3.5 pr-3 font-medium">{order.customer_name}</td>
                      <td className="py-3.5 pr-3 opacity-75">{order.garment_type}</td>
                      <td className="py-3.5 pr-3 w-24">
                        <div className="flex items-center gap-0.5">
                          {ORDER_STATUSES.map((st, idx) => (
                            <span
                              key={st}
                              className="h-1 flex-1"
                              style={{
                                backgroundColor:
                                  idx < stageIdx
                                    ? STATUS_COLORS[order.status] || '#355342'
                                    : 'rgba(148, 163, 184, 0.25)',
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
        <div className="flex flex-col divide-y divide-[#203228]/20 dark:divide-[#F7E4E8]/15">
          {/* Top: READY FOR PICKUP */}
          <div className="p-7">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52635A] dark:text-[#B8C4BD]">
                03 / Ready for Pickup
              </h2>
              <span className="font-mono-num text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {String(readyForPickup.length).padStart(2, '0')}
              </span>
            </div>

            {readyForPickup.length === 0 ? (
              <div className="py-4 text-xs opacity-60">No orders awaiting pickup.</div>
            ) : (
              <div className="divide-y divide-[#203228]/15 dark:divide-[#F7E4E8]/10">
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
                        <div className="text-[11px] opacity-70 font-mono-num">
                          {item.garment_type} · {item.order_number}
                        </div>
                      </div>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 px-3 py-1.5 rounded-[2px] bg-[#203228] hover:bg-[#355342] dark:bg-[#F7E4E8] dark:hover:bg-[#D7DDD9] text-[#F7E4E8] dark:text-[#141F19] text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors"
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
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#52635A] dark:text-[#B8C4BD] mb-4">
              04 / Live Activity
            </h2>
            <div className="divide-y divide-[#203228]/10 dark:divide-[#F7E4E8]/10">
              {recentActivity.map((item) => (
                <div key={item.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                  <span className="leading-snug opacity-85">{item.message}</span>
                  <span className="font-mono-num text-[10px] opacity-55 shrink-0 pt-0.5">
                    {formatTime(item.created_at)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default DashboardPage
