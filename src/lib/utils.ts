import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAud(value: number, options?: { compact?: boolean; decimals?: number }): string {
  const { compact = false, decimals = 0 } = options || {}
  if (!Number.isFinite(value)) return '$0'
  if (compact) {
    const abs = Math.abs(value)
    if (abs >= 1_000_000) {
      return `${value < 0 ? '-' : ''}$${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 1 : 2)}M`
    }
    if (abs >= 1_000) {
      const k = abs / 1_000
      const formatted = k >= 100 || Math.abs(k - Math.round(k)) < 0.05 ? Math.round(k).toString() : k.toFixed(1)
      return `${value < 0 ? '-' : ''}$${formatted}k`
    }
  }
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatPct(value: number | null | undefined, options?: { signed?: boolean; decimals?: number }): string {
  if (value == null || !Number.isFinite(value)) return '—'
  const { signed = false, decimals = 2 } = options || {}
  const prefix = signed && value > 0 ? '+' : ''
  return `${prefix}${value.toFixed(decimals)}%`
}
