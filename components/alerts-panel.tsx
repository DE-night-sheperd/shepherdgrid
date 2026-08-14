'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Check, TriangleAlert } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { RiskBadge } from '@/components/risk-badge'
import { ALERTS, FACILITIES, RISK_META, type RiskLevel } from '@/lib/facilities'
import { cn } from '@/lib/utils'

const FILTERS: Array<{ value: RiskLevel | 'all'; label: string }> = [
  { value: 'all', label: 'All severities' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'low', label: 'Low' },
]

export function AlertsPanel() {
  const [acknowledged, setAcknowledged] = useState<Set<string>>(
    () => new Set(ALERTS.filter((a) => a.acknowledged).map((a) => a.id)),
  )
  const [filter, setFilter] = useState<RiskLevel | 'all'>('all')
  const [showAckedOnly, setShowAckedOnly] = useState<'open' | 'all'>('open')

  const toggle = (id: string) => {
    setAcknowledged((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const alerts = useMemo(() => {
    return ALERTS.filter((a) => filter === 'all' || a.severity === filter)
      .filter((a) => showAckedOnly === 'all' || !acknowledged.has(a.id))
      .sort((a, b) => RISK_META[a.severity].order - RISK_META[b.severity].order)
  }, [filter, showAckedOnly, acknowledged])

  const openCount = ALERTS.filter((a) => !acknowledged.has(a.id)).length

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                filter === f.value
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <button
            onClick={() => setShowAckedOnly('open')}
            className={cn(
              'rounded-lg border px-2.5 py-1 font-medium transition-colors',
              showAckedOnly === 'open'
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            Open ({openCount})
          </button>
          <button
            onClick={() => setShowAckedOnly('all')}
            className={cn(
              'rounded-lg border px-2.5 py-1 font-medium transition-colors',
              showAckedOnly === 'all'
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            All ({ALERTS.length})
          </button>
        </div>
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No alerts match this view.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {alerts.map((alert) => {
            const facility = FACILITIES.find((f) => f.id === alert.facilityId)
            const isAcked = acknowledged.has(alert.id)
            return (
              <Card key={alert.id} className={cn('p-4', isAcked && 'opacity-60')}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <TriangleAlert
                      className={cn(
                        'mt-0.5 size-4 shrink-0',
                        RISK_META[alert.severity].text,
                      )}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-medium text-foreground">{alert.title}</p>
                        <RiskBadge level={alert.severity} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{alert.detail}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-muted-foreground">
                        {facility && (
                          <Link href={`/facility/${facility.id}`} className="font-medium text-primary hover:underline">
                            {facility.name}
                          </Link>
                        )}
                        <span>{alert.time}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => toggle(alert.id)}
                    className={cn(
                      'flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                      isAcked
                        ? 'border-border text-muted-foreground hover:text-foreground'
                        : 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20',
                    )}
                  >
                    <Check className="size-3.5" />
                    {isAcked ? 'Unacknowledge' : 'Acknowledge'}
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
