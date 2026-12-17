import { useTheme } from '../../context/ThemeContext'

const BLUEPRINT_CONFIG = {
  Shirt: {
    silhouette: 'shirt',
    pins: [
      { num: 1, field: 'collar', altField: 'neck', label: 'Neck / Collar', px: 130, py: 42, lx: 196, ly: 32 },
      { num: 2, field: 'shoulder', label: 'Shoulder', px: 78, py: 58, lx: 42, ly: 42 },
      { num: 3, field: 'chest', label: 'Chest', px: 130, py: 102, lx: 204, ly: 96 },
      { num: 4, field: 'waist', label: 'Waist', px: 130, py: 148, lx: 204, ly: 148 },
      { num: 5, field: 'sleeve', label: 'Sleeve', px: 48, py: 118, lx: 38, ly: 146 },
      { num: 6, field: 'length', label: 'Length', px: 130, py: 214, lx: 200, ly: 218 },
    ],
  },
  Suit: {
    silhouette: 'jacket',
    pins: [
      { num: 1, field: 'shoulder', label: 'Shoulder', px: 76, py: 56, lx: 42, ly: 40 },
      { num: 2, field: 'chest', label: 'Chest', px: 130, py: 104, lx: 204, ly: 96 },
      { num: 3, field: 'waist', label: 'Waist', px: 130, py: 150, lx: 204, ly: 148 },
      { num: 4, field: 'hip', label: 'Hip', px: 130, py: 196, lx: 204, ly: 196 },
      { num: 5, field: 'sleeve', label: 'Sleeve', px: 46, py: 120, lx: 38, ly: 150 },
      { num: 6, field: 'length', label: 'Length', px: 130, py: 230, lx: 196, ly: 238 },
    ],
  },
  Kurta: {
    silhouette: 'kurta',
    pins: [
      { num: 1, field: 'collar', altField: 'neck', label: 'Collar', px: 130, py: 40, lx: 196, ly: 32 },
      { num: 2, field: 'shoulder', label: 'Shoulder', px: 78, py: 58, lx: 42, ly: 42 },
      { num: 3, field: 'chest', label: 'Chest', px: 130, py: 102, lx: 204, ly: 96 },
      { num: 4, field: 'waist', label: 'Waist', px: 130, py: 150, lx: 204, ly: 148 },
      { num: 5, field: 'sleeve', label: 'Sleeve', px: 48, py: 118, lx: 38, ly: 148 },
      { num: 6, field: 'length', label: 'Length', px: 130, py: 236, lx: 196, ly: 242 },
    ],
  },
  Trouser: {
    silhouette: 'trouser',
    pins: [
      { num: 1, field: 'waist', label: 'Waist', px: 130, py: 48, lx: 204, ly: 44 },
      { num: 2, field: 'hip', label: 'Hip', px: 130, py: 96, lx: 204, ly: 96 },
      { num: 3, field: 'length', label: 'Length', px: 162, py: 192, lx: 208, ly: 192 },
    ],
  },
}

function getConfig(garmentType) {
  if (garmentType === 'Blazer' || garmentType === 'Waistcoat') return BLUEPRINT_CONFIG.Suit
  if (garmentType === 'Sherwani') return BLUEPRINT_CONFIG.Kurta
  return BLUEPRINT_CONFIG[garmentType] || BLUEPRINT_CONFIG.Shirt
}

function SilhouetteSvg({ type }) {
  if (type === 'trouser') {
    return (
      <g stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinejoin="round">
        <path d="M84 40h92l10 198h-40l-16-112-16 112H74L84 40z" fill="var(--bg-surface)" />
        <path d="M84 58h92M130 40v18" strokeDasharray="3 2" strokeWidth="1.25" />
      </g>
    )
  }
  if (type === 'jacket') {
    return (
      <g stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinejoin="round">
        <path
          d="M96 36l34 48 34-48 26 16 18 74-24 8v104H76V134l-24-8 18-74 26-16z"
          fill="var(--bg-surface)"
        />
        <path d="M96 36l16 64 18-16 18 16 16-64M130 84v154" strokeWidth="1.4" />
        <circle cx="144" cy="146" r="2.2" fill="currentColor" />
        <circle cx="144" cy="176" r="2.2" fill="currentColor" />
      </g>
    )
  }
  if (type === 'kurta') {
    return (
      <g stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinejoin="round">
        <path
          d="M104 34h52l26 18 18 72-24 8v116H84V132l-24-8 18-72 26-18z"
          fill="var(--bg-surface)"
        />
        <path d="M114 34c0 12 32 12 32 0M130 46v70" strokeWidth="1.5" />
        <path d="M84 210v38M176 210v38" strokeDasharray="3 2" strokeWidth="1.25" />
      </g>
    )
  }
  return (
    <g stroke="currentColor" strokeWidth="1.75" fill="none" strokeLinejoin="round">
      <path
        d="M100 36l30 24 30-24 28 18 18 70-24 8v98H78v-98l-24-8 18-70 28-18z"
        fill="var(--bg-surface)"
      />
      <path d="M106 38l24 34 24-34M130 60v170" strokeWidth="1.4" />
    </g>
  )
}

export function MeasurementBlueprint({
  garmentType = 'Shirt',
  values = {},
  activeField = '',
  onSelectField,
}) {
  const { theme } = useTheme()
  const isStoqo = theme === 'stoqo'
  const isAmoled = theme === 'amoled'
  const config = getConfig(garmentType)

  const activePinFill = isStoqo ? '#8B5CF6' : '#F6E266'
  const activePinStroke = isStoqo ? '#7C3AED' : isAmoled ? '#FAFAFA' : '#18181B'
  const activePinText = isStoqo ? '#FFFFFF' : '#18181B'
  const idlePinFill = isAmoled ? '#0E0E10' : '#FFFFFF'
  const idlePinStroke = isAmoled ? '#FAFAFA' : isStoqo ? '#D1D5DB' : '#18181B'
  const idlePinText = isAmoled ? '#FAFAFA' : '#18181B'

  return (
    <div
      style={{ border: 'var(--border-width) solid var(--border-color)' }}
      className={`rounded-[14px] p-3 ${isStoqo ? 'bg-white' : 'bg-[var(--bg-subtle)]'}`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--dd-muted)]">
          Blueprint · {garmentType}
        </span>
        <span className="text-[10px] font-mono-num text-[var(--dd-muted)]">
          Click pin to focus
        </span>
      </div>

      <svg
        viewBox="-12 0 284 268"
        className="w-full max-w-[270px] mx-auto block text-[var(--dd-ink)] select-none"
        role="img"
        aria-label={`${garmentType} measurement blueprint`}
      >
        <SilhouetteSvg type={config.silhouette} />

        {config.pins.map((pin) => {
          const isActive =
            activeField &&
            (activeField === pin.field || (pin.altField && activeField === pin.altField))
          const val = values[pin.field] ?? (pin.altField ? values[pin.altField] : undefined)

          return (
            <g
              key={pin.num}
              onClick={() => onSelectField && onSelectField(pin.field)}
              onMouseEnter={() => onSelectField && onSelectField(pin.field)}
              className="cursor-pointer group"
            >
              <line
                x1={pin.px}
                y1={pin.py}
                x2={pin.lx}
                y2={pin.ly}
                stroke={isActive ? activePinStroke : isAmoled ? '#A1A1AA' : 'currentColor'}
                strokeWidth={isActive ? '1.6' : '1.1'}
                strokeDasharray="3 3"
                opacity={isActive ? 1 : 0.6}
              />

              <circle
                cx={pin.px}
                cy={pin.py}
                r={isActive ? 4 : 2.8}
                fill={isActive ? activePinFill : 'currentColor'}
                stroke={activePinStroke}
                strokeWidth="1.25"
              />

              <g
                transform={`translate(${pin.lx}, ${pin.ly}) scale(${isActive ? 1.18 : 1})`}
                style={{ transition: 'transform 140ms ease' }}
              >
                <circle
                  cx="0"
                  cy="0"
                  r="10"
                  fill={isActive ? activePinFill : idlePinFill}
                  stroke={isActive ? activePinStroke : idlePinStroke}
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="3.5"
                  textAnchor="middle"
                  fill={isActive ? activePinText : idlePinText}
                  fontSize="9.5"
                  fontWeight="800"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {pin.num}
                </text>
              </g>

              {val !== undefined && val !== '' && (
                <text
                  x={pin.lx > 130 ? pin.lx + 14 : pin.lx - 14}
                  y={pin.ly + 3.5}
                  textAnchor={pin.lx > 130 ? 'start' : 'end'}
                  fill="currentColor"
                  fontSize="9.5"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {val}&quot;
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
