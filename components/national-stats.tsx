import { Card } from '@/components/ui/card'
import { formatCompact, formatNumber } from '@/lib/utils'
import type { nationalSummary } from '@/lib/facilities'

export function NationalStats({ summary }: { summary: ReturnType<typeof nationalSummary> }) {
  const items = [
    {
      label: 'Facilities monitored',
      value: formatNumber(summary.total),
      sub: 'National coverage',
    },
    {
      label: 'Critical + high risk',
      value: formatNumber(summary.counts.critical + summary.counts.high),
      sub: `${summary.counts.critical} critical`,
      tone: 'text-risk-critical',
    },
    {
      label: 'Open alerts',
      value: formatNumber(summary.openAlerts),
      sub: 'Unacknowledged',
      tone: summary.openAlerts > 0 ? 'text-risk-high' : undefined,
    },
    {
      label: 'People in inundation zones',
      value: formatCompact(summary.peopleAtRisk),
      sub: 'Downstream population',
    },
    {
      label: 'Stored tailings volume',
      value: `${formatNumber(summary.volume)} Mm³`,
      sub: 'Across all facilities',
    },
    {
      label: 'Avg. GISTM conformance',
      value: `${summary.avgGistm}%`,
      sub: 'Global Industry Standard',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
      {items.map((item) => (
        <Card key={item.label} className="rounded-none border-none p-4">
          <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground">
            {item.label}
          </p>
          <p className={`mt-1.5 text-2xl font-semibold tabular-nums ${item.tone ?? 'text-foreground'}`}>
            {item.value}
          </p>
          <p className="mt-0.5 text-[0.7rem] text-muted-foreground">{item.sub}</p>
        </Card>
      ))}
    </div>
  )
}
