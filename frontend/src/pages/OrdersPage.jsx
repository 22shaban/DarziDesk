import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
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
import { LoadingButton } from '../components/erp/States'
import { GarmentChip, GarmentIcon } from '../components/tailoring/GarmentIcons'
import { StylePicker, StyleSpecBadges } from '../components/tailoring/StylePicker'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useTheme } from '../context/useTheme'
import {
  FABRIC_SOURCES,
  GARMENT_TYPES,
  ORDER_STATUSES,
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

function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'CL'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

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
  const { theme } = useTheme()
  const isStoqo = theme === 'stoqo'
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
  const [quickDelivery, setQuickDelivery] = useState('')
  const [quickAdvance, setQuickAdvance] = useState('')
  const [savingQuickEdit, setSavingQuickEdit] = useState(false)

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
      const list = ordersRes.data.orders || []
      setOrders(list)
      setCustomers(custRes.data.customers || [])
      setFabrics(fabRes.data.fabrics || [])
      setMeasurements(measRes.data.measurements || [])
      setEmployees(empRes.data.employees || [])
      if (profRes.data?.shop_name) setShopName(profRes.data.shop_name)
      setSelectedOrderId((prev) => prev || list[0]?.id || null)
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
    () =>
      orders.find((o) => o.id === selectedOrderId) ||
      filteredOrders[0] ||
      orders[0] ||
      null,
    [orders, filteredOrders, selectedOrderId]
  )

  useEffect(() => {
    if (selectedOrder) {
      setQuickDelivery(selectedOrder.delivery_date || '')
      setQuickAdvance(String(selectedOrder.advance_payment ?? 0))
    }
  }, [selectedOrder])

  useEffect(() => {
    const onArrowKey = (e) => {
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
      const tag = e.target?.tagName
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        modalOpen ||
        document.querySelector('[role="dialog"]')
      ) {
        return
      }
      if (filteredOrders.length === 0) return

      e.preventDefault()
      const currentIdx = filteredOrders.findIndex((o) => o.id === selectedOrder?.id)
      const delta = e.key === 'ArrowDown' ? 1 : -1
      const nextIdx =
        currentIdx < 0
          ? 0
          : Math.max(0, Math.min(filteredOrders.length - 1, currentIdx + delta))
      const nextOrder = filteredOrders[nextIdx]
      if (nextOrder) {
        setSelectedOrderId(nextOrder.id)
        const rowEl = document.querySelector(`tr[data-row-id="${nextOrder.id}"]`)
        rowEl?.scrollIntoView({ block: 'nearest' })
      }
    }
    window.addEventListener('keydown', onArrowKey)
    return () => window.removeEventListener('keydown', onArrowKey)
  }, [filteredOrders, selectedOrder, modalOpen])

  const handleSaveQuickEdit = async () => {
    if (!selectedOrder) return
    setSavingQuickEdit(true)
    try {
      const res = await apiClient.put(`/orders/${selectedOrder.id}`, {
        delivery_date: quickDelivery || null,
        advance_payment: parseFloat(quickAdvance || 0),
      })
      setOrders((prev) => prev.map((o) => (o.id === selectedOrder.id ? res.data : o)))
      toast.success(`Updated ${selectedOrder.order_number}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update order')
    } finally {
      setSavingQuickEdit(false)
    }
  }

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
          <span className="font-mono-num font-bold">{row.original.order_number}</span>
        ),
      },
      {
        accessorKey: 'customer_name',
        header: 'Customer',
        cell: ({ row }) =>
          isStoqo ? (
            <div className="flex items-center gap-2.5 py-0.5">
              <span className="w-7 h-7 rounded-full bg-[#EFF6FF] text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0">
                {initials(row.original.customer_name)}
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-[12.5px] leading-tight truncate max-w-[140px]">
                  {row.original.customer_name}
                </div>
                <div className="text-[11px] text-[var(--dd-muted)] leading-tight">
                  {row.original.garment_type} · {row.original.delivery_date || 'TBD'}
                </div>
              </div>
            </div>
          ) : (
            <span className="font-semibold truncate max-w-[140px] block">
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
              className={`font-mono-num font-bold ${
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
    ],
    [isStoqo]
  )

  const selectedIdx = selectedOrder ? ORDER_STATUSES.indexOf(selectedOrder.status) : -1
  const selectedNextStatus =
    selectedIdx >= 0 && selectedIdx < ORDER_STATUSES.length - 1
      ? ORDER_STATUSES[selectedIdx + 1]
      : null
  const selectedBalance = Number(selectedOrder?.remaining_amount || 0)
  const selectedWaUrl =
    selectedOrder && selectedOrder.status === 'Ready'
      ? buildReadyWhatsAppUrl({
          phone: selectedOrder.customer_phone,
          customerName: selectedOrder.customer_name,
          garmentType: selectedOrder.garment_type,
          orderNumber: selectedOrder.order_number,
          shopName,
        })
      : null

  return (
    <div className="space-y-4">
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold tracking-tight leading-tight">Orders</h1>
          <p className="text-[12.5px] font-medium text-[var(--dd-muted)]">
            {orders.length} total tailoring orders · Showing {filteredOrders.length}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              exportOrdersCsv(filteredOrders)
              toast.success(`Exported ${filteredOrders.length} orders`)
            }}
            className="dd-btn-outline h-8 px-3 inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={() => handleOpenModal()}
            className="dd-btn-primary h-8 px-3.5 inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>New order</span>
          </button>
        </div>
      </div>

      {/* 2. Inline Status Summary Strip */}
      <div
        className={`flex flex-wrap items-center ${
          isStoqo ? 'gap-5 border-b border-[var(--dd-border)]' : 'gap-1.5'
        }`}
      >
        {['All', ...ORDER_STATUSES].map((st) => {
          const active = statusFilter === st
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={
                isStoqo
                  ? `relative pb-2.5 text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      active
                        ? 'text-[#141414]'
                        : 'text-[var(--dd-muted)] hover:text-[#141414]'
                    }`
                  : `relative h-7.5 px-2.5 rounded-[var(--radius-btn)] text-[11.5px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                      active
                        ? 'text-[var(--nav-active-text)]'
                        : 'bg-[var(--bg-surface)] text-[var(--dd-muted)] border border-[var(--dd-border)] hover:bg-[var(--bg-subtle)] hover:text-[var(--dd-ink)]'
                    }`
              }
            >
              {active && (
                <motion.span
                  layoutId="orders-status-pill"
                  transition={{ duration: 0.16, ease: 'easeOut' }}
                  className={
                    isStoqo
                      ? 'absolute bottom-0 left-0 right-0 h-[2px] bg-[#141414]'
                      : 'absolute inset-0 dd-nav-active'
                  }
                />
              )}
              <span className="relative z-10">{st}</span>
              <span className="relative z-10 font-mono-num text-[10px] opacity-75">
                {statusCounts[st] ?? 0}
              </span>
            </button>
          )
        })}
      </div>

      {/* 3. Persistent 2-Column Split (64% Table / 36% Docked Detail Panel) */}
      <div className="grid grid-cols-1 xl:grid-cols-[64fr_36fr] gap-4 items-start">
        <div className="min-w-0">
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
            selectedRowId={selectedOrder?.id}
            onRowClick={(row) => setSelectedOrderId(row.id)}
            emptyTitle="No orders match this filter"
            emptyDescription="Clear the active status filter or create a new tailoring order."
            emptyActionLabel="Create Order"
            onEmptyAction={() => handleOpenModal()}
            bulkActions={(selectedRows, clearSelection) => (
              <>
                <LoadingButton
                  type="button"
                  loading={bulkBusy}
                  onClick={() => handleBulkAdvance(selectedRows, clearSelection)}
                  className="dd-btn-outline h-6.5 px-2 text-[11px]"
                >
                  <ArrowRight className="w-3 h-3" />
                  <span>Advance Selected</span>
                </LoadingButton>
                <LoadingButton
                  type="button"
                  loading={bulkBusy}
                  onClick={() => handleBulkMarkReady(selectedRows, clearSelection)}
                  className="dd-btn-outline h-6.5 px-2 text-[11px]"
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
                  className="dd-btn-outline h-6.5 px-2 text-[11px] inline-flex items-center gap-1"
                >
                  <Download className="w-3 h-3" />
                  <span>Export CSV</span>
                </button>
              </>
            )}
          />
        </div>

        {/* Persistent Right-Hand Order Detail Card */}
        <aside
          aria-label="Order Detail Panel"
          className="dd-surface p-4 space-y-4 sticky top-[72px]"
        >
          {!selectedOrder ? (
            <div className="py-12 text-center text-[12px] text-[var(--dd-muted)]">
              Select an order to inspect its timeline and garment items.
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex items-start justify-between gap-2 pb-3 border-b-[1.5px] border-[var(--dd-border-soft)]">
                <div>
                  <div className="font-mono-num text-[17px] font-extrabold tracking-tight">
                    #{selectedOrder.order_number}
                  </div>
                  <div className="text-[11.5px] font-mono-num text-[var(--dd-muted)] mt-0.5">
                    Due {selectedOrder.delivery_date || 'TBD'}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={selectedOrder.status} />
                  <span
                    style={{
                      backgroundColor: selectedBalance > 0 ? 'var(--badge-coral-bg)' : 'var(--badge-mint-bg)',
                      color: selectedBalance > 0 ? 'var(--badge-coral-text)' : 'var(--badge-mint-text)',
                      border: 'var(--badge-border)',
                    }}
                    className="px-2 py-0.5 rounded-full font-mono-num text-[10px] font-bold"
                  >
                    {selectedBalance > 0 ? `${formatCurrency(selectedBalance)} Due` : 'Paid'}
                  </span>
                </div>
              </div>

              {/* Vertical 7-Step Stage Timeline */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                    Production Timeline
                  </span>
                  {selectedNextStatus && (
                    <LoadingButton
                      type="button"
                      loading={advancingId === selectedOrder.id}
                      onClick={(e) => handleStatusChange(selectedOrder, selectedNextStatus, e)}
                      className="dd-btn-outline h-6.5 px-2 text-[11px]"
                    >
                      <span>Advance to {selectedNextStatus}</span>
                      <ArrowRight className="w-3 h-3" />
                    </LoadingButton>
                  )}
                </div>

                <div className="relative pl-5 space-y-1.5">
                  <div className="absolute left-[7px] top-2 bottom-2 w-[1.5px] bg-[var(--dd-border-soft)]" />
                  {ORDER_STATUSES.map((st, idx) => {
                    const done = idx <= selectedIdx
                    const current = idx === selectedIdx
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStatusChange(selectedOrder, st)}
                        className="relative w-full flex items-center justify-between text-left py-0.5 group"
                      >
                        <span
                          className={`absolute -left-5 w-3.5 h-3.5 rounded-full border-[1.5px] border-[#18181B] transition-colors ${
                            current
                              ? 'bg-[var(--dd-butter)]'
                              : done
                              ? 'bg-[#18181B] dark:bg-[#FAFAFA]'
                              : 'bg-[var(--dd-surface)]'
                          }`}
                        />
                        <span
                          className={`text-[12px] ${
                            current
                              ? 'font-extrabold text-[var(--dd-ink)]'
                              : done
                              ? 'font-semibold text-[var(--dd-ink)]'
                              : 'font-medium text-[var(--dd-muted)] group-hover:text-[var(--dd-ink)]'
                          }`}
                        >
                          {st}
                        </span>
                        <span className="font-mono-num text-[10px] text-[var(--dd-muted)]">
                          0{idx + 1}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                  Garment Items ({selectedOrder.items?.length || 1})
                </div>
                <div className="space-y-2">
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
                    <div
                      key={item.id || idx}
                      className="p-2.5 rounded-[12px] border-[1.25px] border-[var(--dd-border)] bg-[var(--dd-tint)]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <span
                            style={
                              isStoqo
                                ? undefined
                                : { border: '1px solid #18181B' }
                            }
                            className={`w-7 h-7 rounded-[8px] flex items-center justify-center shrink-0 ${
                              isStoqo ? 'bg-[#F4F4F1] text-[#141414]' : 'bg-[var(--dd-surface)]'
                            }`}
                          >
                            <GarmentIcon type={item.garment_type} className="w-4 h-4" />
                          </span>
                          <div>
                            <div className="text-[12.5px] font-bold">{item.garment_type}</div>
                            <div className="text-[11px] text-[var(--dd-muted)]">
                              {item.fabric_source === 'Shop Fabric' && item.fabric_name
                                ? `${item.fabric_name} (${item.fabric_meters_used} m)`
                                : item.fabric_source}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-num text-[12px] font-bold">
                          {formatCurrency(item.item_price)}
                        </span>
                      </div>
                      <StyleSpecBadges specs={item.style_specs} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Billing Summary & Inline Quick-Edit */}
              <div className="p-3 rounded-[12px] border border-[var(--dd-border)] bg-[var(--bg-surface)] space-y-2 text-[12px] font-mono-num">
                <div className="flex justify-between">
                  <span className="text-[var(--dd-muted)]">Subtotal</span>
                  <span className="font-semibold">{formatCurrency(selectedOrder.total_amount)}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="quick-advance" className="text-[var(--dd-muted)]">
                    Advance Paid (₹)
                  </label>
                  <input
                    id="quick-advance"
                    type="number"
                    min="0"
                    step="1"
                    value={quickAdvance}
                    onChange={(e) => setQuickAdvance(e.target.value)}
                    className="dd-input h-7 w-24 px-2 text-right font-mono-num text-[12px]"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="quick-delivery" className="text-[var(--dd-muted)]">
                    Delivery Date
                  </label>
                  <input
                    id="quick-delivery"
                    type="date"
                    value={quickDelivery}
                    onChange={(e) => setQuickDelivery(e.target.value)}
                    className="dd-input h-7 w-32 px-2 font-mono-num text-[11.5px]"
                  />
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-[var(--dd-border-soft)] font-extrabold text-[13px]">
                  <span>Balance Due</span>
                  <div className="flex items-center gap-2">
                    <span>{formatCurrency(selectedOrder.remaining_amount)}</span>
                    {(quickDelivery !== (selectedOrder.delivery_date || '') ||
                      Number(quickAdvance || 0) !== Number(selectedOrder.advance_payment || 0)) && (
                      <LoadingButton
                        type="button"
                        loading={savingQuickEdit}
                        onClick={handleSaveQuickEdit}
                        className="dd-btn-primary h-6 px-2.5 text-[10.5px]"
                      >
                        Save
                      </LoadingButton>
                    )}
                  </div>
                </div>
              </div>

              {/* Customer & Tailor Mini-Rows */}
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-[12px] border border-[var(--dd-border)] bg-[var(--dd-tint)]">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-full border-[1.25px] border-[#18181B] bg-[var(--dd-periwinkle)] text-[#18181B] text-[11px] font-extrabold flex items-center justify-center shrink-0">
                    {initials(selectedOrder.customer_name)}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-bold truncate">
                      {selectedOrder.customer_name}
                    </div>
                    <div className="font-mono-num text-[11px] text-[var(--dd-muted)]">
                      {selectedOrder.customer_phone || 'No phone'}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-bold uppercase text-[var(--dd-muted)]">
                    Tailor
                  </div>
                  <div className="text-[11.5px] font-semibold">
                    {selectedOrder.employee_name || 'Unassigned'}
                  </div>
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <Link
                  to="/invoices"
                  className="dd-btn-outline h-8 px-3 inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Invoice</span>
                </Link>

                {selectedWaUrl ? (
                  <a
                    href={selectedWaUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="dd-btn-primary h-8 px-3 flex-1 justify-center inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Pickup</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  selectedNextStatus && (
                    <LoadingButton
                      type="button"
                      loading={advancingId === selectedOrder.id}
                      onClick={(e) => handleStatusChange(selectedOrder, selectedNextStatus, e)}
                      className="dd-btn-primary h-8 px-3 flex-1 justify-center"
                    >
                      <span>Advance Stage</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </LoadingButton>
                  )
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Centered Neo-Brutalist New Multi-Item Order Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create New Order"
        subtitle="Add one or more garments. Shop Fabric deducts stock per item."
        width="max-w-[620px]"
      >
        <form onSubmit={handleCreateOrder} className="flex-1 flex flex-col justify-between">
          <div className="p-5 space-y-4">
            {formError && (
              <div className="px-3 py-2 border-[1.5px] border-rose-500 bg-rose-500/10 text-rose-600 text-[12px] rounded-[10px]">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">Customer</label>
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
                <label className="block text-[11.5px] font-semibold mb-1">Assigned Tailor</label>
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

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                  Garment Items ({form.items.length})
                </span>
                <button
                  type="button"
                  onClick={addItem}
                  className="dd-btn-outline h-6.5 px-2.5 text-[11px] inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Garment</span>
                </button>
              </div>

              {form.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 border-[1.5px] border-[var(--dd-border)] rounded-[12px] bg-[var(--dd-tint)] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-[10.5px] font-bold uppercase text-[var(--dd-muted)]">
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
                <label className="block text-[11.5px] font-semibold mb-1">Delivery Date</label>
                <input
                  type="date"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.delivery_date}
                  onChange={(e) => setForm({ ...form, delivery_date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold mb-1">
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

            <div className="p-3 border-[1.5px] border-[var(--dd-border)] rounded-[12px] bg-[var(--dd-tint)] space-y-1 text-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--dd-muted)]">
                  Running Total ({form.items.length} items)
                </span>
                <span className="font-mono-num font-bold">{formatCurrency(runningTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--dd-muted)]">Remaining Balance</span>
                <span className="font-mono-num font-extrabold text-[13px]">
                  {formatCurrency(remainingAmount)}
                </span>
              </div>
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
              Create Order
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default OrdersPage
