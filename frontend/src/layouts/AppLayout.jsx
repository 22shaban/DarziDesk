import { Outlet } from 'react-router-dom'
import TopNavbar from '../components/TopNavbar'

function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--dd-canvas)] text-[var(--dd-ink)]">
      <TopNavbar />
      <main className="flex-1 w-full max-w-[1440px] mx-auto px-8 py-8">
        <Outlet />
      </main>
      <footer className="no-print py-4 px-8 border-t border-[var(--dd-border)] flex items-center justify-between max-w-[1440px] w-full mx-auto text-[10px] uppercase tracking-[0.16em] text-[var(--dd-muted)]">
        <span>DarziDesk // 02</span>
        <span>Local SQLite Atelier Workspace</span>
      </footer>
    </div>
  )
}

export default AppLayout
