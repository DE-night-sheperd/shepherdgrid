import { ArrowDown, ArrowUp, Home, Navigation, Pause, PlaneLanding, PlaneTakeoff, ScanEye } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Telemetry } from '@/components/pilot/pilot-console'
import { cn } from '@/lib/utils'

export function CommandConsole({
  telemetry,
  onCommand,
  onGimbal,
  disabled,
}: {
  telemetry: Telemetry
  onCommand: (command: string) => void
  onGimbal: (deg: number) => void
  disabled: boolean
}) {
  const grounded = telemetry.mode === 'Standby' || telemetry.mode === 'Landed'
  const canManeuver = telemetry.armed && !grounded && telemetry.mode !== 'Landing'

  const btn = (active: boolean) =>
    cn(
      'flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors',
      active
        ? 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20'
        : 'cursor-not-allowed border-border text-muted-foreground opacity-40',
    )

  return (
    <Card className="p-4">
      <CardHeader className="p-0 pb-3">
        <CardTitle>Pilot commands</CardTitle>
        <p className="text-[0.7rem] text-muted-foreground">
          Dispatches to the drone's flight controller. Drop-in point for a real MAVLink / manufacturer SDK bridge.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 p-0">
        <div className="grid grid-cols-2 gap-2">
          <button disabled={disabled || !grounded} onClick={() => onCommand('Takeoff')} className={btn(!disabled && grounded)}>
            <PlaneTakeoff className="size-3.5" /> Takeoff
          </button>
          <button disabled={disabled || !canManeuver} onClick={() => onCommand('Land')} className={btn(!disabled && canManeuver)}>
            <PlaneLanding className="size-3.5" /> Land
          </button>
          <button disabled={disabled || !canManeuver} onClick={() => onCommand('Return to home')} className={btn(!disabled && canManeuver)}>
            <Home className="size-3.5" /> Return to home
          </button>
          <button disabled={disabled || !canManeuver} onClick={() => onCommand('Hover')} className={btn(!disabled && canManeuver)}>
            <Pause className="size-3.5" /> Hover
          </button>
          <button
            disabled={disabled || !canManeuver}
            onClick={() => onCommand('Start auto-survey')}
            className={cn(btn(!disabled && canManeuver), 'col-span-2')}
          >
            <ScanEye className="size-3.5" /> Start auto-survey pattern
          </button>
        </div>

        <div>
          <p className="mb-1.5 text-[0.65rem] uppercase tracking-widest text-muted-foreground">Manual control</p>
          <div className="grid grid-cols-3 gap-1.5">
            <span />
            <button disabled={disabled || !canManeuver} onClick={() => onCommand('Move north')} className={btn(!disabled && canManeuver)}>
              <Navigation className="size-3.5" />
            </button>
            <span />
            <button disabled={disabled || !canManeuver} onClick={() => onCommand('Move west')} className={btn(!disabled && canManeuver)}>
              <Navigation className="size-3.5 -rotate-90" />
            </button>
            <button disabled={disabled || !canManeuver} onClick={() => onCommand('Ascend')} className={btn(!disabled && canManeuver)}>
              <ArrowUp className="size-3.5" />
            </button>
            <button disabled={disabled || !canManeuver} onClick={() => onCommand('Move east')} className={btn(!disabled && canManeuver)}>
              <Navigation className="size-3.5 rotate-90" />
            </button>
            <span />
            <button disabled={disabled || !canManeuver} onClick={() => onCommand('Move south')} className={btn(!disabled && canManeuver)}>
              <Navigation className="size-3.5 rotate-180" />
            </button>
            <span />
          </div>
          <button
            disabled={disabled || !canManeuver}
            onClick={() => onCommand('Descend')}
            className={cn(btn(!disabled && canManeuver), 'mt-1.5 w-full')}
          >
            <ArrowDown className="size-3.5" /> Descend
          </button>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-[0.65rem] uppercase tracking-widest text-muted-foreground">
            <span>Gimbal tilt</span>
            <span className="font-mono tabular-nums text-foreground">{telemetry.gimbalDeg.toFixed(0)}°</span>
          </div>
          <input
            type="range"
            min={-90}
            max={30}
            value={telemetry.gimbalDeg}
            disabled={disabled}
            onChange={(e) => onGimbal(Number(e.target.value))}
            className="w-full accent-primary"
          />
        </div>
      </CardContent>
    </Card>
  )
}
