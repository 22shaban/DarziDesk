import { useEffect, useState } from 'react'
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiDollarSign,
  FiLayers,
  FiMessageCircle,
  FiPackage,
} from 'react-icons/fi'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import apiClient from '../api/client'
import { buildReadyWhatsAppUrl } from '../constants/tailoring'

const STATUS_BADGE_MAP = {
  New: 'info',
  Measurements: 'info',
  Cutting: 'info',
  Stitching: 'warning',
  'Quality Check': 'warning',
  Ready: 'success',
  Delivered: 'success',
}

const CHART_COLORS = [
  '#0f2140',
  '#1d4ed8',
  '#3b82f6',
  '#c8a24d',
  '#d97706',
  '#15803d',
  '#64748b',
]

function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`
}

function DashboardPage() {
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
      <div className="dd-card text-center py-5 text-muted">
        Loading dashboard overview...
      </div>
    )
  }

  if (error || !summary) {
    return (
      <div className="alert alert-danger" role="alert">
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

  const statusChartData = Object.entries(statusBreakdown).map(([name, value]) => ({
    name,
    value,
  }))

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            Dashboard
          </h1>
          <p className="text-muted small mb-0">
            Overview of active tailoring orders, revenue, and fabric stock
          </p>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="row g-3">
        <div className="col-3">
          <div className="dd-card kpi-card">
            <div>
              <div className="text-muted small fw-semibold mb-1">Active Orders</div>
              <div className="h3 fw-bold mb-0" style={{ color: '#0f2140' }}>
                {kpis.active_orders}
              </div>
            </div>
            <div className="kpi-icon-box">
              <FiPackage />
            </div>
          </div>
        </div>

        <div className="col-3">
          <div className="dd-card kpi-card">
            <div>
              <div className="text-muted small fw-semibold mb-1">Monthly Revenue</div>
              <div className="h3 fw-bold mb-0" style={{ color: '#0f2140' }}>
                {formatCurrency(kpis.monthly_revenue)}
              </div>
            </div>
            <div className="kpi-icon-box gold">
              <FiDollarSign />
            </div>
          </div>
        </div>

        <div className="col-3">
          <div className="dd-card kpi-card">
            <div>
              <div className="text-muted small fw-semibold mb-1">Inventory Value</div>
              <div className="h3 fw-bold mb-0" style={{ color: '#0f2140' }}>
                {formatCurrency(kpis.inventory_value)}
              </div>
            </div>
            <div className="kpi-icon-box success">
              <FiLayers />
            </div>
          </div>
        </div>

        <div className="col-3">
          <div className="dd-card kpi-card">
            <div>
              <div className="text-muted small fw-semibold mb-1">Low Stock Items</div>
              <div className="h3 fw-bold mb-0" style={{ color: '#0f2140' }}>
                {kpis.low_stock_count}
              </div>
            </div>
            <div className="kpi-icon-box warning">
              <FiAlertTriangle />
            </div>
          </div>
        </div>
      </div>

      {/* 2 Charts */}
      <div className="row g-3">
        <div className="col-7">
          <div className="dd-card h-100">
            <h2 className="h6 fw-bold mb-3" style={{ color: '#0f2140' }}>
              Revenue Overview
            </h2>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueOverview} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Bar dataKey="revenue" fill="#0f2140" radius={[6, 6, 0, 0]} maxBarSize={56} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-5">
          <div className="dd-card h-100">
            <h2 className="h6 fw-bold mb-3" style={{ color: '#0f2140' }}>
              Order Status
            </h2>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={3}
                  >
                    {statusChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders + Recent Activity + Ready for Pickup */}
      <div className="row g-3">
        <div className="col-6">
          <div className="dd-card h-100">
            <h2 className="h6 fw-bold mb-3" style={{ color: '#0f2140' }}>
              Recent Orders
            </h2>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr className="text-muted">
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Garment</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="fw-semibold">{order.order_number}</td>
                      <td>{order.customer_name}</td>
                      <td>{order.garment_type}</td>
                      <td>{formatCurrency(order.total_amount)}</td>
                      <td>
                        <span
                          className={`status-badge ${STATUS_BADGE_MAP[order.status] || 'neutral'}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-3">
          <div className="dd-card h-100">
            <h2 className="h6 fw-bold mb-3" style={{ color: '#0f2140' }}>
              Recent Activity
            </h2>
            <div className="d-flex flex-column gap-2">
              {recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="d-flex align-items-start gap-2 pb-2 border-bottom small"
                >
                  <FiCheckCircle
                    size={15}
                    className="mt-1 flex-shrink-0"
                    style={{ color: '#15803d' }}
                  />
                  <span className="text-dark">{item.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-3">
          <div className="dd-card h-100">
            <h2 className="h6 fw-bold mb-3" style={{ color: '#0f2140' }}>
              Ready for Pickup
            </h2>
            <div className="d-flex flex-column gap-2">
              {readyForPickup.length === 0 ? (
                <div className="text-muted small">No orders ready for pickup.</div>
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
                      className="d-flex align-items-center justify-content-between p-2 rounded"
                      style={{ backgroundColor: '#f8f7f4', border: '1px solid var(--dd-border)' }}
                    >
                      <div className="d-flex flex-column">
                        <span className="fw-semibold small" style={{ color: '#0f2140' }}>
                          {item.customer_name}
                        </span>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {item.garment_type}
                        </span>
                      </div>
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-whatsapp"
                          title="Notify via WhatsApp"
                        >
                          <FiMessageCircle size={13} />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
