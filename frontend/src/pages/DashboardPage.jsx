import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Tag, Settings, Ticket, TrendingUp, Zap } from 'lucide-react'
import api from '../services/api'

function DashboardPage() {
  const [analytics, setAnalytics] = useState(null)
  const [loadingAnalytics, setLoadingAnalytics] = useState(true)
  const [triggerForm, setTriggerForm] = useState({
    userId: '',
    event: 'PURCHASE',
    orderAmount: ''
  })
  const [triggering, setTriggering] = useState(false)
  const [triggerResult, setTriggerResult] = useState(null)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true)
    try {
      const res = await api.analytics.get()
      setAnalytics(res.data)
    } catch {
      toast.error('Failed to load analytics')
    } finally {
      setLoadingAnalytics(false)
    }
  }

  const showOrderAmount = triggerForm.event === 'PURCHASE' || triggerForm.event === 'FIRST_ORDER'

  const handleTrigger = async (e) => {
    e.preventDefault()
    if (!triggerForm.userId.trim()) {
      toast.error('User ID is required')
      return
    }
    setTriggering(true)
    setTriggerResult(null)
    try {
      const payload = {
        userId: triggerForm.userId.trim(),
        event: triggerForm.event
      }
      if (showOrderAmount && triggerForm.orderAmount) {
        payload.orderAmount = parseFloat(triggerForm.orderAmount)
      }
      const res = await api.coupons.trigger(payload)
      const coupons = res.data
      setTriggerResult(Array.isArray(coupons) ? coupons : [coupons])
      toast.success(`${Array.isArray(coupons) ? coupons.length : 1} coupon(s) issued`)
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Trigger failed'
      toast.error(msg)
    } finally {
      setTriggering(false)
    }
  }

  const kpis = [
    {
      label: 'Coupon Types',
      value: analytics?.totalCouponTypes ?? analytics?.couponTypesCount ?? '-',
      icon: Tag,
      color: '#6366f1'
    },
    {
      label: 'Distribution Rules',
      value: analytics?.totalRules ?? analytics?.rulesCount ?? '-',
      icon: Settings,
      color: '#8b5cf6'
    },
    {
      label: 'Total Issued',
      value: analytics?.totalIssued ?? '-',
      icon: Ticket,
      color: '#06b6d4'
    },
    {
      label: 'Redemption Rate',
      value: analytics?.redemptionRate != null ? `${(analytics.redemptionRate * 100).toFixed(1)}%` : '-',
      icon: TrendingUp,
      color: '#22c55e'
    }
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Overview of your coupon distribution system</div>
        </div>
      </div>

      {loadingAnalytics ? (
        <div className="loading-container">
          <div className="spinner" />
          Loading analytics...
        </div>
      ) : (
        <div className="kpi-grid">
          {kpis.map((kpi) => (
            <div className="kpi-card" key={kpi.label}>
              <div className="kpi-icon" style={{ background: `${kpi.color}22` }}>
                <kpi.icon size={22} color={kpi.color} />
              </div>
              <div>
                <div className="kpi-value">{kpi.value}</div>
                <div className="kpi-label">{kpi.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} color="var(--accent)" />
            Trigger Distribution
          </div>
        </div>

        <form onSubmit={handleTrigger} style={{ maxWidth: '480px' }}>
          <div className="form-group">
            <label>User ID</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter user ID"
              value={triggerForm.userId}
              onChange={(e) => setTriggerForm((f) => ({ ...f, userId: e.target.value }))}
            />
          </div>

          <div className="form-group">
            <label>Event Type</label>
            <select
              className="form-control"
              value={triggerForm.event}
              onChange={(e) => setTriggerForm((f) => ({ ...f, event: e.target.value }))}
            >
              <option value="PURCHASE">PURCHASE</option>
              <option value="REGISTRATION">REGISTRATION</option>
              <option value="BIRTHDAY">BIRTHDAY</option>
              <option value="FIRST_ORDER">FIRST_ORDER</option>
            </select>
          </div>

          {showOrderAmount && (
            <div className="form-group">
              <label>Order Amount</label>
              <input
                type="number"
                className="form-control"
                placeholder="Enter order amount"
                value={triggerForm.orderAmount}
                min="0"
                step="0.01"
                onChange={(e) => setTriggerForm((f) => ({ ...f, orderAmount: e.target.value }))}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={triggering}>
            <Zap size={15} />
            {triggering ? 'Triggering...' : 'Trigger Distribution'}
          </button>
        </form>

        {triggerResult && triggerResult.length > 0 && (
          <div style={{ marginTop: '24px' }}>
            <div className="section-title">Issued Coupons</div>
            {triggerResult.map((coupon, i) => (
              <div className="coupon-result-card" key={coupon.id || i}>
                <div className="coupon-result-code">{coupon.code}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '6px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <span>Type: {coupon.couponTypeName || coupon.couponType?.name || 'N/A'}</span>
                  <span>Expires: {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : 'N/A'}</span>
                  {coupon.discountValue && <span>Discount: {coupon.discountValue}</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {triggerResult && triggerResult.length === 0 && (
          <div style={{ marginTop: '16px', color: 'var(--text-muted)', fontSize: '13px' }}>
            No coupons were issued for this event.
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage
