import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, MessageCircle, Plus, Search, Trash2 } from 'lucide-react'
import apiClient from '../api/client'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import {
  FABRIC_SOURCES,
  GARMENT_TYPES,
  ORDER_STATUSES,
  STATUS_COLORS,
  buildReadyWhatsAppUrl,
  formatCurrency,
} from '../constants/tailoring'

function createBlankItem(defaultFabricId = '') {
  return {
    garment_type: 'Suit',
    fabric_source: 'Customer Fabric',
    fabric_id: defaultFabricId,
    fabric_meters_used: '3.0',
    measurement_id: '',
    item_price: '',
  }
}

const INITIAL_FORM = {
  customer_id: '',
  employee_id: '',
  delivery_date: '',
  advance_payment: '0',
  status: 'New',
  items: [createBlankItem()],
}

const INPUT_CLS =
  'w-full h-9 px-3 rounded-[2px] border border-[var(--dd-border)] bg-[var(--dd-canvas)] text-xs text-[var(--dd-ink)] focus:border-[var(--dd-border-strong)] outline-none transition-colors'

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

  const handleOpenModal = useCallback(() => {
    const defaultFabricId = fabrics[0]?.id ? String(fabrics[0].id) : ''
    setForm({
      customer_id: customers[0]?.id ? String(customers[0].id) : '',
      employee_id: employees[0]?.id ? String(employees[0].id) : '',
      delivery_date: '',
      advance_payment: '0',
      status: 'New',
      items: [createBlankItem(defaultFabricId)],
    })
    setFormError('')
    setModalOpen(true)
  }, [customers, employees, fabrics])

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      handleOpenModal()
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams, handleOpenModal])

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 4000)
  }

  const statusCounts = useMemo(() => {
    const counts = { All: orders.length }
    ORDER_STATUSES.forEach((s) => {
      counts[s] = 0
    })
    orders.forEach((o) => {
      if (counts[o.status] !== undefined) counts[o.status] += 1
    })
    return counts
  }, [orders])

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

  const runningTotal = useMemo(() => {
    return form.items.reduce((sum, item) => sum + (parseFloat(item.item_price) || 0), 0)
  }, [form.items])

  const remainingAmount = useMemo(() => {
    const advance = parseFloat(form.advance_payment || 0)
    return Math.max(0, runningTotal - advance)
  }, [runningTotal, form.advance_payment])

  const updateItem = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }))
  }

  const addItem = () => {
    const defaultFabricId = fabrics[0]?.id ? String(fabrics[0].id) : ''
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, createBlankItem(defaultFabricId)],
    }))
  }

  const removeItem = (idx) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }))
  }

  const handleCreateOrder = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)

    try {
      const payload = {
        customer_id: Number(form.customer_id),
        employee_id: form.employee_id ? Number(form.employee_id) : null,
        delivery_date: form.delivery_date || null,
        advance_payment: parseFloat(form.advance_payment || 0),
        status: form.status,
        items: form.items.map((it) => ({
          garment_type: it.garment_type,
          fabric_source: it.fabric_source,
          fabric_id: it.fabric_source === 'Shop Fabric' ? Number(it.fabric_id) : null,
          fabric_meters_used:
            it.fabric_source === 'Shop Fabric' ? parseFloat(it.fabric_meters_used || 0) : 0,
          measurement_id: it.measurement_id ? Number(it.measurement_id) : null,
          item_price: parseFloat(it.item_price || 0),
        })),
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
    <div className="space-y-5">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-5 right-5 z-50 px-4 py-3 border border-[var(--dd-border-strong)] bg-[var(--dd-ink)] text-[var(--dd-canvas)] flex items-center gap-2.5 text-xs font-medium"
            role="status"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-end justify-between pb-3 border-b border-[var(--dd-border)]">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--dd-muted)] mb-1">
            01 / Production Pipeline
          </div>
          <h1 className="font-display text-4xl font-bold tracking-tight">Orders</h1>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="dd-btn-primary h-9 px-3.5 text-xs inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>New Order</span>
        </button>
      </div>

      {/* Filter Tabs + Search */}
      <div className="dd-surface p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...ORDER_STATUSES].map((st) => {
            const active = statusFilter === st
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-[2px] text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-[var(--dd-ink)] text-[var(--dd-canvas)]'
                    : 'opacity-75 hover:opacity-100 hover:bg-[var(--dd-hover)]'
                }`}
              >
                <span>{st}</span>
                <span
                  className={`font-mono-num text-[10px] px-1.5 rounded-[2px] ${
                    active ? 'bg-current/15' : 'bg-[var(--dd-hover)]'
                  }`}
                >
                  {statusCounts[st] ?? 0}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 h-8 px-2.5 rounded-[2px] border border-[var(--dd-border)] bg-[var(--dd-canvas)] w-64 focus-within:border-[var(--dd-border-strong)]">
          <Search className="w-3.5 h-3.5 opacity-60 shrink-0" />
          <input
            type="text"
            className="w-full bg-transparent text-xs placeholder-[var(--dd-muted)] outline-none"
            placeholder="Search order #, customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="dd-surface overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-[var(--dd-muted)]">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-10 text-center text-xs text-[var(--dd-muted)]">
            No orders match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--dd-border)] text-[11px] font-semibold uppercase tracking-wider text-[var(--dd-muted)]">
                  <th className="py-2.5 px-4">Order</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Garment &amp; Items</th>
                  <th className="py-2.5 px-3">Tailor</th>
                  <th className="py-2.5 px-3">Delivery</th>
                  <th className="py-2.5 px-3">Payment</th>
                  <th className="py-2.5 px-3">Stage (1–7)</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--dd-border)] text-xs">
                {filteredOrders.map((order) => {
                  const currentIdx = ORDER_STATUSES.indexOf(order.status)
                  const stageNum = currentIdx + 1
                  const nextStatus =
                    currentIdx >= 0 && currentIdx < ORDER_STATUSES.length - 1
                      ? ORDER_STATUSES[currentIdx + 1]
                      : null
                  const waUrl =
                    order.status === 'Ready'
                      ? buildReadyWhatsAppUrl({
                          phone: order.customer_phone,
                          customerName: order.customer_name,
                          garmentType: order.garment_type,
                          orderNumber: order.order_number,
                          shopName,
                        })
                      : null

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-[var(--dd-hover)] transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-num font-semibold">
                        {order.order_number}
                      </td>
                      <td className="py-3 px-3 font-medium">{order.customer_name}</td>
                      <td className="py-3 px-3">
                        <div className="font-medium">{order.garment_type}</div>
                        {order.items?.length > 1 ? (
                          <div className="text-[11px] text-[var(--dd-muted)] mt-0.5 space-y-0.5">
                            {order.items.map((it) => (
                              <div key={it.id} className="font-mono-num">
                                · {it.garment_type} ({formatCurrency(it.item_price)})
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[11px] text-[var(--dd-muted)]">
                            {order.fabric_source === 'Shop Fabric' && order.fabric_name
                              ? `${order.fabric_name} (${order.fabric_meters_used}m)`
                              : order.fabric_source}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[var(--dd-muted)]">
                        {order.employee_name || 'Unassigned'}
                      </td>
                      <td className="py-3 px-3 font-mono-num text-[var(--dd-muted)]">
                        {order.delivery_date || '—'}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono-num font-semibold">
                          {formatCurrency(order.total_amount)}
                        </div>
                        {order.remaining_amount > 0 ? (
                          <div className="font-mono-num text-[11px] font-medium text-rose-500">
                            {formatCurrency(order.remaining_amount)} Due
                          </div>
                        ) : (
                          <div className="text-[11px] font-medium text-emerald-500">Paid</div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2 mb-1.5">
                          <StatusBadge status={order.status} />
                          <select
                            aria-label={`Status for ${order.order_number}`}
                            value={order.status}
                            onChange={(e) => handleStatusChange(order, e.target.value)}
                            className="bg-transparent border border-[var(--dd-border)] rounded-[2px] px-1.5 py-0.5 text-[11px] outline-none cursor-pointer"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                className="bg-[var(--dd-surface)] text-[var(--dd-ink)]"
                              >
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="flex items-center gap-1">
                          {ORDER_STATUSES.map((st, idx) => (
                            <span
                              key={st}
                              title={st}
                              className="h-1 flex-1 transition-colors"
                              style={{
                                backgroundColor:
                                  idx < stageNum
                                    ? STATUS_COLORS[order.status] || '#111111'
                                    : 'rgba(142, 142, 147, 0.22)',
                              }}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {nextStatus ? (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(order, nextStatus)}
                              className="px-2.5 py-1 rounded-[2px] border border-[var(--dd-border)] hover:border-[var(--dd-border-strong)] text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
                            >
                              <span>{nextStatus}</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <span className="text-[11px] font-medium text-emerald-500">Done</span>
                          )}
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1 rounded-[2px] bg-emerald-500/15 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-400 hover:text-zinc-950 border border-emerald-500/30 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>WhatsApp</span>
                            </a>
                          )}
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

      {/* New Multi-Item Order Slide-Over Drawer */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Order"
        subtitle="Add one or more garments. Shop Fabric deducts stock per item."
      >
        <form onSubmit={handleCreateOrder} className="flex-1 flex flex-col justify-between">
          <div className="p-6 space-y-4">
            {formError && (
              <div className="px-3 py-2 border border-rose-500/30 bg-rose-500/10 text-rose-500 text-xs">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Customer</label>
                <select
                  className={INPUT_CLS}
                  value={form.customer_id}
                  onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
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
                <label className="block text-xs font-medium mb-1">Assigned Tailor</label>
                <select
                  className={INPUT_CLS}
                  value={form.employee_id}
                  onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Garment Line Items */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--dd-muted)]">
                  Garment Items ({form.items.length})
                </span>
                <button
                  type="button"
                  onClick={addItem}
                  className="dd-btn-outline px-2.5 py-1 text-[10px] inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Garment</span>
                </button>
              </div>

              {form.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 border border-[var(--dd-border)] bg-[var(--dd-canvas)]/50 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-[10px] font-semibold uppercase text-[var(--dd-muted)]">
                      Item #{idx + 1}
                    </span>
                    {form.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        aria-label={`Remove item ${idx + 1}`}
                        className="text-rose-500 hover:opacity-75 p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-[var(--dd-muted)] mb-1">
                        Garment
                      </label>
                      <select
                        className={INPUT_CLS}
                        value={item.garment_type}
                        onChange={(e) => updateItem(idx, { garment_type: e.target.value })}
                      >
                        {GARMENT_TYPES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[var(--dd-muted)] mb-1">
                        Price (₹)
                      </label>
                      <input
                        type="number"
                        step="1"
                        min="0"
                        className={`${INPUT_CLS} font-mono-num`}
                        value={item.item_price}
                        onChange={(e) => updateItem(idx, { item_price: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] text-[var(--dd-muted)] mb-1">
                        Fabric Source
                      </label>
                      <select
                        className={INPUT_CLS}
                        value={item.fabric_source}
                        onChange={(e) => updateItem(idx, { fabric_source: e.target.value })}
                      >
                        {FABRIC_SOURCES.map((src) => (
                          <option key={src} value={src}>
                            {src}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[var(--dd-muted)] mb-1">
                        Measurement
                      </label>
                      <select
                        className={INPUT_CLS}
                        value={item.measurement_id}
                        onChange={(e) => updateItem(idx, { measurement_id: e.target.value })}
                      >
                        <option value="">Optional</option>
                        {customerMeasurements.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.garment_type} — {m.customer_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {item.fabric_source === 'Shop Fabric' && (
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[11px] text-[var(--dd-muted)] mb-1">
                          Shop Fabric
                        </label>
                        <select
                          className={INPUT_CLS}
                          value={item.fabric_id}
                          onChange={(e) => updateItem(idx, { fabric_id: e.target.value })}
                          required
                        >
                          <option value="">Select fabric...</option>
                          {fabrics.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name} ({f.quantity_meters}m)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] text-[var(--dd-muted)] mb-1">
                          Meters
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          className={`${INPUT_CLS} font-mono-num`}
                          value={item.fabric_meters_used}
                          onChange={(e) =>
                            updateItem(idx, { fabric_meters_used: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Delivery Date</label>
                <input
                  type="date"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.delivery_date}
                  onChange={(e) => setForm({ ...form, delivery_date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Advance Payment (₹)</label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.advance_payment}
                  onChange={(e) => setForm({ ...form, advance_payment: e.target.value })}
                />
              </div>
            </div>

            <div className="p-3 border border-[var(--dd-border)] bg-[var(--dd-canvas)] space-y-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[var(--dd-muted)]">Running Total ({form.items.length} items)</span>
                <span className="font-mono-num font-semibold">{formatCurrency(runningTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--dd-muted)]">Remaining Balance</span>
                <span className="font-mono-num font-bold text-sm">
                  {formatCurrency(remainingAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-[var(--dd-border)] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="dd-btn-outline h-9 px-3.5 text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="dd-btn-primary h-9 px-4 text-xs"
            >
              {submitting ? 'Creating...' : 'Create Order'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default OrdersPage
