import { useEffect, useState } from 'react'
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
import { buildReadyWhatsAppUrl, formatCurrency } from '../constants/tailoring'

const STATUS_BADGE_MAP = {
  New: 'info',
  Measurements: 'info',
  Cutting: 'info',
  Stitching: 'warning',
  'Quality Check': 'warning',
  Ready: 'success',
  Delivered: 'neutral',
}

const MONOCHROME_RAMPS = [
  '#0D0D0D',
  '#333333',
  '#595959',
  '#808080',
  '#A6A6A6',
  '#CCCCCC',
  '#E0DCD3',
]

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
      <div className="dd-card text-center py-5 micro-label">
        Loading atelier overview...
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
      <div className="d-flex align-items-end justify-content-between pb-2" style={{ borderBottom: '1px solid var(--dd-border)' }}>
        <div>
          <div className="micro-label mb-1">Atelier Overview</div>
          <h1 className="page-title mb-0">Dashboard</h1>
        </div>
        <div className="micro-label">{shopName}</div>
      </div>

      {/* 4-Column Architectural KPI Hairline Grid */}
      <div className="kpi-grid">
        <div className="kpi-cell">
          <div className="micro-label">01 / Active Orders</div>
          <div className="kpi-value">{kpis.active_orders}</div>
        </div>

        <div className="kpi-cell">
          <div className="micro-label">02 / Monthly Revenue</div>
          <div className="kpi-value">{formatCurrency(kpis.monthly_revenue)}</div>
        </div>

        <div className="kpi-cell">
          <div className="micro-label">03 / Inventory Value</div>
          <div className="kpi-value">{formatCurrency(kpis.inventory_value)}</div>
        </div>

        <div className="kpi-cell">
          <div className="micro-label">04 / Low Stock Items</div>
          <div
            className="kpi-value"
            style={kpis.low_stock_count > 0 ? { color: '#7f1d1d' } : undefined}
          >
            {kpis.low_stock_count}
          </div>
        </div>
      </div>

      {/* 2 Monochrome Charts */}
      <div className="row g-4">
        <div className="col-7">
          <div className="dd-card h-100">
            <div className="section-title mb-3">Revenue Overview</div>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueOverview} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="#E5E1D8" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: '#6E6A63' }}
                    axisLine={{ stroke: '#D9D5CD' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#6E6A63' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val) => formatCurrency(val)}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #0D0D0D',
                      borderRadius: 0,
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="revenue" fill="#0D0D0D" radius={[0, 0, 0, 0]} maxBarSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-5">
          <div className="dd-card h-100">
            <div className="section-title mb-3">Order Status</div>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={84}
                    paddingAngle={2}
                    stroke="#FFFFFF"
                    strokeWidth={1}
                  >
                    {statusChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={MONOCHROME_RAMPS[idx % MONOCHROME_RAMPS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid #0D0D0D',
                      borderRadius: 0,
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', color: '#6E6A63' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders + Recent Activity + Ready for Pickup */}
      <div className="row g-4">
        <div className="col-6">
          <div className="dd-card h-100">
            <div className="section-title mb-3">Recent Orders</div>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0 small">
                <thead>
                  <tr>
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
            <div className="section-title mb-3">Recent Activity</div>
            <div className="d-flex flex-column">
              {recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="py-2 small"
                  style={{ borderBottom: '1px solid var(--dd-border)' }}
                >
                  <span style={{ color: '#0d0d0d' }}>{item.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-3">
          <div className="dd-card h-100">
            <div className="section-title mb-3">Ready for Pickup</div>
            <div className="d-flex flex-column">
              {readyForPickup.length === 0 ? (
                <div className="small" style={{ color: '#6e6a63' }}>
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
                      className="d-flex align-items-center justify-content-between py-3"
                      style={{ borderBottom: '1px solid var(--dd-border)' }}
                    >
                      <div className="d-flex flex-column">
                        <span className="fw-semibold small" style={{ color: '#0d0d0d' }}>
                          {item.customer_name}
                        </span>
                        <span className="micro-label" style={{ fontSize: '10px' }}>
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
                          <span>WhatsApp ↗</span>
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
