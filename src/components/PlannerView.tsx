import { useMemo, useState } from 'react'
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
  BookmarkPlus,
  Calendar,
  Check,
  ChevronDown,
  Download,
  Info,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { cn, formatAud, formatPct } from '@/lib/utils'
import {
  addYearsIso,
  calculateProjection,
  exportProjectionCsv,
  FREQUENCY_META,
  HORIZON_LABELS,
  resolveAssetCagr,
  resolveDateBounds,
  toIsoDate,
} from '@/lib/calculator'
import type {
  AsxAsset,
  ContributionFrequency,
  HorizonMode,
  PlannerMode,
  ProjectionParams,
  ReturnHorizon,
} from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { AssetCombobox } from '@/components/AssetCombobox'
import { AssetInsightsPanel } from '@/components/AssetInsightsPanel'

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
  lang: Language
  t: Translations
}

const COMPARE_COLORS = ['var(--chart-3)', 'var(--chart-4)', '#7c3aed']
const FREQUENCIES: ContributionFrequency[] = ['weekly', 'fortnightly', 'monthly', 'quarterly', 'annually']
const HORIZONS: ReturnHorizon[] = ['1y', '3y', '5y', '10y', 'max']
const QUICK_YEAR_OFFSETS = [5, 10, 15, 20, 30]
const CUSTOM_PRESETS = [
  { rate: 5.5, yield: 3.5 },
  { rate: 7.5, yield: 3.0 },
  { rate: 9.5, yield: 2.5 },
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
  lang,
  t,
}: PlannerViewProps) {
  const [showReal, setShowReal] = useState(false)
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [activeChartTab, setActiveChartTab] = useState<'projection' | 'compare' | 'insights' | 'schedule'>('projection')
  const [compareTickers, setCompareTickers] = useState<string[]>(['VGS', 'NDQ'])
  const [includeCashBench, setIncludeCashBench] = useState(true)
  const [savedFlash, setSavedFlash] = useState(false)

  const [todayIso] = useState(() => toIsoDate(new Date()))
  const [yearsDraft, setYearsDraft] = useState<string | null>(null)
  const horizonMode: HorizonMode = params.horizonMode || 'duration'
  const startIsoDefault = params.startDate || todayIso
  const endIsoDefault = params.endDate || addYearsIso(startIsoDefault, params.years)

  const selectedAsset = useMemo(
    () => assets.find((a) => a.ticker === selectedTicker) || assets[0],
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
      .slice(0, 2)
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

  const toggleCompareTicker = (ticker: string) => {
    setCompareTickers((prev) =>
      prev.includes(ticker) ? prev.filter((tk) => tk !== ticker) : [...prev.slice(-1), ticker]
    )
  }


  const switchHorizonMode = (nextMode: HorizonMode) => {
    if (nextMode === 'dates') {
      const s = params.startDate || todayIso
      const e = params.endDate || addYearsIso(s, params.years)
      onParamsChange({ horizonMode: 'dates', startDate: s, endDate: e })
    } else {
      const roundedYrs = Math.max(1, Math.min(45, Math.round(summary.exactYears)))
      onParamsChange({ horizonMode: 'duration', years: roundedYrs })
    }
  }

  const freqInfo = FREQUENCY_META[params.frequency]

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[372px_minmax(0,1fr)] lg:items-start">
      {/* Left Control Column */}
      <Card className="p-5 space-y-5 lg:sticky lg:top-20">
        {/* Mode Switcher */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">{t.calculationBasis}</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="text-muted-foreground hover:text-foreground transition-colors cursor-help"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{t.basisTooltip}</TooltipContent>
            </Tooltip>
          </div>
          <div className="grid grid-cols-2 rounded-lg bg-muted p-1">
            <button
              id="mode-etf-btn"
              type="button"
              onClick={() => onModeChange('etf')}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer',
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
              onClick={() => onModeChange('custom')}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-all cursor-pointer',
                mode === 'custom'
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t.modeCustom}
            </button>
          </div>
        </div>

        {/* ETF Selection or Custom Return Rate */}
        {mode === 'etf' && selectedAsset ? (
          <div className="space-y-3">
            <AssetCombobox
              assets={assets}
              selectedTicker={selectedTicker}
              onSelect={(asset) => onSelectTicker(asset.ticker)}
              onLoadRemoteTicker={onLoadRemoteTicker}
              lang={lang}
              t={t}
            />

            {/* Compact live asset strip */}
            <div className="flex items-center justify-between rounded-md bg-muted/60 px-3 py-2 text-xs">
              <div className="flex items-center gap-2">
                <Badge
                  variant={selectedAsset.changePercent >= 0 ? 'gain' : 'loss'}
                  className="tabular-nums font-medium"
                >
                  {formatPct(selectedAsset.changePercent, { signed: true })} {t.col1d}
                </Badge>
                <span className="text-muted-foreground tabular-nums">
                  {t.yieldLabel} {selectedAsset.dividendYield.toFixed(2)}%
                </span>
              </div>
              <button
                type="button"
                onClick={() => onOpenAssetDetail(selectedAsset)}
                className="inline-flex items-center gap-0.5 font-medium text-foreground hover:underline cursor-pointer"
              >
                {t.chartLink}
                <ArrowUpRight className="h-3 w-3" />
              </button>
            </div>

            {/* Historical CAGR Horizon Picker */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">{t.historicalWindow}</span>
                <span className="text-[11px] font-medium tabular-nums text-gain">
                  {formatPct(resolved.rate, { signed: true, decimals: 2 })} {t.grossPa}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1">
                {HORIZONS.map((h) => {
                  const raw = selectedAsset.cagr[h]
                  const isActive = horizon === h
                  const available = raw != null
                  return (
                    <button
                      key={h}
                      type="button"
                      disabled={!available}
                      onClick={() => onHorizonChange(h)}
                      className={cn(
                        'flex flex-col items-center rounded-md border py-1.5 px-1 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                          : 'border-border bg-card text-foreground hover:bg-accent'
                      )}
                    >
                      <span className="text-[10px] font-semibold tracking-wide">{HORIZON_LABELS[h]}</span>
                      <span
                        className={cn(
                          'text-[10px] tabular-nums mt-0.5',
                          isActive ? 'text-primary-foreground/85' : 'text-muted-foreground'
                        )}
                      >
                        {available ? `${raw.toFixed(1)}%` : 'n/a'}
                      </span>
                    </button>
                  )
                })}
              </div>
              {resolved.fellBack && (
                <p className="text-[11px] text-muted-foreground">
                  {t.fallbackNote(
                    selectedAsset.ticker,
                    selectedAsset.historySpanYears,
                    HORIZON_LABELS[resolved.usedHorizon],
                    resolved.rate.toFixed(2)
                  )}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="custom-return-input" className="text-xs font-medium text-foreground">
                  {t.expectedAnnualReturn}
                </label>
                <div className="relative w-24">
                  <input
                    id="custom-return-input"
                    type="number"
                    step="0.1"
                    min="0"
                    max="25"
                    value={params.annualReturnPct}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value)
                      if (Number.isFinite(v))
                        onParamsChange({ annualReturnPct: Math.min(25, Math.max(0, v)) })
                    }}
                    className="h-8 w-full rounded-md border border-input bg-card pl-2.5 pr-6 text-right text-xs font-semibold tabular-nums focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                  <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
                    %
                  </span>
                </div>
              </div>
              <Slider
                value={[params.annualReturnPct]}
                min={0.5}
                max={18}
                step={0.1}
                onValueChange={([v]) => onParamsChange({ annualReturnPct: v })}
              />
              <div className="grid grid-cols-4 gap-1">
                {CUSTOM_PRESETS.map((preset) => (
                  <button
                    key={preset.rate}
                    type="button"
                    onClick={() =>
                      onParamsChange({ annualReturnPct: preset.rate, dividendYieldPct: preset.yield })
                    }
                    className={cn(
                      'rounded-md border px-1.5 py-1 text-[10px] font-medium transition-colors cursor-pointer',
                      Math.abs(params.annualReturnPct - preset.rate) < 0.05
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent'
                    )}
                  >
                    {preset.rate}%
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label htmlFor="custom-yield-input" className="text-xs text-muted-foreground">
                {t.dividendYieldPortion}
              </label>
              <div className="relative w-24">
                <input
                  id="custom-yield-input"
                  type="number"
                  step="0.1"
                  min="0"
                  max="12"
                  value={params.dividendYieldPct}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    if (Number.isFinite(v))
                      onParamsChange({ dividendYieldPct: Math.min(12, Math.max(0, v)) })
                  }}
                  className="h-8 w-full rounded-md border border-input bg-card pl-2.5 pr-6 text-right text-xs font-medium tabular-nums focus:outline-none focus:ring-1 focus:ring-ring"
                />
                <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
                  %
                </span>
              </div>
            </div>
          </div>
        )}

        <Separator />

        {/* Core Investment Inputs */}
        <div className="space-y-4">
          {/* Initial Investment */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="initial-amount-input" className="text-xs font-medium text-foreground">
                {t.startingBalance}
              </label>
              <div className="relative w-28">
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  $
                </span>
                <input
                  id="initial-amount-input"
                  type="number"
                  min="0"
                  step="500"
                  value={params.initialAmount}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    onParamsChange({ initialAmount: Number.isFinite(v) ? Math.max(0, v) : 0 })
                  }}
                  className="h-8 w-full rounded-md border border-input bg-card pl-5 pr-2.5 text-right text-xs font-semibold tabular-nums focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
            <Slider
              value={[Math.min(params.initialAmount, 250000)]}
              min={0}
              max={250000}
              step={1000}
              onValueChange={([v]) => onParamsChange({ initialAmount: v })}
            />
          </div>

          {/* Regular Contribution + Frequency */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="contribution-input" className="text-xs font-medium text-foreground">
                {t.regularInvestment}
              </label>
              <div className="relative w-28">
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  $
                </span>
                <input
                  id="contribution-input"
                  type="number"
                  min="0"
                  step="50"
                  value={params.contributionAmount}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value)
                    onParamsChange({ contributionAmount: Number.isFinite(v) ? Math.max(0, v) : 0 })
                  }}
                  className="h-8 w-full rounded-md border border-input bg-card pl-5 pr-2.5 text-right text-xs font-semibold tabular-nums focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
            <Slider
              value={[
                Math.min(
                  params.contributionAmount,
                  params.frequency === 'annually' ? 50000 : params.frequency === 'quarterly' ? 15000 : 5000
                ),
              ]}
              min={0}
              max={params.frequency === 'annually' ? 50000 : params.frequency === 'quarterly' ? 15000 : 5000}
              step={params.frequency === 'annually' ? 500 : params.frequency === 'quarterly' ? 250 : 50}
              onValueChange={([v]) => onParamsChange({ contributionAmount: v })}
            />
            <div className="grid grid-cols-5 gap-1">
              {FREQUENCIES.map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => onParamsChange({ frequency: freq })}
                  className={cn(
                    'rounded-md border py-1 text-[10px] font-medium transition-colors cursor-pointer',
                    params.frequency === freq
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                >
                  {t.freqShortBtn[freq]}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground tabular-nums">
              {t.perYearInvested(formatAud(params.contributionAmount * freqInfo.periodsPerYear))}
            </p>
          </div>

          {/* Investment Horizon — Duration vs Exact Date Range */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-foreground">{t.timeHorizon}</span>
              <div className="inline-flex rounded-md bg-muted p-0.5 text-[10px] font-medium">
                <button
                  id="horizon-mode-duration"
                  type="button"
                  onClick={() => switchHorizonMode('duration')}
                  className={cn(
                    'rounded px-2 py-0.5 transition-all cursor-pointer',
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
                  onClick={() => switchHorizonMode('dates')}
                  className={cn(
                    'inline-flex items-center gap-1 rounded px-2 py-0.5 transition-all cursor-pointer',
                    horizonMode === 'dates'
                      ? 'bg-card text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Calendar className="h-2.5 w-2.5" />
                  {t.horizonModeDates}
                </button>
              </div>
            </div>

            {horizonMode === 'duration' ? (
              <>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="years-input" className="text-xs font-medium text-muted-foreground">
                    {t.yearsInputLabel}
                  </label>
                  <input
                    id="years-input"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={45}
                    step={1}
                    value={yearsDraft ?? String(params.years)}
                    onChange={(e) => {
                      const raw = e.target.value
                      setYearsDraft(raw)
                      const n = Math.round(Number(raw))
                      if (raw !== '' && Number.isFinite(n) && n >= 1 && n <= 45) onParamsChange({ years: n })
                    }}
                    onBlur={() => {
                      const n = Math.round(Number(yearsDraft ?? params.years))
                      if (yearsDraft !== null && Number.isFinite(n) && yearsDraft !== '') {
                        onParamsChange({ years: Math.min(45, Math.max(1, n)) })
                      }
                      setYearsDraft(null)
                    }}
                    className="h-9 w-20 rounded-md border border-input bg-background px-2 text-right text-sm font-medium tabular-nums text-foreground"
                  />
                </div>
                <Slider
                  aria-label={t.yearsInputLabel}
                  value={[params.years]}
                  min={1}
                  max={45}
                  step={1}
                  onValueChange={([v]) => {
                    setYearsDraft(null)
                    onParamsChange({ years: v })
                  }}
                />
                <div className="flex justify-between text-[10px] text-muted-foreground tabular-nums">
                  <span>1</span>
                  <span>{t.yearsShort(15)}</span>
                  <span>{t.yearsShort(30)}</span>
                  <span>{t.yearsShort(45)}</span>
                </div>
              </>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label htmlFor="start-date-input" className="text-[10px] font-medium text-muted-foreground">
                      {t.startDateLabel}
                    </label>
                    <input
                      id="start-date-input"
                      type="date"
                      value={startIsoDefault}
                      onChange={(e) => {
                        if (e.target.value) onParamsChange({ startDate: e.target.value })
                      }}
                      className="h-8 w-full rounded-md border border-input bg-card px-2 text-[11px] font-medium tabular-nums text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="end-date-input" className="text-[10px] font-medium text-muted-foreground">
                      {t.endDateLabel}
                    </label>
                    <input
                      id="end-date-input"
                      type="date"
                      value={endIsoDefault}
                      onChange={(e) => {
                        if (e.target.value) onParamsChange({ endDate: e.target.value })
                      }}
                      className="h-8 w-full rounded-md border border-input bg-card px-2 text-[11px] font-medium tabular-nums text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>
                </div>

                {/* Quick span buttons */}
                <div className="grid grid-cols-5 gap-1">
                  {QUICK_YEAR_OFFSETS.map((offset) => (
                    <button
                      key={offset}
                      type="button"
                      onClick={() =>
                        onParamsChange({
                          startDate: startIsoDefault,
                          endDate: addYearsIso(startIsoDefault, offset),
                        })
                      }
                      className="rounded-md border border-border bg-card py-1 text-[10px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
                    >
                      +{offset}Y
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between text-[11px]">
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
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Collapsible Advanced Assumptions */}
        <div>
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {t.assumptionsTitle}
            </span>
            <ChevronDown
              className={cn('h-4 w-4 transition-transform duration-200', advancedOpen && 'rotate-180')}
            />
          </button>

          {advancedOpen && (
            <div className="mt-4 space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-foreground">{t.reinvestDividends}</div>
                  <div className="text-[11px] text-muted-foreground">{t.reinvestDividendsSub}</div>
                </div>
                <Switch
                  id="drp-switch"
                  checked={params.reinvestDividends}
                  onCheckedChange={(v) => onParamsChange({ reinvestDividends: v })}
                />
              </div>

              <div className="flex items-center justify-between">
                <label htmlFor="inflation-input" className="text-xs text-muted-foreground">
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
                  className="h-7 w-20 rounded-md border border-input bg-card px-2 text-right text-xs tabular-nums focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              <div className="flex items-center justify-between">
                <label htmlFor="stepup-input" className="text-xs text-muted-foreground">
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
                  className="h-7 w-20 rounded-md border border-input bg-card px-2 text-right text-xs tabular-nums focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>

              <div className="flex items-center justify-between">
                <label htmlFor="fee-input" className="text-xs text-muted-foreground">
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
                  className="h-7 w-20 rounded-md border border-input bg-card px-2 text-right text-xs tabular-nums focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-60"
                />
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Right Results Canvas */}
      <div className="space-y-5 min-w-0">
        {/* Hero Projection Summary — Origin Editorial Wealth Hierarchy */}
        <Card className="p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-medium uppercase tracking-[0.09em] text-muted-foreground">
                  {t.projectedBalanceIn(
                    horizonMode === 'dates'
                      ? `${summary.endDateLabel}`
                      : `${summary.rows[summary.rows.length - 1]?.calendarYear}`
                  )}
                </span>
                <Badge variant="outline" className="text-[10px] font-medium">
                  {mode === 'etf' && selectedAsset
                    ? `${selectedAsset.ticker} · ${HORIZON_LABELS[resolved.usedHorizon]} CAGR`
                    : t.customForecastBadge}
                </Badge>
                {horizonMode === 'dates' && (
                  <Badge variant="secondary" className="text-[10px] tabular-nums">
                    {summary.startDateLabel} → {summary.endDateLabel} ({t.yearsUnit(summary.exactYears)})
                  </Badge>
                )}
                {showReal && (
                  <Badge variant="secondary" className="text-[10px]">
                    {t.todaysAudBadge(activeParams.inflationPct)}
                  </Badge>
                )}
              </div>

              <div aria-live="polite" aria-atomic="true" className="text-[40px] sm:text-5xl font-semibold leading-[1.05] tracking-tight tabular-nums text-foreground">
                {formatAud(displayFinal)}
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs pt-0.5">
                <span className={cn('font-semibold tabular-nums', displayGrowth >= 0 ? 'text-gain' : 'text-loss')}>
                  {t.compoundGain(`${displayGrowth >= 0 ? '+' : ''}${formatAud(displayGrowth)}`, displayGrowth >= 0)}
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground tabular-nums">
                  {t.totalInvestedMult(summary.growthMultiple.toFixed(2))}
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatPct(activeParams.annualReturnPct, { decimals: 2 })} {t.grossLabel}
                  {activeParams.merFeePct > 0 ? ` (${activeParams.merFeePct.toFixed(2)}% MER)` : ''}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div role="group" aria-label={t.todaysDollars + ' / ' + t.futureDollars} className="inline-flex rounded-md bg-muted p-0.5 text-xs font-medium">
                <button
                  type="button"
                  aria-pressed={!showReal}
                  onClick={() => setShowReal(false)}
                  className={cn(
                    'min-h-7 rounded-[5px] px-2.5 transition-all cursor-pointer',
                    !showReal ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t.futureDollars}
                </button>
                <button
                  type="button"
                  aria-pressed={showReal}
                  onClick={() => setShowReal(true)}
                  className={cn(
                    'min-h-7 rounded-[5px] px-2.5 transition-all cursor-pointer',
                    showReal ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t.todaysDollars}
                </button>
              </div>
              <Button id="save-plan-btn" variant="default" size="sm" onClick={handleSave}>
                {savedFlash ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-gain" />
                    {t.saved}
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    {t.savePlan}
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Composition Ratio Bar */}
          <div className="mt-6 space-y-2">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full bg-zinc-400 dark:bg-zinc-600 transition-all duration-300"
                style={{ width: `${contribShare}%` }}
              />
              <div
                className="h-full bg-gain transition-all duration-300"
                style={{ width: `${growthShare}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted-foreground tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-400 dark:bg-zinc-600" />
                {t.contributedShare(contribShare.toFixed(0))}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gain" />
                {t.growthShare(growthShare.toFixed(0))}
              </span>
            </div>
          </div>

          {/* Flat 4-metric hairline summary strip */}
          <div className="mt-6 grid grid-cols-2 gap-y-4 gap-x-6 border-t border-border pt-5 sm:grid-cols-4">
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">{t.totalContributed}</div>
              <div className="mt-1 text-lg font-semibold tracking-tight tabular-nums text-foreground">
                {formatAud(summary.totalContributed)}
              </div>
              <div className="text-[11px] text-muted-foreground tabular-nums">
                {formatAud(params.contributionAmount)} {t.freqSuffix[params.frequency]}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">{t.totalCompoundReturn}</div>
              <div
                className={cn(
                  'mt-1 text-lg font-semibold tracking-tight tabular-nums',
                  displayGrowth >= 0 ? 'text-gain' : 'text-loss'
                )}
              >
                {formatAud(displayGrowth)}
              </div>
              <div className="text-[11px] text-muted-foreground tabular-nums">
                {t.onCapital(`${summary.gainPercentage >= 0 ? '+' : ''}${summary.gainPercentage.toFixed(0)}`)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">{t.estAnnualIncome}</div>
              <div className="mt-1 text-lg font-semibold tracking-tight tabular-nums text-foreground">
                {formatAud(summary.finalYearDividends)}
              </div>
              <div className="text-[11px] text-muted-foreground tabular-nums">
                {t.monthlyInYr(formatAud(summary.monthlyPassiveIncome), displayExactYears)}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium text-muted-foreground">
                {activeParams.merFeePct > 0 ? t.estFeeDrag : t.inflationImpact}
              </div>
              <div className="mt-1 text-lg font-semibold tracking-tight tabular-nums text-foreground">
                {activeParams.merFeePct > 0
                  ? formatAud(summary.totalFees)
                  : formatAud(Math.max(0, summary.finalBalance - summary.realFinalBalance))}
              </div>
              <div className="text-[11px] text-muted-foreground tabular-nums">
                {activeParams.merFeePct > 0
                  ? t.feeOverYears(activeParams.merFeePct.toFixed(2), displayExactYears)
                  : t.purchasingGap(activeParams.inflationPct.toFixed(1))}
              </div>
            </div>
          </div>
        </Card>

        {/* Visualization, Insights & Breakdown Tabs */}
        <Card className="p-5 sm:p-6">
          <Tabs
            value={activeChartTab}
            onValueChange={(v) => setActiveChartTab(v as typeof activeChartTab)}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <TabsList className="flex-wrap h-auto">
                <TabsTrigger value="projection">{t.tabProjection}</TabsTrigger>
                <TabsTrigger value="compare">{t.tabCompare}</TabsTrigger>
                <TabsTrigger value="insights" id="tab-insights-trigger">
                  {t.tabInsights}
                </TabsTrigger>
                <TabsTrigger value="schedule">{t.tabSchedule}</TabsTrigger>
              </TabsList>

              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  exportProjectionCsv(
                    summary.rows,
                    `arden-${mode === 'etf' && selectedAsset ? selectedAsset.ticker : 'custom'}-${summary.startDateIso}-to-${summary.endDateIso}.csv`
                  )
                }
                className="text-muted-foreground hover:text-foreground"
              >
                <Download className="h-3.5 w-3.5" />
                {t.exportCsv}
              </Button>
            </div>

            {/* Growth Projection Chart */}
            <TabsContent value="projection" className="mt-0">
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartRows} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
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
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                      minTickGap={28}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={62}
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                      tickFormatter={(v) => formatAud(Number(v), { compact: true })}
                    />
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null
                        const d = payload[0].payload as (typeof chartRows)[number]
                        return (
                          <div className="rounded-lg border border-border bg-popover px-3.5 py-2.5 text-xs shadow-lg min-w-[210px]">
                            <div className="flex items-center justify-between border-b border-border pb-1.5 mb-2">
                              <span className="font-semibold text-foreground">{d.dateLabel}</span>
                              <span className="text-[11px] text-muted-foreground">
                                {t.yearWord} {d.year}
                              </span>
                            </div>
                            <div className="space-y-1.5 tabular-nums">
                              <div className="flex items-center justify-between gap-4">
                                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                  <span className="h-2 w-2 rounded-full bg-gain" />
                                  {showReal ? t.tooltipTodaysValue : t.tooltipProjectedBalance}
                                </span>
                                <span className="font-semibold text-foreground">{formatAud(d.balance)}</span>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                  <span className="h-2 w-2 rounded-full bg-zinc-400" />
                                  {t.colContributed}
                                </span>
                                <span className="font-medium text-foreground">{formatAud(d.contributed)}</span>
                              </div>
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-muted-foreground">{t.tooltipCompoundGain}</span>
                                <span className="font-medium text-gain">
                                  +{formatAud(d.balance - d.contributed)}
                                </span>
                              </div>
                              {!showReal && activeParams.inflationPct > 0 && (
                                <div className="flex items-center justify-between gap-4 pt-1 border-t border-border/60">
                                  <span className="text-muted-foreground">{t.tooltipInTodaysAud}</span>
                                  <span className="text-muted-foreground">{formatAud(d.realBalance)}</span>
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
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-3.5 bg-gain rounded-full" />
                    {showReal ? t.legendProjectedReal : t.legendProjectedNominal}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-3.5 border-t border-dashed border-muted-foreground" />
                    {t.legendContributed}
                  </span>
                </div>
                <span>{t.pastPerfNote}</span>
              </div>
            </TabsContent>

            {/* Compare Benchmarks Tab */}
            <TabsContent value="compare" className="mt-0 space-y-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-muted-foreground mr-1">{t.overlayLabel}</span>
                {['VAS', 'VGS', 'IVV', 'NDQ', 'DHHF', 'VDHG', 'A200']
                  .filter((tk) => mode !== 'etf' || tk !== selectedAsset?.ticker)
                  .map((ticker) => {
                    const active = compareTickers.includes(ticker)
                    return (
                      <button
                        key={ticker}
                        type="button"
                        onClick={() => toggleCompareTicker(ticker)}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent'
                        )}
                      >
                        {active ? <X className="h-2.5 w-2.5" /> : <Plus className="h-2.5 w-2.5" />}
                        {ticker}
                      </button>
                    )
                  })}
                <button
                  type="button"
                  onClick={() => setIncludeCashBench((v) => !v)}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                    includeCashBench
                      ? 'border-border bg-secondary text-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t.cashBenchLabel}
                </button>
              </div>

              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={compareData.rows} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey={horizonMode === 'dates' ? 'dateLabel' : 'calendarYear'}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                      minTickGap={28}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={62}
                      tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                      tickFormatter={(v) => formatAud(Number(v), { compact: true })}
                    />
                    <RechartsTooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.length) return null
                        return (
                          <div className="rounded-lg border border-border bg-popover px-3.5 py-2.5 text-xs shadow-lg min-w-[200px]">
                            <div className="font-semibold text-foreground border-b border-border pb-1.5 mb-2">
                              {label}
                            </div>
                            <div className="space-y-1.5 tabular-nums">
                              {payload.map((entry) => (
                                <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
                                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                                    <span
                                      className="h-2 w-2 rounded-full"
                                      style={{ backgroundColor: entry.color }}
                                    />
                                    {entry.name}
                                  </span>
                                  <span className="font-semibold text-foreground">
                                    {formatAud(Number(entry.value))}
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

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 border-t border-border pt-4">
                {compareData.projections.map(({ meta, summary: s }) => {
                  const endVal = showReal ? s.realFinalBalance : s.finalBalance
                  const diff = endVal - displayFinal
                  return (
                    <div key={meta.key} className="space-y-0.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
                        <span>{meta.label}</span>
                        <span className="ml-auto tabular-nums">{meta.rate.toFixed(1)}%</span>
                      </div>
                      <div className="text-sm font-semibold tabular-nums text-foreground">
                        {formatAud(endVal)}
                      </div>
                      <div className="text-[11px] text-muted-foreground tabular-nums">
                        {meta.key === 'active'
                          ? t.activeScenario
                          : `${diff >= 0 ? '+' : ''}${formatAud(diff, { compact: true })} ${t.vsActive}`}
                      </div>
                    </div>
                  )
                })}
              </div>
            </TabsContent>

            {/* Fund Insights Tab */}
            <TabsContent value="insights" className="mt-0">
              {mode === 'etf' && selectedAsset ? (
                <AssetInsightsPanel asset={selectedAsset} lang={lang} t={t} />
              ) : (
                <div className="rounded-lg border border-border bg-muted/30 px-5 py-10 text-center space-y-3">
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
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
              <div className="max-h-[380px] overflow-auto rounded-md border border-border">
                <table className="w-full text-xs">
                  <caption className="sr-only">{t.tabSchedule}</caption>
                  <thead className="sticky top-0 bg-muted/95 backdrop-blur border-b border-border text-[11px] font-medium text-muted-foreground">
                    <tr>
                      <th className="py-2.5 px-3 text-left">{t.colDate}</th>
                      <th className="py-2.5 px-3 text-right">{t.colContributed}</th>
                      <th className="py-2.5 px-3 text-right">{t.colAnnualGain}</th>
                      <th className="py-2.5 px-3 text-right">{t.colEstDividends}</th>
                      <th className="py-2.5 px-3 text-right">{t.colTodaysAud}</th>
                      <th className="py-2.5 px-3 text-right">{t.colEndingBalance}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border tabular-nums">
                    {summary.rows.slice(1).map((row) => (
                      <tr key={row.isoDate} className="hover:bg-accent/50 transition-colors">
                        <td className="py-2 px-3 font-medium text-foreground">
                          {row.dateLabel}{' '}
                          <span className="text-[10px] font-normal text-muted-foreground">
                            {t.yearWord} {row.year}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right text-muted-foreground">
                          {formatAud(row.totalContributed)}
                        </td>
                        <td
                          className={cn(
                            'py-2 px-3 text-right font-medium',
                            row.yearGrowth >= 0 ? 'text-gain' : 'text-loss'
                          )}
                        >
                          {row.yearGrowth >= 0 ? '+' : ''}
                          {formatAud(row.yearGrowth)}
                        </td>
                        <td className="py-2 px-3 text-right text-muted-foreground">
                          {formatAud(row.yearDividends)}
                        </td>
                        <td className="py-2 px-3 text-right text-muted-foreground">
                          {formatAud(row.realBalance)}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold text-foreground">
                          {formatAud(row.endingBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  )
}
