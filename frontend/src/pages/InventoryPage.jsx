import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Pencil, Plus, RefreshCw } from 'lucide-react'
import apiClient from '../api/client'
import { DataGrid } from '../components/erp/DataGrid'
import { LoadingButton } from '../components/erp/States'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency } from '../constants/tailoring'

const INITIAL_FORM = {
  name: '',
  color: '',
  quantity_meters: '',
  unit_price: '',
  low_stock_threshold: '10',
}

const INPUT_CLS = 'dd-input w-full h-8 px-2.5 text-[12.5px]'

function InventoryPage() {
  const [searchParams] = useSearchParams()
  const [fabrics, setFabrics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '')
  const [stockFilter, setStockFilter] = useState('All') // 'All' | 'Low Stock'

  const [modalOpen, setModalOpen] = useState(false)
  const [editingFabric, setEditingFabric] = useState(null)
  const [restockMode, setRestockMode] = useState(false)
  const [restockMeters, setRestockMeters] = useState('10')
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setSearchQuery(q)
  }, [searchParams])

  const loadFabrics = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiClient.get('/fabrics')
      setFabrics(res.data.fabrics || [])
    } catch {
      setError('Unable to load fabric inventory.')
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
        toast.success(`Restocked ${editingFabric.name} (+${added} m)`)
      } else if (editingFabric) {
        await apiClient.put(`/fabrics/${editingFabric.id}`, {
          name: form.name,
          color: form.color,
          quantity_meters: parseFloat(form.quantity_meters || 0),
          unit_price: parseFloat(form.unit_price || 0),
          low_stock_threshold: parseFloat(form.low_stock_threshold || 10),
        })
        toast.success(`Updated ${form.name}`)
      } else {
        await apiClient.post('/fabrics', {
          name: form.name,
          color: form.color,
          quantity_meters: parseFloat(form.quantity_meters || 0),
          unit_price: parseFloat(form.unit_price || 0),
          low_stock_threshold: parseFloat(form.low_stock_threshold || 10),
        })
        toast.success(`Added ${form.name}`)
      }
      setModalOpen(false)
      await loadFabrics()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save fabric.')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredFabrics = useMemo(() => {
    if (stockFilter !== 'Low Stock') return fabrics
    return fabrics.filter(
      (f) => Number(f.quantity_meters) <= Number(f.low_stock_threshold ?? 10)
    )
  }, [fabrics, stockFilter])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Fabric Name',
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      },
      {
        accessorKey: 'color',
        header: 'Color / Shade',
        cell: ({ row }) => <span className="text-[var(--dd-muted)]">{row.original.color}</span>,
      },
      {
        accessorKey: 'quantity_meters',
        header: 'Stock (m)',
        cell: ({ row }) => {
          const isLow =
            Number(row.original.quantity_meters) <= Number(row.original.low_stock_threshold ?? 10)
          return (
            <span
              className={`font-mono-num font-semibold ${
                isLow ? 'text-rose-600 dark:text-rose-400' : ''
              }`}
            >
              {row.original.quantity_meters} m
            </span>
          )
        },
      },
      {
        accessorKey: 'unit_price',
        header: 'Rate / m',
        cell: ({ row }) => (
          <span className="font-mono-num">{formatCurrency(row.original.unit_price)}</span>
        ),
      },
      {
        id: 'stock_value',
        header: 'Total Value',
        accessorFn: (row) => Number(row.quantity_meters || 0) * Number(row.unit_price || 0),
        cell: ({ getValue }) => (
          <span className="font-mono-num font-semibold">{formatCurrency(getValue())}</span>
        ),
      },
      {
        id: 'status',
        header: 'Status',
        accessorFn: (row) =>
          Number(row.quantity_meters) <= Number(row.low_stock_threshold ?? 10)
            ? 'Low Stock'
            : 'In Stock',
        cell: ({ getValue }) => <StatusBadge status={getValue()} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                openEditModal(row.original, true)
              }}
              className="dd-btn-outline h-6 px-2 text-[11px] inline-flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Restock</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                openEditModal(row.original, false)
              }}
              className="dd-btn-outline h-6 px-2 text-[11px] inline-flex items-center gap-1"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-3">
      <DataGrid
        data={filteredFabrics}
        columns={columns}
        loading={loading}
        error={error}
        onRetry={loadFabrics}
        searchPlaceholder="Search fabric name or color..."
        globalFilter={searchQuery}
        onGlobalFilterChange={setSearchQuery}
        emptyTitle="No fabrics in inventory"
        emptyDescription="Add shop fabrics to track meterage and auto-deduct during order creation."
        emptyActionLabel="Add Fabric"
        onEmptyAction={openAddModal}
        filterSlot={
          <div className="flex items-center gap-1">
            {['All', 'Low Stock'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStockFilter(tab)}
                className={`h-7 px-2.5 rounded-[9px] text-[11.5px] font-bold transition-colors ${
                  stockFilter === tab
                    ? 'bg-[var(--dd-butter)] text-[#18181B] border-[1.5px] border-[#18181B]'
                    : 'text-[var(--dd-muted)] border-[1.5px] border-transparent hover:text-[var(--dd-ink)] hover:bg-[var(--dd-tint)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        }
        toolbarRight={
          <button
            type="button"
            onClick={openAddModal}
            className="dd-btn-primary h-7 px-3 inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Fabric</span>
          </button>
        }
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          restockMode
            ? `Restock ${editingFabric?.name}`
            : editingFabric
            ? 'Edit Fabric'
            : 'Add Fabric'
        }
        subtitle={
          restockMode
            ? `Current stock: ${editingFabric?.quantity_meters} m`
            : 'Manage fabric roll stock and per-meter pricing.'
        }
      >
        <form onSubmit={handleSave} className="flex-1 flex flex-col justify-between">
          <div className="p-5 space-y-3.5">
            {formError && (
              <div className="px-3 py-2 border border-rose-500/30 bg-rose-500/10 text-rose-500 text-[12px] rounded-[3px]">
                {formError}
              </div>
            )}

            {restockMode ? (
              <div>
                <label className="block text-[11.5px] font-medium mb-1">
                  Meters to Add (m)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={restockMeters}
                  onChange={(e) => setRestockMeters(e.target.value)}
                  required
                />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-medium mb-1">Fabric Name</label>
                    <input
                      type="text"
                      className={INPUT_CLS}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium mb-1">Color</label>
                    <input
                      type="text"
                      className={INPUT_CLS}
                      value={form.color}
                      onChange={(e) => setForm({ ...form, color: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-medium mb-1">Meters</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      className={`${INPUT_CLS} font-mono-num`}
                      value={form.quantity_meters}
                      onChange={(e) => setForm({ ...form, quantity_meters: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium mb-1">Rate (₹/m)</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      className={`${INPUT_CLS} font-mono-num`}
                      value={form.unit_price}
                      onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-medium mb-1">Low Alert (m)</label>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      className={`${INPUT_CLS} font-mono-num`}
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

          <div className="px-5 py-3.5 border-t border-[var(--dd-border)] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="dd-btn-outline h-8 px-3.5"
            >
              Cancel
            </button>
            <LoadingButton type="submit" loading={submitting} className="dd-btn-primary h-8 px-4">
              {restockMode ? 'Add Stock' : editingFabric ? 'Save Changes' : 'Add Fabric'}
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default InventoryPage
