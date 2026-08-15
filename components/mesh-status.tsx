import { cn } from '@/lib/utils'
import { DRONE_STATUS_META, MISSION_STATUS_META, type DroneStatus, type MissionStatus } from '@/lib/drones'

export function DroneStatusPill({ status }: { status: DroneStatus }) {
  const meta = DRONE_STATUS_META[status]
  return (
    <span className={cn('flex items-center gap-1.5 text-[0.7rem] font-medium', meta.text)}>
      <span className={cn('size-1.5 rounded-full', meta.dot, status === 'flying' && 'sg-pulse-dot')} />
      {meta.label}
    </span>
  )
}

export function MissionStatusPill({ status }: { status: MissionStatus }) {
  const meta = MISSION_STATUS_META[status]
  return (
    <span className={cn('flex items-center gap-1.5 text-[0.7rem] font-medium', meta.text)}>
      <span className={cn('size-1.5 rounded-full', meta.dot, status === 'in-flight' && 'sg-pulse-dot')} />
      {meta.label}
    </span>
  )
}
