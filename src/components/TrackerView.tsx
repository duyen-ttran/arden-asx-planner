import { useMemo, useState, useEffect } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Calculator,
  Loader2,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react'
import { cn, formatAud, formatPct } from '@/lib/utils'
import { searchAsxAssets } from '@/lib/asxApi'
import { ASSET_INSIGHTS } from '@/data/assetInsights'
import type { AsxAsset, AsxSearchResult } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Sparkline } from '@/components/Sparkline'

interface TrackerViewProps {
  assets: AsxAsset[]
  watchlist: string[]
  updatedAt: string
  refreshing: boolean
  onRefreshAll: () => void
  onToggleWatchlist: (ticker: string) => void
  onSelectDetail: (asset: AsxAsset) => void
  onSimulate: (asset: AsxAsset) => void
  onLoadRemoteTicker: (ticker: string) => Promise<AsxAsset | null>
  lang: Language
  t: Translations
}

type SortKey = 'ticker' | 'price' | 'changePercent' | 'cagr1y' | 'cagr5y' | 'cagr10y' | 'dividendYield' | 'mer'

const CATEGORIES = [
  'All',
  'Watchlist',
  'AU Shares',
  'Global Shares',
  'US Shares',
  'Income & Dividend',
  'All-in-One',
  'ASX Stocks',
]

function SortIcon({
  col,
  sortKey,
  sortDir,
}: {
  col: SortKey
  sortKey: SortKey
  sortDir: 'asc' | 'desc'
}) {
  if (sortKey !== col) return <ArrowUpDown className="h-3 w-3 opacity-40" />
  return sortDir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />
}

export function TrackerView({
  assets,
  watchlist,
  updatedAt,
  refreshing,
  onRefreshAll,
  onToggleWatchlist,
  onSelectDetail,
  onSimulate,
  onLoadRemoteTicker,
  lang,
  t,
}: TrackerViewProps) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sortKey, setSortKey] = useState<SortKey>('cagr5y')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [remoteResults, setRemoteResults] = useState<AsxSearchResult[]>([])
  const [searchingRemote, setSearchingRemote] = useState(false)
  const [loadingTicker, setLoadingTicker] = useState<string | null>(null)
  const [fetchError, setFetchError] = useState<string | null>(null)

  useEffect(() => {
    const q = search.trim()
    if (q.length < 2) {
      return
    }
    let cancelled = false
    const timer = setTimeout(async () => {
      setSearchingRemote(true)
      try {
        const res = await searchAsxAssets(q)
        if (!cancelled) {
          const existing = new Set(assets.map((a) => a.ticker.toUpperCase()))
          setRemoteResults(res.filter((r) => !existing.has(r.ticker.toUpperCase())))
        }
      } catch {
        if (!cancelled) setRemoteResults([])
      } finally {
        if (!cancelled) setSearchingRemote(false)
      }
    }, 320)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search, assets])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = assets.filter((a) => {
      if (category === 'Watchlist' && !watchlist.includes(a.ticker)) return false
      if (category !== 'All' && category !== 'Watchlist' && a.category !== category) return false
      if (!q) return true
      return (
        a.ticker.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.provider.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      )
    })

    const getVal = (a: AsxAsset): number | string => {
      switch (sortKey) {
        case 'ticker':
          return a.ticker
        case 'price':
          return a.price
        case 'changePercent':
          return a.changePercent
        case 'cagr1y':
          return a.cagr['1y'] ?? -999
        case 'cagr5y':
          return a.cagr['5y'] ?? a.cagr['3y'] ?? -999
        case 'cagr10y':
          return a.cagr['10y'] ?? -999
        case 'dividendYield':
          return a.dividendYield
        case 'mer':
          return a.mer
      }
    }

    return [...list].sort((a, b) => {
      const va = getVal(a)
      const vb = getVal(b)
      if (typeof va === 'string' && typeof vb === 'string') {
        return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      }
      return sortDir === 'asc' ? Number(va) - Number(vb) : Number(vb) - Number(va)
    })
  }, [assets, category, search, sortDir, sortKey, watchlist])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir(key === 'ticker' || key === 'mer' ? 'asc' : 'desc')
    }
  }

  const handleAddTicker = async (ticker: string) => {
    setFetchError(null)
    setLoadingTicker(ticker)
    try {
      const loaded = await onLoadRemoteTicker(ticker)
      if (loaded) {
        setSearch('')
        setRemoteResults([])
        onSelectDetail(loaded)
      } else {
        setFetchError(
          lang === 'vi'
            ? `Không thể tải dữ liệu trực tiếp cho ${ticker}.AX`
            : `Unable to load live data for ${ticker}.AX`
        )
      }
    } finally {
      setLoadingTicker(null)
    }
  }

  const formattedUpdated = useMemo(() => {
    try {
      return new Date(updatedAt).toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-AU', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return updatedAt
    }
  }, [updatedAt, lang])

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="tracker-search-input"
            value={search}
            onChange={(e) => {
              const next = e.target.value
              setSearch(next)
              setFetchError(null)
              if (next.trim().length < 2) {
                setRemoteResults([])
                setSearchingRemote(false)
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const candidate = search.trim().toUpperCase().replace(/\.AX$/, '').replace(/[^A-Z0-9]/g, '')
                if (candidate.length >= 2 && candidate.length <= 5 && filtered.length === 0) {
                  void handleAddTicker(candidate)
                }
              }
            }}
            placeholder={t.searchPlaceholder}
            className="h-9 w-full rounded-md border border-input bg-card pl-9 pr-8 text-xs text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
          {searchingRemote && (
            <Loader2 className="absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span>{t.updatedPrefix(formattedUpdated)}</span>
          <Button
            id="refresh-live-btn"
            variant="outline"
            size="sm"
            onClick={onRefreshAll}
            disabled={refreshing}
          >
            <RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} />
            {refreshing ? t.refreshing : t.refreshLive}
          </Button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const count =
            cat === 'Watchlist' ? watchlist.length : cat === 'All' ? assets.length : undefined
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => setCategory(cat)}
              className={cn(
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                category === cat
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent'
              )}
            >
              {cat === 'Watchlist' && <Star className="h-3 w-3" />}
              {t.categories[cat] || cat}
              {count != null && (
                <span
                  className={cn(
                    'text-[10px] tabular-nums',
                    category === cat ? 'text-primary-foreground/75' : 'text-muted-foreground'
                  )}
                >
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {fetchError && (
        <div className="rounded-md border border-border bg-loss-soft px-3 py-2 text-xs text-loss">
          {fetchError}
        </div>
      )}

      {/* On-demand Live Lookup Results */}
      {remoteResults.length > 0 && (
        <Card className="p-3">
          <div className="mb-2 text-[11px] font-medium text-muted-foreground">{t.availableLive}</div>
          <div className="flex flex-wrap gap-2">
            {remoteResults.map((res) => (
              <button
                key={res.symbol}
                type="button"
                disabled={loadingTicker === res.ticker}
                onClick={() => handleAddTicker(res.ticker)}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs hover:bg-accent transition-colors cursor-pointer disabled:opacity-60"
              >
                <span className="font-semibold text-foreground">{res.ticker}</span>
                <span className="max-w-[160px] truncate text-muted-foreground">{res.name}</span>
                {loadingTicker === res.ticker ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Badge variant="outline" className="text-[9px] px-1 py-0">
                    {t.trackBtn}
                  </Badge>
                )}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Main Data Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <caption className="sr-only">{t.trackerTitle}</caption>
            <thead className="border-b border-border bg-muted/50 text-[11px] font-medium text-muted-foreground">
              <tr>
                <th className="w-8 py-2.5 pl-4 pr-1" />
                <th className="py-2.5 px-3 text-left">
                  <button
                    type="button"
                    onClick={() => handleSort('ticker')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    {t.colAsset} <SortIcon col="ticker" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="hidden md:table-cell py-2.5 px-3 text-left">{t.colTrend5y}</th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('price')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    {t.colPrice} <SortIcon col="price" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('changePercent')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    {t.col1d} <SortIcon col="changePercent" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="hidden sm:table-cell py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('cagr1y')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    {t.col1y} <SortIcon col="cagr1y" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('cagr5y')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    {t.col5yPa} <SortIcon col="cagr5y" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="hidden lg:table-cell py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('cagr10y')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    {t.col10yPa} <SortIcon col="cagr10y" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="hidden lg:table-cell py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('dividendYield')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    {t.colYield} <SortIcon col="dividendYield" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="hidden xl:table-cell py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('mer')}
                    className="inline-flex items-center gap-1 hover:text-foreground cursor-pointer"
                  >
                    {t.colMer} <SortIcon col="mer" sortKey={sortKey} sortDir={sortDir} />
                  </button>
                </th>
                <th className="py-2.5 pr-4 pl-2 text-right">{t.colAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((asset) => {
                const starred = watchlist.includes(asset.ticker)
                const role = ASSET_INSIGHTS[asset.ticker]?.role[lang]
                return (
                  <tr
                    key={asset.ticker}
                    onClick={() => onSelectDetail(asset)}
                    className="group hover:bg-accent/45 transition-colors cursor-pointer"
                  >
                    <td className="py-3 pl-4 pr-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => onToggleWatchlist(asset.ticker)}
                        className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        aria-label={`Watchlist ${asset.ticker}`}
                        aria-pressed={starred}
                      >
                        <Star className={cn('h-3.5 w-3.5', starred && 'fill-chart-4 text-chart-4')} />
                      </button>
                    </td>
                    <td className="py-3 px-3 min-w-[210px]">
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={(e) => { e.stopPropagation(); onSelectDetail(asset) }} className="rounded-sm font-semibold text-foreground hover:underline cursor-pointer">{asset.ticker}</button>
                        <span className="text-[10px] text-muted-foreground">{asset.provider}</span>
                        {role && (
                          <Badge variant="outline" className="hidden sm:inline-flex px-1.5 py-0 text-[9px] font-normal text-muted-foreground">
                            {role}
                          </Badge>
                        )}
                      </div>
                      <div className="truncate max-w-[260px] text-[11px] text-muted-foreground mt-0.5">
                        {asset.name}
                      </div>
                    </td>
                    <td className="hidden md:table-cell py-2 px-3">
                      <Sparkline history={asset.history} positive={(asset.cagr['5y'] ?? asset.cagr['3y'] ?? 0) >= 0} />
                    </td>
                    <td className="py-3 px-3 text-right font-medium tabular-nums text-foreground">
                      {formatAud(asset.price, { decimals: 2 })}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">
                      <Badge variant={asset.changePercent >= 0 ? 'gain' : 'loss'}>
                        {formatPct(asset.changePercent, { signed: true })}
                      </Badge>
                    </td>
                    <td
                      className={cn(
                        'hidden sm:table-cell py-3 px-3 text-right font-medium tabular-nums',
                        asset.cagr['1y'] == null
                          ? 'text-muted-foreground'
                          : asset.cagr['1y'] >= 0
                            ? 'text-gain'
                            : 'text-loss'
                      )}
                    >
                      {formatPct(asset.cagr['1y'], { signed: true, decimals: 1 })}
                    </td>
                    <td
                      className={cn(
                        'py-3 px-3 text-right font-semibold tabular-nums',
                        (asset.cagr['5y'] ?? asset.cagr['3y']) == null
                          ? 'text-muted-foreground'
                          : (asset.cagr['5y'] ?? asset.cagr['3y'] ?? 0) >= 0
                            ? 'text-gain'
                            : 'text-loss'
                      )}
                    >
                      {formatPct(asset.cagr['5y'] ?? asset.cagr['3y'], { signed: true, decimals: 1 })}
                      {asset.cagr['5y'] == null && asset.cagr['3y'] != null && (
                        <span className="ml-0.5 text-[9px] text-muted-foreground font-normal">3Y</span>
                      )}
                    </td>
                    <td className="hidden lg:table-cell py-3 px-3 text-right tabular-nums text-muted-foreground">
                      {formatPct(asset.cagr['10y'], { signed: true, decimals: 1 })}
                    </td>
                    <td className="hidden lg:table-cell py-3 px-3 text-right tabular-nums text-foreground">
                      {asset.dividendYield.toFixed(2)}%
                    </td>
                    <td className="hidden xl:table-cell py-3 px-3 text-right tabular-nums text-muted-foreground">
                      {asset.mer > 0 ? `${asset.mer.toFixed(2)}%` : '—'}
                    </td>
                    <td className="py-3 pr-4 pl-2 text-right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onSimulate(asset)}
                        className="h-7 px-2.5 text-[11px]"
                      >
                        <Calculator className="h-3 w-3" />
                        {t.simulate}
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="px-6 py-12 text-center text-xs text-muted-foreground space-y-3">
              <p>{category === 'Watchlist' ? t.watchlistEmpty : t.filterEmpty}</p>
              {category !== 'Watchlist' && /^[A-Za-z0-9]{2,5}(\.ax|\.AX)?$/.test(search.trim()) && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={loadingTicker != null}
                  onClick={() =>
                    void handleAddTicker(search.trim().toUpperCase().replace(/\.AX$/, ''))
                  }
                >
                  {loadingTicker ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {t.fetchingLabel}
                    </>
                  ) : (
                    t.fetchLiveBtn(search.trim().toUpperCase().replace(/\.AX$/, ''))
                  )}
                </Button>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
