import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Tag, X } from 'lucide-react'
import api from '../services/api'

const emptyForm = {
  name: '',
  description: '',
  discountType: 'PERCENTAGE',
  discountValue: '',
  minOrderAmount: '',
  validityDays: '',
  maxUses: '',
  active: true
}

function CouponTypesPage() {
  const [types, setTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchTypes()
  }, [])

  const fetchTypes = async () => {
    setLoading(true)
    try {
      const res = await api.couponTypes.getAll()
      setTypes(res.data)
    } catch {
      toast.error('Failed to load coupon types')
    } finally {
      setLoading(false)
    }
  }

  const openAdd = () => {
    setForm(emptyForm)
    setEditingId(null)
    setModalOpen(true)
  }

  const openEdit = (ct) => {
    setForm({
      name: ct.name || '',
      description: ct.description || '',
      discountType: ct.discountType || 'PERCENTAGE',
      discountValue: ct.discountValue ?? '',
      minOrderAmount: ct.minOrderAmount ?? '',
      validityDays: ct.validityDays ?? '',
      maxUses: ct.maxUses ?? '',
      active: ct.active !== false
    })
    setEditingId(ct.id)
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setEditingId(null)
    setForm(emptyForm)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.error('Name is required')
      return
    }
    if (!form.discountValue) {
      toast.error('Discount value is required')
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      discountType: form.discountType,
      discountValue: parseFloat(form.discountValue),
      minOrderAmount: form.minOrderAmount ? parseFloat(form.minOrderAmount) : 0,
      validityDays: form.validityDays ? parseInt(form.validityDays) : 30,
      maxUses: form.maxUses ? parseInt(form.maxUses) : null,
      active: form.active
    }
    try {
      if (editingId) {
        await api.couponTypes.update(editingId, payload)
        toast.success('Coupon type updated')
      } else {
        await api.couponTypes.create(payload)
        toast.success('Coupon type created')
      }
      closeModal()
      fetchTypes()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Save failed'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon type?')) return
    try {
      await api.couponTypes.delete(id)
      toast.success('Coupon type deleted')
      fetchTypes()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Delete failed'
      toast.error(msg)
    }
  }

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Coupon Types</div>
          <div className="page-subtitle">Manage discount coupon type definitions</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <Plus size={16} />
          Add New
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            Loading...
          </div>
        ) : types.length === 0 ? (
          <div className="empty-state">
            <Tag size={40} className="empty-state-icon" />
            <div>No coupon types yet</div>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>
              <Plus size={14} />
              Add First Type
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Discount Type</th>
                  <th>Value</th>
                  <th>Min Order</th>
                  <th>Validity (Days)</th>
                  <th>Max Uses</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {types.map((ct) => (
                  <tr key={ct.id}>
                    <td style={{ fontWeight: 500 }}>{ct.name}</td>
                    <td>
                      <span style={{ color: 'var(--text-secondary)' }}>{ct.discountType}</span>
                    </td>
                    <td>
                      {ct.discountType === 'PERCENTAGE'
                        ? `${ct.discountValue}%`
                        : `¥${ct.discountValue}`}
                    </td>
                    <td>{ct.minOrderAmount ? `¥${ct.minOrderAmount}` : '—'}</td>
                    <td>{ct.validityDays}</td>
                    <td>{ct.maxUses ?? '∞'}</td>
                    <td>
                      <span className={`badge ${ct.active ? 'badge-true' : 'badge-false'}`}>
                        {ct.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button className="btn btn-icon" onClick={() => openEdit(ct)} title="Edit">
                          <Pencil size={14} />
                        </button>
                        <button
                          className="btn btn-icon"
                          onClick={() => handleDelete(ct.id)}
                          title="Delete"
                          style={{ color: 'var(--danger)' }}
                        >
                          <Trash2 size={14} />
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

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {editingId ? 'Edit Coupon Type' : 'Add Coupon Type'}
              </div>
              <button className="btn-icon" onClick={closeModal}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. New User Discount"
                    value={form.name}
                    onChange={(e) => setField('name', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Optional description"
                    value={form.description}
                    onChange={(e) => setField('description', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Discount Type *</label>
                  <select
                    className="form-control"
                    value={form.discountType}
                    onChange={(e) => setField('discountType', e.target.value)}
                  >
                    <option value="PERCENTAGE">PERCENTAGE</option>
                    <option value="FIXED_AMOUNT">FIXED_AMOUNT</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>
                    Discount Value * {form.discountType === 'PERCENTAGE' ? '(%)' : '(¥)'}
                  </label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder={form.discountType === 'PERCENTAGE' ? '10' : '50'}
                    value={form.discountValue}
                    min="0"
                    step="0.01"
                    onChange={(e) => setField('discountValue', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Min Order Amount (¥)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="0"
                    value={form.minOrderAmount}
                    min="0"
                    step="0.01"
                    onChange={(e) => setField('minOrderAmount', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Validity Days</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="30"
                    value={form.validityDays}
                    min="1"
                    onChange={(e) => setField('validityDays', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Max Uses (blank = unlimited)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Unlimited"
                    value={form.maxUses}
                    min="1"
                    onChange={(e) => setField('maxUses', e.target.value)}
                  />
                </div>
                <div className="form-check">
                  <input
                    type="checkbox"
                    id="active-check"
                    checked={form.active}
                    onChange={(e) => setField('active', e.target.checked)}
                  />
                  <label htmlFor="active-check">Active</label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CouponTypesPage
