import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  IndianRupee,
  Layers,
  MessageCircle,
  Package,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import apiClient from '../api/client'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  ORDER_STATUSES,
  STATUS_COLORS,
  buildReadyWhatsAppUrl,
  formatCurrency,
} from '../constants/tailoring'
import { useTheme } from '../context/ThemeContext'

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
      <div className="sonder-card p-12 text-center text-sm opacity-60">
        Loading atelier overview...
      </div>
    )
  }

  if (error || !summary) {
    return (
      <div
        className="rounded-lg border border-[#824953]/40 bg-[#824953]/10 p-4 text-sm text-[#824953]"
        role="alert"
      >
        {error || 'Dashboard data unavailable.'}
      </div>
    )
  }

  const {
    kpis,
    revenue_overview: revenueOverview = [],
    order_status_breakdown: statusBreakdown = {},
    recent_orders: recentOrders = [],
    recent_activity: recentActivity = [],
    ready_for_pickup: readyForPickup = [],
  } = summary

  const totalPipelineOrders = Object.values(statusBreakdown).reduce((a, b) => a + b, 0) || 1
  const readyCount = readyForPickup.length

  const kpiCards = [
    {
      index: '01',
      label: 'Active Orders',
      value: kpis.active_orders,
      context: `${readyCount} ready for pickup`,
      icon: Package,
    },
    {
      index: '02',
      label: 'Monthly Revenue',
      value: formatCurrency(kpis.monthly_revenue),
      context: 'Current billing month',
      icon: IndianRupee,
    },
    {
      index: '03',
      label: 'Inventory Value',
      value: formatCurrency(kpis.inventory_value),
      context: 'Active shop fabric stock',
      icon: Layers,
    },
    {
      index: '04',
      label: 'Low Stock Items',
      value: kpis.low_stock_count,
      context:
        kpis.low_stock_count > 0
          ? `${kpis.low_stock_count} fabrics below threshold`
          : 'All stock healthy',
      icon: AlertTriangle,
      isAlert: kpis.low_stock_count > 0,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="flex items-end justify-between pb-3 border-b border-[#355342]/25 dark:border-[#D7DDD9]/15">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#355342] dark:text-[#D7DDD9]/70 mb-1">
            00 / Studio Overview
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Dashboard</h1>
        </div>
        <div className="text-xs font-semibold uppercase tracking-widest opacity-70">{shopName}</div>
      </div>

      {/* 4 Scannable KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="sonder-card p-5 hover:border-[#355342] transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#355342] dark:text-[#D7DDD9]/70">
                  {card.index} / {card.label}
                </span>
                <div
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                    card.isAlert
                      ? 'bg-[#824953]/15 border-[#824953]/40 text-[#824953]'
                      : 'bg-[#D7DDD9]/60 dark:bg-[#23362C] border-[#355342]/25 text-[#355342] dark:text-[#F7E4E8]'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </div>
              </div>
              <div
                className={`text-2xl font-bold font-mono-num tracking-tight ${
                  card.isAlert ? 'text-[#824953] dark:text-rose-400' : ''
                }`}
              >
                {card.value}
              </div>
              <div className="text-xs opacity-65 mt-1">{card.context}</div>
            </div>
          )
        })}
      </div>

      {/* Visual Pipeline & Revenue Row */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-7 sonder-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355342] dark:text-[#D7DDD9]/80">
              01 / Revenue Overview
            </h2>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueOverview} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="sonderRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#355342" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#355342" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke={theme === 'dark' ? 'rgba(215,221,217,0.12)' : 'rgba(53,83,66,0.14)'}
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: theme === 'dark' ? '#D7DDD9' : '#355342' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: theme === 'dark' ? '#D7DDD9' : '#355342' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val) => formatCurrency(val)}
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#1B2A22' : '#FFFFFF',
                    border: '1px solid #355342',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: theme === 'dark' ? '#F7E4E8' : '#203228',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#355342"
                  strokeWidth={2.5}
                  fill="url(#sonderRevGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-5 sonder-stone-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#203228] dark:text-[#F7E4E8]">
              02 / Order Pipeline
            </h2>
            <span className="font-mono-num text-xs font-semibold opacity-75">
              {totalPipelineOrders} total
            </span>
          </div>
          <div className="space-y-3">
            {ORDER_STATUSES.map((status) => {
              const count = statusBreakdown[status] || 0
              const pct = Math.round((count / totalPipelineOrders) * 100)
              const color = STATUS_COLORS[status] || '#355342'
              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-medium">{status}</span>
                    </div>
                    <span className="font-mono-num opacity-75">
                      {count} <span className="text-[10px]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/70 dark:bg-[#141F19] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Actionable Bottom Row */}
      <div className="grid grid-cols-12 gap-4">
        {/* Recent Orders */}
        <div className="col-span-6 sonder-card p-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355342] dark:text-[#D7DDD9]/80 mb-3">
            03 / Recent Orders
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#355342]/25 text-[11px] font-semibold uppercase tracking-wider opacity-65">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Garment</th>
                  <th className="py-2 pr-3 text-right">Total</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#355342]/15 text-xs">
                {recentOrders.map((order) => {
                  const stageIdx = ORDER_STATUSES.indexOf(order.status) + 1
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[#F7E4E8]/40 dark:hover:bg-[#23362C]/50 transition-colors"
                    >
                      <td className="py-2.5 pr-3">
                        <div className="font-mono-num font-semibold">{order.order_number}</div>
                        <div className="w-12 h-1 rounded-full bg-[#D7DDD9] dark:bg-[#141F19] mt-1 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.round((stageIdx / ORDER_STATUSES.length) * 100)}%`,
                              backgroundColor: STATUS_COLORS[order.status] || '#355342',
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 font-medium">{order.customer_name}</td>
                      <td className="py-2.5 pr-3 opacity-75">{order.garment_type}</td>
                      <td className="py-2.5 pr-3 text-right font-mono-num font-semibold">
                        {formatCurrency(order.total_amount)}
                      </td>
                      <td className="py-2.5 text-right">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Ready for Pickup */}
        <div className="col-span-3 sonder-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355342] dark:text-[#D7DDD9]/80">
              04 / Ready for Pickup
            </h2>
            <span className="font-mono-num text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              {readyForPickup.length}
            </span>
          </div>
          <div className="space-y-2.5">
            {readyForPickup.length === 0 ? (
              <div className="py-6 text-center text-xs opacity-60">
                No orders ready for pickup.
              </div>
            ) : (
              readyForPickup.map((item) => {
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
                    className="p-3 rounded-lg border border-[#355342]/20 bg-[#D7DDD9]/45 dark:bg-[#23362C] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.customer_name}</div>
                      <div className="text-[11px] opacity-70">
                        {item.garment_type} ·{' '}
                        <span className="font-mono-num">{item.order_number}</span>
                      </div>
                    </div>
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#355342] hover:bg-[#203228] text-[#F7E4E8] text-[10px] font-semibold uppercase tracking-wider transition-colors"
                      >
                        <MessageCircle className="w-3 h-3 text-emerald-300" strokeWidth={2} />
                        <span>WhatsApp</span>
                        <ArrowUpRight className="w-3 h-3" strokeWidth={2} />
                      </a>
                    )}
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="col-span-3 sonder-card p-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#355342] dark:text-[#D7DDD9]/80 mb-3">
            05 / Recent Activity
          </h2>
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-2.5 text-xs">
                <CheckCircle2
                  className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                    item.type === 'notification' ? 'text-emerald-600 dark:text-emerald-400' : 'opacity-50'
                  }`}
                  strokeWidth={2}
                />
                <span className="leading-snug opacity-85">{item.message}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
