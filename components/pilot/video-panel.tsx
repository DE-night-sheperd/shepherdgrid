'use client'

import { useEffect, useState } from 'react'
import { Radio, Video } from 'lucide-react'

import type { Telemetry } from '@/components/pilot/pilot-console'
import type { SensorType } from '@/lib/drones'
import { cn } from '@/lib/utils'

// Drop-in point for a real video relay: replace the placeholder <div> below with
// a <video> element bound to a WebRTC/HLS stream from your ground-station bridge
// (e.g. DJI Cloud API live stream, or an RTSP-to-WebRTC relay such as mediamtx),
// keyed by drone id. The HUD overlay, connection-state handling, and REC timer
// below are written to sit on top of a real <video> unchanged.
export function VideoPanel({
  connection,
  telemetry,
  droneName,
  sensor,
}: {
  connection: 'connecting' | 'live' | 'lost'
  telemetry: Telemetry
  droneName: string
  sensor: SensorType
}) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (connection !== 'live') return
    const i = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(i)
  }, [connection])

  const mm = String(Math.floor(elapsed / 60)).padStart(2, '0')
  const ss = String(elapsed % 60).padStart(2, '0')

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-black">
      {/* Simulated feed backdrop */}
      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-700',
          connection === 'live' ? 'opacity-100' : 'opacity-40',
        )}
        style={{
          background:
            'radial-gradient(ellipse at center, color-mix(in oklch, var(--color-primary) 10%, black) 0%, black 70%)',
        }}
      >
        <div
          className="absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              'linear-gradient(color-mix(in oklch, var(--color-primary) 60%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklch, var(--color-primary) 60%, transparent) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </div>

      {connection === 'connecting' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
          <Radio className="size-6 animate-pulse text-primary" />
          <p className="text-sm">Establishing uplink to {droneName}…</p>
        </div>
      )}

      {connection === 'live' && (
        <>
          {/* Center crosshair / gimbal reticle */}
          <div
            className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/40"
            style={{ transform: `translate(-50%, -50%) rotate(${telemetry.gimbalDeg}deg)` }}
          >
            <div className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-full bg-primary/60" />
          </div>

          {/* Top bar */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 bg-gradient-to-b from-black/70 to-transparent p-3 text-[0.7rem] text-white/90">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="sg-pulse-dot relative flex size-1.5 items-center justify-center rounded-full text-risk-critical">
                <span className="relative z-10 size-1.5 rounded-full bg-risk-critical" />
              </span>
              REC {mm}:{ss}
            </span>
            <span className="rounded bg-black/50 px-1.5 py-0.5 font-mono tabular-nums">{sensor}</span>
          </div>

          {/* Bottom telemetry strip */}
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-gradient-to-t from-black/70 to-transparent p-3 font-mono text-[0.7rem] tabular-nums text-white/90">
            <span>ALT {telemetry.altitudeM.toFixed(1)}m</span>
            <span>SPD {telemetry.speedMs.toFixed(1)}m/s</span>
            <span>HDG {telemetry.headingDeg.toFixed(0)}°</span>
            <span>GIMBAL {telemetry.gimbalDeg.toFixed(0)}°</span>
            <span className="flex items-center gap-1">
              <Video className="size-3" /> Simulated feed
            </span>
          </div>
        </>
      )}

      {connection === 'lost' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-risk-critical">
          <Radio className="size-6" />
          <p className="text-sm">Signal lost — attempting to reconnect…</p>
        </div>
      )}
    </div>
  )
}
