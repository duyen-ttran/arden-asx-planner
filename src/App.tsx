import { useState, useEffect, useCallback } from 'react'
import { Moon, Sun, TrendingUp, Bookmark, Calculator, Menu, X } from 'lucide-react'
import { cn, formatAud } from '@/lib/utils'
import { fetchLiveAsxAsset, INITIAL_SNAPSHOT } from '@/lib/asxApi'
import { addYearsIso, calculateProjection, resolveAssetCagr, toIsoDate } from '@/lib/calculator'
import { TRANSLATIONS, type Language } from '@/lib/i18n'
import type {
  AsxAsset,
  PlannerMode,
  ProjectionParams,
  ReturnHorizon,
  SavedPlan,
} from '@/types/finance'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { PlannerView } from '@/components/PlannerView'
import { TrackerView } from '@/components/TrackerView'
import { PlansView } from '@/components/PlansView'
import { AssetDetailSheet } from '@/components/AssetDetailSheet'

type NavTab = 'planner' | 'tracker' | 'plans'

const STORAGE_KEYS = {
  theme: 'arden_theme_v1',
  lang: 'arden_lang_v1',
  watchlist: 'arden_watchlist_v1',
  plans: 'arden_plans_v1',
  customAssets: 'arden_custom_assets_v1',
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

const DEFAULT_WATCHLIST = ['VAS', 'VGS', 'IVV', 'NDQ', 'DHHF']

const SEED_PLANS: SavedPlan[] = (() => {
  const vas = INITIAL_SNAPSHOT.assets.find((a) => a.ticker === 'VAS')
  const vgs = INITIAL_SNAPSHOT.assets.find((a) => a.ticker === 'VGS')
  const plans: SavedPlan[] = []
  if (vas) {
    const r = resolveAssetCagr(vas, '10y')
    const p: ProjectionParams = {
      ...DEFAULT_PARAMS,
      annualReturnPct: r.rate,
      dividendYieldPct: vas.dividendYield,
      merFeePct: vas.mer,
    }
    const s = calculateProjection(p)
    plans.push({
      id: 'seed-vas',
      name: 'VAS 20-Year Core',
      createdAt: INITIAL_SNAPSHOT.updatedAt,
      mode: 'etf',
      ticker: 'VAS',
      assetName: vas.name,
      horizon: '10y',
      params: p,
      finalBalance: s.finalBalance,
      realFinalBalance: s.realFinalBalance,
      totalContributed: s.totalContributed,
      totalGrowth: s.totalGrowth,
    })
  }
  if (vgs) {
    const r = resolveAssetCagr(vgs, '10y')
    const p: ProjectionParams = {
      ...DEFAULT_PARAMS,
      annualReturnPct: r.rate,
      dividendYieldPct: vgs.dividendYield,
      merFeePct: vgs.mer,
    }
    const s = calculateProjection(p)
    plans.push({
      id: 'seed-vgs',
      name: 'VGS Global Growth',
      createdAt: INITIAL_SNAPSHOT.updatedAt,
      mode: 'etf',
      ticker: 'VGS',
      assetName: vgs.name,
      horizon: '10y',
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
  const [activeTab, setActiveTab] = useState<NavTab>('planner')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.theme, 'light')
    return saved === 'dark'
  })
  const [lang, setLang] = useState<Language>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.lang, 'en')
    return saved === 'vi' ? 'vi' : 'en'
  })

  const t = TRANSLATIONS[lang]

  // Tracked assets hydrated from live snapshot + any user-fetched custom tickers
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

  // Detail Drawer & Save Plan Modal
  const [detailAsset, setDetailAsset] = useState<AsxAsset | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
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
    localStorage.setItem(STORAGE_KEYS.watchlist, JSON.stringify(watchlist))
  }, [watchlist])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.plans, JSON.stringify(plans))
  }, [plans])

  const handleParamsChange = useCallback((patch: Partial<ProjectionParams>) => {
    setParams((prev) => ({ ...prev, ...patch }))
  }, [])

  const handleToggleWatchlist = useCallback((ticker: string) => {
    setWatchlist((prev) =>
      prev.includes(ticker) ? prev.filter((tk) => tk !== ticker) : [...prev, ticker]
    )
  }, [])

  const handleLoadRemoteTicker = useCallback(async (ticker: string): Promise<AsxAsset | null> => {
    try {
      const live = await fetchLiveAsxAsset(ticker)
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
          batch.map((a) => fetchLiveAsxAsset(a.ticker))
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

  const handleOpenDetail = useCallback((asset: AsxAsset) => {
    setDetailAsset(asset)
    setDetailOpen(true)
  }, [])

  const handleSimulateFromAsset = useCallback((asset: AsxAsset) => {
    setMode('etf')
    setSelectedTicker(asset.ticker)
    setActiveTab('planner')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const openSaveDialog = useCallback(() => {
    const asset = assets.find((a) => a.ticker === selectedTicker)
    const periodLabel =
      params.horizonMode === 'dates' && params.startDate && params.endDate
        ? `${params.startDate.slice(0, 4)}–${params.endDate.slice(0, 4)}`
        : `${params.years}Y`
    const defaultName =
      mode === 'etf' && asset
        ? `${asset.ticker} · ${periodLabel} (${formatAud(params.contributionAmount)}${t.freqSuffix[params.frequency]})`
        : `${t.modeCustom} ${params.annualReturnPct.toFixed(1)}% · ${periodLabel}`
    setPlanNameInput(defaultName)
    setSaveDialogOpen(true)
  }, [assets, mode, params, selectedTicker, t])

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
      name: planNameInput.trim() || 'Untitled Plan',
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleDeletePlan = useCallback((id: string) => {
    setPlans((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const navItems: { id: NavTab; label: string; icon: typeof Calculator; count?: number }[] = [
    { id: 'planner', label: t.navPlanner, icon: Calculator },
    { id: 'tracker', label: t.navTracker, icon: TrendingUp },
    { id: 'plans', label: t.navSaved, icon: Bookmark, count: plans.length },
  ]

  const sidebar = (
    <div className="flex h-full flex-col gap-6 p-3">
      <div className="hidden items-center gap-2 px-2 pt-1 lg:flex">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-foreground">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="currentColor" />
          <path d="M7 15.5L10.5 12L13 14L17 8.5" stroke="var(--background)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-sm font-semibold">{t.brandName}</span>
      </div>

      <nav aria-label={t.mainNav} className="flex-1">
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <li key={item.id}>
                <button
                  id={`nav-${item.id}`}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setActiveTab(item.id)
                    setMobileNavOpen(false)
                    window.scrollTo({ top: 0 })
                  }}
                  className={cn(
                    'flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm transition-colors hover:bg-accent',
                    active ? 'bg-accent font-medium text-foreground' : 'text-muted-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.count ? (
                    <span className="text-xs tabular-nums text-muted-foreground">{item.count}</span>
                  ) : null}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="space-y-2 border-t border-border px-1 pt-3">
        <div className="flex items-center justify-between px-1 text-xs text-muted-foreground">
          <span>{t.marketBadge}</span>
          <span className="tabular-nums">v1.0</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex rounded-md border border-border bg-background p-0.5 text-xs font-medium" role="group" aria-label={t.languageLabel}>
            {(['en', 'vi'] as const).map((l) => (
              <button
                key={l}
                id={`lang-${l}-btn`}
                type="button"
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
                className={cn(
                  'min-h-7 cursor-pointer rounded px-2.5 transition-colors',
                  lang === l ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <Button id="theme-toggle-btn" variant="ghost" size="icon" onClick={() => setDarkMode((d) => !d)} aria-label={t.toggleTheme}>
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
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

        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-border bg-secondary lg:block">
          {sidebar}
        </aside>

        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-background lg:hidden">
          <div className="flex h-12 items-center justify-between px-4">
            <span className="text-sm font-semibold">{t.brandName}</span>
            <Button
              variant="ghost"
              size="icon"
              aria-expanded={mobileNavOpen}
              aria-controls="mobile-nav"
              aria-label={mobileNavOpen ? t.closeMenu : t.openMenu}
              onClick={() => setMobileNavOpen((o) => !o)}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
          {mobileNavOpen && (
            <div id="mobile-nav" className="border-t border-border bg-secondary">
              {sidebar}
            </div>
          )}
        </header>


        {/* Main Content */}
        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-8 sm:py-10 lg:ml-60 lg:w-[calc(100%-15rem)] lg:max-w-none xl:px-12 outline-none">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                {activeTab === 'planner' && t.plannerTitle}
                {activeTab === 'tracker' && t.trackerTitle}
                {activeTab === 'plans' && t.plansTitle}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                {activeTab === 'planner' && t.plannerSubtitle}
                {activeTab === 'tracker' && t.trackerSubtitle}
                {activeTab === 'plans' && t.plansSubtitle}
              </p>
            </div>
          </div>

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
              onOpenAssetDetail={handleOpenDetail}
              onSavePlan={openSaveDialog}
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
              onRefreshAll={handleRefreshAll}
              onToggleWatchlist={handleToggleWatchlist}
              onSelectDetail={handleOpenDetail}
              onSimulate={handleSimulateFromAsset}
              onLoadRemoteTicker={handleLoadRemoteTicker}
              lang={lang}
              t={t}
            />
          )}

          {activeTab === 'plans' && (
            <PlansView
              plans={plans}
              onLoadPlan={handleLoadPlan}
              onDeletePlan={handleDeletePlan}
              onGoToPlanner={() => setActiveTab('planner')}
              lang={lang}
              t={t}
            />
          )}
        </main>

        {/* Minimal Footer Disclaimer */}
        <footer className="border-t border-border lg:ml-60">
          <div className="flex flex-col gap-1 px-4 py-4 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>{t.footerSource}</span>
            <span>{t.footerDisclaimer}</span>
          </div>
        </footer>

        {/* Asset Detail Slide-over Sheet */}
        <AssetDetailSheet
          asset={detailAsset}
          open={detailOpen}
          onOpenChange={setDetailOpen}
          isWatchlisted={detailAsset ? watchlist.includes(detailAsset.ticker) : false}
          onToggleWatchlist={handleToggleWatchlist}
          onSimulate={handleSimulateFromAsset}
          lang={lang}
          t={t}
        />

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
              className="space-y-4 mt-1"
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
