import { useMemo, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Search,
  Star,
  TrendingUp,
} from 'lucide-react'
import { cn, formatAssetPrice, formatMoney, formatPct } from '@/lib/utils'
import { ASSET_INSIGHTS } from '@/data/assetInsights'
import { formatShortDate } from '@/lib/calculator'
import type { AsxAsset, DisplayCurrency, MarketExchange, SavedPlan } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sparkline } from '@/components/Sparkline'

interface HomeViewProps {
  assets: AsxAsset[]
  watchlist: string[]
  plans: SavedPlan[]
  onToggleWatchlist: (ticker: string) => void
  onOpenDetail: (asset: AsxAsset) => void
  onExploreMarket: (market: 'ALL' | MarketExchange) => void
  onOpenPlanner: () => void
  onLoadPlan: (plan: SavedPlan) => void
  currency: DisplayCurrency
  audToVnd: number
  audToUsd: number
  lang: Language
  t: Translations
}

const MARKET_CONFIG: Array<{
  market: MarketExchange
  flagshipTicker: string
}> = [
  { market: 'ASX', flagshipTicker: 'VAS' },
  { market: 'US', flagshipTicker: 'VOO' },
  { market: 'HOSE', flagshipTicker: 'E1VFVN30' },
]

export function HomeView({
  assets,
  watchlist,
  plans,
  onToggleWatchlist,
  onOpenDetail,
  onExploreMarket,
  onOpenPlanner,
  onLoadPlan,
  currency,
  audToVnd,
  audToUsd,
  lang,
  t,
}: HomeViewProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [exploreMarket, setExploreMarket] = useState<'ALL' | MarketExchange>('ALL')

  const fmtPrice = (asset: AsxAsset) =>
    formatAssetPrice(asset.price, asset.currency, currency, audToVnd, audToUsd, {
      decimals: 2,
      lang,
    })

  const fmtAudMoney = (audVal: number, opts?: { compact?: boolean }) =>
    formatMoney(audVal, currency, audToVnd, { ...opts, lang })

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return assets
      .filter((a) => {
        const market = a.market || 'ASX'
        return (
          a.ticker.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.provider.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q) ||
          market.toLowerCase().includes(q)
        )
      })
      .slice(0, 7)
  }, [assets, searchQuery])

  const marketCounts = useMemo(() => {
    const counts: Record<MarketExchange, number> = { ASX: 0, US: 0, HOSE: 0 }
    for (const a of assets) {
      const m = a.market || 'ASX'
      counts[m] = (counts[m] || 0) + 1
    }
    return counts
  }, [assets])

  const watchlistedAssets = useMemo(
    () =>
      watchlist
        .map((tk) => assets.find((a) => a.ticker === tk))
        .filter((a): a is AsxAsset => Boolean(a)),
    [assets, watchlist]
  )

  const featuredAssets = useMemo(() => {
    if (exploreMarket === 'ALL') {
      const picks = ['VAS', 'VGS', 'VOO', 'QQQ', 'E1VFVN30', 'FUEVFVND', 'SCHD', 'FPT']
      const list = picks
        .map((tk) => assets.find((a) => a.ticker === tk))
        .filter((a): a is AsxAsset => Boolean(a))
      return list.length >= 6 ? list : assets.slice(0, 8)
    }
    return assets
      .filter((a) => (a.market || 'ASX') === exploreMarket)
      .slice(0, 8)
  }, [assets, exploreMarket])

  const topPerformers = useMemo(
    () =>
      [...assets]
        .filter((a) => a.cagr['5y'] != null)
        .sort((a, b) => (b.cagr['5y'] ?? -999) - (a.cagr['5y'] ?? -999))
        .slice(0, 5),
    [assets]
  )

  const topYielders = useMemo(
    () =>
      [...assets]
        .filter((a) => a.dividendYield > 0)
        .sort((a, b) => b.dividendYield - a.dividendYield)
        .slice(0, 5),
    [assets]
  )

  return (
    <div className="space-y-6">
      {/* Fey-inspired Quick Search Bar */}
      <div className="relative max-w-2xl">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <input
          id="home-search-input"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.homeSearchPlaceholder}
          aria-label={t.homeSearchPlaceholder}
          className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
        />

        {searchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-xl border border-border bg-popover shadow-lg">
            {searchResults.length > 0 ? (
              <ul className="divide-y divide-border p-1">
                {searchResults.map((asset) => {
                  const market = asset.market || 'ASX'
                  const headlineCagr = asset.cagr['5y'] ?? asset.cagr['3y'] ?? asset.cagr.max
                  return (
                    <li key={asset.ticker}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('')
                          onOpenDetail(asset)
                        }}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-accent"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-foreground">{asset.ticker}</span>
                            <Badge variant="outline" className="px-1.5 py-0 text-xs font-normal">
                              {market}
                            </Badge>
                            <span className="text-xs text-muted-foreground">{asset.provider}</span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">{asset.name}</p>
                        </div>
                        <div className="shrink-0 text-right tabular-nums">
                          <div className="text-sm font-medium text-foreground">{fmtPrice(asset)}</div>
                          <div
                            className={cn(
                              'text-xs font-medium',
                              (headlineCagr ?? 0) >= 0 ? 'text-gain' : 'text-loss'
                            )}
                          >
                            {headlineCagr != null ? `${formatPct(headlineCagr, { signed: true, decimals: 1 })} ${t.grossPa}` : '—'}
                          </div>
                        </div>
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                {t.noSearchMatches}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Market Pulse Strip — ASX, US, HOSE */}
      <section aria-labelledby="market-pulse-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="market-pulse-heading" className="text-base font-semibold tracking-tight text-foreground">
            {t.marketPulseTitle}
          </h2>
          <Button variant="ghost" size="sm" onClick={() => onExploreMarket('ALL')} className="text-xs">
            {t.browseMarketTrackerBtn}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {MARKET_CONFIG.map(({ market, flagshipTicker }) => {
            const flagship =
              assets.find((a) => a.ticker === flagshipTicker) ||
              assets.find((a) => (a.market || 'ASX') === market)
            if (!flagship) return null
            const headlineCagr = flagship.cagr['5y'] ?? flagship.cagr['3y'] ?? flagship.cagr.max
            return (
              <Card key={market} className="flex flex-col justify-between gap-4 p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-muted-foreground">
                      {t.marketLabels[market]}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(flagship)}
                        className="cursor-pointer text-base font-semibold text-foreground hover:underline"
                      >
                        {flagship.ticker}
                      </button>
                      <Badge variant={flagship.changePercent >= 0 ? 'gain' : 'loss'} className="tabular-nums">
                        {formatPct(flagship.changePercent, { signed: true })}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{flagship.shortName}</p>
                  </div>
                  <Sparkline
                    history={flagship.history}
                    positive={(headlineCagr ?? 0) >= 0}
                    width={76}
                    height={30}
                  />
                </div>

                <div className="flex items-end justify-between gap-2">
                  <div>
                    <div className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                      {fmtPrice(flagship)}
                    </div>
                    <div className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                      {t.col5yPa}:{' '}
                      <span className={cn('font-medium', (headlineCagr ?? 0) >= 0 ? 'text-gain' : 'text-loss')}>
                        {formatPct(headlineCagr, { signed: true, decimals: 1 })}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {t.assetsCountLabel(marketCounts[market])}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <button
                    type="button"
                    onClick={() => onOpenDetail(flagship)}
                    className="cursor-pointer text-xs font-medium text-foreground hover:underline"
                  >
                    {t.viewDetailsBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onExploreMarket(market)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {t.exploreMarketBtn}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Main 2-Column Dashboard Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Left Main Content */}
        <div className="min-w-0 space-y-6">
          {/* Watchlist Card */}
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                  {t.yourWatchlistTitle}
                </h2>
                <Badge variant="secondary" className="text-xs font-medium tabular-nums">
                  {watchlistedAssets.length}
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={() => onExploreMarket('ALL')} className="text-xs">
                {t.browseMarketTrackerBtn}
              </Button>
            </div>

            {watchlistedAssets.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                {t.watchlistEmpty}
              </div>
            ) : (
              <div className="divide-y divide-border">
                {watchlistedAssets.map((asset) => {
                  const market = asset.market || 'ASX'
                  const headlineCagr = asset.cagr['5y'] ?? asset.cagr['3y'] ?? asset.cagr.max
                  return (
                    <div
                      key={asset.ticker}
                      onClick={() => onOpenDetail(asset)}
                      className="flex cursor-pointer items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-accent/50"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onToggleWatchlist(asset.ticker)
                          }}
                          aria-pressed="true"
                          aria-label={`${t.categories.Watchlist}: ${asset.ticker}`}
                          className="cursor-pointer rounded-md p-1 text-chart-4 transition-colors hover:bg-accent"
                        >
                          <Star className="h-4 w-4 fill-chart-4" />
                        </button>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onOpenDetail(asset)
                              }}
                              className="cursor-pointer text-sm font-semibold text-foreground hover:underline"
                            >
                              {asset.ticker}
                            </button>
                            <Badge variant="outline" className="px-1.5 py-0 text-xs font-normal">
                              {market}
                            </Badge>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">{asset.name}</p>
                        </div>
                      </div>

                      <div className="hidden sm:block">
                        <Sparkline history={asset.history} positive={(headlineCagr ?? 0) >= 0} width={72} height={26} />
                      </div>

                      <div className="shrink-0 text-right tabular-nums">
                        <div className="text-sm font-semibold text-foreground">{fmtPrice(asset)}</div>
                        <div className="mt-0.5 flex items-center justify-end gap-2 text-xs">
                          <span className={cn('font-medium', asset.changePercent >= 0 ? 'text-gain' : 'text-loss')}>
                            {formatPct(asset.changePercent, { signed: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </Card>

          {/* Explore Funds by Market */}
          <Card className="p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold tracking-tight text-foreground">
                {t.featuredFundsTitle}
              </h2>
              <div
                role="group"
                aria-label={t.featuredFundsTitle}
                className="inline-flex flex-wrap rounded-lg bg-muted p-0.5 text-xs font-medium"
              >
                {(['ALL', 'ASX', 'US', 'HOSE'] as const).map((mk) => (
                  <button
                    key={mk}
                    type="button"
                    aria-pressed={exploreMarket === mk}
                    onClick={() => setExploreMarket(mk)}
                    className={cn(
                      'cursor-pointer rounded-md px-2.5 py-1 transition-colors',
                      exploreMarket === mk
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {mk === 'ALL' ? t.allMarkets : mk}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {featuredAssets.map((asset) => {
                const market = asset.market || 'ASX'
                const role = ASSET_INSIGHTS[asset.ticker]?.role[lang]
                const headlineCagr = asset.cagr['5y'] ?? asset.cagr['3y'] ?? asset.cagr.max
                return (
                  <button
                    key={asset.ticker}
                    type="button"
                    onClick={() => onOpenDetail(asset)}
                    className="flex cursor-pointer flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 text-left transition-colors hover:bg-accent/50"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-semibold text-foreground">{asset.ticker}</span>
                          <Badge variant="outline" className="px-1.5 py-0 text-xs font-normal">
                            {market}
                          </Badge>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{asset.name}</p>
                        {role && <p className="mt-1 text-xs text-muted-foreground">{role}</p>}
                      </div>
                      <Sparkline
                        history={asset.history}
                        positive={(headlineCagr ?? 0) >= 0}
                        width={60}
                        height={24}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-2.5 text-xs tabular-nums">
                      <span className="font-semibold text-foreground">{fmtPrice(asset)}</span>
                      <span className={cn('font-medium', (headlineCagr ?? 0) >= 0 ? 'text-gain' : 'text-loss')}>
                        {headlineCagr != null ? `${formatPct(headlineCagr, { signed: true, decimals: 1 })} ${t.grossPa}` : '—'}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Right Side Rail */}
        <div className="space-y-6">
          {/* Saved Plans Snapshot */}
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-foreground">
                  {t.savedPlansSnapshotTitle}
                </h2>
              </div>
              <Badge variant="secondary" className="text-xs font-medium tabular-nums">
                {plans.length}
              </Badge>
            </div>

            {plans.length === 0 ? (
              <p className="text-xs leading-relaxed text-muted-foreground">{t.noSavedPlansDesc}</p>
            ) : (
              <div className="space-y-2.5">
                {plans.slice(0, 3).map((plan) => {
                  const durationLabel =
                    plan.params.horizonMode === 'dates' && plan.params.startDate && plan.params.endDate
                      ? `${formatShortDate(plan.params.startDate, lang)} → ${formatShortDate(plan.params.endDate, lang)}`
                      : t.yearsUnit(plan.params.years)
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => onLoadPlan(plan)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3 text-left transition-colors hover:bg-accent"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-foreground">{plan.name}</div>
                        <div className="mt-0.5 text-xs text-muted-foreground">{durationLabel}</div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 tabular-nums">
                        <span className="text-xs font-semibold text-foreground">
                          {fmtAudMoney(plan.finalBalance, { compact: true })}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            <Button className="w-full" size="sm" onClick={onOpenPlanner}>
              {t.openPlanner}
            </Button>
          </Card>

          {/* Top 5-Year Performers */}
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
              <TrendingUp className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-foreground">{t.topPerformersTitle}</h2>
            </div>
            <div className="divide-y divide-border">
              {topPerformers.map((asset) => (
                <button
                  key={asset.ticker}
                  type="button"
                  onClick={() => onOpenDetail(asset)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-2.5 text-left transition-colors hover:bg-accent/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">{asset.ticker}</span>
                      <span className="text-xs text-muted-foreground">{asset.market || 'ASX'}</span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{asset.shortName}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-gain">
                    {formatPct(asset.cagr['5y'], { signed: true, decimals: 1 })}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          {/* Highest Dividend Yields */}
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-5 py-3.5">
              <h2 className="text-sm font-semibold text-foreground">{t.topYieldsTitle}</h2>
            </div>
            <div className="divide-y divide-border">
              {topYielders.map((asset) => (
                <button
                  key={asset.ticker}
                  type="button"
                  onClick={() => onOpenDetail(asset)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-2.5 text-left transition-colors hover:bg-accent/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">{asset.ticker}</span>
                      <span className="text-xs text-muted-foreground">{asset.market || 'ASX'}</span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{asset.shortName}</p>
                  </div>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-foreground">
                    {asset.dividendYield.toFixed(2)}%
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
