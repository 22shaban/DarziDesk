import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react'

export function TableSkeleton({ rows = 6, cols = 6 }) {
  return (
    <div className="w-full">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="h-9 px-3 border-b border-[var(--dd-border)] flex items-center gap-3 animate-pulse"
        >
          {Array.from({ length: cols }).map((__, cIdx) => (
            <div
              key={cIdx}
              className={`h-3 rounded-[2px] bg-[var(--dd-border)] ${
                cIdx === 0 ? 'w-20' : cIdx === 1 ? 'flex-1 max-w-[180px]' : 'flex-1 max-w-[100px]'
              }`}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Adjust your filters or create a new record to get started.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="py-12 px-6 text-center flex flex-col items-center justify-center">
      <div className="w-9 h-9 rounded-[3px] border border-[var(--dd-border)] bg-[var(--dd-canvas)] flex items-center justify-center text-[var(--dd-muted)] mb-3">
        <Icon className="w-4 h-4" strokeWidth={1.75} />
      </div>
      <div className="text-[13px] font-semibold text-[var(--dd-ink)]">{title}</div>
      <p className="text-[12px] text-[var(--dd-muted)] mt-1 max-w-sm">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="dd-btn-primary mt-4 h-8 px-3.5 inline-flex items-center gap-1.5"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

export function ErrorState({
  message = 'Unable to load records. Check your connection or backend status.',
  onRetry,
}) {
  return (
    <div className="py-10 px-6 text-center flex flex-col items-center justify-center">
      <div className="w-9 h-9 rounded-[3px] border border-rose-500/30 bg-rose-500/10 flex items-center justify-center text-rose-500 mb-3">
        <AlertTriangle className="w-4 h-4" strokeWidth={1.75} />
      </div>
      <div className="text-[13px] font-semibold text-[var(--dd-ink)]">Failed to load data</div>
      <p className="text-[12px] text-[var(--dd-muted)] mt-1 max-w-md">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="dd-btn-outline mt-4 h-8 px-3.5 inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      )}
    </div>
  )
}

export function LoadingButton({ loading, children, className = '', disabled, ...props }) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-1.5 ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
      {children}
    </button>
  )
}
