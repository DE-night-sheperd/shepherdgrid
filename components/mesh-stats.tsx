import { Card } from '@/components/ui/card'
import { formatNumber } from '@/lib/utils'
import type { meshSummary } from '@/lib/drones'

export function MeshStats({ summary }: { summary: ReturnType<typeof meshSummary> }) {
  const items = [
    {
      label: 'Registered drones',
      value: formatNumber(summary.totalDrones),
      sub: `${summary.onlineDrones} online now`,
    },
    {
      label: 'Active missions',
      value: formatNumber(summary.activeMissions),
      sub: 'Queued, in-flight, or processing',
      tone: summary.activeMissions > 0 ? 'text-primary' : undefined,
    },
    {
      label: 'Satellite-triggered',
      value: formatNumber(summary.satelliteTriggered),
      sub: 'Auto-tasked from EO signal',
      tone: summary.satelliteTriggered > 0 ? 'text-risk-high' : undefined,
    },
    {
      label: 'Completed scans',
      value: formatNumber(summary.completedThisCycle),
      sub: 'This monitoring cycle',
    },
    {
      label: 'High-severity findings',
      value: formatNumber(summary.openFindings),
      sub: 'From drone ground-truth',
      tone: summary.openFindings > 0 ? 'text-risk-critical' : undefined,
    },
    {
      label: 'Avg. drone resolution',
      value: `${summary.avgResolutionCm} cm`,
      sub: `vs ${summary.satelliteResolutionM} m satellite pixel`,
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
