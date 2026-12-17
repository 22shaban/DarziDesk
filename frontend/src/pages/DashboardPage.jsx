import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpDown,
  ClipboardList,
  Download,
  ExternalLink,
  IndianRupee,
  Layers,
  MessageCircle,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import apiClient from '../api/client'
import { ErrorState, TableSkeleton } from '../components/erp/States'
import { GarmentIcon } from '../components/tailoring/GarmentIcons'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useTheme } from '../context/ThemeContext'
import { buildReadyWhatsAppUrl, formatCurrency } from '../constants/tailoring'

function getGreeting() {
  const hr = new Date().getHours()
  if (hr < 12) return 'Good morning'
  if (hr < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatTodayDate() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'CL'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function exportDashboardCsv(orders) {
  const headers = ['Order Number', 'Customer', 'Garment', 'Status', 'Delivery Date', 'Total', 'Balance']
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lines = [
    headers.map(esc).join(','),
    ...orders.map((o) =>
      [o.order_number, o.customer_name, o.garment_type, o.status, o.delivery_date || '', o.total_amount, o.remaining_amount]
        .map(esc)
        .join(',')
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `darzidesk-overview-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function DashboardPage() {
  const navigate = useNavigate()
  const { theme } = useTheme()
  const isStoqo = theme === 'stoqo'
  const [summary, setSummary] = useState(null)
  const [orders, setOrders] = useState([])
  const [fabrics, setFabrics] = useState([])
  const [profile, setProfile] = useState({ shop_name: "Royal Men's Tailor", owner_name: 'Master Owner' })
  const [range, setRange] = useState('Month') // 'Today' | 'Week' | 'Month'
  const [sortAsc, setSortAsc] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
      if (profRes.data) {
        setProfile({
          shop_name: profRes.data.shop_name || "Royal Men's Tailor",
          owner_name: profRes.data.owner_name || 'Master Owner',
        })
      }
    } catch {
      setError('Unable to load atelier dashboard.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const todayStr = new Date().toISOString().slice(0, 10)

  const lowStockItems = useMemo(
    () =>
      fabrics.filter(
        (f) => Number(f.quantity_meters ?? 0) <= Number(f.low_stock_threshold ?? 10)
      ),
    [fabrics]
  )

  const overdueOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status !== 'Delivered' && o.delivery_date && o.delivery_date <= todayStr
      ),
    [orders, todayStr]
  )

  const recentOrders = useMemo(() => {
    const list = [...orders].slice(0, 8)
    if (sortAsc) list.reverse()
    return list
  }, [orders, sortAsc])

  const topGarments = useMemo(() => {
    const counts = {}
    orders.forEach((o) => {
      const g = o.garment_type || 'Suit'
      counts[g] = (counts[g] || 0) + 1
    })
    const sorted = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
    const maxCount = Math.max(1, sorted[0]?.[1] || 1)
    return sorted.map(([garment, count]) => ({
      garment,
      count,
      pct: Math.round((count / maxCount) * 100),
    }))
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
  const revenueOverview = summary?.revenue_overview || []

  const chartData =
    revenueOverview.length > 1
      ? revenueOverview
      : [
          { month: 'Prev', revenue: Math.round((kpis.monthly_revenue || 0) * 0.72) },
          ...(revenueOverview.length
            ? revenueOverview
            : [{ month: 'Current', revenue: kpis.monthly_revenue || 0 }]),
        ]

  const attentionCount = readyForPickup.length + overdueOrders.length + lowStockItems.length

  const insightParts = []
  if (lowStockItems.length > 0) {
    insightParts.push(`${lowStockItems.length} fabric${lowStockItems.length > 1 ? 's' : ''} running low`)
  }
  if (readyForPickup.length > 0) {
    insightParts.push(`${readyForPickup.length} order${readyForPickup.length > 1 ? 's' : ''} ready for pickup`)
  }
  if (overdueOrders.length > 0) {
    insightParts.push(`${overdueOrders.length} due today/overdue`)
  }
  const insightHeadline =
    insightParts.length > 0
      ? insightParts.join(' & ')
      : 'All atelier orders and fabric stocks are on track.'

  return (
    <div className="space-y-5">
      {/* 1. Greeting & Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight leading-tight">
            {getGreeting()}, {profile.owner_name}
          </h1>
          <p className="text-[12.5px] font-medium text-[var(--dd-muted)] mt-0.5">
            {formatTodayDate()} · {profile.shop_name} · Local SQLite synced
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border-[1.5px] border-[var(--dd-border)] rounded-[var(--radius-btn)] bg-[var(--dd-surface)] p-0.5">
            {['Today', 'Week', 'Month'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`relative h-7 px-2.5 rounded-[var(--radius-btn)] text-[11.5px] font-bold inline-flex items-center gap-1 transition-colors ${
                  range === r
                    ? 'text-[var(--btn-primary-text)]'
                    : 'text-[var(--dd-muted)] hover:text-[var(--dd-ink)]'
                }`}
              >
                {range === r && (
                  <motion.span
                    layoutId="dashboard-range-pill"
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    style={{
                      backgroundColor: 'var(--btn-primary-bg)',
                      border: 'var(--border-width) solid var(--btn-primary-border)',
                    }}
                    className="absolute inset-0 rounded-[var(--radius-btn)]"
                  />
                )}
                {range === r && (
                  <span
                    className="relative z-10 w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--btn-primary-text)' }}
                  />
                )}
                <span className="relative z-10">{r}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => exportDashboardCsv(orders)}
            className="dd-btn-outline h-8 px-3 inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/orders?new=1')}
            className="dd-btn-primary h-8 px-3.5 inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>New Order</span>
          </button>
        </div>
      </div>

      {/* 2. 4 Equal KPI Cards (White Surface + Pastel Icon Square) */}
      <section
        aria-label="Key Performance Indicators"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
      >
        <div className="dd-surface p-4 flex flex-col justify-between min-h-[108px]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[12px] font-bold text-[var(--dd-muted)]">Gross Revenue</span>
            <span
              style={
                isStoqo
                  ? { backgroundColor: '#ECFDF5', color: '#059669' }
                  : { border: 'var(--badge-border)' }
              }
              className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
                isStoqo ? '' : 'bg-[var(--dd-coral)] text-[#18181B]'
              }`}
            >
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="font-mono-num text-[24px] font-extrabold leading-none">
              {loading ? '—' : formatCurrency(kpis.monthly_revenue ?? 0)}
            </div>
            <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-1.5 inline-flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{range} billed total</span>
            </div>
          </div>
        </div>

        <div className="dd-surface p-4 flex flex-col justify-between min-h-[108px]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[12px] font-bold text-[var(--dd-muted)]">Active Orders</span>
            <span
              style={
                isStoqo
                  ? { backgroundColor: '#F3E8FF', color: '#7C3AED' }
                  : { border: 'var(--badge-border)' }
              }
              className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
                isStoqo ? '' : 'bg-[var(--dd-periwinkle)] text-[#18181B]'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="font-mono-num text-[24px] font-extrabold leading-none">
              {loading ? '—' : String(kpis.active_orders ?? 0).padStart(2, '0')}
            </div>
            <div className="text-[11px] font-semibold text-[var(--dd-muted)] mt-1.5">
              {readyForPickup.length} ready for pickup
            </div>
          </div>
        </div>

        <div className="dd-surface p-4 flex flex-col justify-between min-h-[108px]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[12px] font-bold text-[var(--dd-muted)]">Inventory Value</span>
            <span
              style={
                isStoqo
                  ? { backgroundColor: '#FFFBEB', color: '#D97706' }
                  : { border: 'var(--badge-border)' }
              }
              className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
                isStoqo ? '' : 'bg-[var(--dd-lavender)] text-[#18181B]'
              }`}
            >
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="font-mono-num text-[24px] font-extrabold leading-none">
              {loading ? '—' : formatCurrency(kpis.inventory_value ?? 0)}
            </div>
            <div className="text-[11px] font-semibold text-[var(--dd-muted)] mt-1.5">
              {fabrics.length} fabrics tracked
            </div>
          </div>
        </div>

        <div className="dd-surface p-4 flex flex-col justify-between min-h-[108px]">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[12px] font-bold text-[var(--dd-muted)]">Low Stock Fabrics</span>
            <span
              style={
                isStoqo
                  ? { backgroundColor: '#FEF2F2', color: '#DC2626' }
                  : { border: 'var(--badge-border)' }
              }
              className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
                isStoqo ? '' : 'bg-[var(--dd-butter)] text-[#18181B]'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2">
            <div className="font-mono-num text-[24px] font-extrabold leading-none">
              {loading ? '—' : String(kpis.low_stock_count ?? 0).padStart(2, '0')}
            </div>
            <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 mt-1.5">
              {lowStockItems.length} below threshold
            </div>
          </div>
        </div>
      </section>

      {/* 3. Main 2-Column Workspace (66% Left / 34% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-[66fr_34fr] gap-4 items-start">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Revenue Trends ComposedChart */}
          <section className="dd-surface p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[14px] font-bold">Revenue trends</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono-num text-[22px] font-extrabold">
                    {loading ? '—' : formatCurrency(kpis.monthly_revenue ?? 0)}
                  </span>
                  <span
                    style={{
                      backgroundColor: 'var(--badge-mint-bg)',
                      color: 'var(--badge-mint-text)',
                      border: 'var(--badge-border)',
                    }}
                    className="px-2 py-0.5 rounded-full text-[10.5px] font-bold"
                  >
                    +{chartData.length} mo
                  </span>
                </div>
              </div>
              <Link
                to="/reports"
                className="dd-btn-outline h-7 px-2.5 text-[11px] inline-flex items-center gap-1"
              >
                <span>Full Reports</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--dd-border-soft)" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: 'var(--dd-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: 'var(--dd-muted)' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    contentStyle={
                      isStoqo
                        ? {
                            backgroundColor: '#FFFFFF',
                            border: '1px solid #EAEAE6',
                            borderRadius: '12px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                            color: '#141414',
                            fontSize: '12px',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 700,
                          }
                        : theme === 'amoled'
                        ? {
                            backgroundColor: '#0E0E10',
                            border: '1.5px solid #27272A',
                            borderRadius: '10px',
                            boxShadow: '2px 2px 0px #FAFAFA',
                            color: '#FAFAFA',
                            fontSize: '12px',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 700,
                          }
                        : {
                            backgroundColor: '#FFFFFF',
                            border: '1.5px solid #18181B',
                            borderRadius: '10px',
                            boxShadow: '2px 2px 0px #18181B',
                            color: '#18181B',
                            fontSize: '12px',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 700,
                          }
                    }
                    formatter={(val) => [formatCurrency(val), 'Revenue']}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="var(--chart-bar)"
                    stroke="var(--chart-bar-stroke)"
                    strokeWidth={1.25}
                    radius={[6, 6, 0, 0]}
                    barSize={28}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="var(--chart-line)"
                    strokeWidth={2}
                    dot={{ r: 3.5, fill: 'var(--chart-dot-fill)', stroke: 'var(--chart-line)', strokeWidth: 1.5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Recent Orders Card */}
          <section className="dd-surface overflow-hidden">
            <div className="px-4 py-3 border-b-[1.5px] border-[var(--dd-border)] flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-bold">Recent orders</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSortAsc((prev) => !prev)}
                  className="dd-btn-outline h-7 px-2.5 text-[11px] inline-flex items-center gap-1"
                >
                  <ArrowUpDown className="w-3 h-3" />
                  <span>Sort</span>
                </button>
                <Link
                  to="/orders"
                  className="dd-btn-outline h-7 px-2.5 text-[11px] inline-flex items-center gap-1"
                >
                  <span>All Orders</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {loading ? (
              <TableSkeleton rows={6} cols={5} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="h-9 border-b-[1.5px] border-[var(--dd-border)] bg-[var(--dd-tint)] text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                      <th className="px-4">Order</th>
                      <th className="px-3">Customer</th>
                      <th className="px-3">Garment</th>
                      <th className="px-3">Status</th>
                      <th className="px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--dd-border-soft)]">
                    {recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        onClick={() => navigate(`/orders?selected=${order.id}`)}
                        className="h-10.5 hover:bg-[var(--dd-tint)] cursor-pointer transition-colors"
                      >
                        <td className="px-4 font-mono-num text-[12px] font-bold whitespace-nowrap">
                          {order.order_number}
                        </td>
                        <td className="px-3">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full border border-[#18181B] bg-[var(--dd-periwinkle)] text-[#18181B] text-[9.5px] font-extrabold flex items-center justify-center shrink-0">
                              {initials(order.customer_name)}
                            </span>
                            <span className="text-[12.5px] font-semibold truncate max-w-[140px]">
                              {order.customer_name}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold">
                            <GarmentIcon type={order.garment_type} className="w-3.5 h-3.5" />
                            <span>{order.garment_type}</span>
                          </span>
                        </td>
                        <td className="px-3 whitespace-nowrap">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 font-mono-num text-[12.5px] font-bold text-right whitespace-nowrap">
                          {formatCurrency(order.total_amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right Column */}
        <aside className="space-y-4">
          {/* Live Atelier Insight Card */}
          <section className="dd-spotlight p-4 space-y-2.5">
            <span
              style={isStoqo ? undefined : { border: 'var(--badge-border)' }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                isStoqo ? 'bg-[#141414] text-white' : 'bg-white text-[#18181B]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Atelier Insight · Live</span>
            </span>
            <p className="text-[14px] font-extrabold leading-snug">{insightHeadline}</p>
            <div className="flex items-center gap-2 pt-0.5">
              <Link
                to="/orders"
                style={{ border: 'var(--badge-border)' }}
                className="h-7 px-2.5 rounded-[var(--radius-btn)] bg-white text-[#18181B] text-[11px] font-bold inline-flex items-center gap-1"
              >
                <span>Open Queue</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </section>

          {/* Needs Attention Card */}
          <section className="dd-surface overflow-hidden">
            <div className="px-4 py-2.5 border-b border-[var(--dd-border)] flex items-center justify-between">
              <span className="text-[13px] font-bold">Needs attention</span>
              <span
                style={{
                  backgroundColor: 'var(--badge-coral-bg)',
                  color: 'var(--badge-coral-text)',
                  border: 'var(--badge-border)',
                }}
                className="font-mono-num text-[10.5px] font-bold px-2 py-0.5 rounded-full"
              >
                {attentionCount} open
              </span>
            </div>

            <div className="p-3 space-y-2 max-h-[290px] overflow-y-auto">
              {readyForPickup.map((item) => {
                const waUrl = buildReadyWhatsAppUrl({
                  phone: item.customer_phone,
                  customerName: item.customer_name,
                  garmentType: item.garment_type,
                  orderNumber: item.order_number,
                  shopName: profile.shop_name,
                })
                return (
                  <div
                    key={`ready-${item.id}`}
                    style={
                      isStoqo
                        ? { backgroundColor: '#ECFDF5', border: '1px solid #D1FAE5', color: '#141414' }
                        : undefined
                    }
                    className={`p-2.5 rounded-[12px] flex items-center justify-between gap-2 ${
                      isStoqo ? '' : 'border-[1.25px] border-[#18181B] bg-[var(--dd-mint)] text-[#18181B]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[12px] font-bold truncate">
                        {item.order_number} · {item.customer_name}
                      </div>
                      <div className="text-[11px] font-medium opacity-80">Ready for pickup</div>
                    </div>
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={
                          isStoqo
                            ? { backgroundColor: '#FFFFFF', border: '1px solid #EAEAE6', color: '#141414' }
                            : undefined
                        }
                        className={`h-6.5 px-2.5 rounded-[var(--radius-btn)] text-[10.5px] font-bold inline-flex items-center gap-1 shrink-0 ${
                          isStoqo ? '' : 'border-[1.25px] border-[#18181B] bg-[var(--dd-butter)]'
                        }`}
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>WhatsApp</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                )
              })}

              {lowStockItems.slice(0, 3).map((fab) => (
                <div
                  key={`fab-${fab.id}`}
                  style={
                    isStoqo
                      ? { backgroundColor: '#FEF2F2', border: '1px solid #FECACA', color: '#141414' }
                      : undefined
                  }
                  className={`p-2.5 rounded-[12px] flex items-center justify-between gap-2 ${
                    isStoqo ? '' : 'border-[1.25px] border-[#18181B] bg-[var(--dd-coral)] text-[#18181B]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold truncate">{fab.name}</div>
                    <div className="font-mono-num text-[11px] font-semibold">
                      {fab.quantity_meters} m left
                    </div>
                  </div>
                  <Link
                    to={`/inventory?q=${encodeURIComponent(fab.name)}`}
                    style={
                      isStoqo
                        ? { backgroundColor: '#FFFFFF', border: '1px solid #EAEAE6', color: '#141414' }
                        : undefined
                    }
                    className={`h-6.5 px-2.5 rounded-[var(--radius-btn)] text-[10.5px] font-bold inline-flex items-center gap-1 shrink-0 ${
                      isStoqo ? '' : 'border-[1.25px] border-[#18181B] bg-white'
                    }`}
                  >
                    <span>Restock</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              ))}

              {attentionCount === 0 && (
                <div className="py-4 text-center text-[12px] text-[var(--dd-muted)]">
                  No urgent items right now.
                </div>
              )}
            </div>
          </section>

          {/* Top Garments Card */}
          <section className="dd-surface p-4 space-y-3">
            <h2 className="text-[13px] font-bold">Top garments</h2>
            <div className="space-y-2.5">
              {topGarments.map((item) => (
                <div key={item.garment} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px] font-semibold">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-6 h-6 rounded-[7px] border border-[#18181B] bg-[var(--dd-tint)] flex items-center justify-center">
                        <GarmentIcon type={item.garment} className="w-3.5 h-3.5" />
                      </span>
                      <span>{item.garment}</span>
                    </span>
                    <span className="font-mono-num font-bold">{item.count}</span>
                  </div>
                  <div
                    className={`w-full rounded-full overflow-hidden ${
                      isStoqo
                        ? 'h-1 bg-[#F0F0EC]'
                        : 'h-2 border border-[var(--dd-border)] bg-[var(--bg-subtle)]'
                    }`}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${item.pct}%`, backgroundColor: 'var(--progress-fill)' }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}

export default DashboardPage
