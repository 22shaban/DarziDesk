import { useEffect, useState } from 'react'
import { FiDownload } from 'react-icons/fi'
import apiClient from '../api/client'
import { formatCurrency } from '../constants/tailoring'

function exportCsv(filename, headers, rows) {
  const escapeCell = (cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
    '\n'
  )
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
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            Reports — {shopName}
          </h1>
          <p className="text-muted small mb-0">
            Business analytics for revenue, inventory valuation, orders, and tailor performance
          </p>
        </div>
        <button
          type="button"
          className="btn-gold"
          onClick={handleExportCsv}
          disabled={!reports}
        >
          <FiDownload size={16} />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="dd-card d-flex flex-wrap gap-2 py-3">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`btn btn-sm ${
              activeTab === tab.id ? 'btn-navy' : 'btn-light border text-secondary'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading || !reports ? (
        <div className="dd-card text-center py-4 text-muted">Loading reports...</div>
      ) : (
        <div className="dd-card">
          {activeTab === 'revenue' && (
            <div className="d-flex flex-column gap-4">
              <div className="row g-3">
                <div className="col-4">
                  <div className="p-3 rounded bg-light border">
                    <div className="text-muted small fw-semibold">Total Revenue</div>
                    <div className="h4 fw-bold mb-0" style={{ color: '#0f2140' }}>
                      {formatCurrency(reports.revenue.total_revenue)}
                    </div>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-3 rounded bg-light border">
                    <div className="text-muted small fw-semibold">Advance Collected</div>
                    <div className="h4 fw-bold mb-0 text-success">
                      {formatCurrency(reports.revenue.total_advance)}
                    </div>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-3 rounded bg-light border">
                    <div className="text-muted small fw-semibold">Remaining Receivable</div>
                    <div className="h4 fw-bold mb-0" style={{ color: '#c8a24d' }}>
                      {formatCurrency(reports.revenue.total_remaining)}
                    </div>
                  </div>
                </div>
              </div>

              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr className="text-muted">
                    <th>Garment Type</th>
                    <th className="text-end">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(reports.revenue.by_garment || {}).map(([garment, amount]) => (
                    <tr key={garment}>
                      <td className="fw-semibold">{garment}</td>
                      <td className="text-end fw-semibold">{formatCurrency(amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'inventory' && (
            <div className="d-flex flex-column gap-4">
              <div className="row g-3">
                <div className="col-4">
                  <div className="p-3 rounded bg-light border">
                    <div className="text-muted small fw-semibold">Total Fabrics</div>
                    <div className="h4 fw-bold mb-0" style={{ color: '#0f2140' }}>
                      {reports.inventory.total_fabrics}
                    </div>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-3 rounded bg-light border">
                    <div className="text-muted small fw-semibold">Total Meters</div>
                    <div className="h4 fw-bold mb-0" style={{ color: '#0f2140' }}>
                      {reports.inventory.total_meters} m
                    </div>
                  </div>
                </div>
                <div className="col-4">
                  <div className="p-3 rounded bg-light border">
                    <div className="text-muted small fw-semibold">Inventory Valuation</div>
                    <div className="h4 fw-bold mb-0 text-success">
                      {formatCurrency(reports.inventory.inventory_value)}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="h6 fw-bold mb-2" style={{ color: '#0f2140' }}>
                  Low Stock Items ({reports.inventory.low_stock_items?.length || 0})
                </h2>
                <table className="table table-hover align-middle mb-0 small">
                  <thead>
                    <tr className="text-muted">
                      <th>Fabric</th>
                      <th>Color</th>
                      <th>Quantity</th>
                      <th>Unit Price</th>
                      <th>Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(reports.inventory.low_stock_items || []).map((f) => (
                      <tr key={f.id}>
                        <td className="fw-semibold">{f.name}</td>
                        <td>{f.color}</td>
                        <td className="text-danger fw-semibold">{f.quantity_meters} m</td>
                        <td>{formatCurrency(f.unit_price)}</td>
                        <td>{formatCurrency(f.inventory_value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="d-flex flex-column gap-3">
              <div className="small text-muted">
                Total Orders: <strong>{reports.orders.total_orders}</strong>
              </div>
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr className="text-muted">
                    <th>Workflow Stage</th>
                    <th className="text-end">Orders</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(reports.orders.by_status || {}).map(([status, count]) => (
                    <tr key={status}>
                      <td className="fw-semibold">{status}</td>
                      <td className="text-end fw-semibold">{count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'employees' && (
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr className="text-muted">
                  <th>Employee</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Assigned Orders</th>
                  <th>Completed</th>
                  <th className="text-end">Revenue Generated</th>
                </tr>
              </thead>
              <tbody>
                {(reports.employee_performance || []).map((e) => (
                  <tr key={e.id}>
                    <td className="fw-semibold" style={{ color: '#0f2140' }}>
                      {e.name}
                    </td>
                    <td>{e.role}</td>
                    <td>
                      <span
                        className={`status-badge ${e.status === 'Active' ? 'success' : 'neutral'}`}
                      >
                        {e.status}
                      </span>
                    </td>
                    <td>{e.assigned_orders}</td>
                    <td>{e.completed_orders}</td>
                    <td className="text-end fw-semibold">{formatCurrency(e.revenue_generated)}</td>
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
