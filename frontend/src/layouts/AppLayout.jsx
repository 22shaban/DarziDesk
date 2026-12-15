import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TopNavbar from '../components/TopNavbar'

function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] dark:bg-[#09090B] text-zinc-900 dark:text-zinc-50">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
      />
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <TopNavbar />
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
        <footer className="no-print py-3.5 px-6 border-t border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-500">
          DarziDesk v2.0 · Local SQLite Command Center
        </footer>
      </div>
    </div>
  )
}

export default AppLayout
