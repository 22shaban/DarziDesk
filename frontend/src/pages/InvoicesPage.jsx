import { useCallback, useEffect, useState } from 'react'
import { FiPrinter, FiScissors } from 'react-icons/fi'
import apiClient from '../api/client'
import { STATUS_BADGE_MAP, formatCurrency } from '../constants/tailoring'

function InvoicesPage() {
  const [orders, setOrders] = useState([])
  const [profile, setProfile] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [ordRes, profRes] = await Promise.all([
        apiClient.get('/orders'),
        apiClient.get('/store-profile'),
      ])
      const list = ordRes.data.orders || []
      setOrders(list)
      setProfile(profRes.data)
      if (list.length > 0) {
        setSelectedOrder(list[0])
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between no-print">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            Invoices
          </h1>
          <p className="text-muted small mb-0">
            Select an order to preview or print a clean customer invoice
          </p>
        </div>
        {selectedOrder && (
          <button
            type="button"
            className="btn-gold"
            onClick={() => window.print()}
          >
            <FiPrinter size={16} />
            <span>Print Invoice</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="dd-card text-center py-4 text-muted">Loading invoices...</div>
      ) : (
        <div className="row g-3">
          {/* Order selector list (hidden when printing) */}
          <div className="col-4 no-print">
            <div className="dd-card">
              <h2 className="h6 fw-bold mb-3" style={{ color: '#0f2140' }}>
                Select Order
              </h2>
              <div className="d-flex flex-column gap-2">
                {orders.map((o) => {
                  const isSelected = selectedOrder?.id === o.id
                  return (
                    <button
                      key={o.id}
                      type="button"
                      className={`text-start p-3 rounded border w-100 ${
                        isSelected ? 'border-dark bg-light' : 'bg-white'
                      }`}
                      style={isSelected ? { borderColor: '#0f2140', borderWidth: 2 } : undefined}
                      onClick={() => setSelectedOrder(o)}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="fw-bold small" style={{ color: '#0f2140' }}>
                          {o.order_number}
                        </span>
                        <span className={`status-badge ${STATUS_BADGE_MAP[o.status] || 'neutral'}`}>
                          {o.status}
                        </span>
                      </div>
                      <div className="small text-dark">{o.customer_name}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                        {o.garment_type} • {formatCurrency(o.total_amount)}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Printable Invoice Sheet */}
          <div className="col-8">
            {selectedOrder ? (
              <div className="dd-card invoice-sheet">
                <div className="d-flex justify-content-between align-items-start pb-4 mb-4" style={{ borderBottom: '1px solid var(--dd-border-strong)' }}>
                  <div className="d-flex align-items-center gap-3">
                    {profile?.logo_url ? (
                      <img
                        src={profile.logo_url}
                        alt={profile.shop_name}
                        style={{ width: 56, height: 56, objectFit: 'contain', borderRadius: 4 }}
                      />
                    ) : (
                      <div
                        className="d-flex align-items-center justify-content-center"
                        style={{ width: 52, height: 52, backgroundColor: '#0f2140', color: '#c8a24d', borderRadius: 4 }}
                      >
                        <FiScissors size={22} />
                      </div>
                    )}
                    <div>
                      <div className="invoice-atelier-kicker mb-1">Bespoke Atelier</div>
                      <h2 className="h3 fw-bold mb-1 invoice-atelier-title" style={{ color: '#0f2140' }}>
                        {profile?.shop_name || "Royal Men's Tailor"}
                      </h2>
                      <div className="text-muted small">{profile?.address || 'Shop Address'}</div>
                      <div className="text-muted small tabular-nums">
                        {profile?.phone}
                        {profile?.email ? ` • ${profile.email}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="text-end">
                    <div className="invoice-atelier-kicker mb-1">Official Receipt</div>
                    <div className="h4 fw-bold mb-1 tabular-nums" style={{ color: '#0f2140' }}>
                      #{selectedOrder.order_number}
                    </div>
                    <div className="text-muted small tabular-nums">
                      Delivery: {selectedOrder.delivery_date || '—'}
                    </div>
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-6">
                    <div className="text-uppercase text-muted fw-semibold mb-1" style={{ fontSize: '0.7rem', letterSpacing: '0.08em' }}>
                      Billed To
                    </div>
                    <div className="fw-bold fs-6" style={{ color: '#0f2140' }}>
                      {selectedOrder.customer_name}
                    </div>
                  </div>
                  <div className="col-6 text-end">
                    <div className="text-uppercase text-muted fw-semibold mb-1" style={{ fontSize: '0.7rem', letterSpacing: '0.08em' }}>
                      Master Tailor
                    </div>
                    <div className="fw-semibold">
                      {selectedOrder.employee_name || 'Shop Master'}
                    </div>
                  </div>
                </div>

                <table className="table align-middle mb-4 small">
                  <thead>
                    <tr>
                      <th>Garment</th>
                      <th>Fabric &amp; Craft</th>
                      <th>Stage</th>
                      <th className="text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="fw-semibold">{selectedOrder.garment_type}</td>
                      <td>
                        {selectedOrder.fabric_source}
                        {selectedOrder.fabric_name
                          ? ` — ${selectedOrder.fabric_name} (${selectedOrder.fabric_meters_used}m)`
                          : ''}
                      </td>
                      <td>{selectedOrder.status}</td>
                      <td className="text-end fw-semibold tabular-nums">
                        {formatCurrency(selectedOrder.total_amount)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <div className="row justify-content-end">
                  <div className="col-5">
                    <div className="d-flex justify-content-between py-2 border-bottom small">
                      <span className="text-muted">Total Amount</span>
                      <span className="fw-semibold tabular-nums">
                        {formatCurrency(selectedOrder.total_amount)}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between py-2 border-bottom small">
                      <span className="text-muted">Advance Paid</span>
                      <span className="fw-semibold text-success tabular-nums">
                        {formatCurrency(selectedOrder.advance_payment)}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between py-3 mt-1 invoice-hairline">
                      <span className="fw-bold" style={{ color: '#0f2140' }}>
                        Balance Due
                      </span>
                      <span className="h5 fw-bold mb-0 tabular-nums" style={{ color: '#0f2140' }}>
                        {formatCurrency(selectedOrder.remaining_amount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 invoice-hairline d-flex justify-content-between align-items-center text-muted small">
                  <span>Thank you for choosing {profile?.shop_name || "Royal Men's Tailor"}.</span>
                  <span className="invoice-atelier-kicker" style={{ color: '#64748b' }}>
                    Handcrafted Tailoring
                  </span>
                </div>
              </div>
            ) : (
              <div className="dd-card text-center py-5 text-muted">
                No orders available to generate an invoice.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default InvoicesPage
