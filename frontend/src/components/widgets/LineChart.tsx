import { useRef } from 'react'

interface LineChartProps {
  label: string
  value: string | number
  unit?: string
  color?: string
}

const MAX_POINTS = 50

export function LineChart({ label, value, unit = '', color = '#6366f1' }: LineChartProps) {
  const historyRef = useRef<number[]>([])
  const num = parseFloat(String(value))
  if (!isNaN(num)) {
    historyRef.current = [...historyRef.current.slice(-(MAX_POINTS - 1)), num]
  }

  const history = historyRef.current
  const min = Math.min(...history, 0)
  const max = Math.max(...history, 1)
  const range = (max - min) || 1
  const W = 300, H = 80

  const points = history.map((v, i) => {
    const x = (i / (MAX_POINTS - 1)) * W
    const y = H - ((v - min) / range) * H
    return `${x},${y}`
  }).join(' ')

  const area = history.length > 1
    ? `M 0,${H} ${history.map((v, i) => `L ${(i / (MAX_POINTS - 1)) * W},${H - ((v - min) / range) * H}`).join(' ')} L ${W},${H} Z`
    : ''

  const gradId = `g-${label.replace(/\W/g, '')}`

  return (
    <div className="flex flex-col w-full h-full p-5 select-none">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-semibold tracking-tight leading-none">
              {isNaN(num) ? '--' : (num % 1 === 0 ? num : num.toFixed(1))}
            </span>
            <span className="text-xs text-muted-foreground">{unit}</span>
          </div>
        </div>
      </div>
      <div className="flex-1 mt-2">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full h-full">
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.2" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {area && <path d={area} fill={`url(#${gradId})`} />}
          {history.length > 1 && (
            <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
      </div>
    </div>
  )
}
