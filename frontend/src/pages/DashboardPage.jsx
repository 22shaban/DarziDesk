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
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-12 text-center text-sm text-zinc-500">
        Loading command center...
      </div>
    )
  }

  if (error || !summary) {
    return (
      <div
        className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-400"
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
      label: 'Active Orders',
      value: kpis.active_orders,
      context: `${readyCount} ready for pickup`,
      icon: Package,
      accent: 'text-sky-500 bg-sky-500/10 border-sky-500/20',
    },
    {
      label: 'Monthly Revenue',
      value: formatCurrency(kpis.monthly_revenue),
      context: 'Current billing month',
      icon: IndianRupee,
      accent: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
    },
    {
      label: 'Inventory Value',
      value: formatCurrency(kpis.inventory_value),
      context: 'Active shop fabric stock',
      icon: Layers,
      accent: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      label: 'Low Stock Items',
      value: kpis.low_stock_count,
      context:
        kpis.low_stock_count > 0
          ? `${kpis.low_stock_count} fabrics below threshold`
          : 'All stock healthy',
      icon: AlertTriangle,
      accent:
        kpis.low_stock_count > 0
          ? 'text-rose-500 bg-rose-500/10 border-rose-500/20'
          : 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20',
      valueClass: kpis.low_stock_count > 0 ? 'text-rose-500' : '',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Dashboard
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Real-time overview for {shopName}
          </p>
        </div>
      </div>

      {/* 4 Scannable KPI Cards */}
      <div className="grid grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-4 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {card.label}
                </span>
                <div
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center ${card.accent}`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </div>
              </div>
              <div
                className={`text-2xl font-bold font-mono-num tracking-tight ${
                  card.valueClass || 'text-zinc-900 dark:text-zinc-50'
                }`}
              >
                {card.value}
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{card.context}</div>
            </div>
          )
        })}
      </div>

      {/* Visual Pipeline & Revenue Row */}
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-7 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Revenue Overview
            </h2>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueOverview} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke={theme === 'dark' ? '#27272A' : '#E4E4E7'}
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11, fill: '#A1A1AA' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#A1A1AA' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val) => formatCurrency(val)}
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#18181B' : '#FFFFFF',
                    border: `1px solid ${theme === 'dark' ? '#27272A' : '#E4E4E7'}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: theme === 'dark' ? '#FAFAFA' : '#09090B',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Order Pipeline Breakdown
            </h2>
            <span className="font-mono-num text-xs text-zinc-400">
              {totalPipelineOrders} total
            </span>
          </div>
          <div className="space-y-3">
            {ORDER_STATUSES.map((status) => {
              const count = statusBreakdown[status] || 0
              const pct = Math.round((count / totalPipelineOrders) * 100)
              const color = STATUS_COLORS[status] || '#94A3B8'
              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-zinc-700 dark:text-zinc-200 font-medium">
                        {status}
                      </span>
                    </div>
                    <span className="font-mono-num text-zinc-500 dark:text-zinc-400">
                      {count} <span className="text-[10px]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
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
        <div className="col-span-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            Recent Orders
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Garment</th>
                  <th className="py-2 pr-3 text-right">Total</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
                {recentOrders.map((order) => {
                  const stageIdx = ORDER_STATUSES.indexOf(order.status) + 1
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="py-2.5 pr-3">
                        <div className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                          {order.order_number}
                        </div>
                        <div className="w-12 h-1 rounded-full bg-zinc-200 dark:bg-zinc-800 mt-1 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.round((stageIdx / ORDER_STATUSES.length) * 100)}%`,
                              backgroundColor: STATUS_COLORS[order.status] || '#6366F1',
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 text-zinc-700 dark:text-zinc-200 font-medium">
                        {order.customer_name}
                      </td>
                      <td className="py-2.5 pr-3 text-zinc-500 dark:text-zinc-400">
                        {order.garment_type}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono-num font-medium text-zinc-900 dark:text-zinc-100">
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
        <div className="col-span-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Ready for Pickup
            </h2>
            <span className="font-mono-num text-xs text-emerald-500 font-semibold">
              {readyForPickup.length}
            </span>
          </div>
          <div className="space-y-2.5">
            {readyForPickup.length === 0 ? (
              <div className="py-6 text-center text-xs text-zinc-500">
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
                    className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#18181B] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {item.customer_name}
                      </div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {item.garment_type} ·{' '}
                        <span className="font-mono-num">{item.order_number}</span>
                      </div>
                    </div>
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-400 hover:text-zinc-950 border border-emerald-500/30 text-[11px] font-semibold transition-colors"
                      >
                        <MessageCircle className="w-3 h-3" strokeWidth={2} />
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
        <div className="col-span-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            Recent Activity
          </h2>
          <div className="space-y-3">
            {recentActivity.map((item) => (
              <div key={item.id} className="flex items-start gap-2.5 text-xs">
                <CheckCircle2
                  className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                    item.type === 'notification' ? 'text-emerald-500' : 'text-zinc-400'
                  }`}
                  strokeWidth={2}
                />
                <span className="text-zinc-700 dark:text-zinc-300 leading-snug">
                  {item.message}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
