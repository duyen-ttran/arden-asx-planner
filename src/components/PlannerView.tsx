import { useMemo, useState } from 'react'
import * as Popover from '@radix-ui/react-popover'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronsUpDown,
  Coins,
  Info,
  Loader2,
  Percent,
  Scale,
  Search,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import { cn, formatMoney, formatPct } from '@/lib/utils'
import {
  addYearsIso,
  calculateProjection,
  exportProjectionCsv,
  FREQUENCY_META,
  resolveAssetCagr,
  resolveDateBounds,
  toIsoDate,
} from '@/lib/calculator'
import type {
  AsxAsset,
  ContributionFrequency,
  CurrencySettings,
  HorizonMode,
  PlannerMode,
  ProjectionParams,
  ReturnHorizon,
} from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { NumberField } from '@/components/ui/number-field'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { TableHeaderCell } from '@/components/ui/data-grid'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { AssetCombobox } from '@/components/AssetCombobox'
import { AssetInsightsPanel } from '@/components/AssetInsightsPanel'
import { ASSET_INSIGHTS } from '@/data/assetInsights'

interface PlannerViewProps {
  assets: AsxAsset[]
  mode: PlannerMode
  onModeChange: (m: PlannerMode) => void
  selectedTicker: string
  onSelectTicker: (ticker: string) => void
  horizon: ReturnHorizon
  onHorizonChange: (h: ReturnHorizon) => void
  params: ProjectionParams
  onParamsChange: (patch: Partial<ProjectionParams>) => void
  onLoadRemoteTicker: (ticker: string) => Promise<AsxAsset | null>
  onOpenAssetDetail: (asset: AsxAsset) => void
  onSavePlan: () => void
  currencySettings: CurrencySettings
  onCurrencySettingsChange: (patch: Partial<CurrencySettings>) => void
  fxRate: number
  audToVnd: number
  audToUsd: number
  fxLoading: boolean
  onRefreshFxRate: () => void
  lang: Language
  t: Translations
}

const COMPARE_COLORS = ['var(--chart-3)', 'var(--chart-4)', '#7c3aed', '#0d9488']
const MAX_COMPARE_FUNDS = 4
const FREQUENCIES: ContributionFrequency[] = ['weekly', 'fortnightly', 'monthly', 'quarterly', 'annually']
const HORIZONS: ReturnHorizon[] = ['1y', '3y', '5y', '10y', 'max']
const QUICK_YEAR_OFFSETS = [5, 10, 15, 20, 30]
const CUSTOM_PRESETS = [
  { rate: 6.0, yield: 3.5 },
  { rate: 8.0, yield: 3.0 },
  { rate: 10.0, yield: 2.5 },
  { rate: 12.0, yield: 1.5 },
]

export function PlannerView({
  assets,
  mode,
  onModeChange,
  selectedTicker,
  onSelectTicker,
  horizon,
  onHorizonChange,
  params,
  onParamsChange,
  onLoadRemoteTicker,
  onOpenAssetDetail,
  onSavePlan,
  currencySettings,
  onCurrencySettingsChange,
  fxRate,
  audToVnd,
  audToUsd,
  fxLoading,
  onRefreshFxRate,
  lang,
  t,
}: PlannerViewProps) {
  const [showReal, setShowReal] = useState(false)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [activeChartTab, setActiveChartTab] = useState<'projection' | 'compare' | 'insights' | 'schedule'>('projection')
  const [compareTickers, setCompareTickers] = useState<string[]>([])
  const [compareMenuOpen, setCompareMenuOpen] = useState(false)
  const [compareQuery, setCompareQuery] = useState('')
  const [includeCashBench, setIncludeCashBench] = useState(false)
  const [savedFlash, setSavedFlash] = useState(false)

  const [todayIso] = useState(() => toIsoDate(new Date()))
  const horizonMode: HorizonMode = params.horizonMode || 'duration'
  const startIsoDefault = params.startDate || ''
  const endIsoDefault = params.endDate || ''

  const currency = currencySettings.currency
  const isVnd = currency === 'VND'
  const amountStep = isVnd ? 1_000_000 : 100
  const amountPrefix = isVnd ? undefined : '$'
  const amountSuffix = isVnd ? '₫' : undefined
  const yAxisWidth = isVnd ? 88 : 66
  const formattedFxRate = `${Math.round(fxRate).toLocaleString('en-US')} ₫`

  const fmt = (audVal: number, opts?: { compact?: boolean; decimals?: number }) =>
    formatMoney(audVal, currency, fxRate, { ...opts, lang })

  const toDisplayAmount = (audVal: number) =>
    isVnd ? Math.round(audVal * fxRate) : Math.round(audVal)

  const fromDisplayAmount = (displayVal: number) =>
    isVnd ? Math.max(0, displayVal / Math.max(1, fxRate)) : Math.max(0, displayVal)

  const selectedAsset = useMemo(
    () => (selectedTicker ? assets.find((a) => a.ticker === selectedTicker) ?? null : null),
    [assets, selectedTicker]
  )

  const resolved = useMemo(() => {
    if (!selectedAsset) return { rate: params.annualReturnPct, usedHorizon: horizon, fellBack: false }
    return resolveAssetCagr(selectedAsset, horizon)
  }, [selectedAsset, horizon, params.annualReturnPct])

  const activeParams: ProjectionParams = useMemo(() => {
    if (mode === 'etf' && selectedAsset) {
      return {
        ...params,
        annualReturnPct: resolved.rate,
        dividendYieldPct: selectedAsset.dividendYield,
        merFeePct: selectedAsset.mer,
      }
    }
    return params
  }, [mode, selectedAsset, params, resolved.rate])

  const dateBounds = useMemo(() => resolveDateBounds(activeParams), [activeParams])
  const hasValidHorizon =
    horizonMode === 'dates'
      ? Boolean(params.startDate && params.endDate && dateBounds.isValidRange)
      : params.years >= 1
  const hasContributionOrBalance = params.initialAmount > 0 || params.contributionAmount > 0
  const hasReturnBasis = mode === 'etf' ? Boolean(selectedAsset) : params.annualReturnPct > 0
  const hasPlanInput = hasReturnBasis && hasValidHorizon && hasContributionOrBalance
  const summary = useMemo(() => calculateProjection(activeParams, lang), [activeParams, lang])

  // Compare series calculation
  const compareData = useMemo(() => {
    const activeLabel =
      mode === 'etf' && selectedAsset
        ? selectedAsset.ticker
        : `${t.modeCustom} (${activeParams.annualReturnPct.toFixed(1)}%)`
    const seriesMeta: Array<{ key: string; label: string; rate: number; mer: number; color: string }> = [
      {
        key: 'active',
        label: activeLabel,
        rate: activeParams.annualReturnPct,
        mer: activeParams.merFeePct,
        color: 'var(--chart-1)',
      },
    ]

    const otherTickers = compareTickers
      .filter((tk) => mode !== 'etf' || tk !== selectedAsset?.ticker)
      .slice(0, MAX_COMPARE_FUNDS)
    otherTickers.forEach((ticker, idx) => {
      const asset = assets.find((a) => a.ticker === ticker)
      if (!asset) return
      const r = resolveAssetCagr(asset, horizon)
      seriesMeta.push({
        key: ticker,
        label: ticker,
        rate: r.rate,
        mer: asset.mer,
        color: COMPARE_COLORS[idx % COMPARE_COLORS.length],
      })
    })

    if (includeCashBench) {
      seriesMeta.push({
        key: 'cash',
        label: t.cashBenchLabel,
        rate: 4.5,
        mer: 0,
        color: 'var(--muted-foreground)',
      })
    }

    const projections = seriesMeta.map((meta) => {
      const asset = assets.find((a) => a.ticker === meta.key)
      const p = calculateProjection(
        {
          ...activeParams,
          annualReturnPct: meta.rate,
          dividendYieldPct: asset
            ? asset.dividendYield
            : meta.key === 'cash'
              ? 4.5
              : activeParams.dividendYieldPct,
          merFeePct: meta.mer,
        },
        lang
      )
      return { meta, summary: p }
    })

    const rows = summary.rows.map((base, i) => {
      const entry: Record<string, number | string> = {
        year: base.year,
        dateLabel: base.dateLabel,
        calendarYear: base.calendarYear,
        contributed: Math.round(base.totalContributed),
      }
      projections.forEach(({ meta, summary: s }) => {
        const pt = s.rows[i]
        if (pt) {
          entry[meta.key] = Math.round(showReal ? pt.realBalance : pt.endingBalance)
        }
      })
      return entry
    })

    return { seriesMeta, projections, rows }
  }, [assets, activeParams, compareTickers, horizon, includeCashBench, mode, selectedAsset, showReal, summary.rows, lang, t])

  const chartRows = useMemo(
    () =>
      summary.rows.map((r) => ({
        year: r.year,
        dateLabel: r.dateLabel,
        calendarYear: r.calendarYear,
        balance: Math.round(showReal ? r.realBalance : r.endingBalance),
        nominalBalance: Math.round(r.endingBalance),
        realBalance: Math.round(r.realBalance),
        contributed: Math.round(r.totalContributed),
        growth: Math.round(Math.max(0, r.totalGrowth)),
        dividends: Math.round(r.cumulativeDividends),
      })),
    [summary.rows, showReal]
  )

  const displayFinal = showReal ? summary.realFinalBalance : summary.finalBalance
  const displayGrowth = displayFinal - summary.totalContributed
  const contribShare =
    displayFinal > 0 ? Math.max(0, Math.min(100, (summary.totalContributed / displayFinal) * 100)) : 50
  const growthShare = Math.max(0, 100 - contribShare)
  const displayExactYears = Number.isInteger(summary.exactYears)
    ? String(summary.exactYears)
    : summary.exactYears.toFixed(1)

  const handleSave = () => {
    onSavePlan()
    setSavedFlash(true)
    setTimeout(() => setSavedFlash(false), 1800)
  }

  const activeCompareTickers = useMemo(
    () =>
      compareTickers
        .filter((tk) => mode !== 'etf' || tk !== selectedAsset?.ticker)
        .slice(0, MAX_COMPARE_FUNDS),
    [compareTickers, mode, selectedAsset]
  )

  const filteredCompareAssets = useMemo(() => {
    const q = compareQuery.trim().toLowerCase()
    return assets.filter((a) => {
      if (mode === 'etf' && a.ticker === selectedAsset?.ticker) return false
      if (!q) return true
      const market = (a.market || 'ASX').toLowerCase()
      return (
        a.ticker.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.provider.toLowerCase().includes(q) ||
        market.includes(q)
      )
    })
  }, [assets, compareQuery, mode, selectedAsset])

  const toggleCompareTicker = (ticker: string) => {
    setCompareTickers((prev) => {
      const cleaned = prev.filter((tk) => mode !== 'etf' || tk !== selectedAsset?.ticker)
      if (cleaned.includes(ticker)) {
        return cleaned.filter((tk) => tk !== ticker)
      }
      if (cleaned.length >= MAX_COMPARE_FUNDS) return cleaned
      return [...cleaned, ticker]
    })
  }

  const switchHorizonMode = (nextMode: HorizonMode) => {
    if (nextMode === 'dates') {
      onParamsChange({
        horizonMode: 'dates',
        startDate: params.startDate || '',
        endDate: params.endDate || '',
      })
    } else {
      const roundedYrs =
        params.startDate && params.endDate && dateBounds.isValidRange
          ? Math.max(1, Math.min(50, Math.round(summary.exactYears)))
          : params.years >= 1
            ? params.years
            : 0
      onParamsChange({ horizonMode: 'duration', years: roundedYrs })
    }
  }

  const freqInfo = FREQUENCY_META[params.frequency]

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[380px_minmax(0,1fr)] lg:items-start">
      {/* Left Column — ReUI Plan Parameters Card */}
      <Card className="space-y-5 p-5 lg:sticky lg:top-20">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            {t.planParametersTitle}
          </h2>
          <Badge variant="outline" className="text-xs font-medium tabular-nums">
            {isVnd ? 'VND (₫)' : 'AUD ($)'}
          </Badge>
        </div>

        {/* Calculation Basis */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">{t.calculationBasis}</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={t.basisTooltip}
                  className="cursor-help text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Info className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">{t.basisTooltip}</TooltipContent>
            </Tooltip>
          </div>
          <div
            role="group"
            aria-label={t.calculationBasis}
            className="grid grid-cols-2 rounded-lg bg-muted p-1"
          >
            <button
              id="mode-etf-btn"
              type="button"
              aria-pressed={mode === 'etf'}
              onClick={() => onModeChange('etf')}
              className={cn(
                'cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                mode === 'etf'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t.modeEtf}
            </button>
            <button
              id="mode-custom-btn"
              type="button"
              aria-pressed={mode === 'custom'}
              onClick={() => onModeChange('custom')}
              className={cn(
                'cursor-pointer rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                mode === 'custom'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t.modeCustom}
            </button>
          </div>
        </div>

        {/* Fund Selection or Custom Return Rate */}
        {mode === 'etf' ? (
          <div className="space-y-3">
            <AssetCombobox
              assets={assets}
              selectedTicker={selectedTicker}
              onSelect={(asset) => onSelectTicker(asset.ticker)}
              onLoadRemoteTicker={onLoadRemoteTicker}
              currency={currency}
              fxRate={audToVnd}
              audToUsd={audToUsd}
              lang={lang}
              t={t}
            />

            {selectedAsset ? (
              <>
                {/* Compact Fund Overview Card */}
                <div className="space-y-3 rounded-xl border border-border bg-muted/35 p-3.5">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold leading-snug text-foreground">
                        {selectedAsset.name}
                      </h3>
                      <Badge variant="outline" className="shrink-0 text-xs font-normal">
                        {selectedAsset.market || 'ASX'}
                      </Badge>
                    </div>
                    <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                      {ASSET_INSIGHTS[selectedAsset.ticker]?.summary[lang] || selectedAsset.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-border/70 pt-2.5 text-xs tabular-nums">
                    <div>
                      <div className="text-muted-foreground">{t.horizonLabels[resolved.usedHorizon]}</div>
                      <div
                        className={cn(
                          'mt-0.5 font-semibold',
                          resolved.rate >= 0 ? 'text-gain' : 'text-loss'
                        )}
                      >
                        {formatPct(resolved.rate, { signed: true, decimals: 1 })}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">{t.col1d}</div>
                      <div
                        className={cn(
                          'mt-0.5 font-semibold',
                          selectedAsset.changePercent >= 0 ? 'text-gain' : 'text-loss'
                        )}
                      >
                        {formatPct(selectedAsset.changePercent, { signed: true })}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">{t.yieldLabel}</div>
                      <div className="mt-0.5 font-semibold text-foreground">
                        {selectedAsset.dividendYield.toFixed(2)}%
                      </div>
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => onOpenAssetDetail(selectedAsset)}
                  >
                    {t.chartLink}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>

                {/* Historical Return Window */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-muted-foreground">{t.historicalWindow}</span>
                    <span className="text-xs font-medium tabular-nums text-gain">
                      {formatPct(resolved.rate, { signed: true, decimals: 2 })} {t.grossPa}
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label={t.historicalWindow}
                    className="grid grid-cols-2 gap-1.5 sm:grid-cols-3"
                  >
                    {HORIZONS.map((h) => {
                      const raw = selectedAsset.cagr[h]
                      const isActive = horizon === h
                      const available = raw != null
                      return (
                        <button
                          key={h}
                          type="button"
                          disabled={!available}
                          aria-pressed={isActive}
                          onClick={() => onHorizonChange(h)}
                          className={cn(
                            'flex cursor-pointer flex-col items-start rounded-lg border px-2.5 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                            isActive
                              ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                              : 'border-border bg-card text-foreground hover:bg-accent'
                          )}
                        >
                          <span className="text-xs font-medium">{t.horizonLabels[h]}</span>
                          <span
                            className={cn(
                              'mt-0.5 text-xs tabular-nums',
                              isActive ? 'text-primary-foreground/85' : 'text-muted-foreground'
                            )}
                          >
                            {available ? `${raw.toFixed(1)}%` : t.unavailableLabel}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {resolved.fellBack && (
                    <p className="text-xs text-muted-foreground">
                      {t.fallbackNote(
                        selectedAsset.ticker,
                        selectedAsset.historySpanYears,
                        t.horizonLabels[resolved.usedHorizon],
                        resolved.rate.toFixed(2)
                      )}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p className="text-xs text-muted-foreground">{t.plannerSelectFundHint}</p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="custom-return-input" className="block text-sm font-medium text-foreground">
                {t.expectedAnnualReturn}
              </label>
              <NumberField
                id="custom-return-input"
                value={params.annualReturnPct}
                onChange={(v) => onParamsChange({ annualReturnPct: v })}
                min={0}
                max={30}
                step={0.5}
                decimals={1}
                suffix="%"
                emptyWhenZero
                placeholder="0"
                ariaLabel={t.expectedAnnualReturn}
                decrementLabel={t.decreaseAmount(t.expectedAnnualReturn)}
                incrementLabel={t.increaseAmount(t.expectedAnnualReturn)}
              />
              <div className="grid grid-cols-4 gap-1.5">
                {CUSTOM_PRESETS.map((preset) => (
                  <button
                    key={preset.rate}
                    type="button"
                    aria-pressed={Math.abs(params.annualReturnPct - preset.rate) < 0.05}
                    onClick={() =>
                      onParamsChange({ annualReturnPct: preset.rate, dividendYieldPct: preset.yield })
                    }
                    className={cn(
                      'cursor-pointer rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors',
                      Math.abs(params.annualReturnPct - preset.rate) < 0.05
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground'
                    )}
                  >
                    {preset.rate}%
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="custom-yield-input" className="block text-sm font-medium text-foreground">
                {t.dividendYieldPortion}
              </label>
              <NumberField
                id="custom-yield-input"
                value={params.dividendYieldPct}
                onChange={(v) => onParamsChange({ dividendYieldPct: v })}
                min={0}
                max={15}
                step={0.1}
                decimals={1}
                suffix="%"
                emptyWhenZero
                placeholder="0"
                ariaLabel={t.dividendYieldPortion}
                decrementLabel={t.decreaseAmount(t.dividendYieldPortion)}
                incrementLabel={t.increaseAmount(t.dividendYieldPortion)}
              />
            </div>
          </div>
        )}

        {/* Inline Exchange Rate Panel (only when VND is active) */}
        {isVnd && (
          <div className="space-y-2.5 rounded-lg border border-border bg-muted/40 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-foreground">{t.exchangeRateTitle}</span>
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                1 AUD = {formattedFxRate}
              </span>
            </div>
            <div
              role="group"
              aria-label={t.exchangeRateTitle}
              className="grid grid-cols-2 rounded-lg bg-muted p-0.5"
            >
              <button
                type="button"
                aria-pressed={currencySettings.fxMode === 'live'}
                onClick={() => onCurrencySettingsChange({ fxMode: 'live' })}
                className={cn(
                  'cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors',
                  currencySettings.fxMode === 'live'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t.fxModeLive}
              </button>
              <button
                type="button"
                aria-pressed={currencySettings.fxMode === 'custom'}
                onClick={() => onCurrencySettingsChange({ fxMode: 'custom' })}
                className={cn(
                  'cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors',
                  currencySettings.fxMode === 'custom'
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t.fxModeCustom}
              </button>
            </div>
            {currencySettings.fxMode === 'live' ? (
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {currencySettings.liveUpdatedAt
                    ? t.fxLiveNote(formattedFxRate)
                    : t.fxFallbackNote(formattedFxRate)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={onRefreshFxRate}
                  disabled={fxLoading}
                  className="shrink-0"
                >
                  {fxLoading && <Loader2 className="animate-spin" aria-hidden="true" />}
                  {fxLoading ? t.fxRefreshing : t.fxRefreshBtn}
                </Button>
              </div>
            ) : (
              <NumberField
                id="planner-custom-fx-input"
                value={currencySettings.customRate}
                onChange={(val) => onCurrencySettingsChange({ customRate: val })}
                min={1}
                step={100}
                suffix="₫"
                ariaLabel={t.fxCustomLabel}
                decrementLabel={t.decreaseAmount(t.fxCustomLabel)}
                incrementLabel={t.increaseAmount(t.fxCustomLabel)}
              />
            )}
          </div>
        )}

        <Separator />

        {/* Core Investment Inputs — NumberField Steppers (No Sliders) */}
        <div className="space-y-4">
          {/* Starting Balance (unlimited) */}
          <div className="space-y-2">
            <label htmlFor="initial-amount-input" className="block text-sm font-medium text-foreground">
              {t.startingBalance}
            </label>
            <NumberField
              id="initial-amount-input"
              value={toDisplayAmount(params.initialAmount)}
              onChange={(val) => onParamsChange({ initialAmount: fromDisplayAmount(val) })}
              min={0}
              step={amountStep}
              prefix={amountPrefix}
              suffix={amountSuffix}
              emptyWhenZero
              placeholder={t.amountPlaceholder}
              ariaLabel={t.startingBalance}
              decrementLabel={t.decreaseAmount(t.startingBalance)}
              incrementLabel={t.increaseAmount(t.startingBalance)}
            />
          </div>

          {/* Regular Investment (unlimited) + Contribution Frequency */}
          <div className="space-y-2">
            <label htmlFor="contribution-input" className="block text-sm font-medium text-foreground">
              {t.regularInvestment}
            </label>
            <NumberField
              id="contribution-input"
              value={toDisplayAmount(params.contributionAmount)}
              onChange={(val) => onParamsChange({ contributionAmount: fromDisplayAmount(val) })}
              min={0}
              step={amountStep}
              prefix={amountPrefix}
              suffix={amountSuffix}
              emptyWhenZero
              placeholder={t.amountPlaceholder}
              ariaLabel={t.regularInvestment}
              decrementLabel={t.decreaseAmount(t.regularInvestment)}
              incrementLabel={t.increaseAmount(t.regularInvestment)}
            />
            <div
              role="group"
              aria-label={t.contributionFrequency}
              className="flex flex-wrap gap-1.5 pt-0.5"
            >
              {FREQUENCIES.map((freq) => (
                <button
                  key={freq}
                  type="button"
                  aria-pressed={params.frequency === freq}
                  onClick={() => onParamsChange({ frequency: freq })}
                  className={cn(
                    'cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                    params.frequency === freq
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                >
                  {t.freqShortBtn[freq]}
                </button>
              ))}
            </div>
            {params.contributionAmount > 0 && (
              <p className="text-xs text-muted-foreground tabular-nums">
                {t.perYearInvested(fmt(params.contributionAmount * freqInfo.periodsPerYear))}
              </p>
            )}
          </div>

          {/* Time Horizon — Duration (1 to 50 years) vs Date Range */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-foreground">{t.timeHorizon}</span>
              <div
                role="group"
                aria-label={t.timeHorizon}
                className="inline-flex rounded-lg bg-muted p-0.5"
              >
                <button
                  id="horizon-mode-duration"
                  type="button"
                  aria-pressed={horizonMode === 'duration'}
                  onClick={() => switchHorizonMode('duration')}
                  className={cn(
                    'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                    horizonMode === 'duration'
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t.horizonModeDuration}
                </button>
                <button
                  id="horizon-mode-dates"
                  type="button"
                  aria-pressed={horizonMode === 'dates'}
                  onClick={() => switchHorizonMode('dates')}
                  className={cn(
                    'cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                    horizonMode === 'dates'
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t.horizonModeDates}
                </button>
              </div>
            </div>

            {horizonMode === 'duration' ? (
              <div className="space-y-1.5">
                <label htmlFor="years-input" className="sr-only">
                  {t.yearsInputLabel}
                </label>
                <NumberField
                  id="years-input"
                  value={params.years}
                  onChange={(v) => onParamsChange({ years: v })}
                  min={1}
                  max={50}
                  step={1}
                  suffix={t.yearsWordPlural}
                  emptyWhenZero
                  placeholder={t.yearsPlaceholder}
                  ariaLabel={t.yearsInputLabel}
                  decrementLabel={t.decreaseAmount(t.yearsInputLabel)}
                  incrementLabel={t.increaseAmount(t.yearsInputLabel)}
                />
                <p className="text-xs text-muted-foreground">{t.yearsHorizonHint}</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label htmlFor="start-date-input" className="text-xs font-medium text-muted-foreground">
                      {t.startDateLabel}
                    </label>
                    <input
                      id="start-date-input"
                      type="date"
                      value={startIsoDefault}
                      onChange={(e) => onParamsChange({ startDate: e.target.value })}
                      className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs font-medium tabular-nums text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="end-date-input" className="text-xs font-medium text-muted-foreground">
                      {t.endDateLabel}
                    </label>
                    <input
                      id="end-date-input"
                      type="date"
                      value={endIsoDefault}
                      onChange={(e) => onParamsChange({ endDate: e.target.value })}
                      className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs font-medium tabular-nums text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
                    />
                  </div>
                </div>

                {/* Quick duration buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_YEAR_OFFSETS.map((offset) => (
                    <button
                      key={offset}
                      type="button"
                      onClick={() => {
                        const base = startIsoDefault || todayIso
                        onParamsChange({
                          startDate: base,
                          endDate: addYearsIso(base, offset),
                        })
                      }}
                      className="cursor-pointer rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    >
                      {t.quickAddYears(offset)}
                    </button>
                  ))}
                </div>

                {startIsoDefault && endIsoDefault && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    {!dateBounds.isValidRange ? (
                      <span className="text-loss">{t.dateRangeInvalid}</span>
                    ) : (
                      <>
                        <span className="text-muted-foreground">
                          {summary.startDateLabel} → {summary.endDateLabel}
                        </span>
                        <span className="font-semibold tabular-nums text-foreground">
                          {t.yearsUnit(summary.exactYears)}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Collapsible Advanced Assumptions */}
        <div>
          <button
            type="button"
            aria-expanded={advancedOpen}
            onClick={() => setAdvancedOpen((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>{t.assumptionsTitle}</span>
            <ChevronDown
              className={cn('h-4 w-4 transition-transform duration-200', advancedOpen && 'rotate-180')}
              aria-hidden="true"
            />
          </button>

          {advancedOpen && (
            <div className="mt-4 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <label htmlFor="drp-switch" className="text-sm font-medium text-foreground">
                    {t.reinvestDividends}
                  </label>
                  <p className="text-xs text-muted-foreground">{t.reinvestDividendsSub}</p>
                </div>
                <Switch
                  id="drp-switch"
                  checked={params.reinvestDividends}
                  onCheckedChange={(v) => onParamsChange({ reinvestDividends: v })}
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label htmlFor="inflation-input" className="text-xs font-medium text-muted-foreground">
                  {t.inflationRate}
                </label>
                <input
                  id="inflation-input"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  value={params.inflationPct}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    if (Number.isFinite(v)) onParamsChange({ inflationPct: Math.min(10, Math.max(0, v)) })
                  }}
                  className="h-8 w-20 rounded-lg border border-input bg-card px-2.5 text-right text-xs font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label htmlFor="stepup-input" className="text-xs font-medium text-muted-foreground">
                  {t.annualStepUp}
                </label>
                <input
                  id="stepup-input"
                  type="number"
                  step="0.5"
                  min="0"
                  max="15"
                  value={params.annualStepUpPct}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    if (Number.isFinite(v)) onParamsChange({ annualStepUpPct: Math.min(15, Math.max(0, v)) })
                  }}
                  className="h-8 w-20 rounded-lg border border-input bg-card px-2.5 text-right text-xs font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <label htmlFor="fee-input" className="text-xs font-medium text-muted-foreground">
                  {t.merFeeLabel}
                </label>
                <input
                  id="fee-input"
                  type="number"
                  step="0.01"
                  min="0"
                  max="3"
                  disabled={mode === 'etf'}
                  value={activeParams.merFeePct}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    if (Number.isFinite(v)) onParamsChange({ merFeePct: Math.min(3, Math.max(0, v)) })
                  }}
                  className="h-8 w-20 rounded-lg border border-input bg-card px-2.5 text-right text-xs font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-ring/20 disabled:opacity-60"
                />
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Right Column — ReUI Dashboard Canvas */}
      <div className="min-w-0 space-y-5">
        {!hasPlanInput ? (
          <Card className="flex min-h-[360px] flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <TrendingUp className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">
              {t.plannerEmptyTitle}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              {t.plannerEmptyDesc}
            </p>
          </Card>
        ) : (
          <>
        {/* Projected Balance Hero Card */}
        <Card className="space-y-5 p-6">
          {/* Header Row: Title + Context Badges inline (left) and Save Plan button (right edge) */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {t.projectedBalanceIn(
                  horizonMode === 'dates'
                    ? `${summary.endDateLabel}`
                    : `${summary.rows[summary.rows.length - 1]?.calendarYear}`
                )}
              </h2>
              <Badge variant="outline" className="text-xs font-medium">
                {mode === 'etf' && selectedAsset
                  ? t.etfHorizonBadge(selectedAsset.ticker, t.horizonLabels[resolved.usedHorizon])
                  : t.customForecastBadge}
              </Badge>
              {horizonMode === 'dates' && (
                <Badge variant="secondary" className="text-xs font-normal tabular-nums">
                  {summary.startDateLabel} → {summary.endDateLabel} ({t.yearsUnit(summary.exactYears)})
                </Badge>
              )}
              {showReal && (
                <Badge variant="secondary" className="text-xs font-normal">
                  {t.todaysValueBadge(activeParams.inflationPct)}
                </Badge>
              )}
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  id="save-plan-btn"
                  variant={savedFlash ? 'secondary' : 'default'}
                  size="icon-sm"
                  onClick={handleSave}
                  aria-label={savedFlash ? t.saved : t.savePlan}
                  className="shrink-0"
                >
                  {savedFlash ? (
                    <BookmarkCheck aria-hidden="true" />
                  ) : (
                    <Bookmark aria-hidden="true" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{savedFlash ? t.saved : t.savePlan}</TooltipContent>
            </Tooltip>
          </div>

          {/* Future value / Today's value segmented tab — positioned directly below header */}
          <div
            role="group"
            aria-label={t.valueDisplayModeLabel}
            className="grid max-w-sm grid-cols-2 rounded-lg bg-muted p-1"
          >
            <button
              id="value-mode-future"
              type="button"
              aria-pressed={!showReal}
              onClick={() => setShowReal(false)}
              className={cn(
                'min-h-8 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors',
                !showReal
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t.futureDollars}
            </button>
            <button
              id="value-mode-today"
              type="button"
              aria-pressed={showReal}
              onClick={() => setShowReal(true)}
              className={cn(
                'min-h-8 cursor-pointer rounded-md px-3 text-xs font-medium transition-colors',
                showReal
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t.todaysDollars}
            </button>
          </div>

          {/* Hero Figure & Summary Metadata */}
          <div className="space-y-2">
            <div
              aria-live="polite"
              aria-atomic="true"
              className="break-words text-3xl font-semibold leading-tight tracking-tight tabular-nums text-foreground sm:text-4xl xl:text-[44px]"
            >
              {fmt(displayFinal)}
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
              <span className={cn('font-medium tabular-nums', displayGrowth >= 0 ? 'text-gain' : 'text-loss')}>
                {t.compoundGain(`${displayGrowth >= 0 ? '+' : ''}${fmt(displayGrowth)}`, displayGrowth >= 0)}
              </span>
              <span className="text-muted-foreground" aria-hidden="true">·</span>
              <span className="text-muted-foreground tabular-nums">
                {t.totalInvestedMult(summary.growthMultiple.toFixed(2))}
              </span>
              <span className="text-muted-foreground" aria-hidden="true">·</span>
              <span className="text-muted-foreground tabular-nums">
                {formatPct(activeParams.annualReturnPct, { decimals: 2 })} {t.grossLabel}
                {activeParams.merFeePct > 0 ? ` (${activeParams.merFeePct.toFixed(2)}% ${t.colMer.toLowerCase()})` : ''}
              </span>
            </div>
          </div>

          {/* Composition Ratio Bar */}
          <div className="space-y-2 border-t border-border pt-4">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-zinc-400 transition-all duration-300 dark:bg-zinc-600"
                style={{ width: `${contribShare}%` }}
              />
              <div
                className="h-full bg-gain transition-all duration-300"
                style={{ width: `${growthShare}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-600" aria-hidden="true" />
                {t.contributedShare(contribShare.toFixed(0))}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gain" aria-hidden="true" />
                {t.growthShare(growthShare.toFixed(0))}
              </span>
            </div>
          </div>
        </Card>

        {/* ReUI KPI Stat Cards Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
          <Card className="flex flex-col justify-between gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">{t.totalContributed}</span>
              <Wallet className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="break-words text-xl font-semibold tracking-tight tabular-nums text-foreground">
                {fmt(summary.totalContributed)}
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                {fmt(params.contributionAmount)} {t.freqSuffix[params.frequency]}
              </p>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">{t.totalCompoundReturn}</span>
              <TrendingUp className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div
                className={cn(
                  'break-words text-xl font-semibold tracking-tight tabular-nums',
                  displayGrowth >= 0 ? 'text-gain' : 'text-loss'
                )}
              >
                {fmt(displayGrowth)}
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                {t.onCapital(`${summary.gainPercentage >= 0 ? '+' : ''}${summary.gainPercentage.toFixed(0)}`)}
              </p>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">{t.estAnnualIncome}</span>
              <Coins className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <div className="break-words text-xl font-semibold tracking-tight tabular-nums text-foreground">
                {fmt(summary.finalYearDividends)}
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                {t.monthlyInYr(fmt(summary.monthlyPassiveIncome), displayExactYears)}
              </p>
            </div>
          </Card>

          <Card className="flex flex-col justify-between gap-3 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {activeParams.merFeePct > 0 ? t.estFeeDrag : t.inflationImpact}
              </span>
              {activeParams.merFeePct > 0 ? (
                <Percent className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              ) : (
                <Scale className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-1">
              <div className="break-words text-xl font-semibold tracking-tight tabular-nums text-foreground">
                {activeParams.merFeePct > 0
                  ? fmt(summary.totalFees)
                  : fmt(Math.max(0, summary.finalBalance - summary.realFinalBalance))}
              </div>
              <p className="text-xs text-muted-foreground tabular-nums">
                {activeParams.merFeePct > 0
                  ? t.feeOverYears(activeParams.merFeePct.toFixed(2), displayExactYears)
                  : t.purchasingGap(activeParams.inflationPct.toFixed(1))}
              </p>
            </div>
          </Card>
        </div>

        {/* ReUI Chart, Comparison, Insights & Yearly Breakdown Card */}
        <Card className="p-5 sm:p-6">
          <Tabs
            value={activeChartTab}
            onValueChange={(v) => setActiveChartTab(v as typeof activeChartTab)}
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <TabsList className="h-auto flex-wrap">
                <TabsTrigger value="projection">{t.tabProjection}</TabsTrigger>
                <TabsTrigger value="compare">{t.tabCompare}</TabsTrigger>
                <TabsTrigger value="insights" id="tab-insights-trigger">
                  {t.tabInsights}
                </TabsTrigger>
                <TabsTrigger value="schedule">{t.tabSchedule}</TabsTrigger>
              </TabsList>

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  exportProjectionCsv(
                    summary.rows,
                    `arden-${mode === 'etf' && selectedAsset ? selectedAsset.ticker : 'custom'}-${summary.startDateIso}-to-${summary.endDateIso}-${currency.toLowerCase()}.csv`,
                    currency,
                    fxRate
                  )
                }
              >
                {t.exportCsv}
              </Button>
            </div>

            {/* Growth Projection Chart */}
            <TabsContent value="projection" className="mt-0">
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartRows} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--gain)" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="var(--gain)" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey={horizonMode === 'dates' ? 'dateLabel' : 'calendarYear'}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                      minTickGap={28}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={yAxisWidth}
                      tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                      tickFormatter={(v) => fmt(Number(v), { compact: true })}
                    />
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null
                        const d = payload[0].payload as (typeof chartRows)[number]
                        return (
                          <div className="min-w-[230px] rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-lg">
                            <div className="mb-2 flex items-center justify-between border-b border-border pb-1.5">
                              <span className="font-semibold text-foreground">{d.dateLabel}</span>
                              <span className="text-xs text-muted-foreground">
                                {t.yearWord} {d.year}
                              </span>
                            </div>
                            <div className="space-y-1.5 tabular-nums">
                              <div className="flex items-center justify-between gap-4">
                                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                  <span className="h-2 w-2 rounded-full bg-gain" aria-hidden="true" />
                                  {showReal ? t.tooltipTodaysValue : t.tooltipProjectedBalance}
                                </span>
                                <span className="font-semibold text-foreground">{fmt(d.balance)}</span>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                  <span className="h-2 w-2 rounded-full bg-zinc-400" aria-hidden="true" />
                                  {t.colContributed}
                                </span>
                                <span className="font-medium text-foreground">{fmt(d.contributed)}</span>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-muted-foreground">{t.tooltipCompoundGain}</span>
                                <span className="font-medium text-gain">
                                  +{fmt(d.balance - d.contributed)}
                                </span>
                              </div>
                              {!showReal && activeParams.inflationPct > 0 && (
                                <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-1.5">
                                  <span className="text-muted-foreground">{t.tooltipInTodaysAud}</span>
                                  <span className="text-muted-foreground">{fmt(d.realBalance)}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      stroke="var(--gain)"
                      strokeWidth={2}
                      fill="url(#balanceGrad)"
                      activeDot={{ r: 4, fill: 'var(--gain)', stroke: 'var(--card)', strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="contributed"
                      stroke="var(--muted-foreground)"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="transparent"
                      activeDot={{ r: 3.5, fill: 'var(--foreground)', stroke: 'var(--card)', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 rounded-full bg-gain" aria-hidden="true" />
                    {showReal ? t.legendProjectedReal : t.legendProjectedNominal}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 border-t border-dashed border-muted-foreground" aria-hidden="true" />
                    {t.legendContributed}
                  </span>
                </div>
                <span>{t.pastPerfNote}</span>
              </div>
            </TabsContent>

            {/* Compare Funds Tab */}
            <TabsContent value="compare" className="mt-0 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-0.5 text-xs font-medium text-muted-foreground">{t.overlayLabel}</span>

                <Popover.Root
                  open={compareMenuOpen}
                  onOpenChange={(open) => {
                    setCompareMenuOpen(open)
                    if (!open) setCompareQuery('')
                  }}
                >
                  <Popover.Trigger asChild>
                    <Button
                      id="compare-funds-dropdown-btn"
                      type="button"
                      variant="outline"
                      size="sm"
                      className="justify-between gap-2"
                    >
                      <span>{t.compareSelectFunds}</span>
                      {activeCompareTickers.length > 0 && (
                        <Badge variant="secondary" className="rounded px-1.5 py-0 text-[11px] font-medium tabular-nums">
                          {activeCompareTickers.length}
                        </Badge>
                      )}
                      <ChevronsUpDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
                    </Button>
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content
                      align="start"
                      sideOffset={6}
                      className="z-50 w-80 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg outline-none"
                    >
                      <div className="flex items-center border-b border-border px-3 py-2">
                        <Search className="mr-2 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <input
                          id="compare-funds-search"
                          autoFocus
                          value={compareQuery}
                          onChange={(e) => setCompareQuery(e.target.value)}
                          placeholder={t.compareSearchPlaceholder}
                          className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                        />
                      </div>

                      <div className="flex items-center justify-between border-b border-border/70 bg-muted/35 px-3 py-1.5 text-[11px] text-muted-foreground">
                        <span className="tabular-nums">
                          {t.compareLimitHint(activeCompareTickers.length, MAX_COMPARE_FUNDS)}
                        </span>
                        {activeCompareTickers.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setCompareTickers([])}
                            className="cursor-pointer font-medium text-foreground hover:underline"
                          >
                            {t.compareClearAll}
                          </button>
                        )}
                      </div>

                      <div className="max-h-64 overflow-y-auto p-1" role="listbox" aria-multiselectable="true">
                        {filteredCompareAssets.length > 0 ? (
                          filteredCompareAssets.map((asset) => {
                            const isSelected = activeCompareTickers.includes(asset.ticker)
                            const limitReached = !isSelected && activeCompareTickers.length >= MAX_COMPARE_FUNDS
                            const resolvedCompare = resolveAssetCagr(asset, horizon)
                            return (
                              <button
                                key={asset.ticker}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                disabled={limitReached}
                                onClick={() => toggleCompareTicker(asset.ticker)}
                                className={cn(
                                  'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45',
                                  isSelected && 'bg-accent/70'
                                )}
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-2">
                                  <span
                                    className={cn(
                                      'inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border',
                                      isSelected
                                        ? 'border-primary bg-primary text-primary-foreground'
                                        : 'border-input bg-card'
                                    )}
                                  >
                                    {isSelected && <Check className="size-3" strokeWidth={2.5} aria-hidden="true" />}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-xs font-semibold text-foreground">{asset.ticker}</span>
                                      <Badge variant="outline" className="px-1 py-0 text-[10px] font-normal">
                                        {asset.market || 'ASX'}
                                      </Badge>
                                    </div>
                                    <p className="truncate text-[11px] text-muted-foreground">{asset.name}</p>
                                  </div>
                                </div>
                                <span
                                  className={cn(
                                    'shrink-0 text-xs font-medium tabular-nums',
                                    resolvedCompare.rate >= 0 ? 'text-gain' : 'text-loss'
                                  )}
                                >
                                  {formatPct(resolvedCompare.rate, { signed: true, decimals: 1 })}
                                </span>
                              </button>
                            )
                          })
                        ) : (
                          <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                            {t.noSearchMatches}
                          </div>
                        )}
                      </div>
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>

                {activeCompareTickers.map((ticker, idx) => {
                  const color = COMPARE_COLORS[idx % COMPARE_COLORS.length]
                  return (
                    <span
                      key={ticker}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-secondary/70 pl-2.5 pr-1 text-xs font-medium text-foreground"
                    >
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <span>{ticker}</span>
                      <button
                        type="button"
                        aria-label={t.compareRemoveFund(ticker)}
                        onClick={() => toggleCompareTicker(ticker)}
                        className="inline-flex size-5 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                      >
                        <X className="size-3" aria-hidden="true" />
                      </button>
                    </span>
                  )
                })}

                <button
                  type="button"
                  aria-pressed={includeCashBench}
                  onClick={() => setIncludeCashBench((v) => !v)}
                  className={cn(
                    'inline-flex h-8 cursor-pointer items-center rounded-lg border px-2.5 text-xs font-medium transition-colors',
                    includeCashBench
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                >
                  {t.cashBenchLabel}
                </button>
              </div>

              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={compareData.rows} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey={horizonMode === 'dates' ? 'dateLabel' : 'calendarYear'}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                      minTickGap={28}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={yAxisWidth}
                      tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                      tickFormatter={(v) => fmt(Number(v), { compact: true })}
                    />
                    <RechartsTooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.length) return null
                        return (
                          <div className="min-w-[220px] rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-lg">
                            <div className="mb-2 border-b border-border pb-1.5 font-semibold text-foreground">
                              {label}
                            </div>
                            <div className="space-y-1.5 tabular-nums">
                              {payload.map((entry) => (
                                <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
                                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                    <span
                                      className="h-2 w-2 rounded-full"
                                      style={{ backgroundColor: entry.color }}
                                      aria-hidden="true"
                                    />
                                    {entry.name}
                                  </span>
                                  <span className="font-semibold text-foreground">
                                    {fmt(Number(entry.value))}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      }}
                    />
                    {compareData.seriesMeta.map((s) => (
                      <Line
                        key={s.key}
                        type="monotone"
                        dataKey={s.key}
                        name={s.label}
                        stroke={s.color}
                        strokeWidth={s.key === 'active' ? 2.4 : 1.75}
                        strokeDasharray={s.key === 'cash' ? '4 4' : undefined}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
                {compareData.projections.map(({ meta, summary: s }) => {
                  const endVal = showReal ? s.realFinalBalance : s.finalBalance
                  const diff = endVal - displayFinal
                  return (
                    <div key={meta.key} className="space-y-1 rounded-lg bg-muted/40 p-3">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} aria-hidden="true" />
                        <span className="truncate">{meta.label}</span>
                        <span className="ml-auto tabular-nums">{meta.rate.toFixed(1)}%</span>
                      </div>
                      <div className="break-words text-sm font-semibold tabular-nums text-foreground">
                        {fmt(endVal)}
                      </div>
                      <div className="text-xs text-muted-foreground tabular-nums">
                        {meta.key === 'active'
                          ? t.activeScenario
                          : `${diff >= 0 ? '+' : ''}${fmt(diff, { compact: true })} ${t.vsActive}`}
                      </div>
                    </div>
                  )
                })}
              </div>
            </TabsContent>

            {/* Fund Overview Tab */}
            <TabsContent value="insights" className="mt-0">
              {mode === 'etf' && selectedAsset ? (
                <AssetInsightsPanel asset={selectedAsset} lang={lang} t={t} />
              ) : (
                <div className="space-y-3 rounded-xl border border-border bg-muted/30 px-5 py-10 text-center">
                  <p className="mx-auto max-w-md text-sm text-muted-foreground">
                    {t.insightsCustomFallback}
                  </p>
                  <Button variant="outline" size="sm" onClick={() => onModeChange('etf')}>
                    {t.modeEtf}
                  </Button>
                </div>
              )}
            </TabsContent>

            {/* Yearly Breakdown Table */}
            <TabsContent value="schedule" className="mt-0">
              <div className="max-h-[400px] overflow-auto rounded-lg border border-border">
                <table className="w-full text-sm">
                  <caption className="sr-only">{t.tabSchedule}</caption>
                  <thead className="sticky top-0 z-10 border-b border-border bg-muted/95 backdrop-blur">
                    <tr>
                      <TableHeaderCell label={t.colDate} align="left" maxWidthClass="max-w-[120px]" />
                      <TableHeaderCell label={t.colContributed} align="right" maxWidthClass="max-w-[120px]" />
                      <TableHeaderCell label={t.colAnnualGain} align="right" maxWidthClass="max-w-[110px]" />
                      <TableHeaderCell label={t.colEstDividends} align="right" maxWidthClass="max-w-[120px]" />
                      <TableHeaderCell label={t.colTodaysAud} align="right" maxWidthClass="max-w-[110px]" />
                      <TableHeaderCell label={t.colEndingBalance} align="right" maxWidthClass="max-w-[120px]" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs tabular-nums">
                    {summary.rows.slice(1).map((row) => (
                      <tr key={row.isoDate} className="transition-colors hover:bg-accent/50">
                        <td className="px-3 py-2.5 font-medium text-foreground">
                          {row.dateLabel}{' '}
                          <span className="font-normal text-muted-foreground">
                            ({t.yearWord} {row.year})
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right text-muted-foreground">
                          {fmt(row.totalContributed)}
                        </td>
                        <td
                          className={cn(
                            'px-3 py-2.5 text-right font-medium',
                            row.yearGrowth >= 0 ? 'text-gain' : 'text-loss'
                          )}
                        >
                          {row.yearGrowth >= 0 ? '+' : ''}
                          {fmt(row.yearGrowth)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-muted-foreground">
                          {fmt(row.yearDividends)}
                        </td>
                        <td className="px-3 py-2.5 text-right text-muted-foreground">
                          {fmt(row.realBalance)}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-foreground">
                          {fmt(row.endingBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
          </>
        )}
      </div>
    </div>
  )
}
