import { useCallback, useEffect, useState } from 'react'
import { ListOrdered, Pencil, Plus, X } from 'lucide-react'
import apiClient from '../api/client'
import { Modal } from '../components/ui/Modal'
import { StatusBadge } from '../components/ui/StatusBadge'
import { formatCurrency } from '../constants/tailoring'

const INITIAL_FORM = {
  name: '',
  phone: '',
  role: 'Senior Tailor',
  salary: '',
  status: 'Active',
}

const INPUT_CLS =
  'w-full h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#09090B] text-xs text-zinc-900 dark:text-zinc-100 focus:border-indigo-500 outline-none transition-colors'

function EmployeesPage() {
  const [employees, setEmployees] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [empRes, ordRes] = await Promise.all([
        apiClient.get('/employees'),
        apiClient.get('/orders'),
      ])
      setEmployees(empRes.data.employees || [])
      setOrders(ordRes.data.orders || [])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openAddModal = () => {
    setEditingEmployee(null)
    setForm(INITIAL_FORM)
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (emp) => {
    setEditingEmployee(emp)
    setForm({
      name: emp.name || '',
      phone: emp.phone || '',
      role: emp.role || '',
      salary: String(emp.salary ?? ''),
      status: emp.status || 'Active',
    })
    setFormError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const payload = {
        ...form,
        salary: parseFloat(form.salary || 0),
      }
      if (editingEmployee) {
        await apiClient.put(`/employees/${editingEmployee.id}`, payload)
      } else {
        await apiClient.post('/employees', payload)
      }
      setModalOpen(false)
      await loadData()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save employee.')
    } finally {
      setSubmitting(false)
    }
  }

  const assignedOrders = selectedEmployee
    ? orders.filter((o) => o.employee_id === selectedEmployee.id)
    : []

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Employees
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Manage tailors, cutters, and staff with their assigned orders
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="h-9 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Employee</span>
        </button>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <div
          className={`${
            selectedEmployee ? 'col-span-8' : 'col-span-12'
          } rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] overflow-hidden`}
        >
          {loading ? (
            <div className="p-10 text-center text-xs text-zinc-500">Loading employees...</div>
          ) : employees.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-500">No employees found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    <th className="py-2.5 px-4">Name</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Salary</th>
                    <th className="py-2.5 px-3">Assigned Orders</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200/70 dark:divide-zinc-800/80 text-xs">
                  {employees.map((emp) => (
                    <tr
                      key={emp.id}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-100">
                        {emp.name}
                      </td>
                      <td className="py-3 px-3 font-mono-num text-zinc-600 dark:text-zinc-300">
                        {emp.phone}
                      </td>
                      <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300">{emp.role}</td>
                      <td className="py-3 px-3 font-mono-num text-zinc-900 dark:text-zinc-100">
                        {formatCurrency(emp.salary)}
                      </td>
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => setSelectedEmployee(emp)}
                          className="px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 text-[11px] font-mono-num inline-flex items-center gap-1.5"
                        >
                          <ListOrdered className="w-3 h-3" />
                          <span>{emp.assigned_orders_count} orders</span>
                        </button>
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={emp.status} />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(emp)}
                          title="Edit employee"
                          className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedEmployee && (
          <div className="col-span-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
              <div>
                <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {selectedEmployee.name}
                </h2>
                <div className="text-xs text-zinc-500">{selectedEmployee.role}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEmployee(null)}
                aria-label="Close assigned orders"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Assigned Orders ({assignedOrders.length})
            </div>

            {assignedOrders.length === 0 ? (
              <div className="text-xs text-zinc-500">No orders currently assigned.</div>
            ) : (
              <div className="space-y-2">
                {assignedOrders.map((o) => (
                  <div
                    key={o.id}
                    className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-mono-num font-semibold text-zinc-900 dark:text-zinc-100">
                        {o.order_number} · {o.garment_type}
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">{o.customer_name}</div>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEmployee ? 'Edit Employee' : 'Add Employee'}
      >
        <form onSubmit={handleSave}>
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Role
                </label>
                <input
                  type="text"
                  className={INPUT_CLS}
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                  Salary (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-300 mb-1">
                Status
              </label>
              <select
                className={INPUT_CLS}
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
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
              {submitting ? 'Saving...' : 'Save Employee'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default EmployeesPage
