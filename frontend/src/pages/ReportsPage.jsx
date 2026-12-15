import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import apiClient from '../api/client'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency } from '../constants/tailoring'

function exportCsv(filename, headers, rows) {
  const escapeCell = (cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const TABS = [
  { id: 'revenue', label: 'Revenue' },
  { id: 'inventory', label: 'Inventory Valuation' },
  { id: 'orders', label: 'Order Breakdown' },
  { id: 'employees', label: 'Employee Performance' },
]

function ReportsPage() {
  const [reports, setReports] = useState(null)
  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [activeTab, setActiveTab] = useState('revenue')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([apiClient.get('/reports'), apiClient.get('/store-profile')])
      .then(([repRes, profRes]) => {
        setReports(repRes.data)
        if (profRes.data?.shop_name) setShopName(profRes.data.shop_name)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleExportCsv = () => {
    if (!reports) return
    if (activeTab === 'revenue') {
      const rows = Object.entries(reports.revenue.by_garment || {}).map(([garment, amount]) => [
        garment,
        amount,
      ])
      exportCsv('darzidesk_revenue_report.csv', ['Garment Type', 'Revenue (INR)'], rows)
    } else if (activeTab === 'inventory') {
      const rows = (reports.inventory.low_stock_items || []).map((f) => [
        f.name,
        f.color,
        f.quantity_meters,
        f.unit_price,
        f.inventory_value,
      ])
      exportCsv(
        'darzidesk_low_stock_report.csv',
        ['Fabric Name', 'Color', 'Quantity (m)', 'Unit Price', 'Value'],
        rows
      )
    } else if (activeTab === 'orders') {
      const rows = Object.entries(reports.orders.by_status || {}).map(([status, count]) => [
        status,
        count,
      ])
      exportCsv('darzidesk_orders_breakdown.csv', ['Status', 'Order Count'], rows)
    } else if (activeTab === 'employees') {
      const rows = (reports.employee_performance || []).map((e) => [
        e.name,
        e.role,
        e.status,
        e.assigned_orders,
        e.completed_orders,
        e.revenue_generated,
      ])
      exportCsv(
        'darzidesk_employee_performance.csv',
        ['Name', 'Role', 'Status', 'Assigned Orders', 'Completed Orders', 'Revenue Generated'],
        rows
      )
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Reports · {shopName}
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Analytics for revenue, inventory valuation, orders, and tailor performance
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          disabled={!reports}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-2 inline-flex flex-wrap gap-1.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading || !reports ? (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-10 text-center text-xs text-zinc-500">
          Loading reports...
        </div>
      ) : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5">
          {activeTab === 'revenue' && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Total Revenue
                  </div>
                  <div className="font-mono-num text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">
                    {formatCurrency(reports.revenue.total_revenue)}
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Advance Collected
                  </div>
                  <div className="font-mono-num text-xl font-bold text-emerald-500 mt-1">
                    {formatCurrency(reports.revenue.total_advance)}
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Remaining Receivable
                  </div>
                  <div className="font-mono-num text-xl font-bold text-rose-500 mt-1">
                    {formatCurrency(reports.revenue.total_remaining)}
                  </div>
                </div>
              </div>

              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-2">Garment Type</th>
                    <th className="py-2 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
                  {Object.entries(reports.revenue.by_garment || {}).map(([garment, amount]) => (
                    <tr key={garment}>
                      <td className="py-3 font-medium text-zinc-800 dark:text-zinc-200">
                        {garment}
                      </td>
                      <td className="py-3 text-right font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Total Fabrics
                  </div>
                  <div className="font-mono-num text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">
                    {reports.inventory.total_fabrics}
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Total Meters
                  </div>
                  <div className="font-mono-num text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">
                    {reports.inventory.total_meters} m
                  </div>
                </div>
                <div className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Inventory Valuation
                  </div>
                  <div className="font-mono-num text-xl font-bold text-emerald-500 mt-1">
                    {formatCurrency(reports.inventory.inventory_value)}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  Low Stock Items ({reports.inventory.low_stock_items?.length || 0})
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      <th className="py-2">Fabric</th>
                      <th className="py-2">Color</th>
                      <th className="py-2">Quantity</th>
                      <th className="py-2">Unit Price</th>
                      <th className="py-2 text-right">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
                    {(reports.inventory.low_stock_items || []).map((f) => (
                      <tr key={f.id}>
                        <td className="py-3 font-medium text-zinc-900 dark:text-zinc-100">
                          {f.name}
                        </td>
                        <td className="py-3 text-zinc-600 dark:text-zinc-300">{f.color}</td>
                        <td className="py-3 font-mono-num font-semibold text-rose-500">
                          {f.quantity_meters} m
                        </td>
                        <td className="py-3 font-mono-num text-zinc-600 dark:text-zinc-300">
                          {formatCurrency(f.unit_price)}
                        </td>
                        <td className="py-3 text-right font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                          {formatCurrency(f.inventory_value)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="text-xs text-zinc-500">
                Total Orders:{' '}
                <strong className="font-mono-num text-zinc-900 dark:text-zinc-100">
                  {reports.orders.total_orders}
                </strong>
              </div>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-2">Workflow Stage</th>
                    <th className="py-2 text-right">Orders</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
                  {Object.entries(reports.orders.by_status || {}).map(([status, count]) => (
                    <tr key={status}>
                      <td className="py-3">
                        <StatusBadge status={status} />
                      </td>
                      <td className="py-3 text-right font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                        {count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'employees' && (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <th className="py-2">Employee</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Assigned</th>
                  <th className="py-2">Completed</th>
                  <th className="py-2 text-right">Revenue Generated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
                {(reports.employee_performance || []).map((e) => (
                  <tr key={e.id}>
                    <td className="py-3 font-semibold text-zinc-900 dark:text-zinc-100">
                      {e.name}
                    </td>
                    <td className="py-3 text-zinc-600 dark:text-zinc-300">{e.role}</td>
                    <td className="py-3">
                      <StatusBadge status={e.status} />
                    </td>
                    <td className="py-3 font-mono-num text-zinc-700 dark:text-zinc-200">
                      {e.assigned_orders}
                    </td>
                    <td className="py-3 font-mono-num text-zinc-700 dark:text-zinc-200">
                      {e.completed_orders}
                    </td>
                    <td className="py-3 text-right font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                      {formatCurrency(e.revenue_generated)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  )
}

export default ReportsPage
