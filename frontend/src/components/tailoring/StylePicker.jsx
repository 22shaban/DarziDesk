const STYLE_GROUPS = [
  {
    key: 'collar',
    label: 'Collar',
    garments: ['Shirt', 'Kurta', 'Sherwani'],
    options: [
      { id: 'Spread', label: 'Spread' },
      { id: 'Mandarin', label: 'Mandarin' },
      { id: 'Cutaway', label: 'Cutaway' },
    ],
  },
  {
    key: 'lapel',
    label: 'Lapel',
    garments: ['Suit', 'Blazer'],
    options: [
      { id: 'Notch', label: 'Notch' },
      { id: 'Peak', label: 'Peak' },
      { id: 'Shawl', label: 'Shawl' },
    ],
  },
  {
    key: 'cuff',
    label: 'Cuff',
    garments: ['Shirt', 'Suit'],
    options: [
      { id: 'Barrel', label: 'Barrel' },
      { id: 'French', label: 'French' },
    ],
  },
  {
    key: 'vent',
    label: 'Vent',
    garments: ['Suit', 'Blazer', 'Sherwani'],
    options: [
      { id: 'Single', label: 'Single' },
      { id: 'Double', label: 'Double' },
      { id: 'No Vent', label: 'No Vent' },
    ],
  },
]

function StyleMiniSvg({ groupKey, optionId }) {
  if (groupKey === 'collar') {
    if (optionId === 'Mandarin') {
      return (
        <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
          <path d="M5 14V6h18v8c-4 2-14 2-18 0z" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )
    }
    if (optionId === 'Cutaway') {
      return (
        <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
          <path d="M4 5l10 6 10-6M4 5l-2 9 12-3 12 3-2-9" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      )
    }
    return (
      <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
        <path d="M6 4l8 7 8-7M6 4L4 15l10-4 10 4-2-11" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    )
  }

  if (groupKey === 'lapel') {
    if (optionId === 'Peak') {
      return (
        <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
          <path d="M7 3l7 14 7-14M7 3L3 9l4 1-2 6 9 1M21 3l4 6-4 1 2 6-9 1" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    }
    if (optionId === 'Shawl') {
      return (
        <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
          <path d="M8 3c-2 6 2 11 6 14 4-3 8-8 6-14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    }
    return (
      <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
        <path d="M8 3l6 14 6-14M8 3L4 8l3 2-2 5 9 2M20 3l4 5-3 2 2 5-9 2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    )
  }

  if (groupKey === 'cuff') {
    if (optionId === 'French') {
      return (
        <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
          <rect x="4" y="4" width="20" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M4 10h20" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2 2" />
          <circle cx="14" cy="13" r="1.4" fill="currentColor" />
        </svg>
      )
    }
    return (
      <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
        <rect x="5" y="5" width="18" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="19" cy="10" r="1.3" fill="currentColor" />
      </svg>
    )
  }

  // Vent
  if (optionId === 'Double') {
    return (
      <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
        <path d="M5 3h18v14H5V3zM9 11v6M19 11v6" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    )
  }
  if (optionId === 'No Vent') {
    return (
      <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
        <path d="M5 3h18v14H5V3z" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 28 20" fill="none" className="w-6 h-4 shrink-0" aria-hidden="true">
      <path d="M5 3h18v14H5V3zM14 11v6" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function StylePicker({ garmentType, value = {}, onChange }) {
  const groups = STYLE_GROUPS.filter((g) => g.garments.includes(garmentType))
  if (groups.length === 0) return null

  const toggle = (groupKey, optionId) => {
    const next = { ...value }
    if (next[groupKey] === optionId) {
      delete next[groupKey]
    } else {
      next[groupKey] = optionId
    }
    onChange(next)
  }

  return (
    <div className="space-y-2 pt-1 border-t border-[var(--dd-border-soft)]">
      <div className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[var(--dd-muted)]">
        Bespoke Style Specs
      </div>
      <div className="space-y-2">
        {groups.map((group) => (
          <div key={group.key} className="space-y-1">
            <div className="text-[11px] font-semibold text-[var(--dd-muted)]">{group.label}</div>
            <div className="flex flex-wrap gap-1.5">
              {group.options.map((opt) => {
                const selected = value?.[group.key] === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggle(group.key, opt.id)}
                    aria-pressed={selected}
                    className={`h-8 px-2.5 rounded-[10px] border-[1.5px] inline-flex items-center gap-1.5 text-[11px] font-bold transition-colors ${
                      selected
                        ? 'bg-[var(--dd-butter)] text-[#18181B] border-[#18181B]'
                        : 'bg-[var(--dd-surface)] text-[var(--dd-ink)] border-[var(--dd-border)] hover:bg-[var(--dd-tint)]'
                    }`}
                  >
                    <StyleMiniSvg groupKey={group.key} optionId={opt.id} />
                    <span>{opt.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function StyleSpecBadges({ specs }) {
  if (!specs || typeof specs !== 'object' || Object.keys(specs).length === 0) return null
  return (
    <div className="flex flex-wrap gap-1 mt-1.5">
      {Object.entries(specs).map(([k, v]) => (
        <span
          key={k}
          className="px-2 py-0.5 rounded-full border-[1.25px] border-[#18181B] bg-[#FAF8F2] text-[#18181B] text-[10px] font-bold"
        >
          {v} {k.charAt(0).toUpperCase() + k.slice(1)}
        </span>
      ))}
    </div>
  )
}
