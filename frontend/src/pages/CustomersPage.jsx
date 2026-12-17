import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowRight, LayoutGrid, List, Pencil, Plus, Search, X } from 'lucide-react'
import apiClient from '../api/client'
import { DataGrid } from '../components/erp/DataGrid'
import { SplitPaneInspector } from '../components/erp/SplitPaneInspector'
import { EmptyState, ErrorState, LoadingButton } from '../components/erp/States'
import { GarmentChip } from '../components/tailoring/GarmentIcons'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { useTheme } from '../context/ThemeContext'
import { formatCurrency } from '../constants/tailoring'

const INITIAL_FORM = {
  name: '',
  phone: '',
  email: '',
  preferences: '',
}

const INPUT_CLS = 'dd-input w-full h-8 px-2.5 text-[12.5px]'
const AVATAR_PASTELS = [
  'bg-[#F5B8A8]',
  'bg-[#B5CBF9]',
  'bg-[#F6E266]',
  'bg-[#D4B5F9]',
  'bg-[#B7E4C7]',
]

function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'DD'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function CustomersPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { theme } = useTheme()
  const isStoqo = theme === 'stoqo'
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState('cards') // 'cards' | 'table'
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [selectedId, setSelectedId] = useState(null)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiClient.get('/customers', { params: { include_details: 'true' } })
      setCustomers(res.data.customers || [])
    } catch {
      setError('Unable to load customers.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  const openDetail = useCallback(async (customerId) => {
    setSelectedId(customerId)
    setDetailLoading(true)
    try {
      const res = await apiClient.get(`/customers/${customerId}`)
      setSelectedCustomer(res.data)
    } catch {
      toast.error('Failed to load customer details')
    } finally {
      setDetailLoading(false)
    }
  }, [])

  useEffect(() => {
    const sel = searchParams.get('selected')
    if (sel) {
      openDetail(Number(sel))
    }
  }, [searchParams, openDetail])

  const openAddModal = () => {
    setEditingCustomer(null)
    setForm(INITIAL_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (customer, e) => {
    if (e) e.stopPropagation()
    setEditingCustomer(customer)
    setForm({
      name: customer.name || '',
      phone: customer.phone || '',
      email: customer.email || '',
      preferences: customer.preferences || '',
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleSaveCustomer = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      if (editingCustomer) {
        await apiClient.put(`/customers/${editingCustomer.id}`, form)
        toast.success(`Updated ${form.name}`)
      } else {
        await apiClient.post('/customers', form)
        toast.success(`Added ${form.name}`)
      }
      setModalOpen(false)
      await loadCustomers()
      if (selectedId && editingCustomer && Number(selectedId) === Number(editingCustomer.id)) {
        openDetail(editingCustomer.id)
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save customer.')
    } finally {
      setSubmitting(false)
    }
  }

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.preferences?.toLowerCase().includes(q)
    )
  }, [customers, searchQuery])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Customer',
        cell: ({ row }) => <span className="font-semibold">{row.original.name}</span>,
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ row }) => (
          <span className="font-mono-num text-[12px]">{row.original.phone || '—'}</span>
        ),
      },
      {
        accessorKey: 'email',
        header: 'Email',
        cell: ({ row }) => (
          <span className="text-[var(--dd-muted)]">{row.original.email || '—'}</span>
        ),
      },
      {
        accessorKey: 'preferences',
        header: 'Style Preferences',
        cell: ({ row }) => (
          <span className="text-[var(--dd-muted)] truncate max-w-[220px] block">
            {row.original.preferences || '—'}
          </span>
        ),
      },
      {
        id: 'actions',
        header: 'Action',
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                navigate(`/orders?new=1&customer_id=${row.original.id}`)
              }}
              className="dd-btn-primary h-6.5 px-2 text-[11px] inline-flex items-center gap-1"
            >
              <span>Repeat Fit</span>
              <ArrowRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={(e) => openEditModal(row.original, e)}
              className="dd-btn-outline h-6.5 px-2 text-[11px] inline-flex items-center gap-1"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
        ),
      },
    ],
    [navigate]
  )

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="dd-surface px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-64 max-w-full">
          <Search className="w-3.5 h-3.5 text-[var(--dd-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer, phone, preference..."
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

        <div className="flex items-center gap-2">
          <div className="inline-flex border border-[var(--dd-border)] rounded-[var(--radius-btn)] bg-[var(--bg-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`h-7 px-2.5 rounded-[var(--radius-btn)] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                viewMode === 'cards'
                  ? 'dd-nav-active'
                  : 'text-[var(--dd-muted)] hover:text-[var(--dd-ink)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Showroom Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`h-7 px-2.5 rounded-[var(--radius-btn)] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors ${
                viewMode === 'table'
                  ? 'dd-nav-active'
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
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full">
          {error ? (
            <div className="dd-surface">
              <ErrorState message={error} onRetry={loadCustomers} />
            </div>
          ) : viewMode === 'table' ? (
            <DataGrid
              data={filteredCustomers}
              columns={columns}
              loading={loading}
              error={error}
              onRetry={loadCustomers}
              searchPlaceholder="Filter table..."
              selectedRowId={selectedId}
              onRowClick={(row) => openDetail(row.id)}
              emptyTitle="No customers found"
              emptyDescription="Add your first customer to start recording measurements and orders."
              emptyActionLabel="Add Customer"
              onEmptyAction={openAddModal}
            />
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1, 2, 3, 4, 5].map((n) => (
                <div key={n} className="dd-surface h-52 animate-pulse bg-[var(--dd-tint)]" />
              ))}
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="dd-surface">
              <EmptyState
                title="No customers found"
                description="Add your first customer to build their bespoke fitting card."
                actionLabel="Add Customer"
                onAction={openAddModal}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredCustomers.map((cust, idx) => {
                const avatarBg = AVATAR_PASTELS[idx % AVATAR_PASTELS.length]
                const measList = cust.measurements || []
                const ordList = cust.orders || []
                const latestOrder = ordList[0]
                const uniqueGarments = [...new Set(measList.map((m) => m.garment_type))]
                const isSelected = Number(selectedId) === Number(cust.id)

                return (
                  <article
                    key={cust.id}
                    onClick={() => openDetail(cust.id)}
                    className={`dd-surface p-4 flex flex-col justify-between gap-3 cursor-pointer transition-all ${
                      isSelected ? 'ring-2 ring-[var(--dd-border-strong)]' : 'hover:bg-[var(--dd-tint)]/50'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            style={isStoqo ? undefined : { border: 'var(--badge-border)' }}
                            className={`w-10 h-10 rounded-[12px] text-[#18181B] font-extrabold text-[13px] flex items-center justify-center shrink-0 ${avatarBg}`}
                          >
                            {getInitials(cust.name)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-[14px] font-bold truncate">{cust.name}</h3>
                            <div className="font-mono-num text-[11.5px] text-[var(--dd-muted)]">
                              {cust.phone || 'No phone'}
                            </div>
                          </div>
                        </div>
                        <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-full border border-[var(--dd-border)] bg-[var(--dd-tint)] shrink-0">
                          {ordList.length} orders
                        </span>
                      </div>

                      {/* Saved Garment Silhouettes */}
                      <div className="flex flex-wrap gap-1.5">
                        {uniqueGarments.length > 0 ? (
                          uniqueGarments.map((g) => <GarmentChip key={g} type={g} />)
                        ) : (
                          <span className="text-[11px] text-[var(--dd-muted)]">
                            No measurement profiles yet
                          </span>
                        )}
                      </div>

                      {cust.preferences && (
                        <p className="text-[12px] text-[var(--dd-muted)] line-clamp-2">
                          {cust.preferences}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t-[1.5px] border-[var(--dd-border-soft)] flex items-center justify-between gap-2">
                      <div>
                        {latestOrder ? (
                          <StatusBadge status={latestOrder.status} />
                        ) : (
                          <span className="text-[11px] text-[var(--dd-muted)]">New Client</span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => openEditModal(cust, e)}
                          aria-label={`Edit ${cust.name}`}
                          className="dd-btn-outline h-7.5 w-7.5 inline-flex items-center justify-center"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            navigate(`/orders?new=1&customer_id=${cust.id}`)
                          }}
                          className="dd-btn-primary h-7.5 px-2.5 text-[11.5px] inline-flex items-center gap-1"
                        >
                          <span>Repeat Last Fit</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>

        <SplitPaneInspector
          open={Boolean(selectedId)}
          onClose={() => {
            setSelectedId(null)
            setSelectedCustomer(null)
          }}
          title={selectedCustomer?.name || 'Loading...'}
          subtitle={
            selectedCustomer
              ? `${selectedCustomer.phone || 'No phone'} · ${selectedCustomer.email || 'No email'}`
              : ''
          }
          headerActions={
            selectedCustomer && (
              <button
                type="button"
                onClick={() => openEditModal(selectedCustomer)}
                className="dd-btn-outline h-7 px-2 text-[11px] inline-flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )
          }
        >
          {detailLoading ? (
            <div className="py-8 text-center text-[12px] text-[var(--dd-muted)]">
              Loading customer profile...
            </div>
          ) : (
            selectedCustomer && (
              <>
                {selectedCustomer.preferences && (
                  <div className="p-3 rounded-[12px] border-[1.5px] border-[var(--dd-border)] bg-[var(--dd-tint)] text-[12px]">
                    <div className="text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)] mb-1">
                      Preferences
                    </div>
                    <div>{selectedCustomer.preferences}</div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                    Saved Measurements ({selectedCustomer.measurements?.length || 0})
                  </div>
                  {!selectedCustomer.measurements?.length ? (
                    <div className="p-3 dd-surface text-[12px] text-[var(--dd-muted)]">
                      No measurements recorded yet.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedCustomer.measurements.map((m) => (
                        <div key={m.id} className="p-2.5 dd-surface space-y-1.5">
                          <div className="flex items-center justify-between">
                            <GarmentChip type={m.garment_type} />
                            <span className="font-mono-num text-[10.5px] text-[var(--dd-muted)]">
                              #{m.id}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono-num">
                            {Object.entries(m.data_json || {}).map(([k, v]) => (
                              <div
                                key={k}
                                className="px-1.5 py-1 bg-[var(--dd-tint)] rounded-[6px]"
                              >
                                <span className="text-[var(--dd-muted)] uppercase">{k}: </span>
                                <span className="font-bold">{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                    Order History ({selectedCustomer.orders?.length || 0})
                  </div>
                  {!selectedCustomer.orders?.length ? (
                    <div className="p-3 dd-surface text-[12px] text-[var(--dd-muted)]">
                      No orders placed yet.
                    </div>
                  ) : (
                    <div className="dd-surface divide-y divide-[var(--dd-border-soft)]">
                      {selectedCustomer.orders.map((o) => (
                        <div key={o.id} className="p-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-mono-num text-[12px] font-bold">
                              {o.order_number}
                            </div>
                            <div className="text-[11px] text-[var(--dd-muted)]">
                              {o.garment_type} · {o.delivery_date || 'No due date'}
                            </div>
                          </div>
                          <div className="text-right space-y-1">
                            <StatusBadge status={o.status} />
                            <div className="font-mono-num text-[11.5px] font-bold">
                              {formatCurrency(o.total_amount)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )
          )}
        </SplitPaneInspector>
      </div>

      {/* Add/Edit Customer Slide-Over Drawer */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
        subtitle="Store client contact details and tailoring fit preferences."
      >
        <form onSubmit={handleSaveCustomer} className="flex-1 flex flex-col justify-between">
          <div className="p-5 space-y-3.5">
            {formError && (
              <div className="px-3 py-2 border-[1.5px] border-rose-500 bg-rose-500/10 text-rose-600 text-[12px] rounded-[10px]">
                {formError}
              </div>
            )}
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Full Name</label>
              <input
                type="text"
                className={INPUT_CLS}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Phone Number</label>
              <input
                type="text"
                className={`${INPUT_CLS} font-mono-num`}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Email</label>
              <input
                type="email"
                className={INPUT_CLS}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-semibold mb-1">Fit &amp; Style Preferences</label>
              <textarea
                rows={3}
                className="dd-input w-full p-2.5 text-[12.5px]"
                placeholder="e.g. Slim fit shirts, Italian collar, no pleats on trousers"
                value={form.preferences}
                onChange={(e) => setForm({ ...form, preferences: e.target.value })}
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
              {editingCustomer ? 'Save Changes' : 'Add Customer'}
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default CustomersPage
