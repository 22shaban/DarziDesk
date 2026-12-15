import { useCallback, useEffect, useState } from 'react'
import { Info, Pencil, Plus, RefreshCw } from 'lucide-react'
import apiClient from '../api/client'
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

const INPUT_CLS =
  'w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 outline-none transition-colors'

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
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Fabric &amp; Inventory
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track shop fabric stock levels, unit pricing, and inventory valuation
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Fabric</span>
        </button>
      </div>

      {/* Business Rule Indicator */}
      <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/5 px-4 py-3 flex items-center gap-3 text-xs text-zinc-700 dark:text-zinc-300">
        <Info className="w-4 h-4 text-indigo-500 shrink-0" />
        <span>
          <strong className="text-zinc-900 dark:text-zinc-100">Inventory Deduction Rule:</strong>{' '}
          Orders using <strong>Shop Fabric</strong> automatically deduct meters used from stock.
          Orders using <strong>Customer Fabric</strong> leave shop inventory unchanged.
        </span>
      </div>

      {/* Inventory Table */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-zinc-500">Loading inventory...</div>
        ) : fabrics.length === 0 ? (
          <div className="p-10 text-center text-xs text-zinc-500">No fabrics in inventory.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <th className="py-2.5 px-4">Fabric Name</th>
                  <th className="py-2.5 px-3">Color</th>
                  <th className="py-2.5 px-3">Stock Level</th>
                  <th className="py-2.5 px-3">Unit Price</th>
                  <th className="py-2.5 px-3">Inventory Value</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
                {fabrics.map((fabric) => {
                  const maxScale = Math.max(fabric.low_stock_threshold * 3, fabric.quantity_meters, 30)
                  const pct = Math.min(100, Math.round((fabric.quantity_meters / maxScale) * 100))
                  return (
                    <tr
                      key={fabric.id}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                        {fabric.name}
                      </td>
                      <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300">{fabric.color}</td>
                      <td className="py-3 px-3 w-48">
                        <div className="flex items-center justify-between font-mono-num mb-1">
                          <span
                            className={`font-semibold ${
                              fabric.is_low_stock
                                ? 'text-rose-500'
                                : 'text-zinc-900 dark:text-zinc-100'
                            }`}
                          >
                            {fabric.quantity_meters} m
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            min {fabric.low_stock_threshold}m
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              fabric.is_low_stock ? 'bg-rose-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono-num text-zinc-600 dark:text-zinc-300">
                        {formatCurrency(fabric.unit_price)} / m
                      </td>
                      <td className="py-3 px-3 font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(fabric.inventory_value)}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={fabric.is_low_stock ? 'Low Stock' : 'In Stock'} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(fabric, true)}
                            className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-medium inline-flex items-center gap-1"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Restock</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(fabric, false)}
                            title="Edit fabric"
                            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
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
      >
        <form onSubmit={handleSave}>
          <div className="p-5 space-y-3">
            {formError && (
              <div className="px-3 py-2 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
                {formError}
              </div>
            )}

            {restockMode ? (
              <>
                <div className="text-xs text-zinc-500">
                  Current stock:{' '}
                  <strong className="font-mono-num text-zinc-900 dark:text-zinc-100">
                    {editingFabric?.quantity_meters} m
                  </strong>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                    Meters to Add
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
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                    Fabric Name
                  </label>
                  <input
                    type="text"
                    className={INPUT_CLS}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                    Color
                  </label>
                  <input
                    type="text"
                    className={INPUT_CLS}
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                      Quantity (m)
                    </label>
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
                    <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                      Unit Price (₹)
                    </label>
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
                    <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                      Min Threshold
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      className={`${INPUT_CLS} font-mono-num`}
                      value={form.low_stock_threshold}
                      onChange={(e) => setForm({ ...form, low_stock_threshold: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </>
            )}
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
              {submitting ? 'Saving...' : restockMode ? 'Confirm Restock' : 'Save Fabric'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default InventoryPage
