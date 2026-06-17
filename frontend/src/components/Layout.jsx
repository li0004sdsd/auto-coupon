import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Tag, Settings, Ticket, BarChart2, LogOut } from 'lucide-react'
import useAuthStore from '../store/authStore'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/coupon-types', icon: Tag, label: 'Coupon Types' },
  { to: '/rules', icon: Settings, label: 'Distribution Rules' },
  { to: '/issued-coupons', icon: Ticket, label: 'Issued Coupons' },
  { to: '/analytics', icon: BarChart2, label: 'Analytics' }
]

function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <aside style={{
        width: '240px',
        flexShrink: 0,
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '20px 20px 16px',
          borderBottom: '1px solid var(--border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Ticket size={18} color="#fff" />
            </div>
            <span style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)' }}>
              优惠券系统
            </span>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '12px 8px', overflowY: 'auto' }}>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 12px',
                borderRadius: 'var(--radius)',
                marginBottom: '2px',
                color: isActive ? '#fff' : 'var(--text-secondary)',
                background: isActive ? 'var(--accent)' : 'transparent',
                fontWeight: isActive ? 600 : 400,
                transition: 'background 0.15s, color 0.15s',
                fontSize: '14px'
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} color={isActive ? '#fff' : 'var(--text-muted)'} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div style={{
          padding: '12px',
          borderTop: '1px solid var(--border)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px',
            borderRadius: 'var(--radius)',
            background: 'var(--bg-card)'
          }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {user?.username || 'User'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {user?.role || 'Admin'}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="btn-icon"
              title="Logout"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{
          height: '56px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-card)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          flexShrink: 0
        }}>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Automatic Coupon Distribution System
          </span>
        </header>
        <main style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px'
        }}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
