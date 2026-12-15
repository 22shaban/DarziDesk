import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiArrowRight, FiCheckCircle, FiMessageCircle, FiPlus, FiSearch, FiX } from 'react-icons/fi'
import apiClient from '../api/client'
import {
  FABRIC_SOURCES,
  GARMENT_TYPES,
  ORDER_STATUSES,
  STATUS_BADGE_MAP,
  buildReadyWhatsAppUrl,
  formatCurrency,
} from '../constants/tailoring'

const INITIAL_FORM = {
  customer_id: '',
  garment_type: 'Suit',
  fabric_source: 'Customer Fabric',
  fabric_id: '',
  fabric_meters_used: '3.0',
  measurement_id: '',
  employee_id: '',
  delivery_date: '',
  total_amount: '',
  advance_payment: '0',
  status: 'New',
}

function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [fabrics, setFabrics] = useState([])
  const [measurements, setMeasurements] = useState([])
  const [employees, setEmployees] = useState([])
  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [ordersRes, custRes, fabRes, measRes, empRes, profRes] = await Promise.all([
        apiClient.get('/orders'),
        apiClient.get('/customers'),
        apiClient.get('/fabrics'),
        apiClient.get('/measurements'),
        apiClient.get('/employees'),
        apiClient.get('/store-profile'),
      ])
      setOrders(ordersRes.data.orders || [])
      setCustomers(custRes.data.customers || [])
      setFabrics(fabRes.data.fabrics || [])
      setMeasurements(measRes.data.measurements || [])
      setEmployees(empRes.data.employees || [])
      if (profRes.data?.shop_name) setShopName(profRes.data.shop_name)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setModalOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 4000)
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false
      if (!searchQuery.trim()) return true
      const q = searchQuery.toLowerCase()
      return (
        o.order_number?.toLowerCase().includes(q) ||
        o.customer_name?.toLowerCase().includes(q) ||
        o.garment_type?.toLowerCase().includes(q) ||
        o.employee_name?.toLowerCase().includes(q)
      )
    })
  }, [orders, statusFilter, searchQuery])

  const customerMeasurements = useMemo(() => {
    if (!form.customer_id) return measurements
    return measurements.filter((m) => String(m.customer_id) === String(form.customer_id))
  }, [measurements, form.customer_id])

  const remainingAmount = useMemo(() => {
    const total = parseFloat(form.total_amount || 0)
    const advance = parseFloat(form.advance_payment || 0)
    return Math.max(0, total - advance)
  }, [form.total_amount, form.advance_payment])

  const handleOpenModal = () => {
    setForm({
      ...INITIAL_FORM,
      customer_id: customers[0]?.id ? String(customers[0].id) : '',
      fabric_id: fabrics[0]?.id ? String(fabrics[0].id) : '',
      employee_id: employees[0]?.id ? String(employees[0].id) : '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleCreateOrder = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)

    try {
      const payload = {
        customer_id: Number(form.customer_id),
        garment_type: form.garment_type,
        fabric_source: form.fabric_source,
        fabric_id: form.fabric_source === 'Shop Fabric' ? Number(form.fabric_id) : null,
        fabric_meters_used:
          form.fabric_source === 'Shop Fabric' ? parseFloat(form.fabric_meters_used || 0) : 0,
        measurement_id: form.measurement_id ? Number(form.measurement_id) : null,
        employee_id: form.employee_id ? Number(form.employee_id) : null,
        delivery_date: form.delivery_date || null,
        total_amount: parseFloat(form.total_amount || 0),
        advance_payment: parseFloat(form.advance_payment || 0),
        status: form.status,
      }

      const res = await apiClient.post('/orders', payload)
      setModalOpen(false)
      await loadData()
      showToast(`Order #${res.data.order_number} created successfully.`)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create order.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async (order, newStatus) => {
    try {
      const res = await apiClient.patch(`/orders/${order.id}/status`, { status: newStatus })
      setOrders((prev) => prev.map((o) => (o.id === order.id ? res.data : o)))
      if (newStatus === 'Ready') {
        showToast(`Order #${order.order_number} marked Ready — pickup notification logged!`)
      } else {
        showToast(`Order #${order.order_number} moved to ${newStatus}.`)
      }
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to update status.')
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      {toastMessage && (
        <div
          className="position-fixed bottom-0 end-0 m-4 p-3 rounded shadow-lg d-flex align-items-center gap-2"
          style={{
            backgroundColor: '#0f2140',
            color: '#ffffff',
            zIndex: 1080,
            borderLeft: '4px solid #c8a24d',
          }}
          role="status"
        >
          <FiCheckCircle style={{ color: '#c8a24d' }} size={18} />
          <span className="small fw-medium">{toastMessage}</span>
        </div>
      )}

      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            Orders
          </h1>
          <p className="text-muted small mb-0">
            Track tailoring orders across the 7-step production workflow
          </p>
        </div>
        <button type="button" className="btn-gold" onClick={handleOpenModal}>
          <FiPlus size={16} />
          <span>New Order</span>
        </button>
      </div>

      {/* Filters */}
      <div className="dd-card d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex flex-wrap gap-2">
          {['All', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              className={`btn btn-sm ${
                statusFilter === st ? 'btn-navy' : 'btn-light border text-secondary'
              }`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="search-input-box" style={{ width: 260 }}>
          <FiSearch className="text-muted" size={15} />
          <input
            type="text"
            className="search-input"
            placeholder="Search order #, customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="dd-card">
        {loading ? (
          <div className="text-center py-4 text-muted">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-4 text-muted">No orders match your filter.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr className="text-muted">
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Garment</th>
                  <th>Fabric Source</th>
                  <th>Tailor</th>
                  <th>Delivery</th>
                  <th>Total / Rem.</th>
                  <th>Status</th>
                  <th>Workflow</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const currentIdx = ORDER_STATUSES.indexOf(order.status)
                  const nextStatus =
                    currentIdx >= 0 && currentIdx < ORDER_STATUSES.length - 1
                      ? ORDER_STATUSES[currentIdx + 1]
                      : null

                  return (
                    <tr key={order.id}>
                      <td className="fw-bold" style={{ color: '#0f2140' }}>
                        {order.order_number}
                      </td>
                      <td>{order.customer_name}</td>
                      <td>{order.garment_type}</td>
                      <td>
                        <div>{order.fabric_source}</div>
                        {order.fabric_source === 'Shop Fabric' && order.fabric_name && (
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {order.fabric_name} ({order.fabric_meters_used}m)
                          </div>
                        )}
                      </td>
                      <td>{order.employee_name || 'Unassigned'}</td>
                      <td>{order.delivery_date || '—'}</td>
                      <td>
                        <div className="fw-semibold">{formatCurrency(order.total_amount)}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          Rem: {formatCurrency(order.remaining_amount)}
                        </div>
                      </td>
                      <td>
                        <select
                          aria-label={`Status for ${order.order_number}`}
                          className={`form-select form-select-sm status-badge ${
                            STATUS_BADGE_MAP[order.status] || 'neutral'
                          }`}
                          style={{ width: 138, border: 'none', cursor: 'pointer' }}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order, e.target.value)}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          {nextStatus ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                              onClick={() => handleStatusChange(order, nextStatus)}
                            >
                              <span>{nextStatus}</span>
                              <FiArrowRight size={13} />
                            </button>
                          ) : (
                            <span className="text-success small fw-semibold">Completed</span>
                          )}
                          {order.status === 'Ready' && (() => {
                            const waUrl = buildReadyWhatsAppUrl({
                              phone: order.customer_phone,
                              customerName: order.customer_name,
                              garmentType: order.garment_type,
                              orderNumber: order.order_number,
                              shopName,
                            })
                            return waUrl ? (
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
                            ) : null
                          })()}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Order Modal */}
      {modalOpen && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(10, 22, 43, 0.55)' }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>
              <div className="modal-header border-bottom">
                <h2 className="modal-title h5 fw-bold" style={{ color: '#0f2140' }}>
                  Create New Order
                </h2>
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                >
                  <FiX />
                </button>
              </div>
              <form onSubmit={handleCreateOrder}>
                <div className="modal-body">
                  {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Customer</label>
                      <select
                        className="form-select"
                        value={form.customer_id}
                        onChange={(e) =>
                          setForm({ ...form, customer_id: e.target.value, measurement_id: '' })
                        }
                        required
                      >
                        <option value="">Select customer...</option>
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.phone})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-6">
                      <label className="form-label small fw-semibold">Garment Type</label>
                      <select
                        className="form-select"
                        value={form.garment_type}
                        onChange={(e) => setForm({ ...form, garment_type: e.target.value })}
                      >
                        {GARMENT_TYPES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold d-block">Fabric Source</label>
                      <div className="btn-group w-100" role="group">
                        {FABRIC_SOURCES.map((src) => (
                          <button
                            key={src}
                            type="button"
                            className={`btn ${
                              form.fabric_source === src ? 'btn-navy' : 'btn-outline-secondary'
                            }`}
                            onClick={() => setForm({ ...form, fabric_source: src })}
                          >
                            {src}
                          </button>
                        ))}
                      </div>
                    </div>

                    {form.fabric_source === 'Shop Fabric' && (
                      <>
                        <div className="col-8">
                          <label className="form-label small fw-semibold">Select Shop Fabric</label>
                          <select
                            className="form-select"
                            value={form.fabric_id}
                            onChange={(e) => setForm({ ...form, fabric_id: e.target.value })}
                            required
                          >
                            <option value="">Select fabric...</option>
                            {fabrics.map((f) => (
                              <option key={f.id} value={f.id}>
                                {f.name} ({f.color}) — {f.quantity_meters}m available
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-4">
                          <label className="form-label small fw-semibold">Meters Used</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0.1"
                            className="form-control"
                            value={form.fabric_meters_used}
                            onChange={(e) =>
                              setForm({ ...form, fabric_meters_used: e.target.value })
                            }
                            required
                          />
                        </div>
                      </>
                    )}

                    <div className="col-6">
                      <label className="form-label small fw-semibold">Measurement Set</label>
                      <select
                        className="form-select"
                        value={form.measurement_id}
                        onChange={(e) => setForm({ ...form, measurement_id: e.target.value })}
                      >
                        <option value="">Optional / Add later</option>
                        {customerMeasurements.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.garment_type} — {m.customer_name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-6">
                      <label className="form-label small fw-semibold">Assigned Tailor</label>
                      <select
                        className="form-select"
                        value={form.employee_id}
                        onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                      >
                        <option value="">Unassigned</option>
                        {employees.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.name} ({emp.role})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-4">
                      <label className="form-label small fw-semibold">Delivery Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={form.delivery_date}
                        onChange={(e) => setForm({ ...form, delivery_date: e.target.value })}
                      />
                    </div>

                    <div className="col-4">
                      <label className="form-label small fw-semibold">Total Amount (₹)</label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        className="form-control"
                        value={form.total_amount}
                        onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-4">
                      <label className="form-label small fw-semibold">Advance Payment (₹)</label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        className="form-control"
                        value={form.advance_payment}
                        onChange={(e) => setForm({ ...form, advance_payment: e.target.value })}
                      />
                    </div>

                    <div className="col-12">
                      <div
                        className="p-2 px-3 rounded d-flex justify-content-between align-items-center"
                        style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}
                      >
                        <span className="small text-muted fw-semibold">
                          Auto-calculated Remaining Amount:
                        </span>
                        <span className="fw-bold" style={{ color: '#0f2140' }}>
                          {formatCurrency(remainingAmount)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="modal-footer border-top">
                  <button
                    type="button"
                    className="btn btn-light border"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-gold" disabled={submitting}>
                    {submitting ? 'Creating...' : 'Create Order'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrdersPage
