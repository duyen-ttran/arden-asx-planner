import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { convertToAud } from '@/lib/currency'
import type { DisplayCurrency } from '@/types/finance'
import type { Language } from '@/lib/i18n'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatMoney(
  audValue: number,
  currency: DisplayCurrency = 'AUD',
  fxRate = 1,
  options?: { compact?: boolean; decimals?: number; lang?: Language }
): string {
  const { compact = false, decimals = 0, lang = 'en' } = options || {}
  if (!Number.isFinite(audValue)) return currency === 'VND' ? '0 ₫' : '$0'

  if (currency === 'VND') {
    const safeRate = Number.isFinite(fxRate) && fxRate > 0 ? fxRate : 1
    const vnd = audValue * safeRate
    const abs = Math.abs(vnd)
    const sign = vnd < 0 ? '-' : ''
    if (compact) {
      if (lang === 'vi') {
        if (abs >= 1_000_000_000) {
          const val = (abs / 1_000_000_000).toFixed(abs >= 10_000_000_000 ? 1 : 2).replace(/\.?0+$/, '')
          return `${sign}${val} tỷ ₫`
        }
        if (abs >= 1_000_000) {
          return `${sign}${Math.round(abs / 1_000_000).toLocaleString('en-US')} triệu ₫`
        }
        if (abs >= 1_000) {
          return `${sign}${Math.round(abs / 1_000).toLocaleString('en-US')} nghìn ₫`
        }
        return `${Math.round(vnd).toLocaleString('en-US')} ₫`
      }
      if (abs >= 1_000_000_000) {
        const val = (abs / 1_000_000_000).toFixed(abs >= 10_000_000_000 ? 1 : 2).replace(/\.?0+$/, '')
        return `${sign}${val}B ₫`
      }
      if (abs >= 1_000_000) {
        const val = (abs / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')
        return `${sign}${val}M ₫`
      }
      if (abs >= 1_000) {
        return `${sign}${Math.round(abs / 1_000).toLocaleString('en-US')}k ₫`
      }
      return `${Math.round(vnd).toLocaleString('en-US')} ₫`
    }
    return `${Math.round(vnd).toLocaleString('en-US')} ₫`
  }

  if (compact) {
    const abs = Math.abs(audValue)
    if (abs >= 1_000_000) {
      return `${audValue < 0 ? '-' : ''}$${(abs / 1_000_000).toFixed(abs >= 10_000_000 ? 1 : 2)}M`
    }
    if (abs >= 1_000) {
      const k = abs / 1_000
      const formatted = k >= 100 || Math.abs(k - Math.round(k)) < 0.05 ? Math.round(k).toString() : k.toFixed(1)
      return `${audValue < 0 ? '-' : ''}$${formatted}k`
    }
  }
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(audValue)
}

export function formatAssetPrice(
  nativePrice: number,
  nativeCurrency: string,
  displayCurrency: DisplayCurrency,
  audToVnd: number,
  audToUsd: number,
  options?: { decimals?: number; lang?: Language }
): string {
  const audVal = convertToAud(nativePrice, nativeCurrency, audToVnd, audToUsd)
  return formatMoney(audVal, displayCurrency, audToVnd, options)
}

export function formatNativePrice(price: number, nativeCurrency: string): string {
  if (!Number.isFinite(price)) return '—'
  const cur = nativeCurrency.toUpperCase()
  if (cur === 'VND') {
    return `${Math.round(price).toLocaleString('en-US')} ₫`
  }
  if (cur === 'USD') {
    return `US$${price.toFixed(2)}`
  }
  return `A$${price.toFixed(2)}`
}

export function formatAud(value: number, options?: { compact?: boolean; decimals?: number }): string {
  return formatMoney(value, 'AUD', 1, options)
}

export function formatPct(value: number | null | undefined, options?: { signed?: boolean; decimals?: number }): string {
  if (value == null || !Number.isFinite(value)) return '—'
  const { signed = false, decimals = 2 } = options || {}
  const prefix = signed && value > 0 ? '+' : ''
  return `${prefix}${value.toFixed(decimals)}%`
}
