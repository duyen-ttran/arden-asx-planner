import { useState, useEffect, useCallback } from 'react'
import * as Popover from '@radix-ui/react-popover'
import {
  Bookmark,
  Briefcase,
  Calculator,
  Check,
  ChevronRight,
  Home,
  Loader2,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  TrendingUp,
  X,
} from 'lucide-react'
import { cn, formatMoney } from '@/lib/utils'
import { fetchLiveAsxAsset, INITIAL_SNAPSHOT } from '@/lib/asxApi'
import { addYearsIso, calculateProjection, resolveAssetCagr, toIsoDate } from '@/lib/calculator'
import {
  DEFAULT_AUD_TO_USD,
  DEFAULT_CURRENCY_SETTINGS,
  fetchLiveFxRates,
  getActiveFxRate,
} from '@/lib/currency'
import { TRANSLATIONS, type Language } from '@/lib/i18n'
import { SEED_INVESTMENTS } from '@/data/seedInvestments'
import type {
  AsxAsset,
  CurrencySettings,
  DisplayCurrency,
  InvestmentHolding,
  MarketExchange,
  PlannerMode,
  ProjectionParams,
  ReturnHorizon,
  SavedPlan,
} from '@/types/finance'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NumberField } from '@/components/ui/number-field'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { HomeView } from '@/components/HomeView'
import { PlannerView } from '@/components/PlannerView'
import { TrackerView } from '@/components/TrackerView'
import { InvestmentsView } from '@/components/InvestmentsView'
import { PlansView } from '@/components/PlansView'
import { AssetDetailView } from '@/components/AssetDetailView'

type NavTab = 'home' | 'planner' | 'tracker' | 'investments' | 'plans' | 'detail'
type PrimaryTab = 'home' | 'planner' | 'tracker' | 'investments' | 'plans'

const STORAGE_KEYS = {
  theme: 'arden_theme_v1',
  lang: 'arden_lang_v1',
  watchlist: 'arden_watchlist_v2',
  plans: 'arden_plans_v1',
  investments: 'arden_investments_v1',
  customAssets: 'arden_custom_assets_v1',
  sidebarCollapsed: 'arden_sidebar_collapsed_v1',
  currency: 'arden_currency_v2',
}

const TODAY_ISO = toIsoDate(new Date())

const DEFAULT_PARAMS: ProjectionParams = {
  initialAmount: 10000,
  contributionAmount: 500,
  frequency: 'monthly',
  years: 20,
  horizonMode: 'duration',
  startDate: TODAY_ISO,
  endDate: addYearsIso(TODAY_ISO, 20),
  annualReturnPct: 9.0,
  dividendYieldPct: 2.5,
  merFeePct: 0,
  inflationPct: 2.5,
  annualStepUpPct: 0,
  reinvestDividends: true,
}

const DEFAULT_WATCHLIST = ['VAS', 'VGS', 'VOO', 'QQQ', 'E1VFVN30']

const SEED_PLANS: SavedPlan[] = (() => {
  const vas = INITIAL_SNAPSHOT.assets.find((a) => a.ticker === 'VAS')
  const vgs = INITIAL_SNAPSHOT.assets.find((a) => a.ticker === 'VGS')
  const plans: SavedPlan[] = []
  if (vas) {
    const p: ProjectionParams = {
      ...DEFAULT_PARAMS,
      annualReturnPct: resolveAssetCagr(vas, '5y').rate,
      dividendYieldPct: vas.dividendYield,
      merFeePct: vas.mer,
    }
    const s = calculateProjection(p)
    plans.push({
      id: 'seed-vas-20y',
      name: 'VAS 20-year core plan',
      createdAt: INITIAL_SNAPSHOT.updatedAt,
      mode: 'etf',
      ticker: 'VAS',
      assetName: vas.name,
      horizon: '5y',
      params: p,
      finalBalance: s.finalBalance,
      realFinalBalance: s.realFinalBalance,
      totalContributed: s.totalContributed,
      totalGrowth: s.totalGrowth,
    })
  }
  if (vgs) {
    const p: ProjectionParams = {
      ...DEFAULT_PARAMS,
      contributionAmount: 750,
      annualReturnPct: resolveAssetCagr(vgs, '5y').rate,
      dividendYieldPct: vgs.dividendYield,
      merFeePct: vgs.mer,
    }
    const s = calculateProjection(p)
    plans.push({
      id: 'seed-vgs-20y',
      name: 'VGS global growth plan',
      createdAt: INITIAL_SNAPSHOT.updatedAt,
      mode: 'etf',
      ticker: 'VGS',
      assetName: vgs.name,
      horizon: '5y',
      params: p,
      finalBalance: s.finalBalance,
      realFinalBalance: s.realFinalBalance,
      totalContributed: s.totalContributed,
      totalGrowth: s.totalGrowth,
    })
  }
  return plans
})()

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home')
  const [detailTicker, setDetailTicker] = useState<string | null>(null)
  const [detailReturnTab, setDetailReturnTab] = useState<PrimaryTab>('home')
  const [trackerMarket, setTrackerMarket] = useState<'ALL' | MarketExchange>('ALL')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.sidebarCollapsed, false)
  )
  const [currencyOpen, setCurrencyOpen] = useState(false)
  const [currencySettings, setCurrencySettings] = useState<CurrencySettings>(() => {
    const saved = readStorage<Partial<CurrencySettings>>(STORAGE_KEYS.currency, {})
    return {
      currency: saved.currency === 'VND' ? 'VND' : 'AUD',
      fxMode: saved.fxMode === 'custom' ? 'custom' : 'live',
      liveRate:
        typeof saved.liveRate === 'number' && Number.isFinite(saved.liveRate) && saved.liveRate > 0
          ? saved.liveRate
          : DEFAULT_CURRENCY_SETTINGS.liveRate,
      customRate:
        typeof saved.customRate === 'number' && Number.isFinite(saved.customRate) && saved.customRate > 0
          ? saved.customRate
          : DEFAULT_CURRENCY_SETTINGS.customRate,
      audToUsdRate:
        typeof saved.audToUsdRate === 'number' && Number.isFinite(saved.audToUsdRate) && saved.audToUsdRate > 0
          ? saved.audToUsdRate
          : DEFAULT_AUD_TO_USD,
      liveUpdatedAt: typeof saved.liveUpdatedAt === 'string' ? saved.liveUpdatedAt : null,
    }
  })
  const [fxLoading, setFxLoading] = useState(false)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.theme, 'light')
    return saved === 'dark'
  })
  const [lang, setLang] = useState<Language>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.lang, 'en')
    return saved === 'vi' ? 'vi' : 'en'
  })

  const t = TRANSLATIONS[lang]
  const activeFxRate = getActiveFxRate(currencySettings)
  const audToVndDisplay =
    currencySettings.fxMode === 'custom' ? currencySettings.customRate : currencySettings.liveRate
  const audToUsd = currencySettings.audToUsdRate || DEFAULT_AUD_TO_USD

  // Tracked assets hydrated from multi-market snapshot + any user-fetched custom tickers
  const [assets, setAssets] = useState<AsxAsset[]>(() => {
    const extras = readStorage<AsxAsset[]>(STORAGE_KEYS.customAssets, [])
    const existing = new Set(INITIAL_SNAPSHOT.assets.map((a) => a.ticker))
    const merged = [...INITIAL_SNAPSHOT.assets]
    for (const ex of extras) {
      if (!existing.has(ex.ticker)) merged.push(ex)
    }
    return merged
  })
  const [updatedAt, setUpdatedAt] = useState<string>(INITIAL_SNAPSHOT.updatedAt)
  const [refreshing, setRefreshing] = useState(false)

  // Planner state
  const [mode, setMode] = useState<PlannerMode>('etf')
  const [selectedTicker, setSelectedTicker] = useState<string>('VAS')
  const [horizon, setHorizon] = useState<ReturnHorizon>('5y')
  const [params, setParams] = useState<ProjectionParams>(DEFAULT_PARAMS)

  // Watchlist & Saved Plans
  const [watchlist, setWatchlist] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.watchlist, DEFAULT_WATCHLIST)
  )
  const [plans, setPlans] = useState<SavedPlan[]>(() =>
    readStorage<SavedPlan[]>(STORAGE_KEYS.plans, SEED_PLANS)
  )
  const [holdings, setHoldings] = useState<InvestmentHolding[]>(() =>
    readStorage<InvestmentHolding[]>(STORAGE_KEYS.investments, SEED_INVESTMENTS)
  )

  // Save Plan Modal
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [planNameInput, setPlanNameInput] = useState('')

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(darkMode ? 'dark' : 'light'))
  }, [darkMode])

  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang))
  }, [lang])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, JSON.stringify(sidebarCollapsed))
  }, [sidebarCollapsed])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currencySettings))
  }, [currencySettings])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist))
  }, [watchlist])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.plans, JSON.stringify(plans))
  }, [plans])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.investments, JSON.stringify(holdings))
  }, [holdings])

  // Auto-refresh live FX rates (AUD->VND & AUD->USD) once when missing or older than 6 hours
  useEffect(() => {
    let cancelled = false
    const shouldFetch = (() => {
      if (!currencySettings.liveUpdatedAt) return true
      const ts = Date.parse(currencySettings.liveUpdatedAt)
      if (!Number.isFinite(ts)) return true
      return Date.now() - ts > 6 * 60 * 60 * 1000
    })()
    if (!shouldFetch) return

    fetchLiveFxRates()
      .then((res) => {
        if (cancelled) return
        setCurrencySettings((prev) => ({
          ...prev,
          liveRate: res.vndRate,
          audToUsdRate: res.usdRate,
          liveUpdatedAt: res.updatedAt,
        }))
      })
      .catch(() => {
        // Keep reference rates gracefully
      })

    return () => {
      cancelled = true
    }
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCurrencySettingsChange = useCallback((patch: Partial<CurrencySettings>) => {
    setCurrencySettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleRefreshFxRate = useCallback(async () => {
    if (fxLoading) return
    setFxLoading(true)
    try {
      const res = await fetchLiveFxRates()
      setCurrencySettings((prev) => ({
        ...prev,
        liveRate: res.vndRate,
        audToUsdRate: res.usdRate,
        liveUpdatedAt: res.updatedAt,
      }))
    } catch {
      // Keep current rates if network request fails
    } finally {
      setFxLoading(false)
    }
  }, [fxLoading])

  const handleParamsChange = useCallback((patch: Partial<ProjectionParams>) => {
    setParams((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleToggleWatchlist = useCallback((ticker: string) => {
    setWatchlist((prev) =>
      prev.includes(ticker) ? prev.filter((tk) => tk !== ticker) : [...prev, ticker]
    )
  }, [])

  const handleLoadRemoteTicker = useCallback(async (tickerOrSymbol: string): Promise<AsxAsset | null> => {
    try {
      const live = await fetchLiveAsxAsset(tickerOrSymbol)
      setAssets((prev) => {
        const idx = prev.findIndex((a) => a.ticker === live.ticker)
        const next = idx >= 0 ? [...prev.slice(0, idx), live, ...prev.slice(idx + 1)] : [live, ...prev]
        const snapSet = new Set(INITIAL_SNAPSHOT.assets.map((a) => a.ticker))
        const customs = next.filter((a) => !snapSet.has(a.ticker))
        localStorage.setItem(STORAGE_KEYS.customAssets, JSON.stringify(customs))
        return next
      })
      setUpdatedAt(new Date().toISOString())
      return live
    } catch {
      return null
    }
  }, [])

  const handleRefreshAll = useCallback(async () => {
    if (refreshing) return
    setRefreshing(true)
    try {
      const batchSize = 5
      const updatedMap = new Map<string, AsxAsset>()
      for (let i = 0; i < assets.length; i += batchSize) {
        const batch = assets.slice(i, i + batchSize)
        const settled = await Promise.allSettled(
          batch.map((a) => fetchLiveAsxAsset(a.symbol || a.ticker))
        )
        for (const res of settled) {
          if (res.status === 'fulfilled') {
            updatedMap.set(res.value.ticker, res.value)
          }
        }
      }
      if (updatedMap.size > 0) {
        setAssets((prev) => prev.map((a) => updatedMap.get(a.ticker) || a))
        setUpdatedAt(new Date().toISOString())
      }
    } finally {
      setRefreshing(false)
    }
  }, [assets, refreshing])

  const handleOpenDetail = useCallback(
    (asset: AsxAsset, source?: PrimaryTab) => {
      const returnTarget: PrimaryTab =
        source ?? (activeTab === 'detail' ? detailReturnTab : activeTab)
      setDetailReturnTab(returnTarget)
      setDetailTicker(asset.ticker)
      setActiveTab('detail')
      window.scrollTo({ top: 0 })
    },
    [activeTab, detailReturnTab]
  )

  const handleExploreMarket = useCallback((market: 'ALL' | MarketExchange) => {
    setTrackerMarket(market)
    setActiveTab('tracker')
    window.scrollTo({ top: 0 })
  }, [])

  const handleSimulateFromAsset = useCallback((asset: AsxAsset) => {
    setMode('etf')
    setSelectedTicker(asset.ticker)
    setActiveTab('planner')
    window.scrollTo({ top: 0 })
  }, [])

  const openSaveDialog = useCallback(() => {
    const asset = assets.find((a) => a.ticker === selectedTicker)
    const periodLabel =
      params.horizonMode === 'dates' && params.startDate && params.endDate
        ? `${params.startDate.slice(0, 4)}–${params.endDate.slice(0, 4)}`
        : t.yearsUnit(params.years)
    const contribStr = formatMoney(params.contributionAmount, currencySettings.currency, activeFxRate, {
      lang,
    })
    const defaultName =
      mode === 'etf' && asset
        ? `${asset.ticker} · ${periodLabel} (${contribStr} ${t.freqSuffix[params.frequency]})`
        : `${t.modeCustom} ${params.annualReturnPct.toFixed(1)}% · ${periodLabel}`
    setPlanNameInput(defaultName)
    setSaveDialogOpen(true)
  }, [activeFxRate, assets, currencySettings.currency, lang, mode, params, selectedTicker, t])

  const confirmSavePlan = useCallback(() => {
    const asset = assets.find((a) => a.ticker === selectedTicker)
    const activeParams: ProjectionParams =
      mode === 'etf' && asset
        ? {
            ...params,
            annualReturnPct: resolveAssetCagr(asset, horizon).rate,
            dividendYieldPct: asset.dividendYield,
            merFeePct: asset.mer,
          }
        : params
    const summary = calculateProjection(activeParams, lang)
    const newPlan: SavedPlan = {
      id: `plan-${Date.now()}`,
      name: planNameInput.trim() || 'Untitled plan',
      createdAt: new Date().toISOString(),
      mode,
      ticker: mode === 'etf' ? asset?.ticker : undefined,
      assetName: mode === 'etf' ? asset?.name : undefined,
      horizon: mode === 'etf' ? horizon : undefined,
      params: activeParams,
      finalBalance: summary.finalBalance,
      realFinalBalance: summary.realFinalBalance,
      totalContributed: summary.totalContributed,
      totalGrowth: summary.totalGrowth,
    }
    setPlans((prev) => [newPlan, ...prev])
    setSaveDialogOpen(false)
  }, [assets, horizon, lang, mode, params, planNameInput, selectedTicker])

  const handleLoadPlan = useCallback((plan: SavedPlan) => {
    setMode(plan.mode)
    if (plan.ticker) setSelectedTicker(plan.ticker)
    if (plan.horizon) setHorizon(plan.horizon)
    setParams(plan.params)
    setActiveTab('planner')
    window.scrollTo({ top: 0 })
  }, [])

  const handleDeletePlan = useCallback((id: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const handleAddHolding = useCallback((input: Omit<InvestmentHolding, 'id'>) => {
    setHoldings((prev) => [{ ...input, id: `inv-${Date.now()}` }, ...prev])
  }, [])

  const handleUpdateHolding = useCallback((updated: InvestmentHolding) => {
    setHoldings((prev) => prev.map((h) => (h.id === updated.id ? updated : h)))
  }, [])

  const handleDeleteHoldings = useCallback((ids: string[]) => {
    const idSet = new Set(ids)
    setHoldings((prev) => prev.filter((h) => !idSet.has(h.id)))
  }, [])

  const navItems: { id: PrimaryTab; label: string; icon: typeof Calculator; count?: number }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'planner', label: t.navPlanner, icon: Calculator },
    { id: 'tracker', label: t.navTracker, icon: TrendingUp },
    { id: 'investments', label: t.navInvestments, icon: Briefcase, count: holdings.length },
    { id: 'plans', label: t.navSaved, icon: Bookmark, count: plans.length },
  ]

  const detailAsset = detailTicker ? assets.find((a) => a.ticker === detailTicker) || null : null

  const getTabLabel = (tab: PrimaryTab) => {
    if (tab === 'home') return t.navHome
    if (tab === 'planner') return t.navPlanner
    if (tab === 'tracker') return t.navTracker
    if (tab === 'investments') return t.navInvestments
    return t.navSaved
  }

  const formattedFxRate = `${Math.round(audToVndDisplay).toLocaleString('en-US')} ₫`

  const renderBrandMark = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-foreground">
      <rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" />
      <path
        d="M7 15.5L10.5 12L13 14L17 8.5"
        stroke="var(--background)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )

  return (
    <TooltipProvider delayDuration={180}>
      <div className="min-h-screen bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
        >
          {t.skipToContent}
        </a>

        {/* ReUI Collapsible Desktop Sidebar */}
        <aside
          className={cn(
            'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-secondary/70 transition-[width] duration-200 lg:flex',
            sidebarCollapsed ? 'w-16' : 'w-64'
          )}
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab('home')
              window.scrollTo({ top: 0 })
            }}
            className={cn(
              'flex h-14 cursor-pointer items-center border-b border-border text-left',
              sidebarCollapsed ? 'justify-center px-2' : 'gap-2.5 px-4'
            )}
          >
            {renderBrandMark()}
            {!sidebarCollapsed && (
              <span className="text-sm font-semibold tracking-tight text-foreground">
                {t.brandName}
              </span>
            )}
          </button>

          <nav aria-label={t.mainNav} className="flex-1 p-2.5">
            <ul className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const active =
                  activeTab === item.id || (activeTab === 'detail' && detailReturnTab === item.id)
                const navButton = (
                  <button
                    id={`nav-${item.id}`}
                    type="button"
                    aria-current={activeTab === item.id ? 'page' : undefined}
                    aria-label={sidebarCollapsed ? item.label : undefined}
                    onClick={() => {
                      setActiveTab(item.id)
                      window.scrollTo({ top: 0 })
                    }}
                    className={cn(
                      'flex min-h-9 w-full cursor-pointer items-center rounded-lg text-sm transition-colors',
                      sidebarCollapsed ? 'justify-center px-0' : 'gap-2.5 px-2.5',
                      active
                        ? 'bg-accent font-medium text-foreground'
                        : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!sidebarCollapsed && (
                      <>
                        <span className="flex-1 truncate text-left">{item.label}</span>
                        {item.count ? (
                          <span className="rounded-md bg-background px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                            {item.count}
                          </span>
                        ) : null}
                      </>
                    )}
                  </button>
                )

                return (
                  <li key={item.id}>
                    {sidebarCollapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{navButton}</TooltipTrigger>
                        <TooltipContent side="right">{item.label}</TooltipContent>
                      </Tooltip>
                    ) : (
                      navButton
                    )}
                  </li>
                )
              })}
            </ul>
          </nav>

          <div
            className={cn(
              'border-t border-border p-3 text-xs text-muted-foreground',
              sidebarCollapsed ? 'text-center' : 'flex items-center justify-between px-4'
            )}
          >
            {sidebarCollapsed ? (
              <span className="tabular-nums">v1.2</span>
            ) : (
              <>
                <span className="truncate">ASX · US · HOSE</span>
                <span className="tabular-nums">v1.2</span>
              </>
            )}
          </div>
        </aside>

        {/* Main Shell Wrapper */}
        <div
          className={cn(
            'flex min-h-screen flex-col transition-[padding] duration-200',
            sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
          )}
        >
          {/* ReUI Sticky Top Bar */}
          <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
            <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
              {/* Left Cluster: Trigger + Breadcrumb */}
              <div className="flex min-w-0 items-center gap-2.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-expanded={mobileNavOpen}
                  aria-controls="mobile-nav"
                  aria-label={mobileNavOpen ? t.closeMenu : t.openMenu}
                  onClick={() => setMobileNavOpen((o) => !o)}
                >
                  {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      id="sidebar-toggle-btn"
                      variant="ghost"
                      size="icon"
                      className="hidden lg:inline-flex"
                      aria-label={sidebarCollapsed ? t.expandSidebar : t.collapseSidebar}
                      aria-expanded={!sidebarCollapsed}
                      onClick={() => setSidebarCollapsed((c) => !c)}
                    >
                      {sidebarCollapsed ? (
                        <PanelLeftOpen className="h-4 w-4" />
                      ) : (
                        <PanelLeftClose className="h-4 w-4" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {sidebarCollapsed ? t.expandSidebar : t.collapseSidebar}
                  </TooltipContent>
                </Tooltip>

                <div className="hidden h-4 w-px bg-border sm:block" aria-hidden="true" />

                <div className="flex min-w-0 items-center gap-1.5 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('home')
                      window.scrollTo({ top: 0 })
                    }}
                    className="hidden cursor-pointer font-medium text-muted-foreground hover:text-foreground sm:inline"
                  >
                    {t.brandName}
                  </button>
                  <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/70 sm:inline" aria-hidden="true" />
                  {activeTab === 'detail' && detailAsset ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab(detailReturnTab)
                          window.scrollTo({ top: 0 })
                        }}
                        className="hidden cursor-pointer truncate font-medium text-muted-foreground hover:text-foreground md:inline"
                      >
                        {getTabLabel(detailReturnTab)}
                      </button>
                      <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/70 md:inline" aria-hidden="true" />
                      <span className="truncate font-semibold text-foreground">{detailAsset.ticker}</span>
                    </>
                  ) : (
                    <span className="truncate font-medium text-foreground">
                      {getTabLabel(activeTab === 'detail' ? detailReturnTab : activeTab)}
                    </span>
                  )}
                </div>
              </div>

              {/* Right Cluster: Currency Selector + Language Toggle + Theme Toggle */}
              <div className="flex shrink-0 items-center gap-2">
                <Popover.Root open={currencyOpen} onOpenChange={setCurrencyOpen}>
                  <Popover.Trigger asChild>
                    <Button
                      id="currency-menu-btn"
                      variant="outline"
                      size="sm"
                      className="font-medium"
                      aria-label={`${t.currencyLabel}: ${currencySettings.currency}`}
                    >
                      <span className="tabular-nums">
                        {currencySettings.currency === 'VND' ? 'VND (₫)' : 'AUD ($)'}
                      </span>
                    </Button>
                  </Popover.Trigger>
                  <Popover.Portal>
                    <Popover.Content
                      align="end"
                      sideOffset={6}
                      className="z-50 w-72 rounded-xl border border-border bg-popover p-3.5 text-popover-foreground shadow-lg outline-none"
                    >
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <div className="text-xs font-medium text-muted-foreground">
                            {t.currencyLabel}
                          </div>
                          <div className="space-y-1" role="group" aria-label={t.currencyLabel}>
                            {(['AUD', 'VND'] as DisplayCurrency[]).map((code) => {
                              const selected = currencySettings.currency === code
                              return (
                                <button
                                  key={code}
                                  id={`currency-option-${code.toLowerCase()}`}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() => handleCurrencySettingsChange({ currency: code })}
                                  className={cn(
                                    'flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors',
                                    selected
                                      ? 'bg-accent font-medium text-foreground'
                                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                                  )}
                                >
                                  <span>
                                    {code === 'AUD' ? t.currencyAudName : t.currencyVndName}
                                  </span>
                                  {selected && <Check className="h-4 w-4 text-foreground" aria-hidden="true" />}
                                </button>
                              )
                            })}
                          </div>
                        </div>

                        {currencySettings.currency === 'VND' && (
                          <div className="space-y-2.5 border-t border-border pt-3">
                            <div className="text-xs font-medium text-muted-foreground">
                              {t.exchangeRateTitle}
                            </div>
                            <div
                              role="group"
                              aria-label={t.exchangeRateTitle}
                              className="grid grid-cols-2 rounded-lg bg-muted p-1"
                            >
                              <button
                                id="fx-mode-live-btn"
                                type="button"
                                aria-pressed={currencySettings.fxMode === 'live'}
                                onClick={() => handleCurrencySettingsChange({ fxMode: 'live' })}
                                className={cn(
                                  'cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
                                  currencySettings.fxMode === 'live'
                                    ? 'bg-card text-foreground shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground'
                                )}
                              >
                                {t.fxModeLive}
                              </button>
                              <button
                                id="fx-mode-custom-btn"
                                type="button"
                                aria-pressed={currencySettings.fxMode === 'custom'}
                                onClick={() => handleCurrencySettingsChange({ fxMode: 'custom' })}
                                className={cn(
                                  'cursor-pointer rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
                                  currencySettings.fxMode === 'custom'
                                    ? 'bg-card text-foreground shadow-xs'
                                    : 'text-muted-foreground hover:text-foreground'
                                )}
                              >
                                {t.fxModeCustom}
                              </button>
                            </div>

                            {currencySettings.fxMode === 'live' ? (
                              <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 px-2.5 py-2">
                                <span className="text-xs text-muted-foreground tabular-nums">
                                  {currencySettings.liveUpdatedAt
                                    ? t.fxLiveNote(formattedFxRate)
                                    : t.fxFallbackNote(formattedFxRate)}
                                </span>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="xs"
                                  onClick={handleRefreshFxRate}
                                  disabled={fxLoading}
                                  className="shrink-0"
                                >
                                  {fxLoading && <Loader2 className="animate-spin" aria-hidden="true" />}
                                  {fxLoading ? t.fxRefreshing : t.fxRefreshBtn}
                                </Button>
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                                <label
                                  htmlFor="popover-custom-fx-input"
                                  className="text-xs text-muted-foreground"
                                >
                                  {t.fxCustomLabel}
                                </label>
                                <NumberField
                                  id="popover-custom-fx-input"
                                  value={currencySettings.customRate}
                                  onChange={(val) => handleCurrencySettingsChange({ customRate: val })}
                                  min={1}
                                  step={100}
                                  suffix="₫"
                                  ariaLabel={t.fxCustomLabel}
                                  decrementLabel={t.decreaseAmount(t.fxCustomLabel)}
                                  incrementLabel={t.increaseAmount(t.fxCustomLabel)}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </Popover.Content>
                  </Popover.Portal>
                </Popover.Root>

                {/* Full-word Language Toggle */}
                <div
                  className="hidden items-center rounded-lg border border-border bg-muted p-0.5 text-xs font-medium sm:inline-flex"
                  role="group"
                  aria-label={t.languageLabel}
                >
                  <button
                    id="lang-en-btn"
                    type="button"
                    aria-pressed={lang === 'en'}
                    onClick={() => setLang('en')}
                    className={cn(
                      'min-h-7 cursor-pointer rounded-md px-2.5 transition-colors',
                      lang === 'en'
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {t.languageEnglish}
                  </button>
                  <button
                    id="lang-vi-btn"
                    type="button"
                    aria-pressed={lang === 'vi'}
                    onClick={() => setLang('vi')}
                    className={cn(
                      'min-h-7 cursor-pointer rounded-md px-2.5 transition-colors',
                      lang === 'vi'
                        ? 'bg-card text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {t.languageVietnamese}
                  </button>
                </div>

                <Button
                  id="theme-toggle-btn"
                  variant="ghost"
                  size="icon"
                  onClick={() => setDarkMode((d) => !d)}
                  aria-label={darkMode ? t.switchToLight : t.switchToDark}
                >
                  {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            {/* Mobile Collapsible Navigation Menu */}
            {mobileNavOpen && (
              <div id="mobile-nav" className="border-t border-border bg-secondary/95 px-4 py-3 lg:hidden">
                <nav aria-label={t.mainNav} className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon
                    const active = activeTab === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => {
                          setActiveTab(item.id)
                          setMobileNavOpen(false)
                          window.scrollTo({ top: 0 })
                        }}
                        className={cn(
                          'flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 text-sm transition-colors',
                          active
                            ? 'bg-accent font-medium text-foreground'
                            : 'text-muted-foreground hover:bg-accent/70 hover:text-foreground'
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.count ? (
                          <span className="rounded-md bg-background px-1.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
                            {item.count}
                          </span>
                        ) : null}
                      </button>
                    )
                  })}
                </nav>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3 sm:hidden">
                  <div
                    className="inline-flex rounded-lg border border-border bg-background p-0.5 text-xs font-medium"
                    role="group"
                    aria-label={t.languageLabel}
                  >
                    <button
                      type="button"
                      aria-pressed={lang === 'en'}
                      onClick={() => setLang('en')}
                      className={cn(
                        'min-h-8 cursor-pointer rounded-md px-3 transition-colors',
                        lang === 'en' ? 'bg-accent text-foreground' : 'text-muted-foreground'
                      )}
                    >
                      {t.languageEnglish}
                    </button>
                    <button
                      type="button"
                      aria-pressed={lang === 'vi'}
                      onClick={() => setLang('vi')}
                      className={cn(
                        'min-h-8 cursor-pointer rounded-md px-3 transition-colors',
                        lang === 'vi' ? 'bg-accent text-foreground' : 'text-muted-foreground'
                      )}
                    >
                      {t.languageVietnamese}
                    </button>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">v1.2</span>
                </div>
              </div>
            )}
          </header>

          {/* Main Content */}
          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8 xl:px-10"
          >
            {activeTab !== 'detail' && (
              <div className="mb-6">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {activeTab === 'home' && t.homeTitle}
                  {activeTab === 'planner' && t.plannerTitle}
                  {activeTab === 'tracker' && t.trackerTitle}
                  {activeTab === 'investments' && t.investmentsTitle}
                  {activeTab === 'plans' && t.plansTitle}
                </h1>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {activeTab === 'home' && t.homeSubtitle}
                  {activeTab === 'planner' && t.plannerSubtitle}
                  {activeTab === 'tracker' && t.trackerSubtitle}
                  {activeTab === 'investments' && t.investmentsSubtitle}
                  {activeTab === 'plans' && t.plansSubtitle}
                </p>
              </div>
            )}

            {activeTab === 'home' && (
              <HomeView
                assets={assets}
                watchlist={watchlist}
                plans={plans}
                onToggleWatchlist={handleToggleWatchlist}
                onOpenDetail={(asset) => handleOpenDetail(asset, 'home')}
                onExploreMarket={handleExploreMarket}
                onOpenPlanner={() => {
                  setActiveTab('planner')
                  window.scrollTo({ top: 0 })
                }}
                onLoadPlan={handleLoadPlan}
                currency={currencySettings.currency}
                audToVnd={audToVndDisplay}
                audToUsd={audToUsd}
                lang={lang}
                t={t}
              />
            )}

            {activeTab === 'planner' && (
              <PlannerView
                assets={assets}
                mode={mode}
                onModeChange={setMode}
                selectedTicker={selectedTicker}
                onSelectTicker={setSelectedTicker}
                horizon={horizon}
                onHorizonChange={setHorizon}
                params={params}
                onParamsChange={handleParamsChange}
                onLoadRemoteTicker={handleLoadRemoteTicker}
                onOpenAssetDetail={(asset) => handleOpenDetail(asset, 'planner')}
                onSavePlan={openSaveDialog}
                currencySettings={currencySettings}
                onCurrencySettingsChange={handleCurrencySettingsChange}
                fxRate={activeFxRate}
                audToVnd={audToVndDisplay}
                audToUsd={audToUsd}
                fxLoading={fxLoading}
                onRefreshFxRate={handleRefreshFxRate}
                lang={lang}
                t={t}
              />
            )}

            {activeTab === 'tracker' && (
              <TrackerView
                assets={assets}
                watchlist={watchlist}
                updatedAt={updatedAt}
                refreshing={refreshing}
                marketFilter={trackerMarket}
                onMarketFilterChange={setTrackerMarket}
                onRefreshAll={handleRefreshAll}
                onToggleWatchlist={handleToggleWatchlist}
                onSelectDetail={(asset) => handleOpenDetail(asset, 'tracker')}
                onSimulate={handleSimulateFromAsset}
                onLoadRemoteTicker={handleLoadRemoteTicker}
                currency={currencySettings.currency}
                fxRate={audToVndDisplay}
                audToUsd={audToUsd}
                lang={lang}
                t={t}
              />
            )}

            {activeTab === 'investments' && (
              <InvestmentsView
                holdings={holdings}
                assets={assets}
                refreshing={refreshing}
                onRefreshAll={handleRefreshAll}
                onAddHolding={handleAddHolding}
                onUpdateHolding={handleUpdateHolding}
                onDeleteHoldings={handleDeleteHoldings}
                onOpenAssetDetail={(asset) => handleOpenDetail(asset, 'investments')}
                onSimulateAsset={handleSimulateFromAsset}
                currency={currencySettings.currency}
                audToVnd={audToVndDisplay}
                audToUsd={audToUsd}
                lang={lang}
                t={t}
              />
            )}

            {activeTab === 'plans' && (
              <PlansView
                plans={plans}
                onLoadPlan={handleLoadPlan}
                onDeletePlan={handleDeletePlan}
                onGoToPlanner={() => {
                  setActiveTab('planner')
                  window.scrollTo({ top: 0 })
                }}
                currency={currencySettings.currency}
                fxRate={activeFxRate}
                lang={lang}
                t={t}
              />
            )}

            {activeTab === 'detail' && detailAsset && (
              <AssetDetailView
                asset={detailAsset}
                allAssets={assets}
                isWatchlisted={watchlist.includes(detailAsset.ticker)}
                backLabel={getTabLabel(detailReturnTab)}
                plannerParams={params}
                onBack={() => {
                  setActiveTab(detailReturnTab)
                  window.scrollTo({ top: 0 })
                }}
                onToggleWatchlist={handleToggleWatchlist}
                onSimulate={handleSimulateFromAsset}
                onSelectAsset={(asset) => handleOpenDetail(asset, detailReturnTab)}
                currency={currencySettings.currency}
                audToVnd={audToVndDisplay}
                audToUsd={audToUsd}
                lang={lang}
                t={t}
              />
            )}
          </main>

          {/* Footer Disclaimer */}
          <footer className="border-t border-border">
            <div className="mx-auto flex max-w-[1360px] flex-col gap-1 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 xl:px-10">
              <span>{t.footerSource}</span>
              <span>{t.footerDisclaimer}</span>
            </div>
          </footer>
        </div>

        {/* Save Plan Dialog */}
        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>{t.saveDialogTitle}</DialogTitle>
              <DialogDescription>{t.saveDialogDesc}</DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                confirmSavePlan()
              }}
              className="mt-1 space-y-4"
            >
              <Input
                id="plan-name-input"
                autoFocus
                value={planNameInput}
                onChange={(e) => setPlanNameInput(e.target.value)}
                placeholder={t.saveDialogPlaceholder}
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setSaveDialogOpen(false)}>
                  {t.cancel}
                </Button>
                <Button type="submit" size="sm">
                  {t.savePlan}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  )
}
