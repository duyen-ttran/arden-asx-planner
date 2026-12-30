import type { CurrencySettings } from '@/types/finance'

export const DEFAULT_AUD_TO_VND = 16870
export const DEFAULT_AUD_TO_USD = 0.6503

export const DEFAULT_CURRENCY_SETTINGS: CurrencySettings = {
  currency: 'AUD',
  fxMode: 'live',
  liveRate: DEFAULT_AUD_TO_VND,
  customRate: DEFAULT_AUD_TO_VND,
  audToUsdRate: DEFAULT_AUD_TO_USD,
  liveUpdatedAt: null,
}

export function getActiveFxRate(settings: CurrencySettings): number {
  if (settings.currency === 'AUD') return 1
  const raw = settings.fxMode === 'custom' ? settings.customRate : settings.liveRate
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_AUD_TO_VND
}

export function convertToAud(
  amount: number,
  fromCurrency: string,
  audToVnd: number,
  audToUsd: number
): number {
  if (!Number.isFinite(amount)) return 0
  const cur = fromCurrency.toUpperCase()
  if (cur === 'USD') {
    return amount / (Number.isFinite(audToUsd) && audToUsd > 0 ? audToUsd : DEFAULT_AUD_TO_USD)
  }
  if (cur === 'VND') {
    return amount / (Number.isFinite(audToVnd) && audToVnd > 0 ? audToVnd : DEFAULT_AUD_TO_VND)
  }
  return amount
}

export async function fetchLiveFxRates(): Promise<{
  vndRate: number
  usdRate: number
  updatedAt: string
}> {
  const resp = await fetch('https://open.er-api.com/v6/latest/AUD', {
    signal: AbortSignal.timeout(8000),
  })
  if (!resp.ok) {
    throw new Error(`Exchange rate request failed (${resp.status})`)
  }
  const json = (await resp.json()) as {
    result?: string
    time_last_update_utc?: string
    rates?: { VND?: number; USD?: number }
  }
  const vnd = json.rates?.VND
  const usd = json.rates?.USD
  if (json.result !== 'success' || typeof vnd !== 'number' || !Number.isFinite(vnd) || vnd <= 0) {
    throw new Error('Invalid AUD/VND exchange rate response')
  }
  return {
    vndRate: Math.round(vnd),
    usdRate: typeof usd === 'number' && Number.isFinite(usd) && usd > 0 ? usd : DEFAULT_AUD_TO_USD,
    updatedAt: json.time_last_update_utc || new Date().toISOString(),
  }
}

export async function fetchLiveAudVndRate(): Promise<{ rate: number; updatedAt: string }> {
  const res = await fetchLiveFxRates()
  return { rate: res.vndRate, updatedAt: res.updatedAt }
}
