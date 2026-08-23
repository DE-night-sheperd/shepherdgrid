// ShepherdGrid — DroneScan Mesh
//
// Complements the satellite layer (lib/facilities.ts). Satellites give frequent,
// wide-area but coarse-resolution coverage (10m-class InSAR/optical pixels on a
// multi-day revisit). Mine-operated drones give on-demand, centimetre-class
// imagery but need tasking. The mesh is the link between the two: when a
// facility's satellite signal crosses a threshold (rising deformation trend,
// watch/alert status), ShepherdGrid flags it for drone verification, and any
// drone registered to that facility can be dispatched to ground-truth it.
//
// As with facilities.ts, all data here is deterministic simulated data for the
// MVP demo — the interfaces are shaped so a real fleet-management API (DJI
// FlightHub, ArduPilot/MAVLink telemetry, etc.) can replace them without
// changing the UI contract.

import { FACILITIES, type RiskLevel } from "./facilities"

export type DroneStatus = "idle" | "flying" | "charging" | "maintenance" | "offline"
export type SensorType = "RGB" | "Multispectral" | "Thermal" | "LiDAR"
export type MissionStatus = "queued" | "in-flight" | "processing" | "complete" | "failed"
export type MissionTrigger = "satellite-flagged" | "scheduled" | "manual"
export type FindingType =
  | "crack"
  | "seepage"
  | "erosion"
  | "crest-settlement"
  | "vegetation-stress"
  | "discoloration"

export interface Drone {
  id: string
  name: string
  model: string
  facilityId: string
  sensor: SensorType
  status: DroneStatus
  batteryPct: number
  flightHours: number
  lastFlight: string
  homeBase: string
  operatorTeam: string
  lat: number
  lng: number
}

export interface ScanFinding {
  id: string
  type: FindingType
  severity: RiskLevel
  confidence: number
  note: string
}

export interface ScanMission {
  id: string
  facilityId: string
  droneId: string
  status: MissionStatus
  trigger: MissionTrigger
  reason: string
  requestedAt: string
  windowLabel: string
  coveragePct: number
  resolutionCm: number
  findings: ScanFinding[]
}

export const DRONE_STATUS_META: Record<DroneStatus, { label: string; dot: string; text: string }> = {
  idle: { label: "Idle · ready", dot: "bg-risk-low", text: "text-risk-low" },
  flying: { label: "In flight", dot: "bg-primary", text: "text-primary" },
  charging: { label: "Charging", dot: "bg-risk-moderate", text: "text-risk-moderate" },
  maintenance: { label: "Maintenance", dot: "bg-risk-high", text: "text-risk-high" },
  offline: { label: "Offline", dot: "bg-muted-foreground", text: "text-muted-foreground" },
}

export const MISSION_STATUS_META: Record<MissionStatus, { label: string; dot: string; text: string }> = {
  queued: { label: "Queued", dot: "bg-muted-foreground", text: "text-muted-foreground" },
  "in-flight": { label: "In flight", dot: "bg-primary", text: "text-primary" },
  processing: { label: "Processing", dot: "bg-risk-moderate", text: "text-risk-moderate" },
  complete: { label: "Complete", dot: "bg-risk-low", text: "text-risk-low" },
  failed: { label: "Failed", dot: "bg-risk-critical", text: "text-risk-critical" },
}

export const FINDING_LABEL: Record<FindingType, string> = {
  crack: "Crest / slope crack",
  seepage: "Seepage indication",
  erosion: "Surface erosion",
  "crest-settlement": "Crest settlement",
  "vegetation-stress": "Vegetation stress cluster",
  discoloration: "Pond discoloration",
}

function lcg(seed: number) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

function pick<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)]
}

const DRONE_MODELS: Array<{ model: string; sensor: SensorType }> = [
  { model: "Matrice 350 RTK", sensor: "LiDAR" },
  { model: "Matrice 30T", sensor: "Thermal" },
  { model: "eBee X Fixed-Wing", sensor: "Multispectral" },
  { model: "EVO Max 4T", sensor: "RGB" },
]

const TEAMS = ["Site Survey Team", "Geotech Unit", "Environmental Team", "Contract UAV Ops"]

const STATUS_POOL: DroneStatus[] = [
  "idle",
  "idle",
  "idle",
  "flying",
  "charging",
  "charging",
  "maintenance",
  "offline",
]

const FINDINGS_BY_TYPE: Record<FindingType, string[]> = {
  crack: [
    "Hairline crack on downstream crest, ~4m run",
    "Longitudinal crack on upper bench near survey marker",
  ],
  seepage: [
    "Localized seepage at toe drain outlet",
    "Damp patch consistent with internal seepage, thermal signature confirmed",
  ],
  erosion: [
    "Rill erosion forming on outer slope face",
    "Surface erosion channel near access ramp, ~2m deep",
  ],
  "crest-settlement": [
    "Crest elevation offset vs as-built survey exceeds tolerance",
    "Settlement marker displacement flagged by LiDAR diff",
  ],
  "vegetation-stress": [
    "Vegetation die-back cluster matches satellite NDVI flag",
    "Stressed vegetation patch near toe, multispectral confirms chlorophyll drop",
  ],
  discoloration: [
    "Discoloration at pond fringe, possible seepage chemistry shift",
    "Tailings surface discoloration noted along northern edge",
  ],
}

export const DRONES: Drone[] = FACILITIES.flatMap((facility, fi) => {
  const rand = lcg(500 + fi * 23)
  const count = facility.riskLevel === "critical" || facility.riskLevel === "high" ? 3 : 2
  const code = facility.id.split("-")[1]?.toUpperCase() ?? "SG"
  return Array.from({ length: count }, (_, i) => {
    const spec = pick(DRONE_MODELS, rand)
    return {
      id: `${facility.id}-drn-${i + 1}`,
      name: `${code}-${i + 1}`,
      model: spec.model,
      facilityId: facility.id,
      sensor: spec.sensor,
      status: pick(STATUS_POOL, rand),
      batteryPct: Math.round(35 + rand() * 65),
      flightHours: Math.round(80 + rand() * 900),
      lastFlight: `${Math.round(1 + rand() * 6)}d ago`,
      homeBase: `${facility.name} — pad ${i + 1}`,
      operatorTeam: pick(TEAMS, rand),
      lat: facility.lat + (rand() - 0.5) * 0.01,
      lng: facility.lng + (rand() - 0.5) * 0.01,
    }
  })
})

export const MISSIONS: ScanMission[] = FACILITIES.flatMap((facility, fi) => {
  const rand = lcg(900 + fi * 31)
  const fleet = DRONES.filter((d) => d.facilityId === facility.id)
  const flagged = facility.trend === "rising" || facility.riskLevel === "critical" || facility.riskLevel === "high"
  const missionCount = flagged ? 3 : 2

  return Array.from({ length: missionCount }, (_, i) => {
    const drone = pick(fleet, rand)
    const isSatelliteTriggered = flagged && i === 0
    const trigger: MissionTrigger = isSatelliteTriggered
      ? "satellite-flagged"
      : rand() < 0.5
        ? "scheduled"
        : "manual"

    let status: MissionStatus
    let windowLabel: string
    if (isSatelliteTriggered) {
      status = rand() < 0.5 ? "in-flight" : "processing"
      windowLabel = "Dispatched today"
    } else {
      const r = rand()
      status = r < 0.4 ? "complete" : r < 0.6 ? "queued" : r < 0.85 ? "complete" : "failed"
      windowLabel =
        status === "queued"
          ? `Scheduled — in ${Math.round(1 + rand() * 4)}d`
          : `${Math.round(1 + rand() * 20)}d ago`
    }

    const reason = isSatelliteTriggered
      ? `Satellite flagged ${facility.trend} deformation trend — dispatched for ground-truth verification`
      : trigger === "scheduled"
        ? "Routine coverage cadence, independent of satellite signal"
        : "Manually requested by site team"

    const findingCount = status === "complete" ? Math.floor(rand() * 3) : 0
    const findingTypes = Object.keys(FINDINGS_BY_TYPE) as FindingType[]
    const findings: ScanFinding[] = Array.from({ length: findingCount }, (_, fidx) => {
      const type = pick(findingTypes, rand)
      const notes = FINDINGS_BY_TYPE[type]
      const severity: RiskLevel =
        isSatelliteTriggered && fidx === 0
          ? facility.riskLevel
          : (["low", "moderate", "high"] as RiskLevel[])[Math.floor(rand() * 3)]
      return {
        id: `${facility.id}-fnd-${i + 1}-${fidx + 1}`,
        type,
        severity,
        confidence: Math.round(70 + rand() * 29),
        note: pick(notes, rand),
      }
    })

    return {
      id: `${facility.id}-msn-${i + 1}`,
      facilityId: facility.id,
      droneId: drone?.id ?? fleet[0]?.id ?? "",
      status,
      trigger,
      reason,
      requestedAt: windowLabel,
      windowLabel,
      coveragePct: Math.round(60 + rand() * 40),
      resolutionCm: drone?.sensor === "LiDAR" ? +(1 + rand() * 2).toFixed(1) : +(2 + rand() * 4).toFixed(1),
      findings,
    }
  })
})

export function meshSummary() {
  const activeMissions = MISSIONS.filter((m) => m.status === "in-flight" || m.status === "processing" || m.status === "queued").length
  const satelliteTriggered = MISSIONS.filter((m) => m.trigger === "satellite-flagged").length
  const completedThisCycle = MISSIONS.filter((m) => m.status === "complete").length
  const openFindings = MISSIONS.flatMap((m) => m.findings).filter((f) => f.severity === "critical" || f.severity === "high").length
  const onlineDrones = DRONES.filter((d) => d.status !== "offline" && d.status !== "maintenance").length
  const avgResolutionCm = +(
    MISSIONS.reduce((sum, m) => sum + m.resolutionCm, 0) / (MISSIONS.length || 1)
  ).toFixed(1)

  return {
    totalDrones: DRONES.length,
    onlineDrones,
    activeMissions,
    satelliteTriggered,
    completedThisCycle,
    openFindings,
    avgResolutionCm,
    satelliteResolutionM: 10, // Sentinel-1/2 class ground sample distance, for comparison
  }
}

export function fleetFor(facilityId: string): Drone[] {
  return DRONES.filter((d) => d.facilityId === facilityId)
}

export function droneById(droneId: string): Drone | undefined {
  return DRONES.find((d) => d.id === droneId)
}

export function missionsFor(facilityId: string): ScanMission[] {
  return MISSIONS.filter((m) => m.facilityId === facilityId)
}
