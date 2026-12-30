import { useState, useEffect, useMemo } from 'react'
import * as Popover from '@radix-ui/react-popover'
import { Check, ChevronsUpDown, Loader2, Search, Globe } from 'lucide-react'
import { cn, formatAssetPrice, formatPct } from '@/lib/utils'
import { searchAsxAssets } from '@/lib/asxApi'
import type { AsxAsset, AsxSearchResult, DisplayCurrency } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Badge } from '@/components/ui/badge'

interface AssetComboboxProps {
  assets: AsxAsset[]
  selectedTicker: string
  onSelect: (asset: AsxAsset) => void
  onLoadRemoteTicker: (ticker: string) => Promise<AsxAsset | null>
  currency: DisplayCurrency
  fxRate: number
  audToUsd: number
  lang: Language
  t: Translations
}

export function AssetCombobox({
  assets,
  selectedTicker,
  onSelect,
  onLoadRemoteTicker,
  currency,
  fxRate,
  audToUsd,
  lang,
  t,
}: AssetComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [remoteResults, setRemoteResults] = useState<AsxSearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [loadingTicker, setLoadingTicker] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const selected = useMemo(
    () => (selectedTicker ? assets.find((a) => a.ticker === selectedTicker) ?? null : null),
    [assets, selectedTicker]
  )

  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return assets
    return assets.filter(
      (a) =>
        a.ticker.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.provider.toLowerCase().includes(q)
    )
  }, [assets, query])

  useEffect(() => {
    const q = query.trim()
    if (!open || q.length < 2) {
      return
    }
    let cancelled = false
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await searchAsxAssets(q)
        if (!cancelled) {
          const existing = new Set(assets.map((a) => a.ticker.toUpperCase()))
          setRemoteResults(res.filter((r) => !existing.has(r.ticker.toUpperCase())))
        }
      } catch {
        if (!cancelled) setRemoteResults([])
      } finally {
        if (!cancelled) setSearching(false)
      }
    }, 300)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query, open, assets])

  const handleRemoteSelect = async (ticker: string) => {
    setErrorMsg(null)
    setLoadingTicker(ticker)
    try {
      const loaded = await onLoadRemoteTicker(ticker)
      if (loaded) {
        onSelect(loaded)
        setOpen(false)
        setQuery('')
      } else {
        setErrorMsg(
          lang === 'vi'
            ? `Không thể tải dữ liệu trực tiếp cho ${ticker}.AX`
            : `Could not load live data for ${ticker}.AX`
        )
      }
    } finally {
      setLoadingTicker(null)
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          id="asset-selector-trigger"
          type="button"
          className={cn(
            'flex w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 py-2.5 text-left shadow-xs transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring cursor-pointer'
          )}
        >
          {selected ? (
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold tracking-tight text-foreground">
                  {selected.ticker}
                </span>
                <Badge variant="secondary" className="px-1.5 py-0 text-xs font-medium">
                  {selected.market || 'ASX'}
                </Badge>
                <span className="ml-auto text-xs font-medium tabular-nums text-foreground">
                  {formatAssetPrice(selected.price, selected.currency, currency, fxRate, audToUsd, { decimals: 2, lang })}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">{selected.name}</p>
            </div>
          ) : (
            <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
              {t.selectAssetPlaceholder}
            </span>
          )}
          <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-50 w-[var(--radix-popover-trigger-width)] min-w-[300px] overflow-hidden rounded-xl border border-border bg-popover shadow-lg"
        >
          <div className="flex items-center border-b border-border px-3 py-2">
            <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              id="asset-selector-search"
              autoFocus
              value={query}
              onChange={(e) => {
                const next = e.target.value
                setQuery(next)
                setErrorMsg(null)
                if (next.trim().length < 2) {
                  setRemoteResults([])
                  setSearching(false)
                }
              }}
              placeholder={t.searchPlaceholder}
              className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {searching && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
          </div>

          {errorMsg && (
            <div className="border-b border-border bg-loss-soft px-3 py-1.5 text-xs text-loss">
              {errorMsg}
            </div>
          )}

          <div className="max-h-72 overflow-y-auto p-1">
            {localMatches.length > 0 && (
              <div className="space-y-0.5">
                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  {lang === 'vi' ? 'Tài sản ASX, Mỹ và HOSE' : 'Tracked ASX, US, and HOSE assets'}
                </div>
                {localMatches.map((asset) => {
                  const isSel = asset.ticker === selectedTicker
                  const headlineCagr = asset.cagr['5y'] ?? asset.cagr['3y'] ?? asset.cagr.max
                  return (
                    <button
                      key={asset.ticker}
                      type="button"
                      onClick={() => {
                        onSelect(asset)
                        setOpen(false)
                        setQuery('')
                      }}
                      className={cn(
                        'flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent',
                        isSel && 'bg-accent/70'
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-foreground">{asset.ticker}</span>
                          <Badge variant="outline" className="px-1 py-0 text-xs font-normal">
                            {asset.market || 'ASX'}
                          </Badge>
                          {isSel && <Check className="h-3 w-3 text-foreground" />}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">{asset.name}</p>
                      </div>
                      <div className="shrink-0 text-right tabular-nums">
                        <div className="text-xs font-medium text-foreground">
                          {formatAssetPrice(asset.price, asset.currency, currency, fxRate, audToUsd, { decimals: 2, lang })}
                        </div>
                        <div
                          className={cn(
                            'text-xs font-medium',
                            (headlineCagr ?? 0) >= 0 ? 'text-gain' : 'text-loss'
                          )}
                        >
                          {headlineCagr != null
                            ? `${formatPct(headlineCagr, { signed: true, decimals: 1 })} ${t.grossPa}`
                            : '—'}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            {remoteResults.length > 0 && (
              <div className="mt-1 space-y-0.5 border-t border-border pt-1">
                <div className="flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  <Globe className="h-3 w-3" />
                  {t.availableLive}
                </div>
                {remoteResults.map((res) => (
                  <button
                    key={res.symbol}
                    type="button"
                    disabled={loadingTicker === res.ticker}
                    onClick={() => handleRemoteSelect(res.ticker)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent disabled:opacity-60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-foreground">{res.ticker}</span>
                        <Badge variant="outline" className="px-1.5 py-0 text-xs">
                          {res.assetType === 'ETF' ? 'ETF' : t.categories['ASX Stocks']}
                        </Badge>
                      </div>
                      <p className="truncate text-[11px] text-muted-foreground">{res.name}</p>
                    </div>
                    {loadingTicker === res.ticker ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                    ) : (
                      <span className="text-[11px] font-medium text-muted-foreground">
                        {lang === 'vi' ? 'Tải →' : 'Load →'}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {localMatches.length === 0 && remoteResults.length === 0 && !searching && (
              <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                {t.filterEmpty}
              </div>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
