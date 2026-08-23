import Link from 'next/link'
import { Battery, Plane, Radio } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { DroneStatusPill } from '@/components/mesh-status'
import { FACILITIES } from '@/lib/facilities'
import type { Drone } from '@/lib/drones'
import { cn } from '@/lib/utils'

export function DroneCard({ drone, showFacility = true }: { drone: Drone; showFacility?: boolean }) {
  const facility = FACILITIES.find((f) => f.id === drone.facilityId)
  const lowBattery = drone.batteryPct < 40

  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Plane className="size-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{drone.name}</p>
            <p className="truncate text-xs text-muted-foreground">{drone.model}</p>
          </div>
        </div>
        <DroneStatusPill status={drone.status} />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div>
          <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">Sensor</p>
          <p className="mt-0.5 font-medium text-foreground">{drone.sensor}</p>
        </div>
        <div>
          <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">Battery</p>
          <p className={cn('mt-0.5 flex items-center gap-1 font-medium tabular-nums', lowBattery ? 'text-risk-high' : 'text-foreground')}>
            <Battery className="size-3.5" />
            {drone.batteryPct}%
          </p>
        </div>
        <div>
          <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">Flight hours</p>
          <p className="mt-0.5 font-medium tabular-nums text-foreground">{drone.flightHours}h</p>
        </div>
        <div>
          <p className="text-[0.65rem] uppercase tracking-wide text-muted-foreground">Last flight</p>
          <p className="mt-0.5 font-medium tabular-nums text-foreground">{drone.lastFlight}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2.5 text-[0.7rem] text-muted-foreground">
        <div>
          <p>{drone.operatorTeam} · {drone.homeBase}</p>
          {showFacility && facility && (
            <Link href={`/facility/${facility.id}`} className="mt-1 inline-block font-medium text-primary hover:underline">
              {facility.name} →
            </Link>
          )}
        </div>
        <Link
          href={`/drones/${drone.id}`}
          className="flex shrink-0 items-center gap-1 rounded-lg border border-primary/40 bg-primary/10 px-2 py-1 font-medium text-primary hover:bg-primary/20"
        >
          <Radio className="size-3" /> Live console
        </Link>
      </div>
    </Card>
  )
}
