import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, MessageCircle, Plus, Search } from 'lucide-react'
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

const INPUT_CLS =
  'w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 outline-none transition-colors'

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
    <div className="space-y-5">
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-100 shadow-2xl flex items-center gap-2.5 text-xs font-medium"
            role="status"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Orders
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Track tailoring orders across the 7-step production pipeline
          </p>
        </div>
        <button
          type="button"
          onClick={handleOpenModal}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>New Order</span>
        </button>
      </div>

      {/* Filter Tabs + Search */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...ORDER_STATUSES].map((st) => {
            const active = statusFilter === st
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <span>{st}</span>
                <span
                  className={`font-mono-num text-[10px] px-1.5 py-0.2 rounded ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {statusCounts[st] ?? 0}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] w-64 focus-within:border-indigo-500">
          <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <input
            type="text"
            className="w-full bg-transparent text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 outline-none"
            placeholder="Search order #, customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-zinc-500">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-10 text-center text-xs text-zinc-500">
            No orders match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  <th className="py-2.5 px-4">Order</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Garment &amp; Fabric</th>
                  <th className="py-2.5 px-3">Tailor</th>
                  <th className="py-2.5 px-3">Delivery</th>
                  <th className="py-2.5 px-3">Payment</th>
                  <th className="py-2.5 px-3">Stage (1–7)</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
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
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                        {order.order_number}
                      </td>
                      <td className="py-3 px-3 font-medium text-zinc-800 dark:text-zinc-200">
                        {order.customer_name}
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-zinc-800 dark:text-zinc-200 font-medium">
                          {order.garment_type}
                        </div>
                        <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {order.fabric_source === 'Shop Fabric' && order.fabric_name
                            ? `${order.fabric_name} (${order.fabric_meters_used}m)`
                            : order.fabric_source}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300">
                        {order.employee_name || 'Unassigned'}
                      </td>
                      <td className="py-3 px-3 font-mono-num text-zinc-500 dark:text-zinc-400">
                        {order.delivery_date || '—'}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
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
                            className="bg-transparent border border-zinc-200 dark:border-zinc-700 rounded px-1.5 py-0.5 text-[11px] text-zinc-600 dark:text-zinc-300 outline-none cursor-pointer"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option
                                key={st}
                                value={st}
                                className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100"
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
                              className="h-1 flex-1 rounded-full transition-colors"
                              style={{
                                backgroundColor:
                                  idx < stageNum
                                    ? STATUS_COLORS[order.status] || '#6366F1'
                                    : 'rgba(161, 161, 170, 0.22)',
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
                              className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px] font-medium inline-flex items-center gap-1 transition-colors"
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
                              className="px-2.5 py-1 rounded-md bg-emerald-500/15 hover:bg-emerald-500 text-emerald-600 dark:text-emerald-400 hover:text-zinc-950 border border-emerald-500/30 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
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

      {/* New Order Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Order"
        subtitle="Shop Fabric orders automatically deduct meters from inventory."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateOrder}>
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

              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Garment Type
                </label>
                <select
                  className={INPUT_CLS}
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
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Fabric Source
              </label>
              <div className="grid grid-cols-2 gap-2">
                {FABRIC_SOURCES.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setForm({ ...form, fabric_source: src })}
                    className={`h-9 rounded-lg border text-xs font-medium transition-colors ${
                      form.fabric_source === src
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] text-zinc-600 dark:text-zinc-300'
                    }`}
                  >
                    {src}
                  </button>
                ))}
              </div>
            </div>

            {form.fabric_source === 'Shop Fabric' && (
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                    Select Shop Fabric
                  </label>
                  <select
                    className={INPUT_CLS}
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
                <div>
                  <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                    Meters Used
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    className={`${INPUT_CLS} font-mono-num`}
                    value={form.fabric_meters_used}
                    onChange={(e) => setForm({ ...form, fabric_meters_used: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Measurement Set
                </label>
                <select
                  className={INPUT_CLS}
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
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Assigned Tailor
                </label>
                <select
                  className={INPUT_CLS}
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
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Delivery Date
                </label>
                <input
                  type="date"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.delivery_date}
                  onChange={(e) => setForm({ ...form, delivery_date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Total Amount (₹)
                </label>
                <input
                  type="number"
                  step="1"
                  min="0"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.total_amount}
                  onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Advance Payment (₹)
                </label>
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

            <div className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] flex items-center justify-between text-xs">
              <span className="text-zinc-500">Auto-calculated Remaining Balance</span>
              <span className="font-mono-num font-bold text-sm text-zinc-900 dark:text-zinc-50">
                {formatCurrency(remainingAmount)}
              </span>
            </div>
          </div>

          <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-2 bg-zinc-50 dark:bg-zinc-900/40">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="h-9 px-3.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold"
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
