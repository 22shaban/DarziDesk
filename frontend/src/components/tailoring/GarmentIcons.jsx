const GARMENT_PASTEL = {
  Shirt: 'bg-[#B5CBF9]',
  Suit: 'bg-[#D4B5F9]',
  Blazer: 'bg-[#F5B8A8]',
  Kurta: 'bg-[#F6E266]',
  Sherwani: 'bg-[#F5B8A8]',
  Trouser: 'bg-[#B7E4C7]',
  Waistcoat: 'bg-[#F6E266]',
}

export function ShirtIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M8.5 3.5L12 6l3.5-2.5L20 6l1.5 4.5-3 1.2V20.5H5.5V11.7l-3-1.2L4 6l4.5-2.5z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M12 6v14.5M9.5 3.8L12 7.5l2.5-3.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

export function SuitIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 3.5l4 4.5 4-4.5 4 2.5 1.5 6.5-2.5.8V21H5V13.3l-2.5-.8L4 6l4-2.5z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8 3.5L10.5 11 12 8l1.5 3L16 3.5M12 8v13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BlazerIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M8.5 3.5L12 8.5l3.5-5L20 6l1.5 6-2.5 1v7.5H5V13l-2.5-1L4 6l4.5-2.5z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M12 8.5v12M8.5 3.5L10 10l2-1.5L14 10l1.5-6.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="14" cy="14" r="0.8" fill="currentColor" />
      <circle cx="14" cy="17" r="0.8" fill="currentColor" />
    </svg>
  )
}

export function KurtaIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M9 3.5h6L19.5 6 21 11l-2.5 1v9H5.5v-9L3 11l1.5-5L9 3.5z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M10 3.5c0 1.4 4 1.4 4 0M12 5v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M5.5 17.5v3.5M18.5 17.5v3.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function SherwaniIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M9 3h6l4.5 2.8L21 11l-2.5 1v9.5h-13V12L3 11l1.5-5.2L9 3z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M9.5 3v2h5V3M12 5v16.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="8.5" r="0.7" fill="currentColor" />
      <circle cx="12" cy="11.5" r="0.7" fill="currentColor" />
      <circle cx="12" cy="14.5" r="0.7" fill="currentColor" />
    </svg>
  )
}

export function TrouserIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6.5 3.5h11l1 17.5h-4.5L12 10.5 10 21H5.5l1-17.5z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M6.5 6.5h11M12 3.5v3" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

export function WaistcoatIcon({ className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M8.5 3.5L12 9l3.5-5.5L18.5 5l-1 6.5 1 9-6.5-1.5-6.5 1.5 1-9-1-6.5 3-1.5z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M12 9v10" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}

const ICON_MAP = {
  Shirt: ShirtIcon,
  Suit: SuitIcon,
  Blazer: BlazerIcon,
  Kurta: KurtaIcon,
  Sherwani: SherwaniIcon,
  Trouser: TrouserIcon,
  Waistcoat: WaistcoatIcon,
}

export function GarmentIcon({ type, className = 'w-4 h-4' }) {
  const Icon = ICON_MAP[type] || ShirtIcon
  return <Icon className={className} />
}

export function GarmentChip({ type, className = '' }) {
  const bg = GARMENT_PASTEL[type] || 'bg-[#F4F1EA]'
  return (
    <span
      style={{ border: 'var(--badge-border)' }}
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[8px] text-[#18181B] text-[11px] font-bold whitespace-nowrap ${bg} ${className}`}
    >
      <GarmentIcon type={type} className="w-3.5 h-3.5 shrink-0" />
      <span>{type}</span>
    </span>
  )
}
