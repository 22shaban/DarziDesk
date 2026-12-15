import { useCallback, useEffect, useState } from 'react'
import { FiEdit2, FiInfo, FiPlus, FiRefreshCw, FiX } from 'react-icons/fi'
import apiClient from '../api/client'
import { formatCurrency } from '../constants/tailoring'

const INITIAL_FORM = {
  name: '',
  color: '',
  quantity_meters: '',
  unit_price: '',
  low_stock_threshold: '10',
}

function InventoryPage() {
  const [fabrics, setFabrics] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingFabric, setEditingFabric] = useState(null)
  const [restockMode, setRestockMode] = useState(false)
  const [restockMeters, setRestockMeters] = useState('10')
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadFabrics = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiClient.get('/fabrics')
      setFabrics(res.data.fabrics || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadFabrics()
  }, [loadFabrics])

  const openAddModal = () => {
    setEditingFabric(null)
    setRestockMode(false)
    setForm(INITIAL_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (fabric, isRestock = false) => {
    setEditingFabric(fabric)
    setRestockMode(isRestock)
    setRestockMeters('10')
    setForm({
      name: fabric.name,
      color: fabric.color,
      quantity_meters: String(fabric.quantity_meters),
      unit_price: String(fabric.unit_price),
      low_stock_threshold: String(fabric.low_stock_threshold),
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)

    try {
      if (editingFabric && restockMode) {
        const added = parseFloat(restockMeters || 0)
        const updatedQty = Math.max(0, Number(editingFabric.quantity_meters) + added)
        await apiClient.put(`/fabrics/${editingFabric.id}`, {
          quantity_meters: updatedQty,
        })
      } else if (editingFabric) {
        await apiClient.put(`/fabrics/${editingFabric.id}`, {
          name: form.name,
          color: form.color,
          quantity_meters: parseFloat(form.quantity_meters || 0),
          unit_price: parseFloat(form.unit_price || 0),
          low_stock_threshold: parseFloat(form.low_stock_threshold || 10),
        })
      } else {
        await apiClient.post('/fabrics', {
          name: form.name,
          color: form.color,
          quantity_meters: parseFloat(form.quantity_meters || 0),
          unit_price: parseFloat(form.unit_price || 0),
          low_stock_threshold: parseFloat(form.low_stock_threshold || 10),
        })
      }
      setModalOpen(false)
      await loadFabrics()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save fabric.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            Fabric &amp; Inventory
          </h1>
          <p className="text-muted small mb-0">
            Track shop fabric stock levels, unit pricing, and inventory valuation
          </p>
        </div>
        <button type="button" className="btn-gold" onClick={openAddModal}>
          <FiPlus size={16} />
          <span>Add Fabric</span>
        </button>
      </div>

      {/* Business Rule Indicator */}
      <div
        className="dd-card d-flex align-items-center gap-3 py-3"
        style={{ backgroundColor: '#ffffff', borderLeft: '2px solid #0d0d0d' }}
      >
        <FiInfo size={16} style={{ color: '#0d0d0d', flexShrink: 0 }} />
        <div className="small" style={{ color: '#0d0d0d' }}>
          <strong>Inventory Deduction Rule:</strong> Orders using{' '}
          <span className="fw-semibold">Shop Fabric</span> automatically deduct meters used from
          stock. Orders using <span className="fw-semibold">Customer Fabric</span> leave shop
          inventory unchanged.
        </div>
      </div>

      {/* Inventory Table */}
      <div className="dd-card">
        {loading ? (
          <div className="text-center py-4 text-muted">Loading inventory...</div>
        ) : fabrics.length === 0 ? (
          <div className="text-center py-4 text-muted">No fabrics in inventory.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 small">
              <thead>
                <tr className="text-muted">
                  <th>Fabric Name</th>
                  <th>Color</th>
                  <th>Quantity (m)</th>
                  <th>Unit Price</th>
                  <th>Inventory Value</th>
                  <th>Stock Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {fabrics.map((fabric) => (
                  <tr key={fabric.id}>
                    <td className="fw-semibold" style={{ color: '#0f2140' }}>
                      {fabric.name}
                    </td>
                    <td>{fabric.color}</td>
                    <td className="fw-semibold">{fabric.quantity_meters} m</td>
                    <td>{formatCurrency(fabric.unit_price)} / m</td>
                    <td className="fw-semibold">{formatCurrency(fabric.inventory_value)}</td>
                    <td>
                      {fabric.is_low_stock ? (
                        <span className="status-badge danger">Low Stock</span>
                      ) : (
                        <span className="status-badge success">In Stock</span>
                      )}
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
                          onClick={() => openEditModal(fabric, true)}
                          title="Restock fabric"
                        >
                          <FiRefreshCw size={13} />
                          <span>Restock</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-light border"
                          onClick={() => openEditModal(fabric, false)}
                          title="Edit fabric"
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

      {/* Add / Edit / Restock Modal */}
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
                  {restockMode
                    ? `Restock ${editingFabric?.name}`
                    : editingFabric
                      ? 'Edit Fabric'
                      : 'Add Fabric'}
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
              <form onSubmit={handleSave}>
                <div className="modal-body d-flex flex-column gap-3">
                  {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

                  {restockMode ? (
                    <>
                      <div className="small text-muted">
                        Current stock: <strong>{editingFabric?.quantity_meters} m</strong>
                      </div>
                      <div>
                        <label className="form-label small fw-semibold">
                          Meters to Add
                        </label>
                        <input
                          type="number"
                          step="0.5"
                          min="0.5"
                          className="form-control"
                          value={restockMeters}
                          onChange={(e) => setRestockMeters(e.target.value)}
                          required
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="form-label small fw-semibold">Fabric Name</label>
                        <input
                          type="text"
                          className="form-control"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="form-label small fw-semibold">Color</label>
                        <input
                          type="text"
                          className="form-control"
                          value={form.color}
                          onChange={(e) => setForm({ ...form, color: e.target.value })}
                          required
                        />
                      </div>
                      <div className="row g-2">
                        <div className="col-4">
                          <label className="form-label small fw-semibold">Quantity (m)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            className="form-control"
                            value={form.quantity_meters}
                            onChange={(e) =>
                              setForm({ ...form, quantity_meters: e.target.value })
                            }
                            required
                          />
                        </div>
                        <div className="col-4">
                          <label className="form-label small fw-semibold">Unit Price (₹)</label>
                          <input
                            type="number"
                            step="1"
                            min="0"
                            className="form-control"
                            value={form.unit_price}
                            onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
                            required
                          />
                        </div>
                        <div className="col-4">
                          <label className="form-label small fw-semibold">Low Threshold</label>
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            className="form-control"
                            value={form.low_stock_threshold}
                            onChange={(e) =>
                              setForm({ ...form, low_stock_threshold: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>
                    </>
                  )}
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
                    {submitting ? 'Saving...' : restockMode ? 'Confirm Restock' : 'Save Fabric'}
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

export default InventoryPage
