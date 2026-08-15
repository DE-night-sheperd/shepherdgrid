import Link from 'next/link'
import { Crosshair, ScanEye, Waypoints } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { MissionStatusPill } from '@/components/mesh-status'
import { RiskBadge } from '@/components/risk-badge'
import { DRONES, FINDING_LABEL, type ScanMission } from '@/lib/drones'
import { FACILITIES } from '@/lib/facilities'
import { cn } from '@/lib/utils'

const TRIGGER_META = {
  'satellite-flagged': { label: 'Satellite-flagged', icon: Waypoints, tone: 'text-risk-high' },
  scheduled: { label: 'Scheduled', icon: ScanEye, tone: 'text-muted-foreground' },
  manual: { label: 'Manual request', icon: Crosshair, tone: 'text-muted-foreground' },
} as const

export function MissionCard({ mission, showFacility = true }: { mission: ScanMission; showFacility?: boolean }) {
  const drone = DRONES.find((d) => d.id === mission.droneId)
  const facility = FACILITIES.find((f) => f.id === mission.facilityId)
  const trigger = TRIGGER_META[mission.trigger]
  const TriggerIcon = trigger.icon

  return (
    <Card
      className={cn(
        'relative overflow-hidden p-4',
        mission.trigger === 'satellite-flagged' && 'border-risk-high/30',
      )}
    >
      {mission.trigger === 'satellite-flagged' && (
        <span className="absolute inset-y-0 left-0 w-0.5 bg-risk-high" />
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('flex items-center gap-1 text-[0.7rem] font-medium', trigger.tone)}>
              <TriggerIcon className="size-3.5" />
              {trigger.label}
            </span>
            <MissionStatusPill status={mission.status} />
          </div>
          {showFacility && facility && (
            <Link href={`/facility/${facility.id}`} className="mt-1 block truncate text-sm font-medium text-foreground hover:text-primary">
              {facility.name}
            </Link>
          )}
          <p className="mt-1 text-xs text-muted-foreground">{mission.reason}</p>
        </div>
        <div className="shrink-0 text-right text-[0.7rem] text-muted-foreground">
          <p className="tabular-nums">{mission.windowLabel}</p>
          {drone && <p className="mt-0.5">{drone.name} · {drone.sensor}</p>}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.7rem] text-muted-foreground">
        <span>Coverage <span className="text-foreground tabular-nums">{mission.coveragePct}%</span></span>
        <span>Resolution <span className="text-foreground tabular-nums">{mission.resolutionCm} cm/px</span></span>
      </div>

      {mission.findings.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1.5 border-t border-border pt-3">
          {mission.findings.map((finding) => (
            <li key={finding.id} className="flex items-center justify-between gap-3 text-xs">
              <span className="flex min-w-0 items-center gap-1.5 text-foreground">
                <Crosshair className="size-3 shrink-0 text-muted-foreground" />
                <span className="truncate">{FINDING_LABEL[finding.type]}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="text-muted-foreground tabular-nums">{finding.confidence}% conf.</span>
                <RiskBadge level={finding.severity} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
