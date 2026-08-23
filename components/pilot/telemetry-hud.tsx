import { Battery, Compass, Gauge, MapPin, Signal } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import type { Telemetry } from '@/components/pilot/pilot-console'
import { cn } from '@/lib/utils'

const MODE_TONE: Record<string, string> = {
  Standby: 'text-muted-foreground',
  'Taking off': 'text-risk-moderate',
  Hovering: 'text-risk-low',
  Manual: 'text-primary',
  'Auto-survey': 'text-primary',
  'Returning to home': 'text-risk-moderate',
  Landing: 'text-risk-moderate',
  Landed: 'text-muted-foreground',
}

export function TelemetryHud({
  telemetry,
  droneName,
  facilityName,
}: {
  telemetry: Telemetry
  droneName: string
  facilityName: string
}) {
  const lowBattery = telemetry.batteryPct < 25

  return (
    <Card className="flex flex-col p-4">
      <CardHeader className="p-0 pb-3">
        <CardTitle>{droneName} telemetry</CardTitle>
        <p className="text-[0.7rem] text-muted-foreground">{facilityName}</p>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 p-0">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Flight mode</span>
          <span className={cn('text-sm font-semibold', MODE_TONE[telemetry.mode] ?? 'text-foreground')}>
            {telemetry.mode}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Metric icon={Gauge} label="Altitude" value={`${telemetry.altitudeM.toFixed(1)} m`} />
          <Metric icon={Gauge} label="Speed" value={`${telemetry.speedMs.toFixed(1)} m/s`} />
        </div>

        <div className="flex items-center gap-3">
          <Compass className="size-8 shrink-0 text-primary" style={{ transform: `rotate(${telemetry.headingDeg}deg)` }} />
          <div>
            <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground">Heading</p>
            <p className="text-sm font-medium tabular-nums text-foreground">{telemetry.headingDeg.toFixed(0)}°</p>
          </div>
        </div>

        <div className="flex items-start gap-2 text-xs">
          <MapPin className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
          <p className="font-mono tabular-nums text-foreground">
            {telemetry.lat.toFixed(5)}, {telemetry.lng.toFixed(5)}
          </p>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Battery className="size-3.5" /> Battery
            </span>
            <span className={cn('font-medium tabular-nums', lowBattery ? 'text-risk-critical' : 'text-foreground')}>
              {telemetry.batteryPct.toFixed(0)}%
            </span>
          </div>
          <Progress value={telemetry.batteryPct} barClassName={lowBattery ? 'bg-risk-critical' : 'bg-risk-low'} />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Signal className="size-3.5" /> Link signal
            </span>
            <span className="font-medium tabular-nums text-foreground">{telemetry.signalPct.toFixed(0)}%</span>
          </div>
          <Progress value={telemetry.signalPct} barClassName="bg-primary" />
        </div>
      </CardContent>
    </Card>
  )
}

function Metric({ icon: Icon, label, value }: { icon: typeof Gauge; label: string; value: string }) {
  return (
    <div>
      <p className="flex items-center gap-1 text-[0.65rem] uppercase tracking-widest text-muted-foreground">
        <Icon className="size-3" /> {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums text-foreground">{value}</p>
    </div>
  )
}
