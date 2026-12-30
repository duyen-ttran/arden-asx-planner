import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NumberFieldProps {
  id: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step: number
  prefix?: string
  suffix?: string
  decimals?: number
  placeholder?: string
  emptyWhenZero?: boolean
  ariaLabel: string
  decrementLabel: string
  incrementLabel: string
  className?: string
}

function clamp(val: number, min?: number, max?: number): number {
  let out = val
  if (min !== undefined && out < min) out = min
  if (max !== undefined && out > max) out = max
  return out
}

function formatDisplay(val: number, decimals = 0): string {
  if (!Number.isFinite(val)) return '0'
  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals > 0 ? Math.min(decimals, 2) : 0,
    maximumFractionDigits: decimals,
  }).replace(/(\.\d*?[1-9])0+$/, '$1').replace(/\.0+$/, '')
}

function parseRaw(raw: string): number {
  const cleaned = raw.replace(/[,_\s]/g, '')
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return NaN
  return Number(cleaned)
}

export function NumberField({
  id,
  value,
  onChange,
  min,
  max,
  step,
  prefix,
  suffix,
  decimals = 0,
  placeholder,
  emptyWhenZero = false,
  ariaLabel,
  decrementLabel,
  incrementLabel,
  className,
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)

  const commitValue = (raw: string) => {
    if (emptyWhenZero && raw.trim() === '') {
      onChange(0)
      setDraft(null)
      return
    }
    const parsed = parseRaw(raw)
    if (Number.isFinite(parsed)) {
      const rounded = decimals > 0 ? Number(parsed.toFixed(decimals)) : Math.round(parsed)
      onChange(clamp(rounded, min, max))
    }
    setDraft(null)
  }

  const handleStep = (direction: -1 | 1) => {
    setDraft(null)
    if (emptyWhenZero && value === 0) {
      if (direction === 1) {
        const nextVal = min !== undefined && min > step ? min : step
        onChange(clamp(nextVal, min, max))
      }
      return
    }
    const base = Number.isFinite(value) ? value : 0
    const nextRaw = base + direction * step
    if (emptyWhenZero && direction === -1 && min !== undefined && nextRaw < min) {
      onChange(0)
      return
    }
    const rounded = decimals > 0 ? Number(nextRaw.toFixed(decimals)) : Math.round(nextRaw)
    onChange(clamp(rounded, min, max))
  }

  const canDecrement = emptyWhenZero ? value > 0 : min === undefined || value > min
  const canIncrement = max === undefined || value < max
  const displayValue =
    draft !== null
      ? draft
      : emptyWhenZero && value === 0
        ? ''
        : formatDisplay(value, decimals)

  return (
    <div
      className={cn(
        'flex h-10 w-full items-center overflow-hidden rounded-lg border border-input bg-card transition-shadow focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20',
        className
      )}
    >
      <button
        type="button"
        onClick={() => handleStep(-1)}
        disabled={!canDecrement}
        aria-label={decrementLabel}
        className="flex h-full w-10 shrink-0 cursor-pointer items-center justify-center border-r border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 px-2.5">
        {prefix && (
          <span className="shrink-0 select-none text-sm font-medium text-muted-foreground" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode={decimals > 0 ? 'decimal' : 'numeric'}
          aria-label={ariaLabel}
          placeholder={placeholder}
          value={displayValue}
          onFocus={(e) => {
            if (emptyWhenZero && value === 0) {
              setDraft('')
            } else {
              setDraft(
                Number.isFinite(value)
                  ? String(decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value))
                  : ''
              )
              requestAnimationFrame(() => e.target.select())
            }
          }}
          onChange={(e) => {
            const raw = e.target.value
            // Allow digits, optional single decimal point, commas, and spaces
            if (!/^[\d,.\s]*$/.test(raw)) return
            setDraft(raw)
            if (emptyWhenZero && raw.trim() === '') {
              onChange(0)
              return
            }
            const parsed = parseRaw(raw)
            if (Number.isFinite(parsed)) {
              const withinMin = min === undefined || parsed >= min
              const withinMax = max === undefined || parsed <= max
              if (withinMin && withinMax) {
                onChange(decimals > 0 ? Number(parsed.toFixed(decimals)) : Math.round(parsed))
              }
            }
          }}
          onBlur={(e) => commitValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp') {
              e.preventDefault()
              handleStep(1)
            } else if (e.key === 'ArrowDown') {
              e.preventDefault()
              handleStep(-1)
            } else if (e.key === 'Enter') {
              e.currentTarget.blur()
            } else if (e.key === 'Escape') {
              setDraft(null)
              e.currentTarget.blur()
            }
          }}
          className="w-full min-w-0 bg-transparent text-center text-sm font-semibold tabular-nums text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground/60"
        />
        {suffix && (
          <span className="shrink-0 select-none text-sm text-muted-foreground" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={() => handleStep(1)}
        disabled={!canIncrement}
        aria-label={incrementLabel}
        className="flex h-full w-10 shrink-0 cursor-pointer items-center justify-center border-l border-border text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}
