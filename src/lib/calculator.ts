import type {
  AsxAsset,
  ContributionFrequency,
  DisplayCurrency,
  ProjectionParams,
  ProjectionSummary,
  ReturnHorizon,
  YearlyProjectionRow,
} from '@/types/finance'
import type { Language } from '@/lib/i18n'

export const FREQUENCY_META: Record<
  ContributionFrequency,
  { label: string; shortLabel: string; periodsPerYear: number }
> = {
  weekly: { label: 'Weekly', shortLabel: '/wk', periodsPerYear: 52 },
  fortnightly: { label: 'Fortnightly', shortLabel: '/fn', periodsPerYear: 26 },
  monthly: { label: 'Monthly', shortLabel: '/mo', periodsPerYear: 12 },
  quarterly: { label: 'Quarterly', shortLabel: '/qtr', periodsPerYear: 4 },
  annually: { label: 'Annually', shortLabel: '/yr', periodsPerYear: 1 },
}

export const HORIZON_LABELS: Record<ReturnHorizon, string> = {
  '1y': '1Y',
  '3y': '3Y',
  '5y': '5Y',
  '10y': '10Y',
  max: 'MAX',
}

export function toIsoDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addYearsIso(isoDate: string, years: number): string {
  const base = parseIsoDate(isoDate)
  const next = new Date(base.getTime())
  next.setFullYear(next.getFullYear() + Math.round(years))
  return toIsoDate(next)
}

export function parseIsoDate(iso?: string): Date {
  if (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso)) {
    const [y, m, d] = iso.split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function formatShortDate(iso: string, lang: Language = 'en'): string {
  const d = parseIsoDate(iso)
  return d.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-AU', {
    month: 'short',
    year: 'numeric',
  })
}

export function resolveDateBounds(params: ProjectionParams): {
  startDate: Date
  endDate: Date
  exactYears: number
  isValidRange: boolean
} {
  const today = new Date()
  const defaultStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())

  if (params.horizonMode === 'dates' && params.startDate && params.endDate) {
    const startDate = parseIsoDate(params.startDate)
    const endDate = parseIsoDate(params.endDate)
    const diffDays = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    if (diffDays < 30) {
      const clampedEnd = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000)
      return { startDate, endDate: clampedEnd, exactYears: 30 / 365.25, isValidRange: false }
    }
    const maxDays = 50 * 365.25
    const safeDays = Math.min(diffDays, maxDays)
    const safeEnd = diffDays > maxDays ? new Date(startDate.getTime() + maxDays * 24 * 60 * 60 * 1000) : endDate
    return { startDate, endDate: safeEnd, exactYears: safeDays / 365.25, isValidRange: true }
  }

  const safeYears = Math.max(1, Math.min(50, Math.round(params.years)))
  const startDate = params.startDate ? parseIsoDate(params.startDate) : defaultStart
  const endDate = new Date(startDate.getTime())
  endDate.setFullYear(endDate.getFullYear() + safeYears)
  return { startDate, endDate, exactYears: safeYears, isValidRange: true }
}

/**
 * Resolve the best available historical annualized total return for an asset and horizon.
 * Falls back gracefully to the longest available period if requested horizon is null.
 */
export function resolveAssetCagr(
  asset: AsxAsset,
  preferred: ReturnHorizon
): { rate: number; usedHorizon: ReturnHorizon; fellBack: boolean } {
  const order: ReturnHorizon[] = [preferred, '10y', '5y', '3y', 'max', '1y']
  for (const h of order) {
    const val = asset.cagr[h]
    if (val != null && Number.isFinite(val)) {
      return { rate: val, usedHorizon: h, fellBack: h !== preferred }
    }
  }
  return { rate: 8.0, usedHorizon: preferred, fellBack: true }
}

/**
 * Weekly-tick compounding engine supporting:
 * - Exact Duration (years) OR explicit Start Date → End Date ranges (including partial years)
 * - Weekly / Fortnightly / Monthly / Quarterly / Annual contributions
 * - DRP on/off (with accurate dividend payout separation)
 * - MER management fee drag
 * - Annual contribution step-up (e.g., wage growth / inflation indexing)
 * - Real (inflation-adjusted) purchasing power calculation
 */
export function calculateProjection(params: ProjectionParams, lang: Language = 'en'): ProjectionSummary {
  const {
    initialAmount,
    contributionAmount,
    frequency,
    annualReturnPct,
    dividendYieldPct,
    merFeePct,
    inflationPct,
    annualStepUpPct,
    reinvestDividends,
  } = params

  const { startDate, endDate, exactYears } = resolveDateBounds(params)
  const periodsPerYear = FREQUENCY_META[frequency].periodsPerYear
  const totalReturnDec = annualReturnPct / 100
  const feeDec = Math.max(0, merFeePct) / 100
  const inflationDec = inflationPct / 100
  const stepUpDec = annualStepUpPct / 100
  const divYieldDec = Math.max(0, Math.min(0.25, dividendYieldPct / 100))

  const netTotalAnnual = totalReturnDec - feeDec
  const priceAnnual = reinvestDividends
    ? netTotalAnnual
    : Math.max(-0.5, totalReturnDec - divYieldDec - feeDec)

  const stepsPerYear = 52
  const totalSteps = Math.max(1, Math.round(exactYears * stepsPerYear))
  const stepCapitalRate = (1 + Math.max(-0.9, priceAnnual)) ** (1 / stepsPerYear) - 1
  const stepFeeRate = feeDec / stepsPerYear
  const stepDivRate = divYieldDec / stepsPerYear

  const rows: YearlyProjectionRow[] = []

  let balance = Math.max(0, initialAmount)
  let totalContributed = balance
  let cumulativeDividends = 0
  let cumulativeFees = 0
  let cumulativeCashDivsPaidOut = 0

  const startIso = toIsoDate(startDate)
  const endIso = toIsoDate(endDate)

  // Year 0 baseline row
  rows.push({
    year: 0,
    calendarYear: startDate.getFullYear(),
    dateLabel: formatShortDate(startIso, lang),
    isoDate: startIso,
    startingBalance: balance,
    yearContribution: balance,
    totalContributed: balance,
    yearGrowth: 0,
    totalGrowth: 0,
    yearDividends: 0,
    cumulativeDividends: 0,
    yearFees: 0,
    cumulativeFees: 0,
    endingBalance: balance,
    realBalance: balance,
    multiple: balance > 0 ? 1 : 0,
  })

  let stepIndex = 0
  let yearNum = 0
  while (stepIndex < totalSteps) {
    yearNum += 1
    const stepsThisPeriod = Math.min(stepsPerYear, totalSteps - stepIndex)
    const startBal = balance
    const yearStepFactor = (1 + stepUpDec) ** (yearNum - 1)
    const annualContribTarget = Math.max(0, contributionAmount) * periodsPerYear * yearStepFactor
    const contribPerTick = annualContribTarget / stepsPerYear

    let yearContrib = 0
    let yearDiv = 0
    let yearFee = 0

    for (let s = 0; s < stepsThisPeriod; s++) {
      balance += contribPerTick
      yearContrib += contribPerTick

      const tickDiv = balance * stepDivRate
      yearDiv += tickDiv

      const tickFee = balance * stepFeeRate
      yearFee += tickFee

      balance *= 1 + stepCapitalRate
      if (!reinvestDividends) {
        cumulativeCashDivsPaidOut += tickDiv
      }
      stepIndex += 1
    }

    totalContributed += yearContrib
    cumulativeDividends += yearDiv
    cumulativeFees += yearFee

    const endingBalance = balance
    const totalGrowth = endingBalance - totalContributed + (reinvestDividends ? 0 : cumulativeCashDivsPaidOut)
    const yearGrowth = endingBalance - startBal - yearContrib + (reinvestDividends ? 0 : yearDiv)

    const elapsedYears = stepIndex / stepsPerYear
    const rowDate =
      stepIndex >= totalSteps
        ? endDate
        : new Date(startDate.getTime() + elapsedYears * 365.25 * 24 * 60 * 60 * 1000)
    const rowIso = toIsoDate(rowDate)
    const realBalance = endingBalance / (1 + inflationDec) ** elapsedYears
    const multiple = totalContributed > 0 ? endingBalance / totalContributed : 0

    // Annualized dividend run-rate (scales partial final year cleanly)
    const displayYearDividends =
      stepsThisPeriod < stepsPerYear ? yearDiv * (stepsPerYear / stepsThisPeriod) : yearDiv

    rows.push({
      year: Number(elapsedYears.toFixed(1)),
      calendarYear: rowDate.getFullYear(),
      dateLabel: formatShortDate(rowIso, lang),
      isoDate: rowIso,
      startingBalance: startBal,
      yearContribution: yearContrib,
      totalContributed,
      yearGrowth: Number.isFinite(yearGrowth) ? yearGrowth : 0,
      totalGrowth: Number.isFinite(totalGrowth) ? totalGrowth : 0,
      yearDividends: displayYearDividends,
      cumulativeDividends,
      yearFees: yearFee,
      cumulativeFees,
      endingBalance,
      realBalance,
      multiple,
    })
  }

  const finalRow = rows[rows.length - 1]
  const finalBalance = finalRow.endingBalance
  const totalGrowth = finalBalance - totalContributed
  const finalYearDividends = finalRow.yearDividends
  const growthMultiple = totalContributed > 0 ? finalBalance / totalContributed : 0
  const gainPercentage = totalContributed > 0 ? (totalGrowth / totalContributed) * 100 : 0

  return {
    rows,
    finalBalance,
    realFinalBalance: finalRow.realBalance,
    totalContributed,
    totalGrowth,
    totalDividends: cumulativeDividends,
    totalFees: cumulativeFees,
    finalYearDividends,
    monthlyPassiveIncome: finalYearDividends / 12,
    effectiveAnnualReturnPct: priceAnnual * 100,
    growthMultiple,
    gainPercentage,
    exactYears: Number(exactYears.toFixed(2)),
    startDateIso: startIso,
    endDateIso: endIso,
    startDateLabel: formatShortDate(startIso, lang),
    endDateLabel: formatShortDate(endIso, lang),
  }
}

/**
 * Compute indexed historical growth of $10,000 over the specified number of years.
 */
export function buildHistoricalSeries(
  asset: AsxAsset,
  horizonYears: number | 'max',
  useTotalReturn: boolean,
  lang: Language = 'en'
): Array<{ date: string; label: string; value: number; rawPrice: number; growthPct: number }> {
  const history = asset.history
  if (!history.length) return []

  const endTs = history[history.length - 1].ts
  const cutoffTs =
    horizonYears === 'max' ? 0 : endTs - horizonYears * 365.25 * 24 * 3600 - 15 * 24 * 3600

  const sliced = history.filter((pt) => pt.ts >= cutoffTs)
  const pts = sliced.length >= 2 ? sliced : history
  const baseVal = useTotalReturn ? pts[0].adjClose : pts[0].close

  return pts.map((pt) => {
    const val = useTotalReturn ? pt.adjClose : pt.close
    const indexed = baseVal > 0 ? (val / baseVal) * 10000 : 10000
    const growthPct = baseVal > 0 ? (val / baseVal - 1) * 100 : 0
    const d = new Date(pt.date)
    const label = d.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-AU', {
      month: 'short',
      year: '2-digit',
    })
    return {
      date: pt.date,
      label,
      value: Number(indexed.toFixed(0)),
      rawPrice: pt.close,
      growthPct: Number(growthPct.toFixed(2)),
    }
  })
}

export function exportProjectionCsv(
  rows: YearlyProjectionRow[],
  filename: string,
  currency: DisplayCurrency = 'AUD',
  fxRate = 1
) {
  const mult = currency === 'VND' && Number.isFinite(fxRate) && fxRate > 0 ? fxRate : 1
  const dec = currency === 'VND' ? 0 : 2
  const fmt = (v: number) => (v * mult).toFixed(dec)
  const headers = [
    'Year',
    'Date',
    `Starting Balance (${currency})`,
    `Period Contribution (${currency})`,
    `Total Contributed (${currency})`,
    `Period Growth (${currency})`,
    `Cumulative Growth (${currency})`,
    `Estimated Annual Dividends (${currency})`,
    `Cumulative Dividends (${currency})`,
    `Estimated Fees (${currency})`,
    `Ending Balance (${currency})`,
    `Today's Value (${currency})`,
  ]
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        r.year,
        r.isoDate,
        fmt(r.startingBalance),
        fmt(r.yearContribution),
        fmt(r.totalContributed),
        fmt(r.yearGrowth),
        fmt(r.totalGrowth),
        fmt(r.yearDividends),
        fmt(r.cumulativeDividends),
        fmt(r.yearFees),
        fmt(r.endingBalance),
        fmt(r.realBalance),
      ].join(',')
    ),
  ]
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
