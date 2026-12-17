import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Pencil, Plus } from 'lucide-react'
import apiClient from '../api/client'
import { DataGrid } from '../components/erp/DataGrid'
import { SplitPaneInspector } from '../components/erp/SplitPaneInspector'
import { LoadingButton } from '../components/erp/States'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency } from '../constants/tailoring'

const INITIAL_FORM = {
  name: '',
  phone: '',
  email: '',
  preferences: '',
}

const INPUT_CLS = 'dd-input w-full h-8 px-2.5 text-[12.5px]'

function CustomersPage() {
  const [searchParams] = useSearchParams()
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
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
      const res = await apiClient.get('/customers')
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

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Customer',
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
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
          <button
            type="button"
            onClick={(e) => openEditModal(row.original, e)}
            className="dd-btn-outline h-6 px-2 text-[11px] inline-flex items-center gap-1"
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
            data={customers}
            columns={columns}
            loading={loading}
            error={error}
            onRetry={loadCustomers}
            searchPlaceholder="Search customer name, phone, email..."
            globalFilter={searchQuery}
            onGlobalFilterChange={setSearchQuery}
            selectedRowId={selectedId}
            onRowClick={(row) => openDetail(row.id)}
            emptyTitle="No customers found"
            emptyDescription="Add your first customer to start recording measurements and orders."
            emptyActionLabel="Add Customer"
            onEmptyAction={openAddModal}
            toolbarRight={
              <button
                type="button"
                onClick={openAddModal}
                className="dd-btn-primary h-7 px-3 inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Customer</span>
              </button>
            }
          />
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
                  <div className="p-3 dd-surface bg-[var(--dd-canvas)] text-[12px]">
                    <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)] mb-1">
                      Preferences
                    </div>
                    <div>{selectedCustomer.preferences}</div>
                  </div>
                )}

                {/* Measurements */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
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
                            <span className="text-[12px] font-semibold">{m.garment_type}</span>
                            <span className="font-mono-num text-[10.5px] text-[var(--dd-muted)]">
                              #{m.id}
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono-num">
                            {Object.entries(m.data_json || {}).map(([k, v]) => (
                              <div key={k} className="px-1.5 py-1 bg-[var(--dd-canvas)] rounded-[2px]">
                                <span className="text-[var(--dd-muted)] uppercase">{k}: </span>
                                <span className="font-semibold">{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Order History */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                    Order History ({selectedCustomer.orders?.length || 0})
                  </div>
                  {!selectedCustomer.orders?.length ? (
                    <div className="p-3 dd-surface text-[12px] text-[var(--dd-muted)]">
                      No orders placed yet.
                    </div>
                  ) : (
                    <div className="dd-surface divide-y divide-[var(--dd-border)]">
                      {selectedCustomer.orders.map((o) => (
                        <div key={o.id} className="p-2.5 flex items-center justify-between gap-2">
                          <div>
                            <div className="font-mono-num text-[12px] font-semibold">
                              {o.order_number}
                            </div>
                            <div className="text-[11px] text-[var(--dd-muted)]">
                              {o.garment_type} · {o.delivery_date || 'No due date'}
                            </div>
                          </div>
                          <div className="text-right space-y-1">
                            <StatusBadge status={o.status} />
                            <div className="font-mono-num text-[11.5px] font-semibold">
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
              <div className="px-3 py-2 border border-rose-500/30 bg-rose-500/10 text-rose-500 text-[12px] rounded-[3px]">
                {formError}
              </div>
            )}
            <div>
              <label className="block text-[11.5px] font-medium mb-1">Full Name</label>
              <input
                type="text"
                className={INPUT_CLS}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium mb-1">Phone Number</label>
              <input
                type="text"
                className={`${INPUT_CLS} font-mono-num`}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium mb-1">Email</label>
              <input
                type="email"
                className={INPUT_CLS}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium mb-1">Fit & Style Preferences</label>
              <textarea
                rows={3}
                className="dd-input w-full p-2.5 text-[12.5px]"
                placeholder="e.g. Slim fit shirts, Italian collar, no pleats on trousers"
                value={form.preferences}
                onChange={(e) => setForm({ ...form, preferences: e.target.value })}
              />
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
              {editingCustomer ? 'Save Changes' : 'Add Customer'}
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default CustomersPage
