import { AlertCircle, Building2, Globe2, ShieldAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ASSET_INSIGHTS } from '@/data/assetInsights'
import type { AsxAsset } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Badge } from '@/components/ui/badge'

interface AssetInsightsPanelProps {
  asset: AsxAsset
  lang: Language
  t: Translations
  compact?: boolean
}

const RISK_STYLE: Record<'low' | 'moderate' | 'high' | 'very_high', string> = {
  low: 'bg-gain-soft text-gain',
  moderate: 'bg-secondary text-foreground',
  high: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  very_high: 'bg-loss-soft text-loss',
}

export function AssetInsightsPanel({ asset, lang, t, compact = false }: AssetInsightsPanelProps) {
  const insight = ASSET_INSIGHTS[asset.ticker]

  if (!insight) {
    return (
      <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
          <span>{t.insightsHeading(asset.ticker)}</span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t.insightsDynamicFallback(asset.ticker, asset.assetType === 'ETF')}
        </p>
      </div>
    )
  }

  return (
    <div className={cn('space-y-5', compact && 'space-y-4')}>
      {/* Introduction & Role */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-semibold text-foreground">{t.insightsHeading(asset.ticker)}</h4>
          <Badge variant="secondary" className="text-[10px] font-medium">
            {insight.role[lang]}
          </Badge>
          <Badge
            className={cn(
              'border-transparent text-[10px] font-medium',
              RISK_STYLE[insight.riskLevel]
            )}
          >
            {t.insightsRisk}: {t.riskLabels[insight.riskLevel]}
          </Badge>
        </div>
        <p className="text-xs leading-relaxed text-foreground/90">{insight.summary[lang]}</p>
        <div className="pt-1">
          <div className="text-[11px] font-medium text-muted-foreground mb-1">
            {t.insightsWhatItInvests}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{insight.investsIn[lang]}</p>
        </div>
      </div>

      {/* Key Profile Strip */}
      <div className="grid grid-cols-2 gap-x-5 gap-y-3 border-y border-border py-3.5 text-xs sm:grid-cols-4">
        <div>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
            {t.insightsBenchmark}
          </div>
          <div className="mt-0.5 font-medium text-foreground">{insight.benchmark}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
            {t.insightsHoldings}
          </div>
          <div className="mt-0.5 font-medium tabular-nums text-foreground">{insight.holdingsCount}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
            {t.insightsDistributions}
          </div>
          <div className="mt-0.5 font-medium text-foreground">{insight.distributionFreq[lang]}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground">
            {t.insightsCurrency}
          </div>
          <div className="mt-0.5 font-medium text-foreground">{insight.currency[lang]}</div>
        </div>
      </div>

      {/* Geographic & Sector Exposure Bars */}
      <div className={cn('grid grid-cols-1 gap-5', !compact && 'sm:grid-cols-2')}>
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
            <Globe2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{t.insightsRegionExposure}</span>
          </div>
          <div className="space-y-2">
            {insight.regionExposure.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-muted-foreground">
                    {lang === 'vi' ? item.labelVi : item.label}
                  </span>
                  <span className="font-medium text-foreground">{item.pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-foreground">
            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
            <span>{t.insightsSectorExposure}</span>
          </div>
          <div className="space-y-2">
            {insight.sectorExposure.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] tabular-nums">
                  <span className="text-muted-foreground">
                    {lang === 'vi' ? item.labelVi : item.label}
                  </span>
                  <span className="font-medium text-foreground">{item.pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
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

      {/* Top Holdings */}
      <div className="space-y-2">
        <div className="text-[11px] font-semibold text-foreground">{t.insightsTopHoldings}</div>
        <div className="flex flex-wrap gap-1.5">
          {insight.topHoldings.map((h) => (
            <span
              key={h}
              className="rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium text-foreground"
            >
              {h}
            </span>
          ))}
        </div>
      </div>

      {/* Key Consideration */}
      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/40 p-3">
        <ShieldAlert className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
        <div className="space-y-0.5">
          <div className="text-[11px] font-semibold text-foreground">{t.insightsKeyConsideration}</div>
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {insight.consideration[lang]}
          </p>
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground">{t.insightsIndicativeNote}</p>
    </div>
  )
}
