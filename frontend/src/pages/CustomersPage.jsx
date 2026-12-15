import { useCallback, useEffect, useMemo, useState } from 'react'
import { FiEdit2, FiEye, FiPlus, FiSearch, FiX } from 'react-icons/fi'
import apiClient from '../api/client'
import { STATUS_BADGE_MAP, formatCurrency } from '../constants/tailoring'

const INITIAL_FORM = {
  name: '',
  phone: '',
  email: '',
  preferences: '',
}

function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiClient.get('/customers')
      setCustomers(res.data.customers || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q)
    )
  }, [customers, searchQuery])

  const openAddModal = () => {
    setEditingCustomer(null)
    setForm(INITIAL_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (customer) => {
    setEditingCustomer(customer)
    setForm({
      name: customer.name || '',
      phone: customer.phone || '',
      email: customer.email || '',
      preferences: customer.preferences || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const openDetailDrawer = async (customerId) => {
    setDetailLoading(true)
    try {
      const res = await apiClient.get(`/customers/${customerId}`)
      setSelectedCustomer(res.data)
    } finally {
      setDetailLoading(false)
    }
  }

  const handleSaveCustomer = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      if (editingCustomer) {
        await apiClient.put(`/customers/${editingCustomer.id}`, form)
      } else {
        await apiClient.post('/customers', form)
      }
      setModalOpen(false)
      await loadCustomers()
      if (selectedCustomer && editingCustomer && selectedCustomer.id === editingCustomer.id) {
        openDetailDrawer(editingCustomer.id)
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save customer.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            Customers
          </h1>
          <p className="text-muted small mb-0">
            Manage client profiles, tailoring preferences, measurements, and order history
          </p>
        </div>
        <button type="button" className="btn-gold" onClick={openAddModal}>
          <FiPlus size={16} />
          <span>Add Customer</span>
        </button>
      </div>

      <div className="dd-card d-flex align-items-center justify-content-between">
        <div className="search-input-box" style={{ width: 320 }}>
          <FiSearch className="text-muted" size={15} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, phone, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <span className="text-muted small">{filteredCustomers.length} customers</span>
      </div>

      <div className="row g-3">
        <div className={selectedCustomer ? 'col-7' : 'col-12'}>
          <div className="dd-card">
            {loading ? (
              <div className="text-center py-4 text-muted">Loading customers...</div>
            ) : filteredCustomers.length === 0 ? (
              <div className="text-center py-4 text-muted">No customers found.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead>
                    <tr className="text-muted">
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Preferences</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((c) => (
                      <tr key={c.id}>
                        <td className="fw-semibold" style={{ color: '#0f2140' }}>
                          {c.name}
                        </td>
                        <td>{c.phone}</td>
                        <td>{c.email || '—'}</td>
                        <td className="text-muted">{c.preferences || '—'}</td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-light border"
                              onClick={() => openDetailDrawer(c.id)}
                              title="View details"
                            >
                              <FiEye size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-light border"
                              onClick={() => openEditModal(c)}
                              title="Edit customer"
                            >
                              <FiEdit2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {selectedCustomer && (
          <div className="col-5">
            <div className="dd-card d-flex flex-column gap-3">
              <div className="d-flex align-items-start justify-content-between border-bottom pb-2">
                <div>
                  <h2 className="h5 fw-bold mb-0" style={{ color: '#0f2140' }}>
                    {selectedCustomer.name}
                  </h2>
                  <div className="text-muted small">
                    {selectedCustomer.phone}
                    {selectedCustomer.email ? ` • ${selectedCustomer.email}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={() => setSelectedCustomer(null)}
                  aria-label="Close details"
                >
                  <FiX />
                </button>
              </div>

              {detailLoading ? (
                <div className="text-muted small">Loading details...</div>
              ) : (
                <>
                  <div>
                    <div className="small fw-semibold text-muted mb-1">Preferences</div>
                    <div className="small bg-light p-2 rounded">
                      {selectedCustomer.preferences || 'No preferences recorded.'}
                    </div>
                  </div>

                  <div>
                    <div className="small fw-semibold text-muted mb-2">
                      Saved Measurements ({selectedCustomer.measurements?.length || 0})
                    </div>
                    {selectedCustomer.measurements?.length ? (
                      <div className="d-flex flex-column gap-2">
                        {selectedCustomer.measurements.map((m) => (
                          <div key={m.id} className="p-2 rounded border small">
                            <div className="fw-semibold" style={{ color: '#0f2140' }}>
                              {m.garment_type}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                              {Object.entries(m.data_json || {})
                                .map(([k, v]) => `${k}: ${v}`)
                                .join(' | ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-muted small">No saved measurements.</div>
                    )}
                  </div>

                  <div>
                    <div className="small fw-semibold text-muted mb-2">
                      Order History ({selectedCustomer.orders?.length || 0})
                    </div>
                    {selectedCustomer.orders?.length ? (
                      <div className="d-flex flex-column gap-2">
                        {selectedCustomer.orders.map((o) => (
                          <div
                            key={o.id}
                            className="p-2 rounded border d-flex align-items-center justify-content-between small"
                          >
                            <div>
                              <span className="fw-semibold">{o.order_number}</span> —{' '}
                              {o.garment_type}
                              <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                {formatCurrency(o.total_amount)}
                              </div>
                            </div>
                            <span
                              className={`status-badge ${STATUS_BADGE_MAP[o.status] || 'neutral'}`}
                            >
                              {o.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-muted small">No order history yet.</div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Customer Modal */}
      {modalOpen && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(10, 22, 43, 0.55)' }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>
              <div className="modal-header border-bottom">
                <h2 className="modal-title h5 fw-bold" style={{ color: '#0f2140' }}>
                  {editingCustomer ? 'Edit Customer' : 'Add Customer'}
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
              <form onSubmit={handleSaveCustomer}>
                <div className="modal-body d-flex flex-column gap-3">
                  {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

                  <div>
                    <label className="form-label small fw-semibold">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Email (Optional)</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Preferences</label>
                    <textarea
                      rows={3}
                      className="form-control"
                      placeholder="Fit, collar style, button preference..."
                      value={form.preferences}
                      onChange={(e) => setForm({ ...form, preferences: e.target.value })}
                    />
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
                    {submitting ? 'Saving...' : 'Save Customer'}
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

export default CustomersPage
