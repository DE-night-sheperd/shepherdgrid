'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plane, Radio, ScanEye } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DroneStatusPill } from '@/components/mesh-status'
import { MissionCard } from '@/components/mission-card'
import { fleetFor, missionsFor, type ScanMission } from '@/lib/drones'
import { cn } from '@/lib/utils'

export function FacilityDronePanel({ facilityId }: { facilityId: string }) {
  const fleet = fleetFor(facilityId)
  const baseMissions = missionsFor(facilityId)
  const [requested, setRequested] = useState<ScanMission[]>([])
  const [requesting, setRequesting] = useState(false)

  const availableDrone = fleet.find((d) => d.status === 'idle') ?? fleet[0]

  const requestScan = () => {
    if (!availableDrone || requesting) return
    setRequesting(true)
    const mission: ScanMission = {
      id: `${facilityId}-msn-req-${Date.now()}`,
      facilityId,
      droneId: availableDrone.id,
      status: 'queued',
      trigger: 'manual',
      reason: 'Manually requested from facility dashboard',
      requestedAt: 'Just now',
      windowLabel: 'Queued — awaiting dispatch',
      coveragePct: 0,
      resolutionCm: availableDrone.sensor === 'LiDAR' ? 1.5 : 3,
      findings: [],
    }
    // Simulate dispatch confirmation latency
    setTimeout(() => {
      setRequested((prev) => [mission, ...prev])
      setRequesting(false)
    }, 600)
  }

  const missions = [...requested, ...baseMissions]

  return (
    <Card className="p-4">
      <CardHeader className="flex-row items-center justify-between p-0 pb-3">
        <div>
          <CardTitle>DroneScan mesh coverage</CardTitle>
          <p className="mt-0.5 text-[0.7rem] text-muted-foreground">
            {fleet.length} registered drone{fleet.length === 1 ? '' : 's'} · fills the gap between satellite passes
          </p>
        </div>
        <button
          onClick={requestScan}
          disabled={!availableDrone || requesting}
          className={cn(
            'flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
            !availableDrone
              ? 'cursor-not-allowed border-border text-muted-foreground opacity-50'
              : 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20',
          )}
        >
          <ScanEye className="size-3.5" />
          {requesting ? 'Dispatching…' : 'Request verification scan'}
        </button>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 p-0">
        {fleet.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {fleet.map((drone) => (
              <Link
                key={drone.id}
                href={`/drones/${drone.id}`}
                className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1.5 text-xs transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <Plane className="size-3.5 text-primary" />
                <span className="font-medium text-foreground">{drone.name}</span>
                <span className="text-muted-foreground">{drone.sensor}</span>
                <DroneStatusPill status={drone.status} />
                <Radio className="size-3 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}

        {missions.length === 0 ? (
          <p className="text-xs text-muted-foreground">No scan missions recorded for this facility yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {missions.map((mission) => (
              <MissionCard key={mission.id} mission={mission} showFacility={false} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
