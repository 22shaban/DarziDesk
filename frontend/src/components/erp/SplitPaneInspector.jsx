import { X } from 'lucide-react'

export function SplitPaneInspector({ open, onClose, title, subtitle, headerActions, children }) {
  if (!open) return null
  return (
    <aside
      aria-label="Record Inspector"
      className="w-full lg:w-[440px] xl:w-[460px] shrink-0 dd-surface flex flex-col max-h-[calc(100vh-140px)] sticky top-14 overflow-hidden"
    >
      <div className="px-4 py-3 border-b-[1.5px] border-[var(--dd-border)] flex items-start justify-between gap-2 shrink-0 bg-[var(--dd-surface)]">
        <div className="min-w-0">
          <h2 className="text-[14.5px] font-bold tracking-tight truncate">{title}</h2>
          {subtitle && (
            <p className="text-[11.5px] font-medium text-[var(--dd-muted)] truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {headerActions}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="h-7 w-7 rounded-[8px] inline-flex items-center justify-center text-[var(--dd-muted)] hover:text-[var(--dd-ink)] hover:bg-[var(--dd-tint)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">{children}</div>
    </aside>
  )
}
