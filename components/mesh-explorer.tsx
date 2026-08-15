'use client'

import { useMemo, useState } from 'react'

import { MissionCard } from '@/components/mission-card'
import { DroneCard } from '@/components/drone-card'
import { DRONES, MISSIONS, type MissionTrigger } from '@/lib/drones'
import { cn } from '@/lib/utils'

type Tab = 'missions' | 'fleet'

const TRIGGER_FILTERS: Array<{ value: MissionTrigger | 'all'; label: string }> = [
  { value: 'all', label: 'All triggers' },
  { value: 'satellite-flagged', label: 'Satellite-flagged' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'manual', label: 'Manual' },
]

const STATUS_ORDER = ['in-flight', 'processing', 'queued', 'failed', 'complete']

export function MeshExplorer() {
  const [tab, setTab] = useState<Tab>('missions')
  const [trigger, setTrigger] = useState<MissionTrigger | 'all'>('all')

  const missions = useMemo(() => {
    return MISSIONS.filter((m) => trigger === 'all' || m.trigger === trigger).sort(
      (a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
    )
  }, [trigger])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          <button
            onClick={() => setTab('missions')}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
              tab === 'missions'
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            Mission queue ({MISSIONS.length})
          </button>
          <button
            onClick={() => setTab('fleet')}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
              tab === 'fleet'
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:text-foreground',
            )}
          >
            Fleet ({DRONES.length})
          </button>
        </div>
        {tab === 'missions' && (
          <div className="flex flex-wrap gap-1.5">
            {TRIGGER_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setTrigger(f.value)}
                className={cn(
                  'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                  trigger === f.value
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-border text-muted-foreground hover:text-foreground',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === 'missions' ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {missions.map((mission) => (
            <MissionCard key={mission.id} mission={mission} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {DRONES.map((drone) => (
            <DroneCard key={drone.id} drone={drone} />
          ))}
        </div>
      )}
    </div>
  )
}
