import { useMemo, useState } from 'react'
import { Loader2, Pencil, Trash2 } from 'lucide-react'
import { cn, formatAssetPrice, formatMoney, formatNativePrice, formatPct } from '@/lib/utils'
import { convertToAud } from '@/lib/currency'
import { toIsoDate } from '@/lib/calculator'
import { MARKET_BROKERS } from '@/data/brokers'
import type {
  AsxAsset,
  DisplayCurrency,
  InvestmentHolding,
  MarketExchange,
} from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { NumberField } from '@/components/ui/number-field'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { DataGrid, type DataGridColumn, type DataGridFacetFilter } from '@/components/ui/data-grid'

interface InvestmentsViewProps {
  holdings: InvestmentHolding[]
  assets: AsxAsset[]
  refreshing: boolean
  onRefreshAll: () => void
  onAddHolding: (holding: Omit<InvestmentHolding, 'id'>) => void
  onUpdateHolding: (holding: InvestmentHolding) => void
  onDeleteHoldings: (ids: string[]) => void
  onOpenAssetDetail: (asset: AsxAsset) => void
  onSimulateAsset: (asset: AsxAsset) => void
  currency: DisplayCurrency
  audToVnd: number
  audToUsd: number
  lang: Language
  t: Translations
}

interface EnrichedHolding extends InvestmentHolding {
  linkedAsset: AsxAsset | undefined
  livePriceNative: number
  costNative: number
  currentValueNative: number
  costAud: number
  currentValueAud: number
  feeAud: number
  returnAud: number
  returnPct: number
  estAnnualDivAud: number
  perfState: 'gain' | 'loss'
}

type EntryMode = 'units' | 'amount'

const DEFAULT_BROKER_BY_MARKET: Record<MarketExchange, string> = {
  ASX: 'CMC Invest',
  US: 'Interactive Brokers',
  HOSE: 'SSI Securities',
}

function formatUnits(value: number): string {
  if (!Number.isFinite(value)) return '0'
  return Number.isInteger(value)
    ? value.toLocaleString('en-US')
    : value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 3 })
}

function downloadInvestmentsCsv(rows: EnrichedHolding[], filename: string) {
  const headers = [
    'Date',
    'Ticker',
    'Asset',
    'Market',
    'Units',
    'Buy price',
    'Live price',
    'Currency',
    'Fee',
    'Total cost',
    'Current value',
    'Return',
    'Return (%)',
    'Broker',
    'Note',
  ]
  const csvRows = rows.map((r) => [
    r.date,
    r.ticker,
    `"${r.assetName.replace(/"/g, '""')}"`,
    r.market,
    String(r.units),
    String(r.buyPrice),
    String(r.livePriceNative),
    r.nativeCurrency,
    String(r.fee),
    r.costNative.toFixed(2),
    r.currentValueNative.toFixed(2),
    (r.currentValueNative - r.costNative).toFixed(2),
    r.returnPct.toFixed(2),
    `"${r.broker.replace(/"/g, '""')}"`,
    `"${(r.note || '').replace(/"/g, '""')}"`,
  ])
  const csv = [headers.join(','), ...csvRows.map((line) => line.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function InvestmentsView({
  holdings,
  assets,
  refreshing,
  onRefreshAll,
  onAddHolding,
  onUpdateHolding,
  onDeleteHoldings,
  onOpenAssetDetail,
  onSimulateAsset,
  currency,
  audToVnd,
  audToUsd,
  lang,
  t,
}: InvestmentsViewProps) {
  const [search, setSearch] = useState('')
  const [marketFilter, setMarketFilter] = useState<string[]>([])
  const [perfFilter, setPerfFilter] = useState<string[]>([])
  const [brokerFilter, setBrokerFilter] = useState<string[]>([])

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [todayIso] = useState(() => toIsoDate(new Date()))
  const defaultAsset = assets.find((a) => a.ticker === 'VAS') || assets[0]

  const [entryMode, setEntryMode] = useState<EntryMode>('units')
  const [formTicker, setFormTicker] = useState<string>(defaultAsset?.ticker || 'VAS')
  const [formDate, setFormDate] = useState<string>(todayIso)
  const [formUnits, setFormUnits] = useState<number>(10)
  const [formAmount, setFormAmount] = useState<number>(2000)
  const [formBuyPrice, setFormBuyPrice] = useState<number>(defaultAsset?.price || 100)
  const [formFee, setFormFee] = useState<number>(0)
  const [formBroker, setFormBroker] = useState<string>(
    DEFAULT_BROKER_BY_MARKET[defaultAsset?.market || 'ASX']
  )
  const [formNote, setFormNote] = useState<string>('')

  const assetMap = useMemo(() => {
    const map = new Map<string, AsxAsset>()
    for (const a of assets) map.set(a.ticker, a)
    return map
  }, [assets])

  const formAsset = useMemo(
    () => assetMap.get(formTicker) || defaultAsset,
    [assetMap, defaultAsset, formTicker]
  )

  const fmtAud = (audVal: number, opts?: { decimals?: number; signed?: boolean }) => {
    const decimals = opts?.decimals ?? 0
    if (opts?.signed && audVal > 0) {
      return `+${formatMoney(audVal, currency, audToVnd, { decimals, lang })}`
    }
    return formatMoney(audVal, currency, audToVnd, { decimals, lang })
  }

  const enriched: EnrichedHolding[] = useMemo(() => {
    return holdings.map((h) => {
      const linkedAsset = assetMap.get(h.ticker)
      const livePriceNative = linkedAsset ? linkedAsset.price : h.buyPrice
      const costNative = h.units * h.buyPrice + h.fee
      const currentValueNative = h.units * livePriceNative
      const costAud = convertToAud(costNative, h.nativeCurrency, audToVnd, audToUsd)
      const currentValueAud = convertToAud(currentValueNative, h.nativeCurrency, audToVnd, audToUsd)
      const feeAud = convertToAud(h.fee, h.nativeCurrency, audToVnd, audToUsd)
      const returnAud = currentValueAud - costAud
      const returnPct = costAud > 0 ? (returnAud / costAud) * 100 : 0
      const estAnnualDivAud = linkedAsset ? currentValueAud * (linkedAsset.dividendYield / 100) : 0
      const perfState: 'gain' | 'loss' = returnAud >= 0 ? 'gain' : 'loss'
      return {
        ...h,
        linkedAsset,
        livePriceNative,
        costNative,
        currentValueNative,
        costAud,
        currentValueAud,
        feeAud,
        returnAud,
        returnPct,
        estAnnualDivAud,
        perfState,
      }
    })
  }, [assetMap, audToUsd, audToVnd, holdings])

  const kpis = useMemo(() => {
    let totalValueAud = 0
    let totalCostAud = 0
    let totalFeesAud = 0
    let totalDivAud = 0
    const tickers = new Set<string>()
    for (const r of enriched) {
      totalValueAud += r.currentValueAud
      totalCostAud += r.costAud
      totalFeesAud += r.feeAud
      totalDivAud += r.estAnnualDivAud
      tickers.add(r.ticker)
    }
    const totalReturnAud = totalValueAud - totalCostAud
    const totalReturnPct = totalCostAud > 0 ? (totalReturnAud / totalCostAud) * 100 : 0
    const weightedYieldPct = totalValueAud > 0 ? (totalDivAud / totalValueAud) * 100 : 0
    return {
      totalValueAud,
      totalCostAud,
      totalFeesAud,
      totalReturnAud,
      totalReturnPct,
      totalDivAud,
      weightedYieldPct,
      lotsCount: enriched.length,
      uniqueCount: tickers.size,
    }
  }, [enriched])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return enriched.filter((r) => {
      if (marketFilter.length > 0 && !marketFilter.includes(r.market)) return false
      if (perfFilter.length > 0 && !perfFilter.includes(r.perfState)) return false
      if (brokerFilter.length > 0 && !brokerFilter.includes(r.broker)) return false
      if (!q) return true
      return (
        r.ticker.toLowerCase().includes(q) ||
        r.assetName.toLowerCase().includes(q) ||
        r.broker.toLowerCase().includes(q) ||
        r.market.toLowerCase().includes(q) ||
        r.date.toLowerCase().includes(q) ||
        (r.note || '').toLowerCase().includes(q)
      )
    })
  }, [brokerFilter, enriched, marketFilter, perfFilter, search])

  const filters: DataGridFacetFilter[] = useMemo(() => {
    const mCount: Record<string, number> = { ASX: 0, US: 0, HOSE: 0 }
    const pCount: Record<string, number> = { gain: 0, loss: 0 }
    const bCount = new Map<string, number>()
    for (const r of enriched) {
      mCount[r.market] = (mCount[r.market] || 0) + 1
      pCount[r.perfState] = (pCount[r.perfState] || 0) + 1
      if (r.broker) bCount.set(r.broker, (bCount.get(r.broker) || 0) + 1)
    }
    return [
      {
        id: 'market',
        label: t.invColMarket,
        selected: marketFilter,
        onChange: setMarketFilter,
        options: (['ASX', 'US', 'HOSE'] as MarketExchange[]).map((m) => ({
          value: m,
          label: m,
          count: mCount[m],
        })),
      },
      {
        id: 'performance',
        label: t.invFilterPerformance,
        selected: perfFilter,
        onChange: setPerfFilter,
        options: [
          { value: 'gain', label: t.invPerfGain, count: pCount.gain },
          { value: 'loss', label: t.invPerfLoss, count: pCount.loss },
        ],
      },
      {
        id: 'broker',
        label: t.invColBroker,
        selected: brokerFilter,
        onChange: setBrokerFilter,
        options: Array.from(bCount.entries())
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([value, count]) => ({ value, label: value, count })),
      },
    ]
  }, [brokerFilter, enriched, marketFilter, perfFilter, t])

  const hasActiveFilters =
    search.trim().length > 0 ||
    marketFilter.length > 0 ||
    perfFilter.length > 0 ||
    brokerFilter.length > 0

  const openAddDialog = () => {
    setEditingId(null)
    setEntryMode('units')
    const target = defaultAsset
    if (target) {
      setFormTicker(target.ticker)
      setFormBuyPrice(Number(target.price.toFixed(target.currency === 'VND' ? 0 : 2)))
      setFormAmount(target.currency === 'VND' ? 10000000 : 2000)
      setFormBroker(DEFAULT_BROKER_BY_MARKET[target.market || 'ASX'])
    }
    setFormDate(todayIso)
    setFormUnits(10)
    setFormFee(0)
    setFormNote('')
    setDialogOpen(true)
  }

  const openEditDialog = (row: EnrichedHolding) => {
    setEditingId(row.id)
    setEntryMode('units')
    setFormTicker(row.ticker)
    setFormDate(row.date)
    setFormUnits(row.units)
    setFormAmount(Number((row.units * row.buyPrice).toFixed(row.nativeCurrency === 'VND' ? 0 : 2)))
    setFormBuyPrice(row.buyPrice)
    setFormFee(row.fee)
    setFormBroker(row.broker)
    setFormNote(row.note || '')
    setDialogOpen(true)
  }

  const handleTickerChange = (nextTicker: string) => {
    setFormTicker(nextTicker)
    const target = assetMap.get(nextTicker)
    if (target && !editingId) {
      setFormBuyPrice(Number(target.price.toFixed(target.currency === 'VND' ? 0 : 2)))
      setFormAmount(target.currency === 'VND' ? 10000000 : 2000)
      setFormBroker(DEFAULT_BROKER_BY_MARKET[target.market || 'ASX'])
    }
  }

  const resolvedUnits = useMemo(() => {
    if (entryMode === 'units') return Math.max(0, formUnits)
    if (formBuyPrice <= 0) return 0
    return Math.max(0, formAmount / formBuyPrice)
  }, [entryMode, formAmount, formBuyPrice, formUnits])

  const livePreview = useMemo(() => {
    if (!formAsset) return null
    const nativeCurrency = (
      formAsset.currency.toUpperCase() === 'USD'
        ? 'USD'
        : formAsset.currency.toUpperCase() === 'VND'
          ? 'VND'
          : 'AUD'
    ) as 'AUD' | 'USD' | 'VND'
    const costNative = resolvedUnits * Math.max(0, formBuyPrice) + Math.max(0, formFee)
    const valueNative = resolvedUnits * formAsset.price
    const costAud = convertToAud(costNative, nativeCurrency, audToVnd, audToUsd)
    const valueAud = convertToAud(valueNative, nativeCurrency, audToVnd, audToUsd)
    const returnAud = valueAud - costAud
    const returnPct = costAud > 0 ? (returnAud / costAud) * 100 : 0
    return {
      nativeCurrency,
      livePriceNative: formAsset.price,
      costAud,
      valueAud,
      returnAud,
      returnPct,
    }
  }, [audToUsd, audToVnd, formAsset, formBuyPrice, formFee, resolvedUnits])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formAsset || resolvedUnits <= 0 || formBuyPrice <= 0) return
    const nativeCurrency = (
      formAsset.currency.toUpperCase() === 'USD'
        ? 'USD'
        : formAsset.currency.toUpperCase() === 'VND'
          ? 'VND'
          : 'AUD'
    ) as 'AUD' | 'USD' | 'VND'
    const roundedUnits = Number(resolvedUnits.toFixed(4))
    const payload = {
      date: formDate || todayIso,
      ticker: formAsset.ticker,
      assetName: formAsset.name,
      market: formAsset.market || 'ASX',
      units: roundedUnits,
      buyPrice: Math.max(0, formBuyPrice),
      nativeCurrency,
      fee: Math.max(0, formFee),
      broker: formBroker.trim() || DEFAULT_BROKER_BY_MARKET[formAsset.market || 'ASX'],
      note: formNote.trim() || undefined,
    }
    if (editingId) {
      onUpdateHolding({ id: editingId, ...payload })
    } else {
      onAddHolding(payload)
    }
    setDialogOpen(false)
  }

  const columns: DataGridColumn<EnrichedHolding>[] = [
    {
      id: 'date',
      header: t.invColDate,
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (r) => r.date,
      headerMaxWidth: 'max-w-[88px]',
      headerClassName: 'px-2.5',
      cellClassName: 'whitespace-nowrap px-2.5 tabular-nums text-muted-foreground',
      cell: (r) => r.date,
    },
    {
      id: 'asset',
      header: t.invColAsset,
      sortable: true,
      defaultSortDir: 'asc',
      sortValue: (r) => r.ticker,
      headerMaxWidth: 'max-w-[140px]',
      headerClassName: 'px-2.5',
      cellClassName: 'min-w-[130px] max-w-[170px] px-2.5',
      cell: (r) => (
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                if (r.linkedAsset) onOpenAssetDetail(r.linkedAsset)
              }}
              className="cursor-pointer rounded-sm text-sm font-semibold text-foreground hover:underline"
            >
              {r.ticker}
            </button>
            <Badge variant="outline" className="px-1.5 py-0 text-[11px] font-normal 2xl:hidden">
              {r.market}
            </Badge>
          </div>
          <div className="max-w-[155px] truncate text-xs text-muted-foreground">
            {r.note || r.assetName}
          </div>
        </div>
      ),
    },
    {
      id: 'market',
      header: t.invColMarket,
      sortable: true,
      defaultSortDir: 'asc',
      sortValue: (r) => r.market,
      headerMaxWidth: 'max-w-[82px]',
      headerClassName: 'hidden px-2.5 2xl:table-cell',
      cellClassName: 'hidden whitespace-nowrap px-2.5 2xl:table-cell',
      cell: (r) => (
        <Badge variant="outline" className="px-1.5 py-0 text-xs font-normal">
          {r.market}
        </Badge>
      ),
    },
    {
      id: 'units',
      header: t.invColUnits,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (r) => r.units,
      headerMaxWidth: 'max-w-[68px]',
      headerClassName: 'px-2.5',
      cellClassName: 'whitespace-nowrap px-2.5 tabular-nums text-foreground',
      cell: (r) => formatUnits(r.units),
    },
    {
      id: 'buyPrice',
      header: t.invColBuyPrice,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (r) => convertToAud(r.buyPrice, r.nativeCurrency, audToVnd, audToUsd),
      headerMaxWidth: 'max-w-[92px]',
      headerClassName: 'hidden px-2.5 2xl:table-cell',
      cellClassName: 'hidden whitespace-nowrap px-2.5 tabular-nums text-muted-foreground 2xl:table-cell',
      cell: (r) =>
        formatAssetPrice(r.buyPrice, r.nativeCurrency, currency, audToVnd, audToUsd, {
          decimals: 2,
          lang,
        }),
    },
    {
      id: 'cost',
      header: t.invColCost,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (r) => r.costAud,
      headerMaxWidth: 'max-w-[96px]',
      headerClassName: 'px-2.5',
      cellClassName: 'whitespace-nowrap px-2.5 tabular-nums text-muted-foreground',
      cell: (r) => fmtAud(r.costAud),
    },
    {
      id: 'value',
      header: t.invColValue,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (r) => r.currentValueAud,
      headerMaxWidth: 'max-w-[104px]',
      headerClassName: 'px-2.5',
      cellClassName: 'whitespace-nowrap px-2.5 font-semibold tabular-nums text-foreground',
      cell: (r) => fmtAud(r.currentValueAud),
    },
    {
      id: 'returnAud',
      header: t.invColReturn,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (r) => r.returnAud,
      headerMaxWidth: 'max-w-[92px]',
      headerClassName: 'px-2.5',
      cellClassName: 'whitespace-nowrap px-2.5 font-medium tabular-nums',
      cell: (r) => (
        <span className={cn(r.returnAud >= 0 ? 'text-gain' : 'text-loss')}>
          {fmtAud(r.returnAud, { signed: true })}
        </span>
      ),
    },
    {
      id: 'returnPct',
      header: t.invColReturnPct,
      align: 'right',
      sortable: true,
      defaultSortDir: 'desc',
      sortValue: (r) => r.returnPct,
      headerMaxWidth: 'max-w-[92px]',
      headerClassName: 'px-2.5',
      cellClassName: 'whitespace-nowrap px-2.5 tabular-nums',
      cell: (r) => (
        <Badge variant={r.returnPct >= 0 ? 'gain' : 'loss'}>
          {formatPct(r.returnPct, { signed: true, decimals: 1 })}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: t.colAction,
      align: 'right',
      headerMaxWidth: 'max-w-[116px]',
      headerClassName: 'pl-2 pr-4',
      cellClassName: 'whitespace-nowrap pl-2 pr-4',
      cell: (r) => (
        <div
          className="inline-flex items-center justify-end gap-0.5"
          onClick={(e) => e.stopPropagation()}
        >
          {r.linkedAsset && (
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onSimulateAsset(r.linkedAsset!)}
              className="mr-0.5"
            >
              {t.simulate}
            </Button>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`${t.editInvestmentLabel}: ${r.ticker}`}
                onClick={() => openEditDialog(r)}
                className="text-muted-foreground hover:text-foreground"
              >
                <Pencil aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t.editInvestmentLabel}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`${t.deleteInvestmentLabel}: ${r.ticker}`}
                onClick={() => onDeleteHoldings([r.id])}
                className="text-muted-foreground hover:bg-loss-soft hover:text-loss"
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t.deleteInvestmentLabel}</TooltipContent>
          </Tooltip>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-5">
      {/* ReUI KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="space-y-1 p-4">
          <div className="text-xs font-medium text-muted-foreground">{t.invKpiValue}</div>
          <div className="break-words text-2xl font-semibold tracking-tight tabular-nums text-foreground">
            {kpis.lotsCount > 0 ? fmtAud(kpis.totalValueAud) : '—'}
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {t.invPositionsMeta(kpis.lotsCount, kpis.uniqueCount)}
          </p>
        </Card>

        <Card className="space-y-1 p-4">
          <div className="text-xs font-medium text-muted-foreground">{t.invKpiInvested}</div>
          <div className="break-words text-2xl font-semibold tracking-tight tabular-nums text-foreground">
            {kpis.lotsCount > 0 ? fmtAud(kpis.totalCostAud) : '—'}
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {kpis.lotsCount > 0
              ? t.invFeesMeta(fmtAud(kpis.totalFeesAud, { decimals: currency === 'AUD' ? 2 : 0 }))
              : '—'}
          </p>
        </Card>

        <Card className="space-y-1 p-4">
          <div className="text-xs font-medium text-muted-foreground">{t.invKpiReturn}</div>
          <div
            className={cn(
              'break-words text-2xl font-semibold tracking-tight tabular-nums',
              kpis.lotsCount === 0
                ? 'text-foreground'
                : kpis.totalReturnAud >= 0
                  ? 'text-gain'
                  : 'text-loss'
            )}
          >
            {kpis.lotsCount > 0 ? fmtAud(kpis.totalReturnAud, { signed: true }) : '—'}
          </div>
          <p
            className={cn(
              'text-xs font-medium tabular-nums',
              kpis.lotsCount === 0
                ? 'text-muted-foreground'
                : kpis.totalReturnPct >= 0
                  ? 'text-gain'
                  : 'text-loss'
            )}
          >
            {kpis.lotsCount > 0
              ? t.invOverallReturnMeta(formatPct(kpis.totalReturnPct, { signed: true, decimals: 1 }))
              : '—'}
          </p>
        </Card>

        <Card className="space-y-1 p-4">
          <div className="text-xs font-medium text-muted-foreground">{t.invKpiDividends}</div>
          <div className="break-words text-2xl font-semibold tracking-tight tabular-nums text-foreground">
            {kpis.lotsCount > 0 ? fmtAud(kpis.totalDivAud) : '—'}
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {kpis.lotsCount > 0 ? t.invYieldMeta(`${kpis.weightedYieldPct.toFixed(2)}%`) : '—'}
          </p>
        </Card>
      </div>

      {/* Main ReUI DataGrid */}
      <DataGrid<EnrichedHolding>
        data={filteredRows}
        columns={columns}
        getRowId={(r) => r.id}
        caption={t.investmentsTitle}
        defaultSort={{ id: 'date', dir: 'desc' }}
        paginationIdPrefix="investments"
        search={{
          id: 'investments-search-input',
          value: search,
          onChange: setSearch,
          placeholder: t.investmentsSearchPlaceholder,
        }}
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          setSearch('')
          setMarketFilter([])
          setPerfFilter([])
          setBrokerFilter([])
        }}
        toolbarRight={
          <>
            <Button
              id="investments-refresh-btn"
              type="button"
              variant="outline"
              size="sm"
              disabled={refreshing}
              onClick={onRefreshAll}
            >
              {refreshing && <Loader2 className="animate-spin" aria-hidden="true" />}
              {refreshing ? t.refreshing : t.refreshLive}
            </Button>
            <Button id="add-investment-btn" type="button" size="sm" onClick={openAddDialog}>
              {t.addInvestmentBtn}
            </Button>
          </>
        }
        enableRowSelection
        renderSelectionActions={(selectedRows, clearSelection) => (
          <>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => downloadInvestmentsCsv(selectedRows, `arden-investments-${todayIso}.csv`)}
            >
              {t.gridExportSelected}
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="xs"
              onClick={() => {
                onDeleteHoldings(selectedRows.map((r) => r.id))
                clearSelection()
              }}
            >
              {t.gridDeleteSelected}
            </Button>
          </>
        )}
        onRowClick={(r) => {
          if (r.linkedAsset) onOpenAssetDetail(r.linkedAsset)
        }}
        emptyState={
          <div className="px-6 py-12 text-center text-xs text-muted-foreground">
            {holdings.length === 0 ? t.investmentsEmptyFirst : t.investmentsEmpty}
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

      {/* Add / Edit Investment Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId ? t.editInvestmentTitle : t.addInvestmentTitle}</DialogTitle>
            <DialogDescription>{t.addInvestmentDesc}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="mt-2 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="inv-asset-select" className="text-xs font-medium text-foreground">
                {t.invColAsset}
              </label>
              <select
                id="inv-asset-select"
                value={formTicker}
                onChange={(e) => handleTickerChange(e.target.value)}
                className="h-9 w-full cursor-pointer rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
              >
                {assets.map((a) => (
                  <option key={a.ticker} value={a.ticker}>
                    {a.ticker} ({a.market || 'ASX'}) — {a.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="inv-date-input" className="text-xs font-medium text-foreground">
                  {t.invColDate}
                </label>
                <input
                  id="inv-date-input"
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs tabular-nums text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
                />
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-foreground">{t.entryModeLabel}</span>
                <div
                  role="group"
                  aria-label={t.entryModeLabel}
                  className="grid h-9 grid-cols-2 rounded-lg bg-muted p-0.5 text-xs font-medium"
                >
                  <button
                    id="entry-mode-units"
                    type="button"
                    aria-pressed={entryMode === 'units'}
                    onClick={() => setEntryMode('units')}
                    className={cn(
                      'cursor-pointer rounded-md px-2 transition-colors',
                      entryMode === 'units'
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {t.entryModeUnits}
                  </button>
                  <button
                    id="entry-mode-amount"
                    type="button"
                    aria-pressed={entryMode === 'amount'}
                    onClick={() => setEntryMode('amount')}
                    className={cn(
                      'cursor-pointer rounded-md px-2 transition-colors',
                      entryMode === 'amount'
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {t.entryModeAmount}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {entryMode === 'units' ? (
                <div className="space-y-1.5">
                  <label htmlFor="inv-units-input" className="text-xs font-medium text-foreground">
                    {t.invColUnits}
                  </label>
                  <NumberField
                    id="inv-units-input"
                    value={formUnits}
                    onChange={(v) => setFormUnits(Math.max(0, v))}
                    min={0}
                    step={1}
                    decimals={3}
                    ariaLabel={t.invColUnits}
                    decrementLabel={t.decreaseAmount(t.invColUnits)}
                    incrementLabel={t.increaseAmount(t.invColUnits)}
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label htmlFor="inv-amount-input" className="text-xs font-medium text-foreground">
                    {t.amountInvestedLabel} ({formAsset?.currency || 'AUD'})
                  </label>
                  <NumberField
                    id="inv-amount-input"
                    value={formAmount}
                    onChange={(v) => setFormAmount(Math.max(0, v))}
                    min={0}
                    step={formAsset?.currency === 'VND' ? 1000000 : 100}
                    decimals={formAsset?.currency === 'VND' ? 0 : 2}
                    ariaLabel={t.amountInvestedLabel}
                    decrementLabel={t.decreaseAmount(t.amountInvestedLabel)}
                    incrementLabel={t.increaseAmount(t.amountInvestedLabel)}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="inv-buyprice-input" className="text-xs font-medium text-foreground">
                  {t.invColBuyPrice} ({formAsset?.currency || 'AUD'})
                </label>
                <NumberField
                  id="inv-buyprice-input"
                  value={formBuyPrice}
                  onChange={(v) => setFormBuyPrice(Math.max(0, v))}
                  min={0}
                  step={formAsset?.currency === 'VND' ? 100 : 1}
                  decimals={formAsset?.currency === 'VND' ? 0 : 2}
                  ariaLabel={t.invColBuyPrice}
                  decrementLabel={t.decreaseAmount(t.invColBuyPrice)}
                  incrementLabel={t.increaseAmount(t.invColBuyPrice)}
                />
              </div>
            </div>

            {entryMode === 'amount' && (
              <p className="text-xs text-muted-foreground tabular-nums">
                {t.calculatedUnitsLabel(formatUnits(Number(resolvedUnits.toFixed(4))))}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="inv-fee-input" className="text-xs font-medium text-foreground">
                  {t.invColFee} ({formAsset?.currency || 'AUD'})
                </label>
                <NumberField
                  id="inv-fee-input"
                  value={formFee}
                  onChange={(v) => setFormFee(Math.max(0, v))}
                  min={0}
                  step={formAsset?.currency === 'VND' ? 1000 : 1}
                  decimals={formAsset?.currency === 'VND' ? 0 : 2}
                  ariaLabel={t.invColFee}
                  decrementLabel={t.decreaseAmount(t.invColFee)}
                  incrementLabel={t.increaseAmount(t.invColFee)}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="inv-broker-input" className="text-xs font-medium text-foreground">
                  {t.invColBroker}
                </label>
                <Input
                  id="inv-broker-input"
                  list="inv-broker-suggestions"
                  value={formBroker}
                  onChange={(e) => setFormBroker(e.target.value)}
                  placeholder="CMC Invest"
                />
                <datalist id="inv-broker-suggestions">
                  {(MARKET_BROKERS[formAsset?.market || 'ASX'] || []).map((broker) => (
                    <option key={broker.id} value={broker.name} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="inv-note-input" className="text-xs font-medium text-foreground">
                {t.invColNote}
              </label>
              <Input
                id="inv-note-input"
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
                placeholder="Monthly buy"
              />
            </div>

            {/* Live Performance Preview Box */}
            {livePreview && (
              <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3.5 text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-foreground">{t.livePreviewTitle}</span>
                  <span className="text-muted-foreground">
                    {t.livePriceLabel}: {formatNativePrice(livePreview.livePriceNative, livePreview.nativeCurrency)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-t border-border/70 pt-2">
                  <div>
                    <div className="text-muted-foreground">{t.invColCost}</div>
                    <div className="mt-0.5 font-medium text-foreground">
                      {fmtAud(livePreview.costAud)}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">{t.invColValue}</div>
                    <div className="mt-0.5 font-semibold text-foreground">
                      {fmtAud(livePreview.valueAud)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-muted-foreground">{t.invColReturn}</div>
                    <div
                      className={cn(
                        'mt-0.5 font-semibold',
                        livePreview.returnAud >= 0 ? 'text-gain' : 'text-loss'
                      )}
                    >
                      {fmtAud(livePreview.returnAud, { signed: true })} ({formatPct(livePreview.returnPct, { signed: true, decimals: 1 })})
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" size="sm" onClick={() => setDialogOpen(false)}>
                {t.cancel}
              </Button>
              <Button
                id="submit-investment-btn"
                type="submit"
                size="sm"
                disabled={resolvedUnits <= 0 || formBuyPrice <= 0}
              >
                {t.saveBtn}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
