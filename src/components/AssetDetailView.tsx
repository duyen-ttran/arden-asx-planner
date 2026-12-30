import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Globe2,
  ShieldAlert,
  Star,
} from 'lucide-react'
import { cn, formatAssetPrice, formatMoney, formatNativePrice, formatPct } from '@/lib/utils'
import { buildHistoricalSeries, calculateProjection, resolveAssetCagr } from '@/lib/calculator'
import { ASSET_INSIGHTS } from '@/data/assetInsights'
import { MARKET_BROKERS } from '@/data/brokers'
import type { AsxAsset, DisplayCurrency, ProjectionParams, ReturnHorizon } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { TableHeaderCell } from '@/components/ui/data-grid'

interface AssetDetailViewProps {
  asset: AsxAsset
  allAssets: AsxAsset[]
  isWatchlisted: boolean
  backLabel: string
  plannerParams: ProjectionParams
  onBack: () => void
  onToggleWatchlist: (ticker: string) => void
  onSimulate: (asset: AsxAsset) => void
  onSelectAsset: (asset: AsxAsset) => void
  currency: DisplayCurrency
  audToVnd: number
  audToUsd: number
  lang: Language
  t: Translations
}

const RANGES: Array<{ key: ReturnHorizon; years: number | 'max' }> = [
  { key: '1y', years: 1 },
  { key: '3y', years: 3 },
  { key: '5y', years: 5 },
  { key: '10y', years: 10 },
  { key: 'max', years: 'max' },
]

const RISK_STYLE: Record<'low' | 'moderate' | 'high' | 'very_high', string> = {
  low: 'bg-gain-soft text-gain',
  moderate: 'bg-secondary text-foreground',
  high: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  very_high: 'bg-loss-soft text-loss',
}

export function AssetDetailView({
  asset,
  allAssets,
  isWatchlisted,
  backLabel,
  plannerParams,
  onBack,
  onToggleWatchlist,
  onSimulate,
  onSelectAsset,
  currency,
  audToVnd,
  audToUsd,
  lang,
  t,
}: AssetDetailViewProps) {
  const [range, setRange] = useState<number | 'max'>(5)
  const [totalReturn, setTotalReturn] = useState(true)
  const [expandedBrokersTicker, setExpandedBrokersTicker] = useState<string | null>(null)

  const market = asset.market || 'ASX'
  const insight = ASSET_INSIGHTS[asset.ticker]
  const brokers = MARKET_BROKERS[market] || MARKET_BROKERS.ASX
  const showAllBrokers = expandedBrokersTicker === asset.ticker
  const visibleBrokers = showAllBrokers ? brokers : brokers.slice(0, 4)

  const fmtConverted = (nativeAmount: number, decimals = 2) =>
    formatAssetPrice(nativeAmount, asset.currency, currency, audToVnd, audToUsd, {
      decimals,
      lang,
    })
  const fmtAud = (audVal: number, opts?: { compact?: boolean; decimals?: number }) =>
    formatMoney(audVal, currency, audToVnd, { ...opts, lang })
  const yAxisWidth = currency === 'VND' ? 88 : 66

  const series = useMemo(
    () => buildHistoricalSeries(asset, range, totalReturn, lang),
    [asset, range, totalReturn, lang]
  )
  const finalPoint = series[series.length - 1]
  const periodGain = finalPoint ? finalPoint.growthPct : 0
  const isPositive = periodGain >= 0

  const resolved5y = useMemo(() => resolveAssetCagr(asset, '5y'), [asset])
  const quickPreview = useMemo(() => {
    return calculateProjection(
      {
        ...plannerParams,
        horizonMode: 'duration',
        years: 20,
        annualReturnPct: resolved5y.rate,
        dividendYieldPct: asset.dividendYield,
        merFeePct: asset.mer,
      },
      lang
    )
  }, [asset.dividendYield, asset.mer, lang, plannerParams, resolved5y.rate])

  const returnToRisk = useMemo(() => {
    const r = asset.cagr['5y'] ?? asset.cagr['3y']
    if (r == null || !asset.volatility || asset.volatility <= 0) return null
    return (r / asset.volatility).toFixed(2)
  }, [asset.cagr, asset.volatility])

  const similarAssets = useMemo(
    () =>
      allAssets
        .filter(
          (a) =>
            a.ticker !== asset.ticker &&
            (a.category === asset.category || (a.market || 'ASX') === market)
        )
        .sort((a, b) => {
          const aCat = a.category === asset.category ? 1 : 0
          const bCat = b.category === asset.category ? 1 : 0
          if (aCat !== bCat) return bCat - aCat
          return (b.cagr['5y'] ?? -999) - (a.cagr['5y'] ?? -999)
        })
        .slice(0, 3),
    [allAssets, asset.category, asset.ticker, market]
  )

  const showNativeNote = asset.currency.toUpperCase() !== currency

  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t.backTo(backLabel)}
      </button>

      {/* Fey-inspired Asset Identity Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="flex items-center gap-4">
          <div
            className={cn(
              'flex h-14 w-14 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-border bg-secondary px-1.5 font-semibold tracking-tight text-foreground',
              asset.ticker.length <= 3 ? 'text-sm' : 'text-xs'
            )}
          >
            {asset.ticker.slice(0, 4)}
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {asset.ticker}
              </h1>
              <Badge variant="outline" className="text-xs font-medium">
                {t.marketLabels[market]}
              </Badge>
              <Badge variant="secondary" className="text-xs font-normal">
                {t.categories[asset.category] || asset.category}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{asset.name}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                id="detail-watchlist-btn"
                variant="outline"
                size="icon-sm"
                aria-pressed={isWatchlisted}
                aria-label={isWatchlisted ? t.inWatchlist : t.addToWatchlist}
                onClick={() => onToggleWatchlist(asset.ticker)}
              >
                <Star
                  className={cn(isWatchlisted && 'fill-chart-4 text-chart-4')}
                  aria-hidden="true"
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{isWatchlisted ? t.inWatchlist : t.addToWatchlist}</TooltipContent>
          </Tooltip>
          <Button id="detail-plan-btn" size="sm" onClick={() => onSimulate(asset)}>
            {t.simulateInPlanner(asset.ticker)}
          </Button>
        </div>
      </div>

      {/* Main 2-Column Research Layout */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Left Main Research Column */}
        <div className="min-w-0 space-y-6">
          {/* Price & Historical Chart Card */}
          <Card className="space-y-5 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="text-3xl font-semibold tracking-tight tabular-nums text-foreground sm:text-4xl">
                    {fmtConverted(asset.price)}
                  </span>
                  <Badge
                    variant={asset.changePercent >= 0 ? 'gain' : 'loss'}
                    className="font-medium tabular-nums"
                  >
                    {formatPct(asset.changePercent, { signed: true })}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  {showNativeNote && (
                    <span className="tabular-nums">
                      {t.nativePriceLabel(formatNativePrice(asset.price, asset.currency))}
                    </span>
                  )}
                  <span className="tabular-nums">
                    {t.growthOfAmount(fmtAud(10000))}:{' '}
                    <span className={cn('font-medium', isPositive ? 'text-gain' : 'text-loss')}>
                      {finalPoint ? fmtAud(finalPoint.value) : '—'} ({formatPct(periodGain, { signed: true, decimals: 1 })})
                    </span>
                  </span>
                </div>
              </div>

              <div role="group" className="inline-flex rounded-lg bg-muted p-0.5 text-xs font-medium">
                <button
                  type="button"
                  aria-pressed={totalReturn}
                  onClick={() => setTotalReturn(true)}
                  className={cn(
                    'cursor-pointer rounded-md px-2.5 py-1.5 transition-colors',
                    totalReturn ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t.totalReturnToggle}
                </button>
                <button
                  type="button"
                  aria-pressed={!totalReturn}
                  onClick={() => setTotalReturn(false)}
                  className={cn(
                    'cursor-pointer rounded-md px-2.5 py-1.5 transition-colors',
                    !totalReturn ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t.priceOnlyToggle}
                </button>
              </div>
            </div>

            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="assetDetailGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor={isPositive ? 'var(--gain)' : 'var(--loss)'}
                        stopOpacity={0.2}
                      />
                      <stop
                        offset="100%"
                        stopColor={isPositive ? 'var(--gain)' : 'var(--loss)'}
                        stopOpacity={0.01}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={32}
                    tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={yAxisWidth}
                    domain={['auto', 'auto']}
                    tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                    tickFormatter={(v) => fmtAud(Number(v), { compact: true })}
                  />
                  <RechartsTooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null
                      const d = payload[0].payload as (typeof series)[number]
                      return (
                        <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-lg tabular-nums">
                          <div className="mb-1 text-muted-foreground">{d.date}</div>
                          <div className="font-semibold text-foreground">{fmtAud(d.value)}</div>
                          <div className="text-muted-foreground">
                            {t.colPrice}: {fmtConverted(d.rawPrice)}
                          </div>
                        </div>
                      )
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={isPositive ? 'var(--gain)' : 'var(--loss)'}
                    strokeWidth={2}
                    fill="url(#assetDetailGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {RANGES.map((r) => (
                <button
                  key={r.key}
                  type="button"
                  aria-pressed={range === r.years}
                  onClick={() => setRange(r.years)}
                  className={cn(
                    'cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                    range === r.years
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                >
                  {t.horizonLabels[r.key]}
                </button>
              ))}
            </div>
          </Card>

          {/* Performance & Risk Metrics Card */}
          <Card className="space-y-4 p-6">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              {t.performanceAndRiskTitle}
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {[
                { label: t.stat1yReturn, val: formatPct(asset.cagr['1y'], { signed: true }), tone: (asset.cagr['1y'] ?? 0) >= 0 ? 'gain' : 'loss', hasVal: asset.cagr['1y'] != null },
                { label: t.stat3yCagr, val: formatPct(asset.cagr['3y'], { signed: true }), tone: (asset.cagr['3y'] ?? 0) >= 0 ? 'gain' : 'loss', hasVal: asset.cagr['3y'] != null },
                { label: t.stat5yCagr, val: formatPct(asset.cagr['5y'], { signed: true }), tone: (asset.cagr['5y'] ?? 0) >= 0 ? 'gain' : 'loss', hasVal: asset.cagr['5y'] != null },
                { label: t.stat10yCagr, val: formatPct(asset.cagr['10y'], { signed: true }), tone: (asset.cagr['10y'] ?? 0) >= 0 ? 'gain' : 'loss', hasVal: asset.cagr['10y'] != null },
                { label: t.statYieldTtm, val: `${asset.dividendYield.toFixed(2)}%`, tone: 'neutral', hasVal: true },
                { label: t.statMerFee, val: asset.mer > 0 ? `${asset.mer.toFixed(2)}%` : '—', tone: 'neutral', hasVal: asset.mer > 0 },
                { label: t.statVolatility, val: asset.volatility != null ? `${asset.volatility.toFixed(1)}%` : '—', tone: 'neutral', hasVal: asset.volatility != null },
                { label: t.statMaxDrawdown, val: `${asset.maxDrawdown.toFixed(1)}%`, tone: 'loss', hasVal: true },
                { label: t.returnToRiskRatio, val: returnToRisk ?? '—', tone: 'neutral', hasVal: returnToRisk != null },
                { label: t.statHistorySpan, val: t.yearsUnit(asset.historySpanYears), tone: 'neutral', hasVal: true },
              ].map((stat) => (
                <div key={stat.label} className="space-y-1 rounded-lg bg-muted/40 p-3">
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                  <div
                    className={cn(
                      'text-sm font-semibold tabular-nums',
                      !stat.hasVal
                        ? 'text-muted-foreground'
                        : stat.tone === 'gain'
                          ? 'text-gain'
                          : stat.tone === 'loss'
                            ? 'text-loss'
                            : 'text-foreground'
                    )}
                  >
                    {stat.val}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Deep Fund Insights & Thesis */}
          <Card className="space-y-6 p-6">
            {insight ? (
              <>
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-semibold tracking-tight text-foreground">
                      {t.insightsHeading(asset.ticker)}
                    </h2>
                    <Badge variant="secondary" className="text-xs font-medium">
                      {insight.role[lang]}
                    </Badge>
                    <Badge className={cn('border-transparent text-xs font-medium', RISK_STYLE[insight.riskLevel])}>
                      {t.insightsRisk}: {t.riskLabels[insight.riskLevel]}
                    </Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground">{insight.summary[lang]}</p>
                  <div className="space-y-1 pt-1">
                    <h3 className="text-xs font-semibold text-foreground">{t.insightsWhatItInvests}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{insight.investsIn[lang]}</p>
                  </div>
                </div>

                {insight.highlights && insight.highlights.length > 0 && (
                  <div className="space-y-2.5 border-t border-border pt-5">
                    <h3 className="text-sm font-semibold text-foreground">{t.keyStrengthsTitle}</h3>
                    <ul className="space-y-2">
                      {insight.highlights.map((item) => (
                        <li key={item.en} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gain" aria-hidden="true" />
                          <span>{item[lang]}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-6 border-t border-border pt-5 md:grid-cols-2">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Globe2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      <h3>{t.insightsRegionExposure}</h3>
                    </div>
                    <div className="space-y-2.5">
                      {insight.regionExposure.map((item) => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="text-muted-foreground">
                              {lang === 'vi' ? item.labelVi : item.label}
                            </span>
                            <span className="font-medium text-foreground">{item.pct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full bg-primary transition-all duration-300"
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <Building2 className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      <h3>{t.insightsSectorExposure}</h3>
                    </div>
                    <div className="space-y-2.5">
                      {insight.sectorExposure.map((item) => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="text-muted-foreground">
                              {lang === 'vi' ? item.labelVi : item.label}
                            </span>
                            <span className="font-medium text-foreground">{item.pct}%</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
                            <div
                              className="h-full rounded-full bg-gain transition-all duration-300"
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {insight.topHoldings.length > 0 && (
                  <div className="space-y-2.5 border-t border-border pt-5">
                    <h3 className="text-sm font-semibold text-foreground">{t.insightsTopHoldings}</h3>
                    <div className="flex flex-wrap gap-2">
                      {insight.topHoldings.map((holding) => (
                        <span
                          key={holding}
                          className="rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground"
                        >
                          {holding}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-foreground/70" aria-hidden="true" />
                  <div>
                    <span className="font-semibold text-foreground">{t.insightsKeyConsideration}: </span>
                    {insight.consideration[lang]}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{t.insightsIndicativeNote}</p>
              </>
            ) : (
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-foreground">{t.insightsHeading(asset.ticker)}</h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {t.insightsDynamicFallback(asset.ticker, asset.assetType === 'ETF')}
                  </p>
                </div>
              </div>
            )}
          </Card>

          {/* Recent Distributions Card */}
          <Card className="space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {t.recentDistributions}
              </h2>
              {asset.trailingAnnualDividend > 0 && (
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatNativePrice(asset.trailingAnnualDividend, asset.currency)} {t.perUnitTtm}
                </span>
              )}
            </div>

            {asset.recentDividends.length > 0 ? (
              <div className="overflow-hidden rounded-lg border border-border">
                <table className="w-full text-sm">
                  <caption className="sr-only">{t.recentDistributions}</caption>
                  <thead className="border-b border-border bg-muted/50">
                    <tr>
                      <TableHeaderCell label={t.colDate} align="left" maxWidthClass="max-w-[140px]" className="px-4" />
                      <TableHeaderCell label={t.colEstDividends} align="right" maxWidthClass="max-w-[160px]" className="px-4" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-xs tabular-nums">
                    {asset.recentDividends
                      .slice(-8)
                      .reverse()
                      .map((dv) => (
                        <tr key={dv.date}>
                          <td className="px-4 py-2.5 text-muted-foreground">{dv.date}</td>
                          <td className="px-4 py-2.5 text-right font-medium text-foreground">
                            {asset.currency === 'VND'
                              ? formatNativePrice(dv.amount, 'VND')
                              : asset.currency === 'USD'
                                ? `US$${dv.amount.toFixed(4)}`
                                : `A$${dv.amount.toFixed(4)}`}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="rounded-lg bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
                {t.noDistributionsNote}
              </p>
            )}
          </Card>
        </div>

        {/* Right Sticky Action, Profile & Broker Rail */}
        <div className="space-y-5 xl:sticky xl:top-20">
          {/* Quick Compounding Preview Card */}
          <Card className="space-y-4 p-5">
            <div className="space-y-1">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {t.quickPlanTitle}
              </h2>
              <p className="text-xs leading-relaxed text-muted-foreground">{t.quickPlanSubtitle}</p>
            </div>
            {plannerParams.initialAmount > 0 || plannerParams.contributionAmount > 0 ? (
              <>
                <div className="space-y-1 rounded-xl bg-muted/50 p-4">
                  <div className="text-xs text-muted-foreground">
                    {t.etfHorizonBadge(asset.ticker, t.horizonLabels[resolved5y.usedHorizon])} ({formatPct(resolved5y.rate, { decimals: 1 })})
                  </div>
                  <div className="break-words text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                    {fmtAud(quickPreview.finalBalance)}
                  </div>
                  <div className={cn('text-xs font-medium tabular-nums', quickPreview.totalGrowth >= 0 ? 'text-gain' : 'text-loss')}>
                    {t.compoundGain(`${quickPreview.totalGrowth >= 0 ? '+' : ''}${fmtAud(quickPreview.totalGrowth)}`, quickPreview.totalGrowth >= 0)}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{t.quickPlanDisclaimer}</p>
              </>
            ) : (
              <p className="rounded-xl bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
                {t.quickPlanEmptyHint}
              </p>
            )}
            <Button className="w-full" onClick={() => onSimulate(asset)}>
              {t.simulateInPlanner(asset.ticker)}
            </Button>
          </Card>

          {/* TradingView-style Where to Buy Suggestions */}
          <Card className="space-y-4 p-5">
            <div className="space-y-1">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {t.whereToBuyTitle}
              </h2>
              <p className="text-xs text-muted-foreground">{t.whereToBuySubtitle}</p>
            </div>

            <div className="space-y-2.5">
              {visibleBrokers.map((broker) => (
                <div
                  key={broker.id}
                  className="space-y-2 rounded-xl border border-border bg-card p-3.5 transition-colors hover:bg-accent/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-semibold text-foreground">
                        {broker.initials}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{broker.name}</div>
                        <div className="text-xs text-muted-foreground">{broker.tagline[lang]}</div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {broker.description[lang]}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <Badge variant="secondary" className="text-xs font-medium">
                      {broker.highlight[lang]}
                    </Badge>
                    <a
                      href={broker.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
                    >
                      {t.visitPlatformBtn}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {brokers.length > 4 && (
              <Button
                id="toggle-brokers-btn"
                type="button"
                variant="ghost"
                size="sm"
                className="w-full"
                aria-expanded={showAllBrokers}
                onClick={() =>
                  setExpandedBrokersTicker((prev) => (prev === asset.ticker ? null : asset.ticker))
                }
              >
                {showAllBrokers ? t.showFewerPlatforms : t.showAllPlatforms(brokers.length)}
                <ChevronDown
                  className={cn('transition-transform duration-200', showAllBrokers && 'rotate-180')}
                  aria-hidden="true"
                />
              </Button>
            )}

            <p className="text-xs leading-relaxed text-muted-foreground">{t.whereToBuyDisclaimer}</p>
          </Card>

          {/* Fund Profile Key-Value Card */}
          <Card className="space-y-3 p-5">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              {t.fundProfileTitle}
            </h2>
            <dl className="divide-y divide-border text-xs">
              {[
                { label: t.exchangeLabel, value: t.marketLabels[market] },
                { label: t.issuerLabel, value: asset.provider },
                { label: t.insightsCurrency, value: insight?.currency[lang] || asset.currency },
                ...(insight
                  ? [
                      { label: t.insightsBenchmark, value: insight.benchmark },
                      { label: t.insightsHoldings, value: insight.holdingsCount },
                      { label: t.insightsDistributions, value: insight.distributionFreq[lang] },
                      ...(insight.domicile ? [{ label: t.domicileLabel, value: insight.domicile[lang] }] : []),
                      ...(insight.managementStyle ? [{ label: t.managementStyleLabel, value: insight.managementStyle[lang] }] : []),
                      ...(insight.aumLabel ? [{ label: t.fundSizeLabel, value: insight.aumLabel[lang] }] : []),
                      ...(insight.inceptionYear ? [{ label: t.inceptionLabel, value: insight.inceptionYear }] : []),
                    ]
                  : []),
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="text-right font-medium text-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {/* Similar Funds */}
          {similarAssets.length > 0 && (
            <Card className="overflow-hidden">
              <div className="border-b border-border px-5 py-3.5">
                <h2 className="text-sm font-semibold text-foreground">{t.similarFundsTitle}</h2>
              </div>
              <div className="divide-y divide-border">
                {similarAssets.map((peer) => {
                  const peerCagr = peer.cagr['5y'] ?? peer.cagr['3y']
                  return (
                    <button
                      key={peer.ticker}
                      type="button"
                      onClick={() => onSelectAsset(peer)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-accent/50"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">{peer.ticker}</span>
                          <span className="text-xs text-muted-foreground">{peer.market || 'ASX'}</span>
                        </div>
                        <p className="truncate text-xs text-muted-foreground">{peer.shortName}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                        <span className={cn('text-xs font-medium', (peerCagr ?? 0) >= 0 ? 'text-gain' : 'text-loss')}>
                          {peerCagr != null ? formatPct(peerCagr, { signed: true, decimals: 1 }) : '—'}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      </div>
                    </button>
                  )
                })}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
