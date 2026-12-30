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
import { ArrowRight, Star } from 'lucide-react'
import { cn, formatAud, formatPct } from '@/lib/utils'
import { buildHistoricalSeries } from '@/lib/calculator'
import type { AsxAsset } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import {
  Dialog,
  DialogDescription,
  DialogTitle,
  SheetContent,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { AssetInsightsPanel } from '@/components/AssetInsightsPanel'

interface AssetDetailSheetProps {
  asset: AsxAsset | null
  open: boolean
  onOpenChange: (open: boolean) => void
  isWatchlisted: boolean
  onToggleWatchlist: (ticker: string) => void
  onSimulate: (asset: AsxAsset) => void
  lang: Language
  t: Translations
}

const RANGES: Array<{ label: string; years: number | 'max' }> = [
  { label: '1Y', years: 1 },
  { label: '3Y', years: 3 },
  { label: '5Y', years: 5 },
  { label: '10Y', years: 10 },
  { label: 'MAX', years: 'max' },
]

export function AssetDetailSheet({
  asset,
  open,
  onOpenChange,
  isWatchlisted,
  onToggleWatchlist,
  onSimulate,
  lang,
  t,
}: AssetDetailSheetProps) {
  const [range, setRange] = useState<number | 'max'>(5)
  const [totalReturn, setTotalReturn] = useState(true)

  const series = useMemo(() => {
    if (!asset) return []
    return buildHistoricalSeries(asset, range, totalReturn, lang)
  }, [asset, range, totalReturn, lang])

  const finalPoint = series[series.length - 1]
  const periodGain = finalPoint ? finalPoint.growthPct : 0
  const isPositive = periodGain >= 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        {asset && (
          <div className="flex h-full flex-col">
            {/* Header */}
            <div className="border-b border-border px-6 pt-5 pb-4 pr-14">
              <div className="flex items-center gap-2 flex-wrap">
                <DialogTitle className="text-lg font-semibold tracking-tight">
                  {asset.ticker}
                </DialogTitle>
                <Badge variant="secondary" className="text-[10px]">
                  {asset.assetType}
                </Badge>
                <Badge variant="outline" className="text-[10px]">
                  {t.categories[asset.category] || asset.category}
                </Badge>
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(asset.ticker)}
                  className="ml-1 rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors cursor-pointer"
                  aria-label="Toggle watchlist"
                >
                  <Star
                    className={cn(
                      'h-4 w-4',
                      isWatchlisted && 'fill-amber-400 text-amber-500'
                    )}
                  />
                </button>
              </div>
              <DialogDescription className="mt-1">{asset.name}</DialogDescription>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="font-display text-3xl font-medium tracking-tight tabular-nums text-foreground">
                  {formatAud(asset.price, { decimals: 2 })}
                </span>
                <Badge
                  variant={asset.changePercent >= 0 ? 'gain' : 'loss'}
                  className="tabular-nums font-medium"
                >
                  {formatPct(asset.changePercent, { signed: true })} {t.col1d}
                </Badge>
                <span className="text-[11px] text-muted-foreground ml-auto">
                  {asset.symbol} · AUD
                </span>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Historical Chart */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-foreground">{t.growthOf10k}</div>
                    <div className="text-[11px] text-muted-foreground tabular-nums">
                      {finalPoint ? formatAud(finalPoint.value) : '—'}{' '}
                      <span className={cn('font-medium', isPositive ? 'text-gain' : 'text-loss')}>
                        ({formatPct(periodGain, { signed: true, decimals: 1 })})
                      </span>
                    </div>
                  </div>
                  <div className="inline-flex rounded-md bg-muted p-0.5 text-[10px] font-medium">
                    <button
                      type="button"
                      onClick={() => setTotalReturn(true)}
                      className={cn(
                        'rounded px-2 py-1 transition-all cursor-pointer',
                        totalReturn ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
                      )}
                    >
                      {t.totalReturnToggle}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTotalReturn(false)}
                      className={cn(
                        'rounded px-2 py-1 transition-all cursor-pointer',
                        !totalReturn ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
                      )}
                    >
                      {t.priceOnlyToggle}
                    </button>
                  </div>
                </div>

                <div className="h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={series} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="detailGrad" x1="0" y1="0" x2="0" y2="1">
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
                        minTickGap={30}
                        tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                      />
                      <YAxis
                        tickLine={false}
                        axisLine={false}
                        width={54}
                        domain={['auto', 'auto']}
                        tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                        tickFormatter={(v) => formatAud(Number(v), { compact: true })}
                      />
                      <RechartsTooltip
                        content={({ active, payload }) => {
                          if (!active || !payload?.length) return null
                          const d = payload[0].payload as (typeof series)[number]
                          return (
                            <div className="rounded-md border border-border bg-popover px-3 py-2 text-xs shadow-md tabular-nums">
                              <div className="text-[11px] text-muted-foreground mb-1">{d.date}</div>
                              <div className="font-semibold text-foreground">{formatAud(d.value)}</div>
                              <div className="text-[11px] text-muted-foreground">
                                {t.colPrice}: {formatAud(d.rawPrice, { decimals: 2 })}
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
                        fill="url(#detailGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center gap-1">
                  {RANGES.map((r) => (
                    <button
                      key={r.label}
                      type="button"
                      onClick={() => setRange(r.years)}
                      className={cn(
                        'rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                        range === r.years
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Rich Curated Fund Insights */}
              <AssetInsightsPanel asset={asset} lang={lang} t={t} compact />

              <Separator />

              {/* Quantitative Metrics Grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs sm:grid-cols-3">
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.stat1yReturn}</div>
                  <div className={cn('font-semibold tabular-nums mt-0.5', (asset.cagr['1y'] ?? 0) >= 0 ? 'text-gain' : 'text-loss')}>
                    {formatPct(asset.cagr['1y'], { signed: true })}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.stat3yCagr}</div>
                  <div className={cn('font-semibold tabular-nums mt-0.5', (asset.cagr['3y'] ?? 0) >= 0 ? 'text-gain' : 'text-loss')}>
                    {formatPct(asset.cagr['3y'], { signed: true })}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.stat5yCagr}</div>
                  <div className={cn('font-semibold tabular-nums mt-0.5', (asset.cagr['5y'] ?? 0) >= 0 ? 'text-gain' : 'text-loss')}>
                    {formatPct(asset.cagr['5y'], { signed: true })}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.stat10yCagr}</div>
                  <div className={cn('font-semibold tabular-nums mt-0.5', (asset.cagr['10y'] ?? 0) >= 0 ? 'text-gain' : 'text-loss')}>
                    {formatPct(asset.cagr['10y'], { signed: true })}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.statYieldTtm}</div>
                  <div className="font-semibold tabular-nums text-foreground mt-0.5">
                    {asset.dividendYield.toFixed(2)}%
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.statMerFee}</div>
                  <div className="font-semibold tabular-nums text-foreground mt-0.5">
                    {asset.mer > 0 ? `${asset.mer.toFixed(2)}% ${t.grossPa}` : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.statVolatility}</div>
                  <div className="font-semibold tabular-nums text-foreground mt-0.5">
                    {asset.volatility != null ? `${asset.volatility.toFixed(1)}%` : '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.statMaxDrawdown}</div>
                  <div className="font-semibold tabular-nums text-loss mt-0.5">
                    {asset.maxDrawdown.toFixed(1)}%
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{t.statHistorySpan}</div>
                  <div className="font-semibold tabular-nums text-foreground mt-0.5">
                    {t.yearsUnit(asset.historySpanYears)}
                  </div>
                </div>
              </div>

              {/* Recent Distributions */}
              {asset.recentDividends.length > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-semibold text-foreground">{t.recentDistributions}</h4>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {formatAud(asset.trailingAnnualDividend, { decimals: 2 })} {t.perUnitTtm}
                      </span>
                    </div>
                    <div className="rounded-md border border-border divide-y divide-border text-xs">
                      {asset.recentDividends
                        .slice(-6)
                        .reverse()
                        .map((dv) => (
                          <div key={dv.date} className="flex items-center justify-between px-3 py-2 tabular-nums">
                            <span className="text-muted-foreground">{dv.date}</span>
                            <span className="font-medium text-foreground">
                              ${dv.amount.toFixed(4)}
                            </span>
                          </div>
                        ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer CTA */}
            <div className="border-t border-border bg-card px-6 py-4">
              <Button
                className="w-full"
                onClick={() => {
                  onSimulate(asset)
                  onOpenChange(false)
                }}
              >
                {t.simulateInPlanner(asset.ticker)}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Dialog>
  )
}
