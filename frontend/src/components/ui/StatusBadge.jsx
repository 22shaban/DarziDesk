const STATUS_STYLES = {
  New: {
    pill: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30',
    dot: 'bg-sky-400',
  },
  Measurements: {
    pill: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/30',
    dot: 'bg-sky-400',
  },
  Cutting: {
    pill: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  Stitching: {
    pill: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  'Quality Check': {
    pill: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30',
    dot: 'bg-violet-400',
  },
  Ready: {
    pill: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  Delivered: {
    pill: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/25',
    dot: 'bg-slate-400',
  },
  Active: {
    pill: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  Inactive: {
    pill: 'bg-slate-500/10 text-slate-600 dark:text-slate-400 border-slate-500/25',
    dot: 'bg-slate-400',
  },
  'In Stock': {
    pill: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-500',
  },
  'Low Stock': {
    pill: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30',
    dot: 'bg-rose-500',
  },
}

const DEFAULT_STYLE = {
  pill: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/25',
  dot: 'bg-zinc-400',
}

export function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || DEFAULT_STYLE
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-[10px] font-semibold uppercase tracking-[0.08em] border whitespace-nowrap ${style.pill} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      <span>{status}</span>
    </span>
  )
}
