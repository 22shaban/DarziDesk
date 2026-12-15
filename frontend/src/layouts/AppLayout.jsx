import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TopNavbar from '../components/TopNavbar'

function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="app-shell d-flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
      />
      <div className="app-content flex-grow-1">
        <TopNavbar />
        <main className="app-main">
          <Outlet />
        </main>
        <footer className="app-footer">
          DarziDesk v2.0 • Made with ❤️ for Tailors • Local Edition
        </footer>
      </div>
    </div>
  )
}

export default AppLayout
