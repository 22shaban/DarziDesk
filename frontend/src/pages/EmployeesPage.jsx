import { useCallback, useEffect, useMemo, useState } from 'react'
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
  role: 'Senior Tailor',
  salary: '',
  status: 'Active',
}

const INPUT_CLS = 'dd-input w-full h-8 px-2.5 text-[12.5px]'

function EmployeesPage() {
  const [employees, setEmployees] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [form, setForm] = useState(INITIAL_FORM)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [empRes, ordRes] = await Promise.all([
        apiClient.get('/employees'),
        apiClient.get('/orders'),
      ])
      setEmployees(empRes.data.employees || [])
      setOrders(ordRes.data.orders || [])
    } catch {
      setError('Unable to load employees.')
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

  const openEditModal = (emp, e) => {
    if (e) e.stopPropagation()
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
        toast.success(`Updated ${form.name}`)
      } else {
        await apiClient.post('/employees', payload)
        toast.success(`Added ${form.name}`)
      }
      setModalOpen(false)
      await loadData()
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to save employee.')
    } finally {
      setSubmitting(false)
    }
  }

  const assignedOrders = useMemo(
    () =>
      selectedEmployee ? orders.filter((o) => o.employee_id === selectedEmployee.id) : [],
    [selectedEmployee, orders]
  )

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Tailor Name',
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      },
      {
        accessorKey: 'role',
        header: 'Role',
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ row }) => (
          <span className="font-mono-num text-[12px]">{row.original.phone || '—'}</span>
        ),
      },
      {
        accessorKey: 'salary',
        header: 'Monthly Salary',
        cell: ({ row }) => (
          <span className="font-mono-num font-semibold">
            {formatCurrency(row.original.salary)}
          </span>
        ),
      },
      {
        id: 'workload',
        header: 'Active Jobs',
        accessorFn: (row) =>
          orders.filter((o) => o.employee_id === row.id && o.status !== 'Delivered').length,
        cell: ({ getValue }) => (
          <span className="font-mono-num text-[12px]">{getValue()}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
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
    [orders]
  )

  return (
    <div className="space-y-3">
      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className="flex-1 min-w-0 w-full">
          <DataGrid
            data={employees}
            columns={columns}
            loading={loading}
            error={error}
            onRetry={loadData}
            searchPlaceholder="Search tailor name, role, phone..."
            selectedRowId={selectedEmployee?.id}
            onRowClick={(row) => setSelectedEmployee(row)}
            emptyTitle="No tailors added"
            emptyDescription="Add master tailors or cutters to assign production orders."
            emptyActionLabel="Add Tailor"
            onEmptyAction={openAddModal}
            toolbarRight={
              <button
                type="button"
                onClick={openAddModal}
                className="dd-btn-primary h-7 px-3 inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Tailor</span>
              </button>
            }
          />
        </div>

        <SplitPaneInspector
          open={Boolean(selectedEmployee)}
          onClose={() => setSelectedEmployee(null)}
          title={selectedEmployee?.name || ''}
          subtitle={
            selectedEmployee
              ? `${selectedEmployee.role} · ${selectedEmployee.phone || 'No phone'}`
              : ''
          }
          headerActions={
            selectedEmployee && (
              <button
                type="button"
                onClick={() => openEditModal(selectedEmployee)}
                className="dd-btn-outline h-7 px-2 text-[11px] inline-flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit</span>
              </button>
            )
          }
        >
          {selectedEmployee && (
            <>
              <div className="grid grid-cols-2 gap-2 p-3 dd-surface bg-[var(--dd-canvas)] text-[12px]">
                <div>
                  <div className="text-[10px] uppercase text-[var(--dd-muted)]">Status</div>
                  <div className="mt-1">
                    <StatusBadge status={selectedEmployee.status} />
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[var(--dd-muted)]">Salary</div>
                  <div className="font-mono-num font-semibold mt-1">
                    {formatCurrency(selectedEmployee.salary)}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
                  Assigned Orders ({assignedOrders.length})
                </div>
                {assignedOrders.length === 0 ? (
                  <div className="p-3 dd-surface text-[12px] text-[var(--dd-muted)]">
                    No orders currently assigned.
                  </div>
                ) : (
                  <div className="dd-surface divide-y divide-[var(--dd-border)]">
                    {assignedOrders.map((o) => (
                      <div key={o.id} className="p-2.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-mono-num text-[12px] font-semibold">
                            {o.order_number}
                          </div>
                          <div className="text-[11px] text-[var(--dd-muted)]">
                            {o.customer_name} · {o.garment_type}
                          </div>
                        </div>
                        <StatusBadge status={o.status} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </SplitPaneInspector>
      </div>

      {/* Add/Edit Employee Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEmployee ? 'Edit Tailor' : 'Add Tailor'}
        subtitle="Manage workshop staff, roles, and monthly compensation."
      >
        <form onSubmit={handleSave} className="flex-1 flex flex-col justify-between">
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
              <label className="block text-[11.5px] font-medium mb-1">Role</label>
              <input
                type="text"
                className={INPUT_CLS}
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Phone</label>
                <input
                  type="text"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Monthly Salary (₹)</label>
                <input
                  type="number"
                  step="100"
                  min="0"
                  className={`${INPUT_CLS} font-mono-num`}
                  value={form.salary}
                  onChange={(e) => setForm({ ...form, salary: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-[11.5px] font-medium mb-1">Status</label>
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

          <div className="px-5 py-3.5 border-t border-[var(--dd-border)] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="dd-btn-outline h-8 px-3.5"
            >
              Cancel
            </button>
            <LoadingButton type="submit" loading={submitting} className="dd-btn-primary h-8 px-4">
              {editingEmployee ? 'Save Changes' : 'Add Tailor'}
            </LoadingButton>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default EmployeesPage
