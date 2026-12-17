import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  ArrowRight,
  Check,
  Download,
  ExternalLink,
  FileText,
  MessageCircle,
  Plus,
  Trash2,
} from 'lucide-react'
import apiClient from '../api/client'
import { DataGrid } from '../components/erp/DataGrid'
import { SplitPaneInspector } from '../components/erp/SplitPaneInspector'
import { LoadingButton } from '../components/erp/States'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { GarmentChip } from '../components/tailoring/GarmentIcons'
import { StylePicker, StyleSpecBadges } from '../components/tailoring/StylePicker'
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
    style_specs: {},
  }
}

const INPUT_CLS = 'dd-input w-full h-8 px-2.5 text-[12.5px]'

function exportOrdersCsv(rows) {
  const headers = [
    'Order Number',
    'Customer',
    'Phone',
    'Garment',
    'Tailor',
    'Status',
    'Delivery Date',
    'Total',
    'Advance',
    'Balance',
  ]
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const lines = [
    headers.map(escape).join(','),
    ...rows.map((o) =>
      [
        o.order_number,
        o.customer_name,
        o.customer_phone,
        o.garment_type,
        o.employee_name || 'Unassigned',
        o.status,
        o.delivery_date || '',
        o.total_amount,
        o.advance_payment,
        o.remaining_amount,
      ]
        .map(escape)
        .join(',')
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `darzidesk-orders-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [fabrics, setFabrics] = useState([])
  const [measurements, setMeasurements] = useState([])
  const [employees, setEmployees] = useState([])
  const [shopName, setShopName] = useState("Royal Men's Tailor")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState(null)
  const [rowSelection, setRowSelection] = useState({})
  const [bulkBusy, setBulkBusy] = useState(false)
  const [advancingId, setAdvancingId] = useState(null)

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    customer_id: '',
    employee_id: '',
    delivery_date: '',
    advance_payment: '0',
    status: 'New',
    items: [createBlankItem()],
  })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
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
    } catch {
      setError('Unable to load orders.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleOpenModal = useCallback(
    (preselectedCustomerId = null) => {
      const targetCustomerId =
        preselectedCustomerId || (customers[0]?.id ? String(customers[0].id) : '')
      const defaultFabricId = fabrics[0]?.id ? String(fabrics[0].id) : ''
      const matchingMeas = measurements.find(
        (m) => String(m.customer_id) === String(targetCustomerId)
      )
      const blank = createBlankItem(defaultFabricId)
      if (matchingMeas) {
        blank.garment_type = matchingMeas.garment_type
        blank.measurement_id = String(matchingMeas.id)
      }
      setForm({
        customer_id: String(targetCustomerId),
        employee_id: employees[0]?.id ? String(employees[0].id) : '',
        delivery_date: '',
        advance_payment: '0',
        status: 'New',
        items: [blank],
      })
      setFormError('')
      setModalOpen(true)
    },
    [customers, employees, fabrics, measurements]
  )

  useEffect(() => {
    if (!loading && searchParams.get('new') === '1') {
      const cid = searchParams.get('customer_id')
      handleOpenModal(cid)
      setSearchParams({}, { replace: true })
    }
    const sel = searchParams.get('selected')
    if (sel) {
      setSelectedOrderId(Number(sel))
    }
  }, [loading, searchParams, setSearchParams, handleOpenModal])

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
      return true
    })
  }, [orders, statusFilter])

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  )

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
          style_specs: it.style_specs || {},
        })),
      }
      const res = await apiClient.post('/orders', payload)
      setModalOpen(false)
      await loadData()
      setSelectedOrderId(res.data.id)
      toast.success(`Order ${res.data.order_number} created`)
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create order.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = useCallback(async (order, newStatus, e) => {
    if (e) e.stopPropagation()
    setAdvancingId(order.id)
    try {
      const res = await apiClient.patch(`/orders/${order.id}/status`, { status: newStatus })
      setOrders((prev) => prev.map((o) => (o.id === order.id ? res.data : o)))
      toast.success(
        newStatus === 'Ready'
          ? `${order.order_number} marked Ready — pickup alert logged`
          : `${order.order_number} moved to ${newStatus}`
      )
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update status.')
    } finally {
      setAdvancingId(null)
    }
  }, [])

  const handleBulkAdvance = async (selectedRows, clearSelection) => {
    setBulkBusy(true)
    try {
      let updated = 0
      for (const order of selectedRows) {
        const idx = ORDER_STATUSES.indexOf(order.status)
        if (idx >= 0 && idx < ORDER_STATUSES.length - 1) {
          const next = ORDER_STATUSES[idx + 1]
          await apiClient.patch(`/orders/${order.id}/status`, { status: next })
          updated += 1
        }
      }
      await loadData()
      clearSelection()
      toast.success(`Advanced ${updated} order(s) to next stage`)
    } catch {
      toast.error('Failed to advance selected orders')
    } finally {
      setBulkBusy(false)
    }
  }

  const handleBulkMarkReady = async (selectedRows, clearSelection) => {
    setBulkBusy(true)
    try {
      for (const order of selectedRows) {
        if (order.status !== 'Ready' && order.status !== 'Delivered') {
          await apiClient.patch(`/orders/${order.id}/status`, { status: 'Ready' })
        }
      }
      await loadData()
      clearSelection()
      toast.success(`Marked ${selectedRows.length} order(s) Ready`)
    } catch {
      toast.error('Failed to mark selected orders Ready')
    } finally {
      setBulkBusy(false)
    }
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'order_number',
        header: 'Order #',
        cell: ({ row }) => (
          <span className="font-mono-num font-semibold">{row.original.order_number}</span>
        ),
      },
      {
        accessorKey: 'customer_name',
        header: 'Customer',
        cell: ({ row }) => (
          <span className="font-medium truncate max-w-[160px] block">
            {row.original.customer_name}
          </span>
        ),
      },
      {
        accessorKey: 'garment_type',
        header: 'Garment',
        cell: ({ row }) => {
          const count = row.original.items?.length || 1
          return (
            <span className="inline-flex items-center gap-1.5">
              <GarmentChip type={row.original.garment_type} />
              {count > 1 && (
                <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-[#18181B] bg-[#F4F1EA] text-[#18181B]">
                  +{count - 1}
                </span>
              )}
            </span>
          )
        },
      },
      {
        accessorKey: 'employee_name',
        header: 'Tailor',
        cell: ({ row }) => (
          <span className="text-[var(--dd-muted)]">
            {row.original.employee_name || 'Unassigned'}
          </span>
        ),
      },
      {
        accessorKey: 'delivery_date',
        header: 'Delivery',
        cell: ({ row }) => (
          <span className="font-mono-num text-[12px] text-[var(--dd-muted)]">
            {row.original.delivery_date || '—'}
          </span>
        ),
      },
      {
        accessorKey: 'remaining_amount',
        header: 'Balance',
        cell: ({ row }) => {
          const bal = Number(row.original.remaining_amount || 0)
          return (
            <span
              className={`font-mono-num font-semibold ${
                bal > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {bal > 0 ? formatCurrency(bal) : 'Paid'}
            </span>
          )
        },
      },
      {
        accessorKey: 'status',
        header: 'Stage',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: 'Action',
        enableSorting: false,
        cell: ({ row }) => {
          const order = row.original
          const idx = ORDER_STATUSES.indexOf(order.status)
          const next = idx >= 0 && idx < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[idx + 1] : null
          if (!next) {
            return <span className="text-[11px] text-[var(--dd-muted)]">Completed</span>
          }
          return (
            <LoadingButton
              type="button"
              loading={advancingId === order.id}
              onClick={(e) => handleStatusChange(order, next, e)}
              className="dd-btn-outline h-6 px-2 text-[11px]"
            >
              <span>Advance</span>
              <ArrowRight className="w-3 h-3" />
            </LoadingButton>
          )
        },
      },
    ],
    [advancingId, handleStatusChange]
  )

  return (
    <div className="space-y-3">
      {/* Header + Status Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1">
          {['All', ...ORDER_STATUSES].map((st) => {
            const active = statusFilter === st
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`h-7 px-2.5 rounded-[9px] text-[11.5px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-[var(--dd-butter)] text-[#18181B] border-[1.5px] border-[#18181B]'
                    : 'text-[var(--dd-muted)] border-[1.5px] border-transparent hover:text-[var(--dd-ink)] hover:bg-[var(--dd-tint)]'
                }`}
              >
                <span>{st}</span>
                <span className="font-mono-num text-[10px] opacity-75">
                  {statusCounts[st] ?? 0}
                </span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="dd-btn-primary h-7 px-3 inline-flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Order</span>
        </button>
      </div>

      {/* Master-Detail Split-Pane Layout */}
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full">
          <DataGrid
            data={filteredOrders}
            columns={columns}
            loading={loading}
            error={error}
            onRetry={loadData}
            searchPlaceholder="Search order #, customer, tailor..."
            globalFilter={searchQuery}
            onGlobalFilterChange={setSearchQuery}
            enableRowSelection
            rowSelection={rowSelection}
            onRowSelectionChange={setRowSelection}
            selectedRowId={selectedOrderId}
            onRowClick={(row) => setSelectedOrderId(row.id)}
            emptyTitle="No orders match this filter"
            emptyDescription="Clear the active status filter or create a new tailoring order."
            emptyActionLabel="Create Order"
            onEmptyAction={handleOpenModal}
            bulkActions={(selectedRows, clearSelection) => (
              <>
                <LoadingButton
                  type="button"
                  loading={bulkBusy}
                  onClick={() => handleBulkAdvance(selectedRows, clearSelection)}
                  className="dd-btn-outline h-6 px-2 text-[11px]"
                >
                  <ArrowRight className="w-3 h-3" />
                  <span>Advance Selected</span>
                </LoadingButton>
                <LoadingButton
                  type="button"
                  loading={bulkBusy}
                  onClick={() => handleBulkMarkReady(selectedRows, clearSelection)}
                  className="dd-btn-outline h-6 px-2 text-[11px]"
                >
                  <Check className="w-3 h-3" />
                  <span>Mark Ready</span>
                </LoadingButton>
                <button
                  type="button"
                  onClick={() => {
                    exportOrdersCsv(selectedRows)
                    toast.success(`Exported ${selectedRows.length} order(s) to CSV`)
                  }}
                  className="dd-btn-outline h-6 px-2 text-[11px] inline-flex items-center gap-1"
                >
                  <Download className="w-3 h-3" />
                  <span>Export CSV</span>
                </button>
              </>
            )}
          />
        </div>

        {/* Right Split-Pane Inspector */}
        <SplitPaneInspector
          open={Boolean(selectedOrder)}
          onClose={() => setSelectedOrderId(null)}
          title={selectedOrder ? `Order ${selectedOrder.order_number}` : ''}
          subtitle={
            selectedOrder
              ? `${selectedOrder.customer_name} · ${selectedOrder.customer_phone || 'No phone'}`
              : ''
          }
        >
          {selectedOrder && (
            <>
              {/* 7-Step Stage Controls */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                    Production Stage
                  </span>
                  <StatusBadge status={selectedOrder.status} />
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {ORDER_STATUSES.map((st, idx) => {
                    const currentIdx = ORDER_STATUSES.indexOf(selectedOrder.status)
                    const active = idx <= currentIdx
                    return (
                      <button
                        key={st}
                        type="button"
                        title={`Set stage to ${st}`}
                        onClick={() => handleStatusChange(selectedOrder, st)}
                        className="h-6 rounded-[2px] border text-[10px] font-mono-num font-semibold transition-colors"
                        style={{
                          borderColor: active
                            ? STATUS_COLORS[st] || 'var(--dd-accent)'
                            : 'var(--dd-border)',
                          backgroundColor: active
                            ? `${STATUS_COLORS[st]}22`
                            : 'transparent',
                          color: active ? 'var(--dd-ink)' : 'var(--dd-muted)',
                        }}
                      >
                        {idx + 1}
                      </button>
                    )
                  })}
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--dd-muted)]">
                  <span>Tailor: {selectedOrder.employee_name || 'Unassigned'}</span>
                  <span className="font-mono-num">Due {selectedOrder.delivery_date || '—'}</span>
                </div>
              </div>

              {/* Financial Summary */}
              <div className="grid grid-cols-3 gap-2 p-3 dd-surface bg-[var(--dd-canvas)] font-mono-num text-[12px]">
                <div>
                  <div className="text-[10px] uppercase text-[var(--dd-muted)]">Total</div>
                  <div className="font-semibold mt-0.5">
                    {formatCurrency(selectedOrder.total_amount)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[var(--dd-muted)]">Advance</div>
                  <div className="font-semibold mt-0.5">
                    {formatCurrency(selectedOrder.advance_payment)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[var(--dd-muted)]">Balance</div>
                  <div
                    className={`font-semibold mt-0.5 ${
                      Number(selectedOrder.remaining_amount || 0) > 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {formatCurrency(selectedOrder.remaining_amount)}
                  </div>
                </div>
              </div>

              {/* Garment Items */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                  Garment Line Items ({selectedOrder.items?.length || 1})
                </div>
                <div className="dd-surface divide-y divide-[var(--dd-border)]">
                  {(selectedOrder.items?.length
                    ? selectedOrder.items
                    : [
                        {
                          garment_type: selectedOrder.garment_type,
                          fabric_source: selectedOrder.fabric_source,
                          fabric_name: selectedOrder.fabric_name,
                          fabric_meters_used: selectedOrder.fabric_meters_used,
                          item_price: selectedOrder.total_amount,
                        },
                      ]
                  ).map((item, idx) => (
                    <div key={item.id || idx} className="p-2.5 flex items-start justify-between gap-2">
                      <div>
                        <GarmentChip type={item.garment_type} />
                        <div className="text-[11px] text-[var(--dd-muted)] mt-1">
                          {item.fabric_source === 'Shop Fabric' && item.fabric_name
                            ? `${item.fabric_name} (${item.fabric_meters_used} m)`
                            : item.fabric_source}
                        </div>
                        <StyleSpecBadges specs={item.style_specs} />
                      </div>
                      <span className="font-mono-num text-[12px] font-semibold">
                        {formatCurrency(item.item_price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-[var(--dd-border)]">
                <Link
                  to="/invoices"
                  className="dd-btn-outline h-8 px-3 inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Invoice</span>
                </Link>

                {selectedOrder.status === 'Ready' &&
                  buildReadyWhatsAppUrl({
                    phone: selectedOrder.customer_phone,
                    customerName: selectedOrder.customer_name,
                    garmentType: selectedOrder.garment_type,
                    orderNumber: selectedOrder.order_number,
                    shopName,
                  }) && (
                    <a
                      href={buildReadyWhatsAppUrl({
                        phone: selectedOrder.customer_phone,
                        customerName: selectedOrder.customer_name,
                        garmentType: selectedOrder.garment_type,
                        orderNumber: selectedOrder.order_number,
                        shopName,
                      })}
                      target="_blank"
                      rel="noreferrer"
                      className="h-8 px-3 rounded-[3px] border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[12px] font-medium inline-flex items-center gap-1.5 hover:bg-emerald-500/20"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp Ready</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
              </div>
            </>
          )}
        </SplitPaneInspector>
      </div>

      {/* New Multi-Item Order Slide-Over Drawer */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Order"
        subtitle="Add one or more garments. Shop Fabric deducts stock per item."
      >
        <form onSubmit={handleCreateOrder} className="flex-1 flex flex-col justify-between">
          <div className="p-5 space-y-4">
            {formError && (
              <div className="px-3 py-2 border border-rose-500/30 bg-rose-500/10 text-rose-500 text-[12px] rounded-[3px]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Customer</label>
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
                <label className="block text-[11.5px] font-medium mb-1">Assigned Tailor</label>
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
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                  Garment Items ({form.items.length})
                </span>
                <button
                  type="button"
                  onClick={addItem}
                  className="dd-btn-outline h-6 px-2 text-[11px] inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Garment</span>
                </button>
              </div>

              {form.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 border border-[var(--dd-border)] rounded-[3px] bg-[var(--dd-canvas)] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-[10.5px] font-semibold uppercase text-[var(--dd-muted)]">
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

                  <StylePicker
                    garmentType={item.garment_type}
                    value={item.style_specs || {}}
                    onChange={(nextSpecs) => updateItem(idx, { style_specs: nextSpecs })}
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Delivery Date</label>
                <input
                  type="date"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.delivery_date}
                  onChange={(e) => setForm({ ...form, delivery_date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Advance Payment (₹)</label>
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

            <div className="p-3 border border-[var(--dd-border)] rounded-[3px] bg-[var(--dd-canvas)] space-y-1 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--dd-muted)]">Running Total ({form.items.length} items)</span>
                <span className="font-mono-num font-semibold">{formatCurrency(runningTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--dd-muted)]">Remaining Balance</span>
                <span className="font-mono-num font-bold text-[13px]">
                  {formatCurrency(remainingAmount)}
                </span>
              </div>
            </div>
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
              Create Order
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default OrdersPage
