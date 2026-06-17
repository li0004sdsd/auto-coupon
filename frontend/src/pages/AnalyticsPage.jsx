import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer
} from 'recharts'
import { Ticket, CheckCircle, TrendingUp, DollarSign } from 'lucide-react'
import api from '../services/api'

const PIE_COLORS = {
  ACTIVE: '#6366f1',
  USED: '#22c55e',
  EXPIRED: '#64748b'
}

function AnalyticsPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const res = await api.analytics.get()
      setData(res.data)
    } catch {
      toast.error('Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div>
        <div className="page-header">
          <div>
            <div className="page-title">Analytics</div>
            <div className="page-subtitle">Coupon distribution performance insights</div>
          </div>
        </div>
        <div className="loading-container">
          <div className="spinner" />
          Loading analytics...
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div>
        <div className="page-header">
          <div className="page-title">Analytics</div>
        </div>
        <div className="empty-state">No analytics data available</div>
      </div>
    )
  }

  const totalIssued = data.totalIssued ?? 0
  const totalUsed = data.totalUsed ?? 0
  const redemptionRate = data.redemptionRate != null
    ? (data.redemptionRate * 100).toFixed(1)
    : totalIssued > 0
      ? ((totalUsed / totalIssued) * 100).toFixed(1)
      : '0.0'
  const totalRevenueSaved = data.totalRevenueSaved ?? data.totalDiscountAmount ?? 0

  const kpis = [
    { label: 'Total Issued', value: totalIssued, icon: Ticket, color: '#6366f1' },
    { label: 'Total Used', value: totalUsed, icon: CheckCircle, color: '#22c55e' },
    { label: 'Redemption Rate', value: `${redemptionRate}%`, icon: TrendingUp, color: '#f59e0b' },
    { label: 'Revenue Saved', value: `¥${Number(totalRevenueSaved).toFixed(2)}`, icon: DollarSign, color: '#06b6d4' }
  ]

  const ruleStats = data.ruleAnalytics || data.ruleStats || data.rules || []
  const barData = ruleStats.map((r) => ({
    name: r.ruleName || r.name || 'Unknown',
    Issued: r.issuedCount ?? r.issued ?? r.totalIssued ?? 0,
    Used: r.usedCount ?? r.used ?? r.totalUsed ?? 0
  }))

  const statusDist = data.statusDistribution || {}
  const allCoupons = data.totalIssued ?? 0
  const usedCoupons = data.totalUsed ?? 0
  const activeCoupons = statusDist.ACTIVE ?? statusDist.active ?? (allCoupons - usedCoupons)
  const expiredCoupons = statusDist.EXPIRED ?? statusDist.expired ?? 0
  const pieData = [
    { name: 'ACTIVE', value: activeCoupons },
    { name: 'USED', value: usedCoupons },
    { name: 'EXPIRED', value: expiredCoupons }
  ].filter((d) => d.value > 0)

  const sortedRules = [...ruleStats]
    .map((r) => {
      const issued = r.issuedCount ?? r.issued ?? r.totalIssued ?? 0
      const used = r.usedCount ?? r.used ?? r.totalUsed ?? 0
      const rate = issued > 0 ? ((used / issued) * 100).toFixed(1) : '0.0'
      return { name: r.ruleName || r.name || 'Unknown', issued, used, rate: parseFloat(rate) }
    })
    .sort((a, b) => b.rate - a.rate)

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Analytics</div>
          <div className="page-subtitle">Coupon distribution performance insights</div>
        </div>
      </div>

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

      <div className="chart-grid">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Issued vs Used by Rule</div>
          </div>
          {barData.length === 0 ? (
            <div className="empty-state" style={{ minHeight: '200px' }}>No rule data</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d3148" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={{ stroke: '#2d3148' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  axisLine={{ stroke: '#2d3148' }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#1a1d27',
                    border: '1px solid #2d3148',
                    borderRadius: '8px',
                    color: '#e2e8f0'
                  }}
                />
                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
                <Bar dataKey="Issued" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Used" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Coupon Status Distribution</div>
          </div>
          {pieData.length === 0 ? (
            <div className="empty-state" style={{ minHeight: '200px' }}>No status data</div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={PIE_COLORS[entry.name] || '#64748b'} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1a1d27',
                    border: '1px solid #2d3148',
                    borderRadius: '8px',
                    color: '#e2e8f0'
                  }}
                />
                <Legend
                  wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }}
                  formatter={(value) => (
                    <span style={{ color: PIE_COLORS[value] || '#94a3b8' }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '20px 20px 0' }}>
          <div className="card-title">Top Performing Rules</div>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', marginBottom: '16px' }}>
            Sorted by redemption rate
          </div>
        </div>
        {sortedRules.length === 0 ? (
          <div className="empty-state">No rule data available</div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Rule Name</th>
                  <th>Issued</th>
                  <th>Used</th>
                  <th>Redemption Rate</th>
                </tr>
              </thead>
              <tbody>
                {sortedRules.map((rule, idx) => (
                  <tr key={rule.name}>
                    <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                    <td style={{ fontWeight: 500 }}>{rule.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{rule.issued}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{rule.used}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="progress-bar-wrapper" style={{ width: '60px' }}>
                          <div
                            className="progress-bar-fill"
                            style={{
                              width: `${Math.min(100, rule.rate)}%`,
                              background: rule.rate >= 50 ? 'var(--success)' : 'var(--accent)'
                            }}
                          />
                        </div>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                          {rule.rate}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalyticsPage
