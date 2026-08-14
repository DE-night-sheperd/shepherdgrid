import Link from 'next/link'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { RiskBadge } from '@/components/risk-badge'
import { Progress } from '@/components/ui/progress'
import type { Facility } from '@/lib/facilities'
import { RISK_META } from '@/lib/facilities'
import { cn, formatNumber } from '@/lib/utils'

const TREND_ICON = {
  rising: ArrowUpRight,
  falling: ArrowDownRight,
  stable: Minus,
}

export function FacilityCard({ facility }: { facility: Facility }) {
  const meta = RISK_META[facility.riskLevel]
  const TrendIcon = TREND_ICON[facility.trend]
  const freeboardPct = Math.min(100, (facility.freeboard / (facility.freeboardMin * 2)) * 100)
  const belowMin = facility.freeboard < facility.freeboardMin

  return (
    <Link href={`/facility/${facility.id}`} className="group block">
      <Card
        className={cn(
          'relative h-full overflow-hidden p-4 transition-colors group-hover:border-primary/40',
        )}
      >
        <span className={cn('absolute inset-y-0 left-0 w-0.5', meta.token)} />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{facility.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {facility.operator} · {facility.province}
            </p>
          </div>
          <RiskBadge level={facility.riskLevel} className="shrink-0" />
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">
              Deformation
            </p>
            <p className="flex items-center gap-1 text-sm font-medium tabular-nums text-foreground">
              {facility.deformationRate.toFixed(1)} mm/yr
              <TrendIcon
                className={cn(
                  'size-3.5',
                  facility.trend === 'rising'
                    ? 'text-risk-high'
                    : facility.trend === 'falling'
                      ? 'text-risk-low'
                      : 'text-muted-foreground',
                )}
              />
            </p>
          </div>
          <div>
            <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">
              Freeboard
            </p>
            <p
              className={cn(
                'text-sm font-medium tabular-nums',
                belowMin ? 'text-risk-critical' : 'text-foreground',
              )}
            >
              {facility.freeboard.toFixed(1)} m
              <span className="text-muted-foreground"> / {facility.freeboardMin.toFixed(1)} m min</span>
            </p>
          </div>
        </div>

        <div className="mt-3">
          <Progress
            value={freeboardPct}
            barClassName={belowMin ? 'bg-risk-critical' : 'bg-primary'}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-[0.7rem] text-muted-foreground">
          <span>{formatNumber(facility.peopleAtRisk)} people downstream</span>
          <span className="flex items-center gap-1 text-primary opacity-0 transition-opacity group-hover:opacity-100">
            Detail <ArrowRight className="size-3" />
          </span>
        </div>
      </Card>
    </Link>
  )
}
