'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { Drone } from '@/lib/drones'
import type { Facility } from '@/lib/facilities'
import { VideoPanel } from '@/components/pilot/video-panel'
import { TelemetryHud } from '@/components/pilot/telemetry-hud'
import { FlightMapClient } from '@/components/pilot/flight-map-client'
import { CommandConsole } from '@/components/pilot/command-console'
import { CommandLog, type LogEntry } from '@/components/pilot/command-log'

export type FlightMode =
  | 'Standby'
  | 'Taking off'
  | 'Hovering'
  | 'Manual'
  | 'Auto-survey'
  | 'Returning to home'
  | 'Landing'
  | 'Landed'

export interface Telemetry {
  lat: number
  lng: number
  altitudeM: number
  speedMs: number
  headingDeg: number
  batteryPct: number
  signalPct: number
  mode: FlightMode
  armed: boolean
  gimbalDeg: number
}

const TICK_MS = 800
const SURVEY_WAYPOINTS = [
  { dLat: 0.0015, dLng: 0.0015 },
  { dLat: 0.0015, dLng: -0.0015 },
  { dLat: -0.0015, dLng: -0.0015 },
  { dLat: -0.0015, dLng: 0.0015 },
]

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function PilotConsole({ drone, facility }: { drone: Drone; facility: Facility }) {
  const home = { lat: drone.lat, lng: drone.lng }
  const [connection, setConnection] = useState<'connecting' | 'live' | 'lost'>('connecting')
  const [telemetry, setTelemetry] = useState<Telemetry>({
    lat: home.lat,
    lng: home.lng,
    altitudeM: 0,
    speedMs: 0,
    headingDeg: 0,
    batteryPct: drone.batteryPct,
    signalPct: 92,
    mode: 'Standby',
    armed: false,
    gimbalDeg: -20,
  })
  const [log, setLog] = useState<LogEntry[]>([])
  const [trail, setTrail] = useState<Array<[number, number]>>([[home.lat, home.lng]])

  const targetRef = useRef({ lat: home.lat, lng: home.lng, altitudeM: 0 })
  const surveyIndexRef = useRef(0)

  useEffect(() => {
    const t = setTimeout(() => setConnection('live'), 1400)
    return () => clearTimeout(t)
  }, [])

  const pushLog = useCallback((command: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setLog((prev) => [{ id, time: new Date(), command, status: 'sent' as const }, ...prev].slice(0, 40))
    setTimeout(() => {
      setLog((prev) => prev.map((e) => (e.id === id ? { ...e, status: 'acknowledged' as const } : e)))
    }, 350 + Math.random() * 400)
  }, [])

  // Simulation tick
  useEffect(() => {
    if (connection !== 'live') return
    const interval = setInterval(() => {
      setTelemetry((prev) => {
        if (!prev.armed) {
          return { ...prev, speedMs: 0, signalPct: clampNoise(prev.signalPct, 90, 98) }
        }

        let target = targetRef.current

        if (prev.mode === 'Auto-survey') {
          const wp = SURVEY_WAYPOINTS[surveyIndexRef.current % SURVEY_WAYPOINTS.length]
          target = { lat: home.lat + wp.dLat, lng: home.lng + wp.dLng, altitudeM: 60 }
          const close = Math.abs(prev.lat - target.lat) < 0.0004 && Math.abs(prev.lng - target.lng) < 0.0004
          if (close) surveyIndexRef.current += 1
          targetRef.current = target
        }

        const nextLat = lerp(prev.lat, target.lat, 0.12)
        const nextLng = lerp(prev.lng, target.lng, 0.12)
        const nextAlt = lerp(prev.altitudeM, target.altitudeM, 0.18)
        const dLat = nextLat - prev.lat
        const dLng = nextLng - prev.lng
        const dist = Math.sqrt(dLat * dLat + dLng * dLng)
        const speedMs = Math.min(15, dist * 90000)
        const heading = dist > 0.00001 ? ((Math.atan2(dLng, dLat) * 180) / Math.PI + 360) % 360 : prev.headingDeg

        let nextMode = prev.mode
        if (prev.mode === 'Taking off' && nextAlt > target.altitudeM - 2) nextMode = 'Hovering'
        if (prev.mode === 'Landing' && nextAlt < 0.5) {
          nextMode = 'Landed'
        }
        if (prev.mode === 'Returning to home') {
          const home_close = Math.abs(prev.lat - home.lat) < 0.0004 && Math.abs(prev.lng - home.lng) < 0.0004
          if (home_close) nextMode = 'Landing'
        }

        const armed = !(nextMode === 'Landed')
        const batteryDrain = prev.mode === 'Landed' ? 0 : 0.06

        return {
          lat: nextLat,
          lng: nextLng,
          altitudeM: Math.max(0, nextAlt),
          speedMs,
          headingDeg: heading,
          batteryPct: Math.max(4, +(prev.batteryPct - batteryDrain).toFixed(2)),
          signalPct: clampNoise(prev.signalPct, 78, 99),
          mode: nextMode,
          armed,
          gimbalDeg: prev.gimbalDeg,
        }
      })
    }, TICK_MS)
    return () => clearInterval(interval)
  }, [connection, home.lat, home.lng])

  // Trail recording
  useEffect(() => {
    setTrail((prev) => {
      const last = prev[prev.length - 1]
      if (last && Math.abs(last[0] - telemetry.lat) < 0.00002 && Math.abs(last[1] - telemetry.lng) < 0.00002) {
        return prev
      }
      return [...prev, [telemetry.lat, telemetry.lng] as [number, number]].slice(-200)
    })
  }, [telemetry.lat, telemetry.lng])

  const dispatch = useCallback(
    (command: string) => {
      pushLog(command)
      switch (command) {
        case 'Takeoff':
          targetRef.current = { lat: telemetry.lat, lng: telemetry.lng, altitudeM: 40 }
          setTelemetry((t) => ({ ...t, armed: true, mode: 'Taking off' }))
          break
        case 'Land':
          targetRef.current = { ...targetRef.current, altitudeM: 0 }
          setTelemetry((t) => ({ ...t, mode: 'Landing' }))
          break
        case 'Return to home':
          targetRef.current = { lat: home.lat, lng: home.lng, altitudeM: 40 }
          setTelemetry((t) => ({ ...t, mode: 'Returning to home' }))
          break
        case 'Hover':
          targetRef.current = { lat: telemetry.lat, lng: telemetry.lng, altitudeM: telemetry.altitudeM }
          surveyIndexRef.current = 0
          setTelemetry((t) => ({ ...t, mode: 'Hovering' }))
          break
        case 'Start auto-survey':
          surveyIndexRef.current = 0
          setTelemetry((t) => ({ ...t, mode: 'Auto-survey' }))
          break
        case 'Move north':
          targetRef.current = { ...targetRef.current, lat: targetRef.current.lat + 0.0012 }
          setTelemetry((t) => ({ ...t, mode: 'Manual' }))
          break
        case 'Move south':
          targetRef.current = { ...targetRef.current, lat: targetRef.current.lat - 0.0012 }
          setTelemetry((t) => ({ ...t, mode: 'Manual' }))
          break
        case 'Move east':
          targetRef.current = { ...targetRef.current, lng: targetRef.current.lng + 0.0012 }
          setTelemetry((t) => ({ ...t, mode: 'Manual' }))
          break
        case 'Move west':
          targetRef.current = { ...targetRef.current, lng: targetRef.current.lng - 0.0012 }
          setTelemetry((t) => ({ ...t, mode: 'Manual' }))
          break
        case 'Ascend':
          targetRef.current = { ...targetRef.current, altitudeM: Math.min(120, targetRef.current.altitudeM + 15) }
          break
        case 'Descend':
          targetRef.current = { ...targetRef.current, altitudeM: Math.max(2, targetRef.current.altitudeM - 15) }
          break
        default:
          break
      }
    },
    [home.lat, home.lng, telemetry.altitudeM, telemetry.lat, telemetry.lng],
  )

  const setGimbal = useCallback(
    (deg: number) => {
      setTelemetry((t) => ({ ...t, gimbalDeg: deg }))
    },
    [],
  )

  return (
    <div className="flex flex-col gap-4 px-4 py-6 sm:px-6">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
        <VideoPanel connection={connection} telemetry={telemetry} droneName={drone.name} sensor={drone.sensor} />
        <TelemetryHud telemetry={telemetry} droneName={drone.name} facilityName={facility.name} />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
        <FlightMapClient
          facility={facility}
          home={home}
          position={[telemetry.lat, telemetry.lng]}
          heading={telemetry.headingDeg}
          trail={trail}
        />
        <div className="flex flex-col gap-4">
          <CommandConsole
            telemetry={telemetry}
            onCommand={dispatch}
            onGimbal={setGimbal}
            disabled={connection !== 'live'}
          />
        </div>
      </div>
      <CommandLog entries={log} />
    </div>
  )
}

function clampNoise(value: number, min: number, max: number) {
  const next = value + (Math.random() - 0.5) * 4
  return Math.max(min, Math.min(max, +next.toFixed(1)))
}
