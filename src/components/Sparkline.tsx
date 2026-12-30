import type { PricePoint } from '@/types/finance'

interface SparklineProps {
  history: PricePoint[]
  positive?: boolean
  width?: number
  height?: number
}

export function Sparkline({ history, positive, width = 88, height = 28 }: SparklineProps) {
  if (!history || history.length < 2) {
    return <div style={{ width, height }} className="flex items-center text-[10px] text-muted-foreground">—</div>
  }

  // Take up to last 60 monthly points (~5Y)
  const pts = history.length > 60 ? history.slice(-60) : history
  const values = pts.map((p) => p.adjClose)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1

  const isUp = positive ?? values[values.length - 1] >= values[0]
  const stroke = isUp ? 'var(--gain)' : 'var(--loss)'

  const pad = 2
  const innerW = width - pad * 2
  const innerH = height - pad * 2

  const coords = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * innerW
    const y = pad + innerH - ((v - min) / range) * innerH
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })

  const d = `M ${coords.join(' L ')}`
  const fillD = `${d} L ${(pad + innerW).toFixed(1)},${height} L ${pad},${height} Z`
  const gradId = `spark-${isUp ? 'up' : 'dn'}-${Math.round(values[0] * 100)}`

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible shrink-0">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.18" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fillD} fill={`url(#${gradId})`} />
      <path d={d} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
