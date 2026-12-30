import { useMemo, useState, useEffect } from 'react'
import { Loader2, Star } from 'lucide-react'
import { cn, formatAssetPrice, formatPct } from '@/lib/utils'
import { convertToAud } from '@/lib/currency'
import { searchAsxAssets } from '@/lib/asxApi'
import { ASSET_INSIGHTS } from '@/data/assetInsights'
import type { AsxAsset, AsxSearchResult, DisplayCurrency, MarketExchange } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { DataGrid, type DataGridColumn, type DataGridFacetFilter } from '@/components/ui/data-grid'
import { Sparkline } from '@/components/Sparkline'

interface TrackerViewProps {
  assets: AsxAsset[]
  watchlist: string[]
  updatedAt: string
  refreshing: boolean
  marketFilter: 'ALL' | MarketExchange
  onMarketFilterChange: (market: 'ALL' | MarketExchange) => void
  onRefreshAll: () => void
  onToggleWatchlist: (ticker: string) => void
  onSelectDetail: (asset: AsxAsset) => void
  onSimulate: (asset: AsxAsset) => void
  onLoadRemoteTicker: (ticker: string) => Promise<AsxAsset | null>
  currency: DisplayCurrency
  fxRate: number
  audToUsd: number
  lang: Language
  t: Translations
}

const ALL_CATEGORIES = [
  'Watchlist',
  'AU Shares',
  'Global Shares',
  'US Shares',
  'US Tech & Growth',
  'Income & Dividend',
  'All-in-One',
  'Fixed Income',
  'Vietnam ETFs',
  'Vietnam Stocks',
  'ASX Stocks',
]

export function TrackerView({
  assets,
  watchlist,
  updatedAt,
  refreshing,
  marketFilter,
  onMarketFilterChange,
  onRefreshAll,
  onToggleWatchlist,
  onSelectDetail,
  onSimulate,
  onLoadRemoteTicker,
  currency,
  fxRate,
  audToUsd,
  lang,
  t,
}: TrackerViewProps) {
  const [search, setSearch] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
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

  const marketCounts = useMemo(() => {
    const counts = { ALL: assets.length, ASX: 0, US: 0, HOSE: 0 }
    for (const a of assets) {
      const m = a.market || 'ASX'
      counts[m] = (counts[m] || 0) + 1
    }
    return counts
  }, [assets])

  const marketScopedAssets = useMemo(
    () =>
      marketFilter === 'ALL'
        ? assets
        : assets.filter((a) => (a.market || 'ASX') === marketFilter),
    [assets, marketFilter]
  )

  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>()
    for (const a of marketScopedAssets) {
      counts.set(a.category, (counts.get(a.category) || 0) + 1)
    }
    const watchlistCount = marketScopedAssets.filter((a) => watchlist.includes(a.ticker)).length
    return ALL_CATEGORIES.filter((cat) => cat === 'Watchlist' || counts.has(cat)).map((cat) => ({
      value: cat,
      label: t.categories[cat] || cat,
      count: cat === 'Watchlist' ? watchlistCount : counts.get(cat) || 0,
    }))
  }, [marketScopedAssets, t.categories, watchlist])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return marketScopedAssets.filter((a) => {
      if (selectedCategories.length > 0) {
        const matchesWatchlist = selectedCategories.includes('Watchlist') && watchlist.includes(a.ticker)
        const matchesCategory = selectedCategories.includes(a.category)
        if (!matchesWatchlist && !matchesCategory) return false
      }
      if (!q) return true
      const market = (a.market || 'ASX').toLowerCase()
      return (
        a.ticker.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.provider.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        market.includes(q)
      )
    })
  }, [marketScopedAssets, search, selectedCategories, watchlist])

  const handleAddTicker = async (symbolOrTicker: string) => {
    setFetchError(null)
    setLoadingTicker(symbolOrTicker)
    try {
      const loaded = await onLoadRemoteTicker(symbolOrTicker)
      if (loaded) {
        setSearch('')
        setRemoteResults([])
        onSelectDetail(loaded)
      } else {
        setFetchError(
          lang === 'vi'
            ? `Không thể tải dữ liệu trực tiếp cho ${symbolOrTicker}`
            : `Unable to load live data for ${symbolOrTicker}`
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

  const filters: DataGridFacetFilter[] = [
    {
      id: 'category',
      label: lang === 'vi' ? 'Phân loại' : 'Category',
      options: categoryOptions,
      selected: selectedCategories,
      onChange: setSelectedCategories,
    },
  ]

  const columns: DataGridColumn<AsxAsset>[] = [
    {
      id: 'watchlist',
      header: '',
      headerClassName: 'w-10 min-w-[40px] px-2',
      cellClassName: 'w-10 min-w-[40px] px-2',
      cell: (asset) => {
        const starred = watchlist.includes(asset.ticker)
        return (
          <div onClick={(e) => e.stopPropagation()}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => onToggleWatchlist(asset.ticker)}
                  aria-label={`${t.categories.Watchlist}: ${asset.ticker}`}
                  aria-pressed={starred}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <Star className={cn(starred && 'fill-chart-4 text-chart-4')} aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{starred ? t.inWatchlist : t.addToWatchlist}</TooltipContent>
            </Tooltip>
          </div>
        )
      },
    },
    {
      id: 'ticker',
      header: t.colAsset,
      sortable: true,
      defaultSortDir: 'asc',
      sortValue: (a) => a.ticker,
      headerMaxWidth: 'max-w-[180px]',
      headerClassName: 'min-w-[230px] px-3',
      cellClassName: 'min-w-[230px] px-3',
      cell: (asset) => {
        const market = asset.market || 'ASX'
        const role = ASSET_INSIGHTS[asset.ticker]?.role[lang]
        return (
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectDetail(asset)
                }}
                className="cursor-pointer rounded-sm text-sm font-semibold text-foreground hover:underline"
              >
                {asset.ticker}
              </button>
              <Badge variant="outline" className="px-1.5 py-0 text-xs font-normal">
                {market}
              </Badge>
              {role && (
                <span className="hidden text-xs text-muted-foreground 2xl:inline">{role}</span>
              )}
            </div>
            <div className="mt-0.5 max-w-[230px] truncate text-xs text-muted-foreground">
              {asset.name}
            </div>
          </div>
        )
      },
    },
    {
      id: 'trend5y',
      header: t.colTrend5y,
      headerMaxWidth: 'max-w-[110px]',
      headerClassName: 'min-w-[110px] px-3',
      cellClassName: 'min-w-[110px] px-3',
      cell: (asset) => (
        <Sparkline
          history={asset.history}
          positive={(asset.cagr['5y'] ?? asset.cagr['3y'] ?? 0) >= 0}
          width={80}
          height={26}
        />
      ),
    },
    {
      id: 'price',
      header: t.colPrice,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (a) => convertToAud(a.price, a.currency, fxRate, audToUsd),
      headerMaxWidth: 'max-w-[110px]',
      headerClassName: 'min-w-[110px] px-3',
      cellClassName: 'min-w-[110px] whitespace-nowrap px-3 font-medium tabular-nums text-foreground',
      cell: (asset) =>
        formatAssetPrice(asset.price, asset.currency, currency, fxRate, audToUsd, {
          decimals: 2,
          lang,
        }),
    },
    {
      id: 'changePercent',
      header: t.col1d,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (a) => a.changePercent,
      headerMaxWidth: 'max-w-[110px]',
      headerClassName: 'min-w-[110px] px-3',
      cellClassName: 'min-w-[110px] whitespace-nowrap px-3 tabular-nums',
      cell: (asset) => (
        <Badge variant={asset.changePercent >= 0 ? 'gain' : 'loss'}>
          {formatPct(asset.changePercent, { signed: true })}
        </Badge>
      ),
    },
    {
      id: 'cagr1y',
      header: t.col1y,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (a) => a.cagr['1y'] ?? -999,
      headerMaxWidth: 'max-w-[115px]',
      headerClassName: 'min-w-[115px] px-3',
      cellClassName: 'min-w-[115px] whitespace-nowrap px-3 font-medium tabular-nums',
      cell: (asset) => (
        <span
          className={cn(
            asset.cagr['1y'] == null
              ? 'text-muted-foreground'
              : asset.cagr['1y'] >= 0
                ? 'text-gain'
                : 'text-loss'
          )}
        >
          {formatPct(asset.cagr['1y'], { signed: true, decimals: 1 })}
        </span>
      ),
    },
    {
      id: 'cagr5y',
      header: t.col5yPa,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (a) => a.cagr['5y'] ?? a.cagr['3y'] ?? -999,
      headerMaxWidth: 'max-w-[125px]',
      headerClassName: 'min-w-[125px] px-3',
      cellClassName: 'min-w-[125px] whitespace-nowrap px-3 font-semibold tabular-nums',
      cell: (asset) => {
        const val = asset.cagr['5y'] ?? asset.cagr['3y']
        return (
          <span
            className={cn(
              val == null ? 'text-muted-foreground' : val >= 0 ? 'text-gain' : 'text-loss'
            )}
          >
            {formatPct(val, { signed: true, decimals: 1 })}
            {asset.cagr['5y'] == null && asset.cagr['3y'] != null && (
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                ({t.horizonLabels['3y']})
              </span>
            )}
          </span>
        )
      },
    },
    {
      id: 'cagr10y',
      header: t.col10yPa,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (a) => a.cagr['10y'] ?? -999,
      headerMaxWidth: 'max-w-[125px]',
      headerClassName: 'min-w-[125px] px-3',
      cellClassName: 'min-w-[125px] whitespace-nowrap px-3 tabular-nums text-muted-foreground',
      cell: (asset) => formatPct(asset.cagr['10y'], { signed: true, decimals: 1 }),
    },
    {
      id: 'dividendYield',
      header: t.colYield,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (a) => a.dividendYield,
      headerMaxWidth: 'max-w-[120px]',
      headerClassName: 'min-w-[120px] px-3',
      cellClassName: 'min-w-[120px] whitespace-nowrap px-3 tabular-nums text-foreground',
      cell: (asset) => `${asset.dividendYield.toFixed(2)}%`,
    },
    {
      id: 'mer',
      header: t.colMer,
      align: 'right',
      sortable: true,
      defaultSortDir: 'asc',
      sortValue: (a) => a.mer,
      headerMaxWidth: 'max-w-[125px]',
      headerClassName: 'min-w-[125px] px-3',
      cellClassName: 'min-w-[125px] whitespace-nowrap px-3 tabular-nums text-muted-foreground',
      cell: (asset) => (asset.mer > 0 ? `${asset.mer.toFixed(2)}%` : '—'),
    },
    {
      id: 'action',
      header: t.colAction,
      align: 'right',
      headerMaxWidth: 'max-w-[96px]',
      headerClassName: 'min-w-[96px] pl-3 pr-4',
      cellClassName: 'min-w-[96px] whitespace-nowrap pl-3 pr-4',
      cell: (asset) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => onSimulate(asset)}
          >
            {t.simulate}
          </Button>
        </div>
      ),
    },
  ]

  const hasActiveFilters = search.trim().length > 0 || selectedCategories.length > 0

  return (
    <div className="space-y-4">
      {/* Multi-market Exchange Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={t.exchangeLabel}
          className="inline-flex flex-wrap rounded-xl border border-border bg-muted p-1 text-xs font-medium"
        >
          {(['ALL', 'ASX', 'US', 'HOSE'] as const).map((mk) => {
            const active = marketFilter === mk
            const label = mk === 'ALL' ? t.allMarkets : mk
            return (
              <button
                key={mk}
                id={`market-tab-${mk.toLowerCase()}`}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onMarketFilterChange(mk)
                  setSelectedCategories([])
                }}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 transition-colors',
                  active
                    ? 'bg-card text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <span>{label}</span>
                <span className="tabular-nums text-muted-foreground">{marketCounts[mk]}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{t.updatedPrefix(formattedUpdated)}</span>
          <Button
            id="refresh-live-btn"
            variant="outline"
            size="sm"
            onClick={onRefreshAll}
            disabled={refreshing}
          >
            {refreshing && <Loader2 className="animate-spin" aria-hidden="true" />}
            {refreshing ? t.refreshing : t.refreshLive}
          </Button>
        </div>
      </div>

      {fetchError && (
        <div className="rounded-lg border border-loss/20 bg-loss-soft px-3.5 py-2 text-xs text-loss">
          {fetchError}
        </div>
      )}

      {/* Remote Search Suggestions */}
      {remoteResults.length > 0 && (
        <Card className="p-3">
          <div className="mb-2 text-xs font-medium text-muted-foreground">{t.availableLive}</div>
          <div className="flex flex-wrap gap-2">
            {remoteResults.map((res) => (
              <Button
                key={res.symbol}
                variant="outline"
                size="xs"
                disabled={loadingTicker === res.symbol}
                onClick={() => void handleAddTicker(res.symbol)}
              >
                {loadingTicker === res.symbol && <Loader2 className="animate-spin" aria-hidden="true" />}
                <span>
                  {res.ticker} ({res.exchange}) · {t.trackBtn}
                </span>
              </Button>
            ))}
          </div>
        </Card>
      )}

      {/* ReUI DataGrid */}
      <DataGrid<AsxAsset>
        data={filtered}
        columns={columns}
        getRowId={(a) => a.ticker}
        caption={t.trackerTitle}
        defaultSort={{ id: 'cagr5y', dir: 'desc' }}
        paginationIdPrefix="tracker"
        search={{
          id: 'tracker-search-input',
          value: search,
          onChange: (next) => {
            setSearch(next)
            setFetchError(null)
            if (next.trim().length < 2) {
              setRemoteResults([])
              setSearchingRemote(false)
            }
          },
          onKeyDown: (e) => {
            if (e.key === 'Enter') {
              const candidate = search.trim().toUpperCase().replace(/[^A-Z0-9.]/g, '')
              if (candidate.length >= 2 && filtered.length === 0) {
                void handleAddTicker(candidate)
              }
            }
          },
          placeholder: t.searchPlaceholder,
          rightSlot: searchingRemote ? (
            <Loader2
              className="pointer-events-none absolute right-2.5 top-1/2 size-3.5 -translate-y-1/2 animate-spin text-muted-foreground"
              aria-hidden="true"
            />
          ) : undefined,
        }}
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearch('')
          setSelectedCategories([])
          setRemoteResults([])
        }}
        enableRowSelection
        renderSelectionActions={(selectedRows, clearSelection) => (
          <>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                for (const row of selectedRows) {
                  if (!watchlist.includes(row.ticker)) onToggleWatchlist(row.ticker)
                }
                clearSelection()
              }}
            >
              {t.gridAddWatchlist}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                for (const row of selectedRows) {
                  if (watchlist.includes(row.ticker)) onToggleWatchlist(row.ticker)
                }
                clearSelection()
              }}
            >
              {t.gridRemoveWatchlist}
            </Button>
          </>
        )}
        onRowClick={onSelectDetail}
        emptyState={
          <div className="space-y-3 px-6 py-12 text-center text-xs text-muted-foreground">
            <p>
              {selectedCategories.includes('Watchlist') && selectedCategories.length === 1
                ? t.watchlistEmpty
                : t.filterEmpty}
            </p>
            {!(selectedCategories.includes('Watchlist') && selectedCategories.length === 1) &&
              /^[A-Za-z0-9.]{2,10}$/.test(search.trim()) && (
                <Button
                  variant="outline"
                  size="sm"
                  disabled={loadingTicker != null}
                  onClick={() => void handleAddTicker(search.trim().toUpperCase())}
                >
                  {loadingTicker ? (
                    <>
                      <Loader2 className="animate-spin" aria-hidden="true" />
                      {t.fetchingLabel}
                    </>
                  ) : (
                    t.fetchLiveBtn(search.trim().toUpperCase().replace(/\.AX$|\.VN$/, ''))
                  )}
                </Button>
              )}
          </div>
        }
        labels={{
          rowsPerPage: t.gridRowsPerPage,
          showingRange: t.gridShowingRange,
          selectedCount: t.gridSelectedCount,
          resetFilters: t.gridResetFilters,
          clearSelection: t.gridClearSelection,
          selectAll: t.gridSelectAll,
          selectRow: t.gridSelectRow,
          firstPage: t.gridFirstPage,
          prevPage: t.gridPrevPage,
          nextPage: t.gridNextPage,
          lastPage: t.gridLastPage,
          pageOf: t.gridPageOf,
        }}
      />
    </div>
  )
}
