import { useCallback, useEffect, useState } from 'react'
import { FiEdit2, FiList, FiPlus, FiX } from 'react-icons/fi'
import apiClient from '../api/client'
import { STATUS_BADGE_MAP } from '../constants/tailoring'

const INITIAL_FORM = {
  name: '',
  phone: '',
  role: 'Senior Tailor',
  salary: '',
  status: 'Active',
}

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
    <div className="d-flex flex-column gap-4">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h4 fw-bold mb-1" style={{ color: '#0f2140' }}>
            Employees
          </h1>
          <p className="text-muted small mb-0">
            Manage tailors, cutters, and staff with their assigned orders
          </p>
        </div>
        <button type="button" className="btn-gold" onClick={openAddModal}>
          <FiPlus size={16} />
          <span>Add Employee</span>
        </button>
      </div>

      <div className="row g-3">
        <div className={selectedEmployee ? 'col-8' : 'col-12'}>
          <div className="dd-card">
            {loading ? (
              <div className="text-center py-4 text-muted">Loading employees...</div>
            ) : employees.length === 0 ? (
              <div className="text-center py-4 text-muted">No employees found.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0 small">
                  <thead>
                    <tr className="text-muted">
                      <th>Name</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Salary</th>
                      <th>Assigned Orders</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((emp) => (
                      <tr key={emp.id}>
                        <td className="fw-semibold" style={{ color: '#0f2140' }}>
                          {emp.name}
                        </td>
                        <td>{emp.phone}</td>
                        <td>{emp.role}</td>
                        <td>₹{Number(emp.salary || 0).toLocaleString('en-IN')}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1"
                            onClick={() => setSelectedEmployee(emp)}
                          >
                            <FiList size={13} />
                            <span>{emp.assigned_orders_count} orders</span>
                          </button>
                        </td>
                        <td>
                          <span
                            className={`status-badge ${
                              emp.status === 'Active' ? 'success' : 'neutral'
                            }`}
                          >
                            {emp.status}
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-light border"
                            onClick={() => openEditModal(emp)}
                            title="Edit employee"
                          >
                            <FiEdit2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {selectedEmployee && (
          <div className="col-4">
            <div className="dd-card d-flex flex-column gap-3">
              <div className="d-flex align-items-start justify-content-between border-bottom pb-2">
                <div>
                  <h2 className="h6 fw-bold mb-0" style={{ color: '#0f2140' }}>
                    {selectedEmployee.name}
                  </h2>
                  <div className="text-muted small">{selectedEmployee.role}</div>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={() => setSelectedEmployee(null)}
                  aria-label="Close assigned orders"
                >
                  <FiX />
                </button>
              </div>

              <div className="small fw-semibold text-muted">
                Assigned Orders ({assignedOrders.length})
              </div>
              {assignedOrders.length === 0 ? (
                <div className="text-muted small">No orders currently assigned.</div>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {assignedOrders.map((o) => (
                    <div
                      key={o.id}
                      className="p-2 rounded border d-flex align-items-center justify-content-between small"
                    >
                      <div>
                        <div className="fw-semibold" style={{ color: '#0f2140' }}>
                          {o.order_number} — {o.garment_type}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {o.customer_name}
                        </div>
                      </div>
                      <span className={`status-badge ${STATUS_BADGE_MAP[o.status] || 'neutral'}`}>
                        {o.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(10, 22, 43, 0.55)' }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: 12 }}>
              <div className="modal-header border-bottom">
                <h2 className="modal-title h5 fw-bold" style={{ color: '#0f2140' }}>
                  {editingEmployee ? 'Edit Employee' : 'Add Employee'}
                </h2>
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close"
                >
                  <FiX />
                </button>
              </div>
              <form onSubmit={handleSave}>
                <div className="modal-body d-flex flex-column gap-3">
                  {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

                  <div>
                    <label className="form-label small fw-semibold">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Phone</label>
                    <input
                      type="text"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      required
                    />
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Role</label>
                      <input
                        type="text"
                        className="form-control"
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                        required
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Salary (₹)</label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        value={form.salary}
                        onChange={(e) => setForm({ ...form, salary: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label small fw-semibold">Status</label>
                    <select
                      className="form-select"
                      value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer border-top">
                  <button
                    type="button"
                    className="btn btn-light border"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-gold" disabled={submitting}>
                    {submitting ? 'Saving...' : 'Save Employee'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmployeesPage
