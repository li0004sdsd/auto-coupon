import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'
import PrivateRoute from './components/PrivateRoute'
import Layout from './components/Layout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import CouponTypesPage from './pages/CouponTypesPage'
import DistributionRulesPage from './pages/DistributionRulesPage'
import IssuedCouponsPage from './pages/IssuedCouponsPage'
import AnalyticsPage from './pages/AnalyticsPage'

function App() {
  const token = useAuthStore((s) => s.token)

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={token ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
        />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<PrivateRoute />}>
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/coupon-types" element={<CouponTypesPage />} />
            <Route path="/rules" element={<DistributionRulesPage />} />
            <Route path="/issued-coupons" element={<IssuedCouponsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
