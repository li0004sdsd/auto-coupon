import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Ticket, X, CheckCircle } from 'lucide-react'
import api from '../services/api'

function formatDate(dateStr) {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return dateStr
  }
}

function IssuedCouponsPage() {
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [useModal, setUseModal] = useState(false)
  const [useForm, setUseForm] = useState({ code: '', orderAmount: '' })
  const [using, setUsing] = useState(false)

  useEffect(() => {
    fetchCoupons()
  }, [])

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const res = await api.coupons.getAll()
      setCoupons(res.data)
    } catch {
      toast.error('Failed to load coupons')
    } finally {
      setLoading(false)
    }
  }

  const filtered = statusFilter === 'ALL'
    ? coupons
    : coupons.filter((c) => c.status === statusFilter)

  const openUse = (coupon) => {
    setUseForm({ code: coupon.code, orderAmount: '' })
    setUseModal(true)
  }

  const closeUse = () => {
    setUseModal(false)
    setUseForm({ code: '', orderAmount: '' })
  }

  const handleUse = async (e) => {
    e.preventDefault()
    if (!useForm.code.trim()) {
      toast.error('Coupon code is required')
      return
    }
    setUsing(true)
    try {
      const orderAmount = useForm.orderAmount ? parseFloat(useForm.orderAmount) : undefined
      await api.coupons.use(useForm.code.trim(), orderAmount)
      toast.success('Coupon used successfully')
      closeUse()
      fetchCoupons()
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Use coupon failed'
      toast.error(msg)
    } finally {
      setUsing(false)
    }
  }

  const getStatusBadge = (status) => {
    const map = {
      ACTIVE: 'badge-active',
      USED: 'badge-used',
      EXPIRED: 'badge-expired'
    }
    return map[status] || 'badge-expired'
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Issued Coupons</div>
          <div className="page-subtitle">View and manage all issued coupons</div>
        </div>
      </div>

      <div className="filter-bar">
        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Filter:</span>
        {['ALL', 'ACTIVE', 'USED', 'EXPIRED'].map((s) => (
          <button
            key={s}
            className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStatusFilter(s)}
          >
            {s}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: '13px', color: 'var(--text-muted)' }}>
          {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-container">
            <div className="spinner" />
            Loading...
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Ticket size={40} className="empty-state-icon" />
            <div>No coupons found</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>User ID</th>
                  <th>Coupon Type</th>
                  <th>Rule</th>
                  <th>Status</th>
                  <th>Issued At</th>
                  <th>Expires At</th>
                  <th>Used At</th>
                  <th>Discount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((coupon) => (
                  <tr key={coupon.id}>
                    <td>
                      <span style={{
                        fontFamily: 'monospace',
                        fontWeight: 600,
                        color: 'var(--accent)',
                        fontSize: '13px'
                      }}>
                        {coupon.code}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {coupon.userId || coupon.username || '—'}
                    </td>
                    <td>{coupon.couponType?.name || coupon.couponTypeName || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {coupon.rule?.name || coupon.ruleName || '—'}
                    </td>
                    <td>
                      <span className={`badge ${getStatusBadge(coupon.status)}`}>
                        {coupon.status}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                      {formatDate(coupon.issuedAt)}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                      {formatDate(coupon.expiresAt)}
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                      {formatDate(coupon.usedAt)}
                    </td>
                    <td>
                      {coupon.discountAmount != null
                        ? `¥${coupon.discountAmount}`
                        : '—'}
                    </td>
                    <td>
                      {coupon.status === 'ACTIVE' && (
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => openUse(coupon)}
                        >
                          <CheckCircle size={13} />
                          Use
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {useModal && (
        <div className="modal-overlay" onClick={closeUse}>
          <div className="modal" style={{ maxWidth: '380px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Use Coupon</div>
              <button className="btn-icon" onClick={closeUse}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleUse}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Coupon Code *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={useForm.code}
                    onChange={(e) => setUseForm((f) => ({ ...f, code: e.target.value }))}
                    style={{ fontFamily: 'monospace', fontWeight: 600 }}
                  />
                </div>
                <div className="form-group">
                  <label>Order Amount (¥)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Enter order amount"
                    value={useForm.orderAmount}
                    min="0"
                    step="0.01"
                    onChange={(e) => setUseForm((f) => ({ ...f, orderAmount: e.target.value }))}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={closeUse}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={using}>
                  <CheckCircle size={15} />
                  {using ? 'Processing...' : 'Confirm Use'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default IssuedCouponsPage
