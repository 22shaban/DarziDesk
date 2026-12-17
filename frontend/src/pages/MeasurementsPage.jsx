import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus } from 'lucide-react'
import apiClient from '../api/client'
import { DataGrid } from '../components/erp/DataGrid'
import { SplitPaneInspector } from '../components/erp/SplitPaneInspector'
import { LoadingButton } from '../components/erp/States'
import { GarmentChip } from '../components/tailoring/GarmentIcons'
import { MeasurementBlueprint } from '../components/tailoring/MeasurementBlueprint'
import { Modal } from '../components/ui/Modal'
import { GARMENT_TYPES, MEASUREMENT_TEMPLATES } from '../constants/tailoring'

function buildTemplateValues(garmentType, existingData = {}) {
  const fields = MEASUREMENT_TEMPLATES[garmentType] || MEASUREMENT_TEMPLATES.Shirt
  const result = {}
  fields.forEach((field) => {
    result[field] = existingData[field] ?? ''
  })
  return result
}

const INPUT_CLS = 'dd-input w-full h-8 px-2.5 text-[12.5px]'

function MeasurementsPage() {
  const [measurements, setMeasurements] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [customerFilter, setCustomerFilter] = useState('')
  const [garmentFilter, setGarmentFilter] = useState('')
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [inspectorActiveField, setInspectorActiveField] = useState('')

  const [modalOpen, setModalOpen] = useState(false)
  const [editingMeasurement, setEditingMeasurement] = useState(null)
  const [customerId, setCustomerId] = useState('')
  const [garmentType, setGarmentType] = useState('Shirt')
  const [dataJson, setDataJson] = useState(buildTemplateValues('Shirt'))
  const [notes, setNotes] = useState('')
  const [activeField, setActiveField] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const inputRefs = useRef({})

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [measRes, custRes] = await Promise.all([
        apiClient.get('/measurements'),
        apiClient.get('/customers'),
      ])
      setMeasurements(measRes.data.measurements || [])
      setCustomers(custRes.data.customers || [])
    } catch {
      setError('Unable to load measurements.')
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
    setActiveField('')
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (m) => {
    setEditingMeasurement(m)
    setCustomerId(String(m.customer_id))
    setGarmentType(m.garment_type)
    setDataJson(buildTemplateValues(m.garment_type, m.data_json || {}))
    setNotes(m.notes || '')
    setActiveField('')
    setFormError('')
    setModalOpen(true)
  }

  const handleGarmentChange = (nextGarment) => {
    setGarmentType(nextGarment)
    setDataJson((prev) => buildTemplateValues(nextGarment, prev))
    setActiveField('')
  }

  const handlePinSelectInModal = (field) => {
    setActiveField(field)
    const targetInput =
      inputRefs.current[field] || (field === 'collar' ? inputRefs.current.neck : null)
    if (targetInput) {
      targetInput.focus()
    }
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
      const payload = {
        customer_id: Number(customerId),
        garment_type: garmentType,
        data_json: cleanedData,
        notes,
      }
      if (editingMeasurement) {
        const res = await apiClient.put(`/measurements/${editingMeasurement.id}`, payload)
        if (selectedRecord?.id === editingMeasurement.id) {
          setSelectedRecord(res.data)
        }
        toast.success('Measurement updated')
      } else {
        await apiClient.post('/measurements', payload)
        toast.success('Measurement recorded')
      }
      setModalOpen(false)
      await loadData()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save measurement.')
    } finally {
      setSubmitting(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'customer_name',
        header: 'Customer',
        cell: ({ row }) => <span className="font-semibold">{row.original.customer_name}</span>,
      },
      {
        accessorKey: 'garment_type',
        header: 'Garment',
        cell: ({ row }) => <GarmentChip type={row.original.garment_type} />,
      },
      {
        id: 'specs',
        header: 'Specifications (in)',
        enableSorting: false,
        cell: ({ row }) => {
          const entries = Object.entries(row.original.data_json || {})
          return (
            <div className="flex flex-wrap items-center gap-2 font-mono-num text-[11.5px]">
              {entries.slice(0, 5).map(([k, v]) => (
                <span key={k} className="text-[var(--dd-muted)]">
                  <span className="uppercase text-[10px]">{k}:</span>{' '}
                  <span className="text-[var(--dd-ink)] font-bold">{v}</span>
                </span>
              ))}
              {entries.length > 5 && (
                <span className="text-[10.5px] text-[var(--dd-muted)]">
                  +{entries.length - 5}
                </span>
              )}
            </div>
          )
        },
      },
      {
        accessorKey: 'notes',
        header: 'Notes',
        cell: ({ row }) => (
          <span className="text-[var(--dd-muted)] truncate max-w-[160px] block">
            {row.original.notes || '—'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Action',
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              openEditModal(row.original)
            }}
            className="dd-btn-outline h-6.5 px-2.5 text-[11px] inline-flex items-center gap-1"
          >
            <Pencil className="w-3 h-3" />
            <span>Edit</span>
          </button>
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-3">
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full">
          <DataGrid
            data={filteredMeasurements}
            columns={columns}
            loading={loading}
            error={error}
            onRetry={loadData}
            searchPlaceholder="Search customer, garment, notes..."
            selectedRowId={selectedRecord?.id}
            onRowClick={(row) => {
              setSelectedRecord(row)
              setInspectorActiveField('')
            }}
            emptyTitle="No measurements recorded"
            emptyDescription="Add a customer measurement template to reuse it across tailoring orders."
            emptyActionLabel="Add Measurement"
            onEmptyAction={openAddModal}
            filterSlot={
              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter by customer"
                  value={customerFilter}
                  onChange={(e) => setCustomerFilter(e.target.value)}
                  className="dd-input h-8 px-2.5 text-[12px]"
                >
                  <option value="">All Customers</option>
                  {customers.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by garment"
                  value={garmentFilter}
                  onChange={(e) => setGarmentFilter(e.target.value)}
                  className="dd-input h-8 px-2.5 text-[12px]"
                >
                  <option value="">All Garments</option>
                  {GARMENT_TYPES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            }
            toolbarRight={
              <button
                type="button"
                onClick={openAddModal}
                className="dd-btn-primary h-8 px-3 inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Measurement</span>
              </button>
            }
          />
        </div>

        <SplitPaneInspector
          open={Boolean(selectedRecord)}
          onClose={() => setSelectedRecord(null)}
          title={selectedRecord ? `${selectedRecord.customer_name}` : ''}
          subtitle={selectedRecord ? `${selectedRecord.garment_type} Measurement Blueprint` : ''}
          headerActions={
            selectedRecord && (
              <button
                type="button"
                onClick={() => openEditModal(selectedRecord)}
                className="dd-btn-outline h-7 px-2.5 text-[11px] inline-flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )
          }
        >
          {selectedRecord && (
            <>
              <MeasurementBlueprint
                garmentType={selectedRecord.garment_type}
                values={selectedRecord.data_json || {}}
                activeField={inspectorActiveField}
                onSelectField={setInspectorActiveField}
              />

              <div className="grid grid-cols-2 gap-2">
                {Object.entries(selectedRecord.data_json || {}).map(([field, val]) => {
                  const isActive = inspectorActiveField === field
                  return (
                    <button
                      key={field}
                      type="button"
                      onClick={() => setInspectorActiveField(field)}
                      className={`px-3 py-2 rounded-[10px] border-[1.5px] text-left flex items-center justify-between transition-colors ${
                        isActive
                          ? 'border-[#18181B] bg-[var(--dd-butter)] text-[#18181B]'
                          : 'border-[var(--dd-border)] bg-[var(--dd-tint)]'
                      }`}
                    >
                      <span className="text-[11px] font-bold uppercase tracking-wider">
                        {field}
                      </span>
                      <span className="font-mono-num text-[12.5px] font-extrabold">{val}&quot;</span>
                    </button>
                  )
                })}
              </div>

              {selectedRecord.notes && (
                <div className="p-3 rounded-[10px] border-[1.5px] border-[var(--dd-border)] bg-[var(--dd-tint)] text-[12px]">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--dd-muted)] mb-1">
                    Tailor Notes
                  </div>
                  <div>{selectedRecord.notes}</div>
                </div>
              )}
            </>
          )}
        </SplitPaneInspector>
      </div>

      {/* Add/Edit Measurement Modal with Interactive Blueprint */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingMeasurement ? 'Edit Measurement' : 'New Measurement'}
        subtitle="Click blueprint pins or focus inputs to highlight dimensions."
      >
        <form onSubmit={handleSave} className="flex-1 flex flex-col justify-between">
          <div className="p-5 space-y-4">
            {formError && (
              <div className="px-3 py-2 border-[1.5px] border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[12px] rounded-[10px] font-semibold">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Customer</label>
                <select
                  className={INPUT_CLS}
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                >
                  <option value="">Select customer...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Garment Type</label>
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

            <MeasurementBlueprint
              garmentType={garmentType}
              values={dataJson}
              activeField={activeField}
              onSelectField={handlePinSelectInModal}
            />

            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                Dimensions (Inches)
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {Object.entries(dataJson).map(([field, val]) => (
                  <div key={field}>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--dd-muted)] mb-1">
                      {field}
                    </label>
                    <input
                      ref={(el) => {
                        inputRefs.current[field] = el
                      }}
                      type="number"
                      step="0.25"
                      className={`${INPUT_CLS} font-mono-num ${
                        activeField === field ? 'bg-[var(--dd-butter)]/40' : ''
                      }`}
                      value={val}
                      onFocus={() => setActiveField(field)}
                      onMouseEnter={() => setActiveField(field)}
                      onChange={(e) =>
                        setDataJson((prev) => ({ ...prev, [field]: e.target.value }))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Tailor Notes</label>
              <textarea
                rows={2}
                className="dd-input w-full p-2.5 text-[12.5px]"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Sloped right shoulder, prefer 1.5in cuff"
              />
            </div>
          </div>

          <div className="px-5 py-3.5 border-t-[1.5px] border-[var(--dd-border)] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="dd-btn-outline h-8 px-3.5"
            >
              Cancel
            </button>
            <LoadingButton type="submit" loading={submitting} className="dd-btn-primary h-8 px-4">
              {editingMeasurement ? 'Save Changes' : 'Save Measurement'}
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default MeasurementsPage
