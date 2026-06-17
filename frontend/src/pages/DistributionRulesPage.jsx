import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Settings, X } from 'lucide-react'
import api from '../services/api'

const emptyForm = {
  name: '',
  description: '',
  triggerEvent: 'PURCHASE',
  audienceCondition: 'ALL',
  couponTypeId: '',
  priority: '1',
  maxIssuances: '',
  active: true
}

function DistributionRulesPage() {
  const [rules, setRules] = useState([])
  const [couponTypes, setCouponTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [rulesRes, typesRes] = await Promise.all([
        api.rules.getAll(),
        api.couponTypes.getAll()
      ])
      setRules(rulesRes.data)
      setCouponTypes(typesRes.data)
    } catch {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const openAdd = () => {
    setForm({
      ...emptyForm,
      couponTypeId: couponTypes[0]?.id?.toString() || ''
    })
    setEditingId(null)
    setModalOpen(true)
  }

  const openEdit = (rule) => {
    setForm({
      name: rule.name || '',
      description: rule.description || '',
      triggerEvent: rule.triggerEvent || 'PURCHASE',
      audienceCondition: rule.audienceCondition || 'ALL',
      couponTypeId: rule.couponTypeId?.toString() || rule.couponType?.id?.toString() || '',
      priority: rule.priority?.toString() || '1',
      maxIssuances: rule.maxIssuances?.toString() || '',
      active: rule.active !== false
    })
    setEditingId(rule.id)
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
    if (!form.couponTypeId) {
      toast.error('Coupon type is required')
      return
    }
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      triggerEvent: form.triggerEvent,
      audienceCondition: form.audienceCondition,
      couponTypeId: parseInt(form.couponTypeId),
      priority: parseInt(form.priority) || 1,
      maxIssuances: form.maxIssuances ? parseInt(form.maxIssuances) : null,
      active: form.active
    }
    try {
      if (editingId) {
        await api.rules.update(editingId, payload)
        toast.success('Rule updated')
      } else {
        await api.rules.create(payload)
        toast.success('Rule created')
      }
      closeModal()
      fetchAll()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Save failed'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this rule?')) return
    try {
      await api.rules.delete(id)
      toast.success('Rule deleted')
      fetchAll()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Delete failed'
      toast.error(msg)
    }
  }

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  const getCouponTypeName = (rule) => {
    if (rule.couponType?.name) return rule.couponType.name
    const found = couponTypes.find((ct) => ct.id === rule.couponTypeId)
    return found?.name || rule.couponTypeId || '—'
  }

  const getProgress = (rule) => {
    const current = rule.currentIssuances ?? 0
    const max = rule.maxIssuances
    if (!max) return { label: `${current} / ∞`, pct: 0 }
    const pct = Math.min(100, (current / max) * 100)
    return { label: `${current} / ${max}`, pct }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Distribution Rules</div>
          <div className="page-subtitle">Configure automatic coupon distribution rules</div>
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
        ) : rules.length === 0 ? (
          <div className="empty-state">
            <Settings size={40} className="empty-state-icon" />
            <div>No distribution rules yet</div>
            <button className="btn btn-primary btn-sm" onClick={openAdd}>
              <Plus size={14} />
              Add First Rule
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Trigger Event</th>
                  <th>Audience</th>
                  <th>Coupon Type</th>
                  <th>Priority</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => {
                  const prog = getProgress(rule)
                  return (
                    <tr key={rule.id}>
                      <td style={{ fontWeight: 500 }}>{rule.name}</td>
                      <td>
                        <span style={{
                          background: 'var(--accent-light)',
                          color: 'var(--accent)',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: 500
                        }}>
                          {rule.triggerEvent}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{rule.audienceCondition || 'ALL'}</td>
                      <td>{getCouponTypeName(rule)}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{rule.priority}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                            {prog.label}
                          </span>
                          {rule.maxIssuances && (
                            <div className="progress-bar-wrapper">
                              <div
                                className="progress-bar-fill"
                                style={{ width: `${prog.pct}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${rule.active ? 'badge-true' : 'badge-false'}`}>
                          {rule.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button className="btn btn-icon" onClick={() => openEdit(rule)} title="Edit">
                            <Pencil size={14} />
                          </button>
                          <button
                            className="btn btn-icon"
                            onClick={() => handleDelete(rule.id)}
                            title="Delete"
                            style={{ color: 'var(--danger)' }}
                          >
                            <Trash2 size={14} />
                          </button>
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

      {modalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {editingId ? 'Edit Rule' : 'Add Rule'}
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
                    placeholder="e.g. New User Welcome"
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
                  <label>Trigger Event *</label>
                  <select
                    className="form-control"
                    value={form.triggerEvent}
                    onChange={(e) => setField('triggerEvent', e.target.value)}
                  >
                    <option value="PURCHASE">PURCHASE</option>
                    <option value="REGISTRATION">REGISTRATION</option>
                    <option value="BIRTHDAY">BIRTHDAY</option>
                    <option value="FIRST_ORDER">FIRST_ORDER</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Audience Condition</label>
                  <select
                    className="form-control"
                    value={form.audienceCondition}
                    onChange={(e) => setField('audienceCondition', e.target.value)}
                  >
                    <option value="ALL">ALL</option>
                    <option value="NEW_USER">NEW_USER</option>
                    <option value="VIP">VIP</option>
                    <option value="REGULAR">REGULAR</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Coupon Type *</label>
                  <select
                    className="form-control"
                    value={form.couponTypeId}
                    onChange={(e) => setField('couponTypeId', e.target.value)}
                  >
                    <option value="">Select coupon type...</option>
                    {couponTypes.map((ct) => (
                      <option key={ct.id} value={ct.id}>{ct.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="1"
                    value={form.priority}
                    min="1"
                    onChange={(e) => setField('priority', e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Max Issuances (blank = unlimited)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Unlimited"
                    value={form.maxIssuances}
                    min="1"
                    onChange={(e) => setField('maxIssuances', e.target.value)}
                  />
                </div>
                <div className="form-check">
                  <input
                    type="checkbox"
                    id="rule-active"
                    checked={form.active}
                    onChange={(e) => setField('active', e.target.checked)}
                  />
                  <label htmlFor="rule-active">Active</label>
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

export default DistributionRulesPage
