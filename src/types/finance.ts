export type AssetType = 'ETF' | 'STOCK'
export type MarketExchange = 'ASX' | 'US' | 'HOSE'

export interface PricePoint {
  date: string
  ts: number
  close: number
  adjClose: number
}

export interface DividendEvent {
  date: string
  amount: number
}

export interface CagrMap {
  '1y': number | null
  '3y': number | null
  '5y': number | null
  '10y': number | null
  max: number | null
}

export interface AsxAsset {
  ticker: string
  symbol: string
  market?: MarketExchange
  name: string
  shortName: string
  assetType: AssetType
  category: string
  provider: string
  description: string
  currency: string
  price: number
  changePercent: number
  mer: number
  dividendYield: number
  trailingAnnualDividend: number
  volatility: number | null
  maxDrawdown: number
  cagr: CagrMap
  priceCagr5y: number | null
  historySpanYears: number
  firstDate: string | null
  lastDate: string | null
  history: PricePoint[]
  recentDividends: DividendEvent[]
  isLive: boolean
  fetchedAt?: string
}

export interface AsxSearchResult {
  ticker: string
  symbol: string
  market?: MarketExchange
  name: string
  assetType: AssetType
  exchange: string
}

export type ContributionFrequency = 'weekly' | 'fortnightly' | 'monthly' | 'quarterly' | 'annually'
export type ReturnHorizon = '1y' | '3y' | '5y' | '10y' | 'max'
export type PlannerMode = 'etf' | 'custom'
export type HorizonMode = 'duration' | 'dates'
export type DisplayCurrency = 'AUD' | 'VND'
export type FxRateMode = 'live' | 'custom'

export interface CurrencySettings {
  currency: DisplayCurrency
  fxMode: FxRateMode
  liveRate: number
  customRate: number
  audToUsdRate: number
  liveUpdatedAt: string | null
}

export interface ProjectionParams {
  initialAmount: number
  contributionAmount: number
  frequency: ContributionFrequency
  years: number
  horizonMode?: HorizonMode
  startDate?: string // YYYY-MM-DD
  endDate?: string // YYYY-MM-DD
  annualReturnPct: number // nominal total return % p.a. (before fee drag)
  dividendYieldPct: number // portion of return coming from distributions
  merFeePct: number // annual management fee drag % p.a.
  inflationPct: number // annual inflation % for real purchasing power
  annualStepUpPct: number // annual % increase in regular contribution
  reinvestDividends: boolean // DRP enabled
}

export interface YearlyProjectionRow {
  year: number
  calendarYear: number
  dateLabel: string
  isoDate: string
  startingBalance: number
  yearContribution: number
  totalContributed: number
  yearGrowth: number
  totalGrowth: number
  yearDividends: number
  cumulativeDividends: number
  yearFees: number
  cumulativeFees: number
  endingBalance: number
  realBalance: number
  multiple: number
}

export interface ProjectionSummary {
  rows: YearlyProjectionRow[]
  finalBalance: number
  realFinalBalance: number
  totalContributed: number
  totalGrowth: number
  totalDividends: number
  totalFees: number
  finalYearDividends: number
  monthlyPassiveIncome: number
  effectiveAnnualReturnPct: number
  growthMultiple: number
  gainPercentage: number
  exactYears: number
  startDateIso: string
  endDateIso: string
  startDateLabel: string
  endDateLabel: string
}

export interface SavedPlan {
  id: string
  name: string
  createdAt: string
  mode: PlannerMode
  ticker?: string
  assetName?: string
  horizon?: ReturnHorizon
  params: ProjectionParams
  finalBalance: number
  realFinalBalance: number
  totalContributed: number
  totalGrowth: number
}

export interface InvestmentHolding {
  id: string
  date: string // Purchase date YYYY-MM-DD
  ticker: string
  assetName: string
  market: MarketExchange
  units: number
  buyPrice: number // Purchase price per unit in nativeCurrency
  nativeCurrency: 'AUD' | 'USD' | 'VND'
  fee: number // Brokerage fee in nativeCurrency
  broker: string
  note?: string
}
