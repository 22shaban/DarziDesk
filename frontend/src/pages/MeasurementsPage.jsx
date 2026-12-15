import { useCallback, useEffect, useMemo, useState } from 'react'
import { FiEdit2, FiPlus, FiX } from 'react-icons/fi'
import apiClient from '../api/client'
import { GARMENT_TYPES, MEASUREMENT_TEMPLATES } from '../constants/tailoring'

function buildTemplateValues(garmentType, existingData = {}) {
  const fields = MEASUREMENT_TEMPLATES[garmentType] || MEASUREMENT_TEMPLATES.Shirt
  const result = {}
  fields.forEach((field) => {
    result[field] = existingData[field] ?? ''
  })
  return result
}

function MeasurementsPage() {
  const [measurements, setMeasurements] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [customerFilter, setCustomerFilter] = useState('')
  const [garmentFilter, setGarmentFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingMeasurement, setEditingMeasurement] = useState(null)
  const [customerId, setCustomerId] = useState('')
  const [garmentType, setGarmentType] = useState('Shirt')
  const [dataJson, setDataJson] = useState(buildTemplateValues('Shirt'))
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [measRes, custRes] = await Promise.all([
        apiClient.get('/measurements'),
        apiClient.get('/customers'),
      ])
      setMeasurements(measRes.data.measurements || [])
      setCustomers(custRes.data.customers || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filteredMeasurements = useMemo(() => {
    return measurements.filter((m) => {
      if (customerFilter && String(m.customer_id) !== customerFilter) return false
      if (garmentFilter && m.garment_type !== garmentFilter) return false
      return true
    })
  }, [measurements, customerFilter, garmentFilter])

  const openAddModal = () => {
    setEditingMeasurement(null)
    setCustomerId(customers[0]?.id ? String(customers[0].id) : '')
    setGarmentType('Shirt')
    setDataJson(buildTemplateValues('Shirt'))
    setNotes('')
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (m) => {
    setEditingMeasurement(m)
    setCustomerId(String(m.customer_id))
    setGarmentType(m.garment_type)
    setDataJson(buildTemplateValues(m.garment_type, m.data_json || {}))
    setNotes(m.notes || '')
    setFormError('')
    setModalOpen(true)
  }

  const handleGarmentChange = (nextGarment) => {
    setGarmentType(nextGarment)
    setDataJson((prev) => buildTemplateValues(nextGarment, prev))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)

    const cleanedData = {}
    Object.entries(dataJson).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) {
        const num = Number(v)
        cleanedData[k] = Number.isNaN(num) ? v : num
      }
    })

    try {
      if (editingMeasurement) {
        await apiClient.put(`/measurements/${editingMeasurement.id}`, {
          garment_type: garmentType,
          data_json: cleanedData,
          notes,
        })
      } else {
        await apiClient.post('/measurements', {
          customer_id: Number(customerId),
          garment_type: garmentType,
          data_json: cleanedData,
          notes,
        })
      }
      setModalOpen(false)
      await loadData()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save measurement set.')
    } finally {
      setSubmitting(false)
    }
  }

  const templateFields = MEASUREMENT_TEMPLATES[garmentType] || MEASUREMENT_TEMPLATES.Shirt

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            Measurements
          </h1>
          <p className="text-muted small mb-0">
            Garment-specific templates for Shirt, Suit, Blazer, Kurta, and Sherwani
          </p>
        </div>
        <button type="button" className="btn-gold" onClick={openAddModal}>
          <FiPlus size={16} />
          <span>New Measurement</span>
        </button>
      </div>

      {/* Filters */}
      <div className="dd-card d-flex flex-wrap align-items-center gap-3">
        <select
          className="form-select"
          style={{ width: 240 }}
          value={customerFilter}
          onChange={(e) => setCustomerFilter(e.target.value)}
        >
          <option value="">All Customers</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          className="form-select"
          style={{ width: 200 }}
          value={garmentFilter}
          onChange={(e) => setGarmentFilter(e.target.value)}
        >
          <option value="">All Garments</option>
          {GARMENT_TYPES.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {/* Measurements Grid */}
      {loading ? (
        <div className="dd-card text-center py-4 text-muted">Loading measurements...</div>
      ) : filteredMeasurements.length === 0 ? (
        <div className="dd-card text-center py-4 text-muted">No measurement sets found.</div>
      ) : (
        <div className="row g-3">
          {filteredMeasurements.map((m) => (
            <div key={m.id} className="col-4">
              <div className="dd-card h-100 d-flex flex-column justify-content-between gap-3">
                <div>
                  <div className="d-flex align-items-start justify-content-between mb-2">
                    <div>
                      <span className="status-badge info mb-1">{m.garment_type}</span>
                      <h2 className="h6 fw-bold mb-0" style={{ color: '#0f2140' }}>
                        {m.customer_name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-light border"
                      onClick={() => openEditModal(m)}
                      title="Edit measurement"
                    >
                      <FiEdit2 size={14} />
                    </button>
                  </div>

                  <div className="row g-2 mt-2">
                    {Object.entries(m.data_json || {}).map(([field, val]) => (
                      <div key={field} className="col-6">
                        <div className="p-2 rounded bg-light d-flex justify-content-between small">
                          <span className="text-muted text-capitalize">{field}</span>
                          <span className="fw-semibold" style={{ color: '#0f2140' }}>
                            {val}&quot;
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {m.notes && (
                  <div className="pt-2 border-top small text-muted">
                    <strong>Notes:</strong> {m.notes}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Measurement Modal */}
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
                  {editingMeasurement ? 'Edit Measurement Set' : 'New Measurement Set'}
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

                  <div className="row g-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Customer</label>
                      <select
                        className="form-select"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        disabled={Boolean(editingMeasurement)}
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
                      <label className="form-label small fw-semibold">Garment Template</label>
                      <select
                        className="form-select"
                        value={garmentType}
                        onChange={(e) => handleGarmentChange(e.target.value)}
                      >
                        {GARMENT_TYPES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <div className="small fw-semibold text-muted mb-2">
                      {garmentType} Measurements (inches)
                    </div>
                    <div className="row g-2">
                      {templateFields.map((field) => (
                        <div key={field} className="col-4">
                          <label className="form-label small text-capitalize mb-1">{field}</label>
                          <input
                            type="number"
                            step="0.25"
                            className="form-control form-control-sm"
                            value={dataJson[field] ?? ''}
                            onChange={(e) =>
                              setDataJson({ ...dataJson, [field]: e.target.value })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="form-label small fw-semibold">Tailoring Notes</label>
                    <textarea
                      rows={2}
                      className="form-control"
                      placeholder="Fit notes, posture adjustments, collar style..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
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
                    {submitting ? 'Saving...' : 'Save Measurements'}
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

export default MeasurementsPage
