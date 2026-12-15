import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import TopNavbar from '../components/TopNavbar'

function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="min-h-screen flex bg-[#F7E4E8] dark:bg-[#141F19] text-[#203228] dark:text-[#F7E4E8]">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
      />
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <TopNavbar />
        <main className="flex-1 p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
        <footer className="no-print py-3.5 px-6 border-t border-[#355342]/20 dark:border-[#D7DDD9]/15 text-center text-[11px] uppercase tracking-widest opacity-60">
          DarziDesk v2.0 · Bespoke Atelier Command Center
        </footer>
      </div>
    </div>
  )
}

export default AppLayout
