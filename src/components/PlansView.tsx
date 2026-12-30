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
import { formatAud, formatPct } from '@/lib/utils'
import { calculateProjection, formatShortDate, HORIZON_LABELS } from '@/lib/calculator'
import type { SavedPlan } from '@/types/finance'
import type { Language, Translations } from '@/lib/i18n'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface PlansViewProps {
  plans: SavedPlan[]
  onLoadPlan: (plan: SavedPlan) => void
  onDeletePlan: (id: string) => void
  onGoToPlanner: () => void
  lang: Language
  t: Translations
}

const PLAN_COLORS = ['var(--chart-1)', 'var(--chart-3)', 'var(--chart-4)', '#7c3aed', '#ec4899']

export function PlansView({
  plans,
  onLoadPlan,
  onDeletePlan,
  onGoToPlanner,
  lang,
  t,
}: PlansViewProps) {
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
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground mb-3">
          <Bookmark className="h-4 w-4" />
        </div>
        <h3 className="text-sm font-semibold text-foreground">{t.noSavedPlans}</h3>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground leading-relaxed">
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
        <Card className="p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-foreground">{t.scenarioComparison}</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{t.scenarioComparisonDesc}</p>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparisonData.rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="calendarYear"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={62}
                  tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  tickFormatter={(v) => formatAud(Number(v), { compact: true })}
                />
                <RechartsTooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null
                    return (
                      <div className="rounded-lg border border-border bg-popover px-3.5 py-2.5 text-xs shadow-lg min-w-[190px] tabular-nums">
                        <div className="font-semibold text-foreground border-b border-border pb-1.5 mb-2">
                          {label}
                        </div>
                        <div className="space-y-1.5">
                          {payload.map((entry) => (
                            <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
                              <span className="inline-flex items-center gap-1.5 text-muted-foreground truncate max-w-[140px]">
                                <span
                                  className="h-2 w-2 shrink-0 rounded-full"
                                  style={{ backgroundColor: entry.color }}
                                />
                                {entry.name}
                              </span>
                              <span className="font-semibold text-foreground">
                                {formatAud(Number(entry.value))}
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan, idx) => {
          const color = PLAN_COLORS[idx % PLAN_COLORS.length]
          const durationLabel =
            plan.params.horizonMode === 'dates' && plan.params.startDate && plan.params.endDate
              ? `${formatShortDate(plan.params.startDate, lang)} → ${formatShortDate(plan.params.endDate, lang)}`
              : t.yearsUnit(plan.params.years)
          return (
            <Card key={plan.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
                      <h3 className="truncate text-sm font-semibold text-foreground">{plan.name}</h3>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <Badge variant="secondary" className="text-[10px]">
                        {plan.mode === 'etf' && plan.ticker
                          ? `${plan.ticker} · ${plan.horizon ? HORIZON_LABELS[plan.horizon] : 'CAGR'}`
                          : t.modeCustom}
                      </Badge>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        {formatPct(plan.params.annualReturnPct, { decimals: 1 })} {t.grossPa}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePlan(plan.id)}
                    className="rounded-md p-1 text-muted-foreground hover:text-loss hover:bg-loss-soft transition-colors cursor-pointer"
                    aria-label={lang === "vi" ? "Xóa kế hoạch" : "Delete plan"}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div>
                  <div className="text-[11px] text-muted-foreground">
                    {t.projectedInDuration(durationLabel)}
                  </div>
                  <div className="font-display text-[28px] font-medium leading-tight tracking-tight tabular-nums text-foreground mt-0.5">
                    {formatAud(plan.finalBalance)}
                  </div>
                  <div className="text-[11px] text-gain font-medium tabular-nums">
                    +{formatAud(plan.totalGrowth)} {t.gainSuffix}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-border pt-3 text-[11px] tabular-nums">
                  <div>
                    <div className="text-muted-foreground">{t.contributionLabel}</div>
                    <div className="font-medium text-foreground mt-0.5">
                      {formatAud(plan.params.contributionAmount)}
                      {t.freqSuffix[plan.params.frequency]}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">{t.totalContributed}</div>
                    <div className="font-medium text-foreground mt-0.5">
                      {formatAud(plan.totalContributed)}
                    </div>
                  </div>
                </div>
              </div>

              <Button variant="outline" size="sm" className="w-full" onClick={() => onLoadPlan(plan)}>
                {t.loadInPlanner}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
