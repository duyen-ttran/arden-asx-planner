import { useMemo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { ArrowUpRight, Bookmark, Trash2 } from 'lucide-react'
import { formatMoney, formatPct } from '@/lib/utils'
import { calculateProjection, formatShortDate } from '@/lib/calculator'
import type { DisplayCurrency, SavedPlan } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

interface PlansViewProps {
  plans: SavedPlan[]
  onLoadPlan: (plan: SavedPlan) => void
  onDeletePlan: (id: string) => void
  onGoToPlanner: () => void
  currency: DisplayCurrency
  fxRate: number
  lang: Language
  t: Translations
}

const PLAN_COLORS = ['var(--chart-1)', 'var(--chart-3)', 'var(--chart-4)', '#7c3aed', '#ec4899']

export function PlansView({
  plans,
  onLoadPlan,
  onDeletePlan,
  onGoToPlanner,
  currency,
  fxRate,
  lang,
  t,
}: PlansViewProps) {
  const fmt = (audVal: number, opts?: { compact?: boolean; decimals?: number }) =>
    formatMoney(audVal, currency, fxRate, { ...opts, lang })
  const yAxisWidth = currency === 'VND' ? 88 : 66

  const comparisonData = useMemo(() => {
    if (plans.length === 0) return { rows: [] as Array<Record<string, number>> }
    const computed = plans
      .slice(0, 5)
      .map((p) => ({ id: p.id, summary: calculateProjection(p.params, lang) }))
    const maxLen = Math.max(...computed.map((c) => c.summary.rows.length))
    const rows = Array.from({ length: maxLen }, (_, idx) => {
      const row: Record<string, number> = { idx }
      let calYear = new Date().getFullYear() + idx
      computed.forEach((c) => {
        const pt = c.summary.rows[idx]
        if (pt) {
          row[c.id] = Math.round(pt.endingBalance)
          calYear = pt.calendarYear
        }
      })
      row.calendarYear = calYear
      return row
    })
    return { rows }
  }, [plans, lang])

  if (plans.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Bookmark className="h-4 w-4" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-foreground">{t.noSavedPlans}</h2>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {t.noSavedPlansDesc}
        </p>
        <Button className="mt-5" size="sm" onClick={onGoToPlanner}>
          {t.openPlanner}
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      {plans.length >= 2 && (
        <Card className="p-5 sm:p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              {t.scenarioComparison}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{t.scenarioComparisonDesc}</p>
          </div>
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparisonData.rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="calendarYear"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={yAxisWidth}
                  tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                  tickFormatter={(v) => fmt(Number(v), { compact: true })}
                />
                <RechartsTooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null
                    return (
                      <div className="min-w-[210px] rounded-xl border border-border bg-popover px-3.5 py-2.5 text-xs shadow-lg tabular-nums">
                        <div className="mb-2 border-b border-border pb-1.5 font-semibold text-foreground">
                          {label}
                        </div>
                        <div className="space-y-1.5">
                          {payload.map((entry) => (
                            <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
                              <span className="inline-flex max-w-[160px] items-center gap-1.5 truncate text-muted-foreground">
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: entry.color }}
                                  aria-hidden="true"
                                />
                                {entry.name}
                              </span>
                              <span className="font-semibold text-foreground">
                                {fmt(Number(entry.value))}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )
                  }}
                />
                {plans.slice(0, 5).map((p, idx) => (
                  <Line
                    key={p.id}
                    type="monotone"
                    dataKey={p.id}
                    name={p.name}
                    stroke={PLAN_COLORS[idx % PLAN_COLORS.length]}
                    strokeWidth={2}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {plans.map((plan, idx) => {
          const color = PLAN_COLORS[idx % PLAN_COLORS.length]
          const durationLabel =
            plan.params.horizonMode === 'dates' && plan.params.startDate && plan.params.endDate
              ? `${formatShortDate(plan.params.startDate, lang)} → ${formatShortDate(plan.params.endDate, lang)}`
              : t.yearsUnit(plan.params.years)
          return (
            <Card key={plan.id} className="flex flex-col justify-between gap-4 p-5">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                      <h3 className="truncate text-sm font-semibold text-foreground">{plan.name}</h3>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge variant="secondary" className="text-xs font-medium">
                        {plan.mode === 'etf' && plan.ticker
                          ? plan.horizon
                            ? t.etfHorizonBadge(plan.ticker, t.horizonLabels[plan.horizon])
                            : plan.ticker
                          : t.modeCustom}
                      </Badge>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {formatPct(plan.params.annualReturnPct, { decimals: 1 })} {t.grossPa}
                      </span>
                    </div>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => onDeletePlan(plan.id)}
                        className="shrink-0 text-muted-foreground hover:bg-loss-soft hover:text-loss"
                        aria-label={t.deletePlanLabel}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{t.deletePlanLabel}</TooltipContent>
                  </Tooltip>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground">
                    {t.projectedInDuration(durationLabel)}
                  </div>
                  <div className="mt-0.5 break-words text-2xl font-semibold leading-tight tracking-tight tabular-nums text-foreground">
                    {fmt(plan.finalBalance)}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-gain tabular-nums">
                    +{fmt(plan.totalGrowth)} {t.gainSuffix}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs tabular-nums">
                  <div>
                    <div className="text-muted-foreground">{t.contributionLabel}</div>
                    <div className="mt-0.5 font-medium text-foreground">
                      {fmt(plan.params.contributionAmount)} {t.freqSuffix[plan.params.frequency]}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">{t.totalContributed}</div>
                    <div className="mt-0.5 font-medium text-foreground">
                      {fmt(plan.totalContributed)}
                    </div>
                  </div>
                </div>
              </div>

              <Button variant="outline" size="sm" className="w-full" onClick={() => onLoadPlan(plan)}>
                {t.loadInPlanner}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
