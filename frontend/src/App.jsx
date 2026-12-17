import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { authStorage } from './api/client'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import AppLayout from './layouts/AppLayout'
import CustomersPage from './pages/CustomersPage'
import DashboardPage from './pages/DashboardPage'
import EmployeesPage from './pages/EmployeesPage'
import InventoryPage from './pages/InventoryPage'
import InvoicesPage from './pages/InvoicesPage'
import LoginPage from './pages/LoginPage'
import MeasurementsPage from './pages/MeasurementsPage'
import OrdersPage from './pages/OrdersPage'
import ReportsPage from './pages/ReportsPage'
import SettingsPage from './pages/SettingsPage'

function ProtectedRoute({ children }) {
  if (!authStorage.isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  return children
}

function AppRoutes() {
  const { theme } = useTheme()
  return (
    <>
      <Toaster
        theme={theme === 'amoled' ? 'dark' : 'light'}
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--dd-popover)',
            color: 'var(--dd-ink)',
            border: '1px solid var(--dd-border-strong)',
            borderRadius: '4px',
            fontSize: '12.5px',
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/measurements" element={<MeasurementsPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AppRoutes />
    </ThemeProvider>
  )
}

export default App
