import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Pencil, Plus, Search, X } from 'lucide-react'
import apiClient from '../api/client'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency } from '../constants/tailoring'

const INITIAL_FORM = {
  name: '',
  phone: '',
  email: '',
  preferences: '',
}

const INPUT_CLS =
  'w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 outline-none transition-colors'

function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  const loadCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiClient.get('/customers')
      setCustomers(res.data.customers || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  const filteredCustomers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return customers
    return customers.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q)
    )
  }, [customers, searchQuery])

  const openAddModal = () => {
    setEditingCustomer(null)
    setForm(INITIAL_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (customer) => {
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

  const openDetailDrawer = async (customerId) => {
    setDetailLoading(true)
    try {
      const res = await apiClient.get(`/customers/${customerId}`)
      setSelectedCustomer(res.data)
    } finally {
      setDetailLoading(false)
    }
  }

  const handleSaveCustomer = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      if (editingCustomer) {
        await apiClient.put(`/customers/${editingCustomer.id}`, form)
      } else {
        await apiClient.post('/customers', form)
      }
      setModalOpen(false)
      await loadCustomers()
      if (selectedCustomer && editingCustomer && selectedCustomer.id === editingCustomer.id) {
        openDetailDrawer(editingCustomer.id)
      }
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save customer.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Customers
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Client directory, tailoring preferences, measurements, and order history
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-3 flex items-center justify-between">
        <div className="flex items-center gap-2 h-8 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] w-80 focus-within:border-indigo-500">
          <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <input
            type="text"
            className="w-full bg-transparent text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 outline-none"
            placeholder="Search by name, phone, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <span className="font-mono-num text-xs text-zinc-500">
          {filteredCustomers.length} customers
        </span>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div
          className={`${
            selectedCustomer ? 'col-span-7' : 'col-span-12'
          } rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] overflow-hidden`}
        >
          {loading ? (
            <div className="p-10 text-center text-xs text-zinc-500">Loading customers...</div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-500">No customers found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-2.5 px-4">Name</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Preferences</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
                  {filteredCustomers.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                        {c.name}
                      </td>
                      <td className="py-3 px-3 font-mono-num text-zinc-600 dark:text-zinc-300">
                        {c.phone}
                      </td>
                      <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">
                        {c.email || '—'}
                      </td>
                      <td className="py-3 px-3 text-zinc-500 dark:text-zinc-400">
                        {c.preferences || '—'}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetailDrawer(c.id)}
                            title="View details"
                            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            title="Edit customer"
                            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedCustomer && (
          <div className="col-span-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50">
                  {selectedCustomer.name}
                </h2>
                <div className="font-mono-num text-xs text-zinc-500 mt-0.5">
                  {selectedCustomer.phone}
                  {selectedCustomer.email ? ` · ${selectedCustomer.email}` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close details"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailLoading ? (
              <div className="text-xs text-zinc-500">Loading details...</div>
            ) : (
              <>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Preferences
                  </div>
                  <div className="p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200/70 dark:border-zinc-800 text-xs text-zinc-700 dark:text-zinc-300">
                    {selectedCustomer.preferences || 'No preferences recorded.'}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                    Saved Measurements ({selectedCustomer.measurements?.length || 0})
                  </div>
                  {selectedCustomer.measurements?.length ? (
                    <div className="space-y-2">
                      {selectedCustomer.measurements.map((m) => (
                        <div
                          key={m.id}
                          className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs"
                        >
                          <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                            {m.garment_type}
                          </div>
                          <div className="font-mono-num text-[11px] text-zinc-500 dark:text-zinc-400">
                            {Object.entries(m.data_json || {})
                              .map(([k, v]) => `${k}: ${v}"`)
                              .join(' · ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-zinc-500">No saved measurements.</div>
                  )}
                </div>

                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                    Order History ({selectedCustomer.orders?.length || 0})
                  </div>
                  {selectedCustomer.orders?.length ? (
                    <div className="space-y-2">
                      {selectedCustomer.orders.map((o) => (
                        <div
                          key={o.id}
                          className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs"
                        >
                          <div>
                            <span className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                              {o.order_number}
                            </span>{' '}
                            · {o.garment_type}
                            <div className="font-mono-num text-[11px] text-zinc-500 mt-0.5">
                              {formatCurrency(o.total_amount)}
                            </div>
                          </div>
                          <StatusBadge status={o.status} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-zinc-500">No order history yet.</div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
      >
        <form onSubmit={handleSaveCustomer}>
          <div className="p-5 space-y-3">
            {formError && (
              <div className="px-3 py-2 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 text-xs">
                {formError}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Full Name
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
                Phone
              </label>
              <input
                type="text"
                className={`${INPUT_CLS} font-mono-num`}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Email (Optional)
              </label>
              <input
                type="email"
                className={INPUT_CLS}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Preferences
              </label>
              <textarea
                rows={3}
                className="w-full p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 outline-none"
                placeholder="Fit, collar style, button preference..."
                value={form.preferences}
                onChange={(e) => setForm({ ...form, preferences: e.target.value })}
              />
            </div>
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
              {submitting ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default CustomersPage
