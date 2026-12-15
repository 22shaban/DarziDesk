import { useCallback, useEffect, useMemo, useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import apiClient from '../api/client'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { GARMENT_TYPES, MEASUREMENT_TEMPLATES } from '../constants/tailoring'

function buildTemplateValues(garmentType, existingData = {}) {
  const fields = MEASUREMENT_TEMPLATES[garmentType] || MEASUREMENT_TEMPLATES.Shirt
  const result = {}
  fields.forEach((field) => {
    result[field] = existingData[field] ?? ''
  })
  return result
}

const INPUT_CLS =
  'w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 outline-none transition-colors'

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
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Measurements
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Garment-specific templates for Shirt, Suit, Blazer, Kurta, and Sherwani
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Measurement</span>
        </button>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-3 flex flex-wrap items-center gap-3">
        <select
          className={`${INPUT_CLS} w-60`}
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
          className={`${INPUT_CLS} w-48`}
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

      {loading ? (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-10 text-center text-xs text-zinc-500">
          Loading measurements...
        </div>
      ) : filteredMeasurements.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-10 text-center text-xs text-zinc-500">
          No measurement sets found.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filteredMeasurements.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <StatusBadge status={m.garment_type} className="mb-1.5" />
                    <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {m.customer_name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditModal(m)}
                    title="Edit measurement"
                    className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(m.data_json || {}).map(([field, val]) => (
                    <div
                      key={field}
                      className="px-2.5 py-1.5 rounded-lg bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between text-xs"
                    >
                      <span className="text-zinc-500 capitalize">{field}</span>
                      <span className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                        {val}&quot;
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {m.notes && (
                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
                  <span className="font-medium text-zinc-700 dark:text-zinc-300">Notes:</span>{' '}
                  {m.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMeasurement ? 'Edit Measurement Set' : 'New Measurement Set'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave}>
          <div className="p-5 space-y-4">
            {formError && (
              <div className="px-3 py-2 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Customer
                </label>
                <select
                  className={INPUT_CLS}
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
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Garment Template
                </label>
                <select
                  className={INPUT_CLS}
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
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                {garmentType} Measurements (inches)
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {templateFields.map((field) => (
                  <div key={field}>
                    <label className="block text-xs capitalize text-zinc-500 mb-1">{field}</label>
                    <input
                      type="number"
                      step="0.25"
                      className={`${INPUT_CLS} font-mono-num`}
                      value={dataJson[field] ?? ''}
                      onChange={(e) => setDataJson({ ...dataJson, [field]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Tailoring Notes
              </label>
              <textarea
                rows={2}
                className="w-full p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 outline-none"
                placeholder="Fit notes, posture adjustments, collar style..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800 flex justify-end gap-2 bg-zinc-50 dark:bg-zinc-900/40">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold"
            >
              {submitting ? 'Saving...' : 'Save Measurements'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default MeasurementsPage
