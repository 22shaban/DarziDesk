import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { LayoutGrid, List, Pencil, Plus, RefreshCw, Search, Upload, X } from 'lucide-react'
import apiClient from '../api/client'
import { DataGrid } from '../components/erp/DataGrid'
import { EmptyState, ErrorState, LoadingButton } from '../components/erp/States'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency } from '../constants/tailoring'

const WEAVE_PATTERNS = ['Plain', 'Twill', 'Herringbone', 'Brocade', 'Linen', 'Tweed']

const INITIAL_FORM = {
  name: '',
  color: '',
  quantity_meters: '',
  unit_price: '',
  low_stock_threshold: '10',
  swatch_hex: '#1B263B',
  weave_pattern: 'Twill',
  image_url: '',
}

const INPUT_CLS = 'dd-input w-full h-8 px-2.5 text-[12.5px]'

function FabricTextureTile({ swatchHex = '#B5CBF9', weave = 'Plain', imageUrl, name }) {
  const uid = useId().replace(/:/g, '')
  const patternId = `weave-${uid}`

  if (imageUrl) {
    return (
      <div className="h-28 w-full border-b-[1.5px] border-[#18181B] overflow-hidden relative bg-[#F4F1EA]">
        <img src={imageUrl} alt={name} className="w-full h-full object-cover" />
        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full border-[1.25px] border-[#18181B] bg-white text-[#18181B] text-[10px] font-bold">
          {weave}
        </span>
      </div>
    )
  }

  return (
    <div
      className="h-28 w-full border-b-[1.5px] border-[#18181B] overflow-hidden relative"
      style={{ backgroundColor: swatchHex }}
    >
      <svg className="w-full h-full opacity-35" aria-hidden="true">
        <defs>
          {weave === 'Twill' && (
            <pattern id={patternId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="10" stroke="#FFFFFF" strokeWidth="2.5" />
              <line x1="5" y1="0" x2="5" y2="10" stroke="#000000" strokeWidth="1.5" />
            </pattern>
          )}
          {weave === 'Herringbone' && (
            <pattern id={patternId} width="16" height="12" patternUnits="userSpaceOnUse">
              <path d="M0 6l8-6 8 6M0 12l8-6 8 6" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
            </pattern>
          )}
          {weave === 'Brocade' && (
            <pattern id={patternId} width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="10" cy="10" r="5" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
              <circle cx="10" cy="10" r="1.5" fill="#FFFFFF" />
            </pattern>
          )}
          {weave === 'Tweed' && (
            <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
              <path d="M0 3h12M0 9h12M3 0v12M9 0v12" stroke="#FFFFFF" strokeWidth="1.2" strokeDasharray="3 2" />
            </pattern>
          )}
          {weave === 'Linen' && (
            <pattern id={patternId} width="8" height="8" patternUnits="userSpaceOnUse">
              <path d="M0 4h8M4 0v8" stroke="#000000" strokeWidth="0.9" />
            </pattern>
          )}
          {(weave === 'Plain' || !WEAVE_PATTERNS.includes(weave)) && (
            <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M0 3h6M3 0v6" stroke="#FFFFFF" strokeWidth="0.9" />
            </pattern>
          )}
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full border-[1.25px] border-[#18181B] bg-white text-[#18181B] text-[10px] font-bold">
        {weave}
      </span>
    </div>
  )
}

function InventoryPage() {
  const [searchParams] = useSearchParams()
  const [fabrics, setFabrics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState('gallery') // 'gallery' | 'table'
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
      swatch_hex: fabric.swatch_hex || '#1B263B',
      weave_pattern: fabric.weave_pattern || 'Plain',
      image_url: fabric.image_url || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setForm((prev) => ({ ...prev, image_url: String(reader.result || '') }))
    }
    reader.readAsDataURL(file)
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
          swatch_hex: form.swatch_hex,
          weave_pattern: form.weave_pattern,
          image_url: form.image_url || null,
        })
        toast.success(`Updated ${form.name}`)
      } else {
        await apiClient.post('/fabrics', {
          name: form.name,
          color: form.color,
          quantity_meters: parseFloat(form.quantity_meters || 0),
          unit_price: parseFloat(form.unit_price || 0),
          low_stock_threshold: parseFloat(form.low_stock_threshold || 10),
          swatch_hex: form.swatch_hex,
          weave_pattern: form.weave_pattern,
          image_url: form.image_url || null,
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
    const q = searchQuery.trim().toLowerCase()
    return fabrics.filter((f) => {
      if (
        stockFilter === 'Low Stock' &&
        Number(f.quantity_meters) > Number(f.low_stock_threshold ?? 10)
      ) {
        return false
      }
      if (!q) return true
      return (
        f.name?.toLowerCase().includes(q) ||
        f.color?.toLowerCase().includes(q) ||
        f.weave_pattern?.toLowerCase().includes(q)
      )
    })
  }, [fabrics, stockFilter, searchQuery])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Fabric Name',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span
              className="w-3.5 h-3.5 rounded-[4px] border border-[#18181B] shrink-0"
              style={{ backgroundColor: row.original.swatch_hex || '#B5CBF9' }}
            />
            <span className="font-semibold">{row.original.name}</span>
          </div>
        ),
      },
      {
        accessorKey: 'color',
        header: 'Color',
        cell: ({ row }) => <span className="text-[var(--dd-muted)]">{row.original.color}</span>,
      },
      {
        accessorKey: 'weave_pattern',
        header: 'Weave',
        cell: ({ row }) => (
          <span className="px-2 py-0.5 rounded-full border border-[var(--dd-border)] bg-[var(--dd-tint)] text-[10.5px] font-bold">
            {row.original.weave_pattern || 'Plain'}
          </span>
        ),
      },
      {
        accessorKey: 'quantity_meters',
        header: 'Stock (m)',
        cell: ({ row }) => {
          const qty = Number(row.original.quantity_meters ?? 0)
          const threshold = Number(row.original.low_stock_threshold ?? 10)
          const isOut = qty <= 0
          const isLow = qty <= threshold
          return (
            <span
              className={`font-mono-num font-bold px-2 py-0.5 rounded-full text-[11px] ${
                isOut
                  ? 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                  : isLow
                  ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                  : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              }`}
            >
              {qty} m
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
              className="dd-btn-outline h-6.5 px-2 text-[11px] inline-flex items-center gap-1"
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
              className="dd-btn-outline h-6.5 px-2 text-[11px] inline-flex items-center gap-1"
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
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="dd-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-60 max-w-full">
            <Search className="w-3.5 h-3.5 text-[var(--dd-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fabric, color, weave..."
              className="dd-input w-full h-8 pl-8 pr-7 text-[12px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--dd-muted)]"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            {['All', 'Low Stock'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStockFilter(tab)}
                className={`h-8 px-3 rounded-[10px] text-[11.5px] font-bold transition-colors ${
                  stockFilter === tab
                    ? 'bg-[var(--dd-butter)] text-[#18181B] border-[1.5px] border-[#18181B]'
                    : 'text-[var(--dd-muted)] border-[1.5px] border-transparent hover:bg-[var(--dd-tint)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="hidden xl:flex items-center gap-3 text-[11px] font-semibold text-[var(--dd-muted)] mr-1">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Healthy
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Low
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Out
            </span>
          </div>

          {/* Swatch Gallery | Table Toggle */}
          <div className="inline-flex border-[1.5px] border-[var(--dd-border)] rounded-[10px] bg-[var(--dd-tint)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('gallery')}
              className={`h-7 px-2.5 rounded-[8px] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                viewMode === 'gallery'
                  ? 'bg-[var(--dd-butter)] text-[#18181B] border border-[#18181B]'
                  : 'text-[var(--dd-muted)] hover:text-[var(--dd-ink)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Swatch Gallery</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`h-7 px-2.5 rounded-[8px] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                viewMode === 'table'
                  ? 'bg-[var(--dd-butter)] text-[#18181B] border border-[#18181B]'
                  : 'text-[var(--dd-muted)] hover:text-[var(--dd-ink)]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="dd-btn-primary h-8 px-3 inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Fabric</span>
          </button>
        </div>
      </div>

      {/* Body */}
      {error ? (
        <div className="dd-surface">
          <ErrorState message={error} onRetry={loadFabrics} />
        </div>
      ) : viewMode === 'table' ? (
        <DataGrid
          data={filteredFabrics}
          columns={columns}
          loading={loading}
          error={error}
          onRetry={loadFabrics}
          searchPlaceholder="Filter table..."
          emptyTitle="No fabrics match this filter"
          emptyDescription="Add a fabric roll or clear your filter."
          emptyActionLabel="Add Fabric"
          onEmptyAction={openAddModal}
        />
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="dd-surface h-64 animate-pulse bg-[var(--dd-tint)]" />
          ))}
        </div>
      ) : filteredFabrics.length === 0 ? (
        <div className="dd-surface">
          <EmptyState
            title="No fabric swatches found"
            description="Adjust your search or add a new fabric roll to the swatch library."
            actionLabel="Add Fabric"
            onAction={openAddModal}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFabrics.map((fab, idx) => {
            const threshold = Number(fab.low_stock_threshold ?? 10)
            const qty = Number(fab.quantity_meters ?? 0)
            const isLow = qty <= threshold
            const pct = Math.min(100, Math.round((qty / Math.max(threshold * 3, 30)) * 100))

            return (
              <motion.article
                key={fab.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, delay: Math.min(idx * 0.03, 0.24), ease: 'easeOut' }}
                className="dd-surface overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <FabricTextureTile
                    swatchHex={fab.swatch_hex || '#B5CBF9'}
                    weave={fab.weave_pattern || 'Plain'}
                    imageUrl={fab.image_url}
                    name={fab.name}
                  />

                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[14px] font-bold leading-snug">{fab.name}</h3>
                        <p className="text-[12px] font-medium text-[var(--dd-muted)]">
                          {fab.color}
                        </p>
                      </div>
                      <span className="font-mono-num text-[12.5px] font-extrabold shrink-0">
                        {formatCurrency(fab.unit_price)}/m
                      </span>
                    </div>

                    {/* Chunky Stock Meter Bar */}
                    <div
                      className={`p-2.5 rounded-[10px] border-[1.25px] border-[#18181B] ${
                        isLow ? 'bg-[var(--dd-coral)] text-[#18181B]' : 'bg-[var(--dd-tint)]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                        <span>{isLow ? 'Low Stock Alert' : 'Available Stock'}</span>
                        <span className="font-mono-num">{qty} m</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full border-[1.25px] border-[#18181B] bg-white overflow-hidden">
                        <div
                          className="h-full bg-[#18181B] rounded-full"
                          style={{ width: `${Math.max(8, pct)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t-[1.5px] border-[var(--dd-border-soft)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(fab, true)}
                    className="dd-btn-primary h-7.5 px-3 text-[11.5px] inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Restock</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(fab, false)}
                    className="dd-btn-outline h-7.5 px-2.5 text-[11.5px] inline-flex items-center gap-1"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                </div>
              </motion.article>
            )
          })}
        </div>
      )}

      {/* Add/Edit/Restock Fabric Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          restockMode
            ? `Restock ${editingFabric?.name}`
            : editingFabric
            ? 'Edit Fabric Swatch'
            : 'Add Fabric Swatch'
        }
        subtitle={
          restockMode
            ? `Current stock: ${editingFabric?.quantity_meters} m`
            : 'Configure fabric texture, color swatch, and meterage.'
        }
      >
        <form onSubmit={handleSave} className="flex-1 flex flex-col justify-between">
          <div className="p-5 space-y-3.5">
            {formError && (
              <div className="px-3 py-2 border-[1.5px] border-rose-500 bg-rose-500/10 text-rose-600 text-[12px] rounded-[10px]">
                {formError}
              </div>
            )}

            {restockMode ? (
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">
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
                    <label className="block text-[11.5px] font-semibold mb-1">Fabric Name</label>
                    <input
                      type="text"
                      className={INPUT_CLS}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Color</label>
                    <input
                      type="text"
                      className={INPUT_CLS}
                      value={form.color}
                      onChange={(e) => setForm({ ...form, color: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Swatch Color</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={form.swatch_hex}
                        onChange={(e) => setForm({ ...form, swatch_hex: e.target.value })}
                        className="h-8 w-10 rounded-[8px] border-[1.5px] border-[#18181B] cursor-pointer p-0.5 bg-white"
                      />
                      <input
                        type="text"
                        className={`${INPUT_CLS} font-mono-num`}
                        value={form.swatch_hex}
                        onChange={(e) => setForm({ ...form, swatch_hex: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Weave Pattern</label>
                    <select
                      className={INPUT_CLS}
                      value={form.weave_pattern}
                      onChange={(e) => setForm({ ...form, weave_pattern: e.target.value })}
                    >
                      {WEAVE_PATTERNS.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11.5px] font-semibold mb-1">Meters</label>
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
                    <label className="block text-[11.5px] font-semibold mb-1">Rate (₹/m)</label>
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
                    <label className="block text-[11.5px] font-semibold mb-1">Low Alert (m)</label>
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

                <div>
                  <label className="block text-[11.5px] font-semibold mb-1">
                    Fabric Photo (Optional)
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="dd-btn-outline h-8 px-3 inline-flex items-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Swatch Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />
                    </label>
                    {form.image_url && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, image_url: '' })}
                        className="text-[11px] font-bold text-rose-600 hover:underline"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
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
              {restockMode ? 'Add Stock' : editingFabric ? 'Save Changes' : 'Add Fabric'}
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default InventoryPage
