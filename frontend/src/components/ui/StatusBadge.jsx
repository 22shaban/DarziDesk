const STATUS_STYLES = {
  New: {
    bg: 'bg-[#B5CBF9]',
    dot: 'bg-[#18181B]',
  },
  Measurements: {
    bg: 'bg-[#B5CBF9]',
    dot: 'bg-[#18181B]',
  },
  Cutting: {
    bg: 'bg-[#F6E266]',
    dot: 'bg-[#18181B]',
  },
  Stitching: {
    bg: 'bg-[#F5B8A8]',
    dot: 'bg-[#18181B]',
  },
  'Quality Check': {
    bg: 'bg-[#D4B5F9]',
    dot: 'bg-[#18181B]',
  },
  Ready: {
    bg: 'bg-[#B7E4C7]',
    dot: 'bg-[#18181B]',
  },
  Delivered: {
    bg: 'bg-[#F4F1EA]',
    dot: 'bg-[#6B6963]',
  },
  Active: {
    bg: 'bg-[#B7E4C7]',
    dot: 'bg-[#18181B]',
  },
  Inactive: {
    bg: 'bg-[#F4F1EA]',
    dot: 'bg-[#6B6963]',
  },
  'In Stock': {
    bg: 'bg-[#B7E4C7]',
    dot: 'bg-[#18181B]',
  },
  'Low Stock': {
    bg: 'bg-[#F5B8A8]',
    dot: 'bg-[#18181B]',
  },
}

const DEFAULT_STYLE = {
  bg: 'bg-[#F4F1EA]',
  dot: 'bg-[#18181B]',
}

export function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || DEFAULT_STYLE
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-[0.02em] border-[1.25px] border-[#18181B] text-[#18181B] whitespace-nowrap ${style.bg} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      <span>{status}</span>
    </span>
  )
}
