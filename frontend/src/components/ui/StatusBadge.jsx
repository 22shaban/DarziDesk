const STATUS_TOKENS = {
  New: { bg: 'var(--badge-sky-bg)', color: 'var(--badge-sky-text)' },
  Measurements: { bg: 'var(--badge-sky-bg)', color: 'var(--badge-sky-text)' },
  Cutting: { bg: 'var(--badge-amber-bg)', color: 'var(--badge-amber-text)' },
  Stitching: { bg: 'var(--badge-coral-bg)', color: 'var(--badge-coral-text)' },
  'Quality Check': { bg: 'var(--badge-violet-bg)', color: 'var(--badge-violet-text)' },
  Ready: { bg: 'var(--badge-mint-bg)', color: 'var(--badge-mint-text)' },
  Delivered: { bg: 'var(--badge-neutral-bg)', color: 'var(--badge-neutral-text)' },
  Active: { bg: 'var(--badge-mint-bg)', color: 'var(--badge-mint-text)' },
  Inactive: { bg: 'var(--badge-neutral-bg)', color: 'var(--badge-neutral-text)' },
  'In Stock': { bg: 'var(--badge-mint-bg)', color: 'var(--badge-mint-text)' },
  'Low Stock': { bg: 'var(--badge-coral-bg)', color: 'var(--badge-coral-text)' },
}

const DEFAULT_TOKEN = { bg: 'var(--badge-neutral-bg)', color: 'var(--badge-neutral-text)' }

export function StatusBadge({ status, className = '' }) {
  const tok = STATUS_TOKENS[status] || DEFAULT_TOKEN
  return (
    <span
      style={{
        backgroundColor: tok.bg,
        color: tok.color,
        border: 'var(--badge-border)',
      }}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-[0.01em] whitespace-nowrap ${className}`}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: tok.color }}
      />
      <span>{status}</span>
    </span>
  )
}
