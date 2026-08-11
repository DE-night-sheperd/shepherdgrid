// ShepherdGrid (SG) — national tailings storage facility (TSF) monitoring dataset.
//
// The values below are realistic, simulated EO-derived indicators used for the MVP
// demo. Each facility carries the signals ShepherdGrid tracks from satellite:
//   - InSAR wall deformation velocity (mm/yr)  [Sentinel-1, radar]
//   - Pond freeboard (m) — distance from water surface to crest [Sentinel-2 + DEM]
//   - Surface-water / pond extent trend [Sentinel-2 NDWI]
//   - Wall vegetation stress [Sentinel-2 NDVI]
// The architecture is designed so live Copernicus / Sentinel Hub feeds replace the
// simulated series without changing the UI contract.

export type RiskLevel = "critical" | "high" | "moderate" | "low"

export type Commodity =
  | "Gold"
  | "Platinum (PGM)"
  | "Coal"
  | "Diamond"
  | "Chrome"
  | "Manganese"
  | "Iron Ore"

export type SignalStatus = "alert" | "watch" | "nominal"

export interface Signal {
  key: string
  label: string
  value: string
  status: SignalStatus
  detail: string
}

export interface SeriesPoint {
  t: string // ISO-ish label (month)
  v: number
}

export interface Alert {
  id: string
  facilityId: string
  severity: RiskLevel
  title: string
  detail: string
  time: string
  acknowledged: boolean
}

export type GistmItem = {
  clause: string
  label: string
  status: "conformant" | "partial" | "gap"
}

export interface Facility {
  id: string
  name: string
  operator: string
  province: string
  region: string
  commodity: Commodity
  lat: number
  lng: number
  // headline risk
  riskLevel: RiskLevel
  riskScore: number // 0-100
  trend: "rising" | "stable" | "falling"
  // core telemetry
  deformationRate: number // mm/yr, positive = subsidence/movement
  freeboard: number // metres
  freeboardMin: number // regulatory minimum
  consequenceClass: "Extreme" | "Very High" | "High" | "Significant"
  peopleAtRisk: number // downstream population within inundation zone
  heightM: number
  volumeMm3: number // stored volume, million m3
  lastPass: string // last satellite pass
  nextPass: string
  revisitDays: number
  gistmScore: number // 0-100 conformance
  signals: Signal[]
  deformationSeries: SeriesPoint[]
  freeboardSeries: SeriesPoint[]
  gistm: GistmItem[]
}

const MONTHS = [
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
  "Jan",
]

// deterministic pseudo-series generator so the demo is stable between renders
function series(seed: number, base: number, drift: number, noise: number): SeriesPoint[] {
  let s = seed
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  return MONTHS.map((t, i) => ({
    t,
    v: +(base + drift * i + (rand() - 0.5) * noise).toFixed(2),
  }))
}

export const FACILITIES: Facility[] = [
  {
    id: "sg-jbn-01",
    name: "Jagersfontein Reclamation TSF",
    operator: "Reclamation Ventures (Pty) Ltd",
    province: "Free State",
    region: "Free State Diamond Belt",
    commodity: "Diamond",
    lat: -29.7593,
    lng: 25.4307,
    riskLevel: "critical",
    riskScore: 88,
    trend: "rising",
    deformationRate: 41.2,
    freeboard: 0.7,
    freeboardMin: 1.5,
    consequenceClass: "Extreme",
    peopleAtRisk: 4200,
    heightM: 30,
    volumeMm3: 8.4,
    lastPass: "6 Aug 2026 04:12",
    nextPass: "12 Aug 2026",
    revisitDays: 6,
    gistmScore: 34,
    signals: [
      { key: "def", label: "Wall deformation", value: "41.2 mm/yr", status: "alert", detail: "Accelerating on NW wall — 2.1× baseline" },
      { key: "fb", label: "Freeboard", value: "0.7 m", status: "alert", detail: "Below 1.5 m regulatory minimum" },
      { key: "seep", label: "Seepage / saturation", value: "High", status: "alert", detail: "Wet zone expanding on outer toe" },
      { key: "veg", label: "Wall vegetation stress", value: "Severe", status: "watch", detail: "NDVI collapse along downstream face" },
    ],
    deformationSeries: series(11, 14, 2.4, 4),
    freeboardSeries: series(12, 2.1, -0.12, 0.25),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "partial" },
      { clause: "6.4", label: "Freeboard / water balance", status: "gap" },
      { clause: "8.1", label: "Emergency response plan", status: "gap" },
    ],
  },
  {
    id: "sg-wits-04",
    name: "Central Rand No.4 TSF",
    operator: "Witwatersrand Gold Recovery",
    province: "Gauteng",
    region: "Witwatersrand Goldfields",
    commodity: "Gold",
    lat: -26.2708,
    lng: 27.9319,
    riskLevel: "high",
    riskScore: 72,
    trend: "rising",
    deformationRate: 22.6,
    freeboard: 1.3,
    freeboardMin: 1.5,
    consequenceClass: "Very High",
    peopleAtRisk: 18500,
    heightM: 45,
    volumeMm3: 21.7,
    lastPass: "7 Aug 2026 04:44",
    nextPass: "13 Aug 2026",
    revisitDays: 6,
    gistmScore: 61,
    signals: [
      { key: "def", label: "Wall deformation", value: "22.6 mm/yr", status: "watch", detail: "Localised bulge on SE corner" },
      { key: "fb", label: "Freeboard", value: "1.3 m", status: "watch", detail: "Marginal — trending down in wet season" },
      { key: "seep", label: "Seepage / saturation", value: "Moderate", status: "watch", detail: "Phreatic surface elevated" },
      { key: "veg", label: "Wall vegetation stress", value: "Moderate", status: "nominal", detail: "Stable NDVI" },
    ],
    deformationSeries: series(21, 10, 1.2, 3),
    freeboardSeries: series(22, 1.9, -0.05, 0.2),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "conformant" },
      { clause: "6.4", label: "Freeboard / water balance", status: "partial" },
      { clause: "8.1", label: "Emergency response plan", status: "partial" },
    ],
  },
  {
    id: "sg-rus-07",
    name: "Rustenburg PGM Tailings 7",
    operator: "Bushveld Platinum Holdings",
    province: "North West",
    region: "Western Bushveld Complex",
    commodity: "Platinum (PGM)",
    lat: -25.6667,
    lng: 27.2422,
    riskLevel: "moderate",
    riskScore: 48,
    trend: "stable",
    deformationRate: 9.4,
    freeboard: 2.4,
    freeboardMin: 1.5,
    consequenceClass: "High",
    peopleAtRisk: 3100,
    heightM: 38,
    volumeMm3: 33.2,
    lastPass: "7 Aug 2026 04:41",
    nextPass: "13 Aug 2026",
    revisitDays: 6,
    gistmScore: 78,
    signals: [
      { key: "def", label: "Wall deformation", value: "9.4 mm/yr", status: "nominal", detail: "Within design tolerance" },
      { key: "fb", label: "Freeboard", value: "2.4 m", status: "nominal", detail: "Healthy margin" },
      { key: "seep", label: "Seepage / saturation", value: "Low", status: "nominal", detail: "Dry outer wall" },
      { key: "veg", label: "Wall vegetation stress", value: "Low", status: "nominal", detail: "Vegetated cover intact" },
    ],
    deformationSeries: series(31, 8, 0.1, 2.5),
    freeboardSeries: series(32, 2.5, -0.01, 0.18),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "conformant" },
      { clause: "6.4", label: "Freeboard / water balance", status: "conformant" },
      { clause: "8.1", label: "Emergency response plan", status: "partial" },
    ],
  },
  {
    id: "sg-mpu-02",
    name: "Highveld Coal Slurry Dam 2",
    operator: "eMalahleni Collieries",
    province: "Mpumalanga",
    region: "Highveld Coalfield",
    commodity: "Coal",
    lat: -25.8776,
    lng: 29.2331,
    riskLevel: "high",
    riskScore: 69,
    trend: "rising",
    deformationRate: 18.9,
    freeboard: 1.1,
    freeboardMin: 1.5,
    consequenceClass: "High",
    peopleAtRisk: 5400,
    heightM: 26,
    volumeMm3: 12.9,
    lastPass: "6 Aug 2026 04:38",
    nextPass: "12 Aug 2026",
    revisitDays: 6,
    gistmScore: 55,
    signals: [
      { key: "def", label: "Wall deformation", value: "18.9 mm/yr", status: "watch", detail: "Slow creep on decant side" },
      { key: "fb", label: "Freeboard", value: "1.1 m", status: "alert", detail: "Below minimum after rainfall" },
      { key: "seep", label: "Seepage / saturation", value: "Moderate", status: "watch", detail: "Toe seepage detected" },
      { key: "veg", label: "Wall vegetation stress", value: "Moderate", status: "watch", detail: "Patchy stress on SW face" },
    ],
    deformationSeries: series(41, 9, 0.9, 3),
    freeboardSeries: series(42, 1.7, -0.06, 0.22),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "partial" },
      { clause: "6.4", label: "Freeboard / water balance", status: "gap" },
      { clause: "8.1", label: "Emergency response plan", status: "partial" },
    ],
  },
  {
    id: "sg-lim-05",
    name: "Steelpoort Chrome TSF 5",
    operator: "Sekhukhune Chrome Mining",
    province: "Limpopo",
    region: "Eastern Bushveld Complex",
    commodity: "Chrome",
    lat: -24.7167,
    lng: 30.1667,
    riskLevel: "moderate",
    riskScore: 44,
    trend: "stable",
    deformationRate: 7.8,
    freeboard: 2.0,
    freeboardMin: 1.5,
    consequenceClass: "Significant",
    peopleAtRisk: 900,
    heightM: 22,
    volumeMm3: 6.1,
    lastPass: "7 Aug 2026 04:36",
    nextPass: "13 Aug 2026",
    revisitDays: 6,
    gistmScore: 72,
    signals: [
      { key: "def", label: "Wall deformation", value: "7.8 mm/yr", status: "nominal", detail: "Stable" },
      { key: "fb", label: "Freeboard", value: "2.0 m", status: "nominal", detail: "Adequate" },
      { key: "seep", label: "Seepage / saturation", value: "Low", status: "nominal", detail: "No anomaly" },
      { key: "veg", label: "Wall vegetation stress", value: "Low", status: "nominal", detail: "Nominal" },
    ],
    deformationSeries: series(51, 7, 0.05, 2),
    freeboardSeries: series(52, 2.1, 0, 0.15),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "conformant" },
      { clause: "6.4", label: "Freeboard / water balance", status: "conformant" },
      { clause: "8.1", label: "Emergency response plan", status: "conformant" },
    ],
  },
  {
    id: "sg-nc-03",
    name: "Kalahari Manganese TSF 3",
    operator: "Hotazel Resources",
    province: "Northern Cape",
    region: "Kalahari Manganese Field",
    commodity: "Manganese",
    lat: -27.2333,
    lng: 22.9667,
    riskLevel: "low",
    riskScore: 21,
    trend: "stable",
    deformationRate: 3.1,
    freeboard: 3.2,
    freeboardMin: 1.5,
    consequenceClass: "Significant",
    peopleAtRisk: 320,
    heightM: 18,
    volumeMm3: 4.4,
    lastPass: "7 Aug 2026 04:29",
    nextPass: "13 Aug 2026",
    revisitDays: 6,
    gistmScore: 91,
    signals: [
      { key: "def", label: "Wall deformation", value: "3.1 mm/yr", status: "nominal", detail: "Negligible" },
      { key: "fb", label: "Freeboard", value: "3.2 m", status: "nominal", detail: "Large margin" },
      { key: "seep", label: "Seepage / saturation", value: "Low", status: "nominal", detail: "Arid, dry wall" },
      { key: "veg", label: "Wall vegetation stress", value: "n/a", status: "nominal", detail: "Sparse cover" },
    ],
    deformationSeries: series(61, 3, 0, 1.5),
    freeboardSeries: series(62, 3.2, 0, 0.1),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "conformant" },
      { clause: "6.4", label: "Freeboard / water balance", status: "conformant" },
      { clause: "8.1", label: "Emergency response plan", status: "conformant" },
    ],
  },
  {
    id: "sg-wits-09",
    name: "West Rand Consolidated TSF 9",
    operator: "West Rand Tailings Retreatment",
    province: "Gauteng",
    region: "Witwatersrand Goldfields",
    commodity: "Gold",
    lat: -26.1833,
    lng: 27.7,
    riskLevel: "moderate",
    riskScore: 52,
    trend: "rising",
    deformationRate: 12.7,
    freeboard: 1.6,
    freeboardMin: 1.5,
    consequenceClass: "Very High",
    peopleAtRisk: 12200,
    heightM: 41,
    volumeMm3: 27.5,
    lastPass: "7 Aug 2026 04:44",
    nextPass: "13 Aug 2026",
    revisitDays: 6,
    gistmScore: 66,
    signals: [
      { key: "def", label: "Wall deformation", value: "12.7 mm/yr", status: "watch", detail: "Gradual increase over 4 months" },
      { key: "fb", label: "Freeboard", value: "1.6 m", status: "nominal", detail: "Just above minimum" },
      { key: "seep", label: "Seepage / saturation", value: "Moderate", status: "watch", detail: "Elevated on N wall" },
      { key: "veg", label: "Wall vegetation stress", value: "Low", status: "nominal", detail: "Stable" },
    ],
    deformationSeries: series(71, 8, 0.5, 2.5),
    freeboardSeries: series(72, 1.9, -0.03, 0.18),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "conformant" },
      { clause: "6.4", label: "Freeboard / water balance", status: "partial" },
      { clause: "8.1", label: "Emergency response plan", status: "partial" },
    ],
  },
  {
    id: "sg-nc-08",
    name: "Sishen Iron Ore Residue 8",
    operator: "Northern Cape Iron",
    province: "Northern Cape",
    region: "Sishen–Kathu Iron Belt",
    commodity: "Iron Ore",
    lat: -27.6708,
    lng: 22.9911,
    riskLevel: "low",
    riskScore: 27,
    trend: "stable",
    deformationRate: 4.6,
    freeboard: 2.8,
    freeboardMin: 1.5,
    consequenceClass: "High",
    peopleAtRisk: 640,
    heightM: 24,
    volumeMm3: 15.3,
    lastPass: "7 Aug 2026 04:29",
    nextPass: "13 Aug 2026",
    revisitDays: 6,
    gistmScore: 84,
    signals: [
      { key: "def", label: "Wall deformation", value: "4.6 mm/yr", status: "nominal", detail: "Stable" },
      { key: "fb", label: "Freeboard", value: "2.8 m", status: "nominal", detail: "Healthy" },
      { key: "seep", label: "Seepage / saturation", value: "Low", status: "nominal", detail: "Dry" },
      { key: "veg", label: "Wall vegetation stress", value: "Low", status: "nominal", detail: "Nominal" },
    ],
    deformationSeries: series(81, 4, 0.05, 1.8),
    freeboardSeries: series(82, 2.8, 0, 0.12),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "conformant" },
      { clause: "6.4", label: "Freeboard / water balance", status: "conformant" },
      { clause: "8.1", label: "Emergency response plan", status: "partial" },
    ],
  },
  {
    id: "sg-fs-06",
    name: "Welkom Gold Slimes 6",
    operator: "Free State Goldfields",
    province: "Free State",
    region: "Free State Goldfield",
    commodity: "Gold",
    lat: -27.9833,
    lng: 26.7333,
    riskLevel: "high",
    riskScore: 66,
    trend: "rising",
    deformationRate: 16.4,
    freeboard: 1.2,
    freeboardMin: 1.5,
    consequenceClass: "Very High",
    peopleAtRisk: 9800,
    heightM: 52,
    volumeMm3: 44.0,
    lastPass: "6 Aug 2026 04:20",
    nextPass: "12 Aug 2026",
    revisitDays: 6,
    gistmScore: 58,
    signals: [
      { key: "def", label: "Wall deformation", value: "16.4 mm/yr", status: "watch", detail: "Creep on tall SE wall" },
      { key: "fb", label: "Freeboard", value: "1.2 m", status: "alert", detail: "Below minimum" },
      { key: "seep", label: "Seepage / saturation", value: "Moderate", status: "watch", detail: "Toe seepage" },
      { key: "veg", label: "Wall vegetation stress", value: "Moderate", status: "watch", detail: "Stress on lower benches" },
    ],
    deformationSeries: series(91, 9, 0.7, 2.8),
    freeboardSeries: series(92, 1.7, -0.05, 0.2),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "partial" },
      { clause: "6.4", label: "Freeboard / water balance", status: "gap" },
      { clause: "8.1", label: "Emergency response plan", status: "partial" },
    ],
  },
  {
    id: "sg-kzn-10",
    name: "Richards Bay Mineral Sands RSF",
    operator: "Zululand Mineral Sands",
    province: "KwaZulu-Natal",
    region: "KZN North Coast",
    commodity: "Iron Ore",
    lat: -28.7807,
    lng: 32.0383,
    riskLevel: "low",
    riskScore: 30,
    trend: "stable",
    deformationRate: 5.2,
    freeboard: 2.6,
    freeboardMin: 1.5,
    consequenceClass: "High",
    peopleAtRisk: 1500,
    heightM: 20,
    volumeMm3: 9.8,
    lastPass: "7 Aug 2026 04:52",
    nextPass: "13 Aug 2026",
    revisitDays: 6,
    gistmScore: 80,
    signals: [
      { key: "def", label: "Wall deformation", value: "5.2 mm/yr", status: "nominal", detail: "Stable coastal setting" },
      { key: "fb", label: "Freeboard", value: "2.6 m", status: "nominal", detail: "Adequate" },
      { key: "seep", label: "Seepage / saturation", value: "Low-Moderate", status: "nominal", detail: "High water table, monitored" },
      { key: "veg", label: "Wall vegetation stress", value: "Low", status: "nominal", detail: "Vegetated" },
    ],
    deformationSeries: series(101, 5, 0.05, 2),
    freeboardSeries: series(102, 2.6, 0, 0.14),
    gistm: [
      { clause: "4.1", label: "Consequence classification", status: "conformant" },
      { clause: "5.2", label: "Deformation monitoring", status: "conformant" },
      { clause: "6.4", label: "Freeboard / water balance", status: "conformant" },
      { clause: "8.1", label: "Emergency response plan", status: "partial" },
    ],
  },
]

export const ALERTS: Alert[] = [
  {
    id: "al-01",
    facilityId: "sg-jbn-01",
    severity: "critical",
    title: "Freeboard below regulatory minimum",
    detail: "Jagersfontein Reclamation TSF freeboard at 0.7 m (min 1.5 m). Overtopping risk elevated.",
    time: "2h ago",
    acknowledged: false,
  },
  {
    id: "al-02",
    facilityId: "sg-jbn-01",
    severity: "critical",
    title: "Deformation velocity spike",
    detail: "NW wall deformation accelerated to 41.2 mm/yr — 2.1× baseline over 60 days.",
    time: "6h ago",
    acknowledged: false,
  },
  {
    id: "al-03",
    facilityId: "sg-mpu-02",
    severity: "high",
    title: "Freeboard breach after rainfall",
    detail: "Highveld Coal Slurry Dam 2 dropped to 1.1 m following 48 mm event.",
    time: "1d ago",
    acknowledged: false,
  },
  {
    id: "al-04",
    facilityId: "sg-fs-06",
    severity: "high",
    title: "Freeboard below minimum",
    detail: "Welkom Gold Slimes 6 at 1.2 m — sustained decline over wet season.",
    time: "1d ago",
    acknowledged: true,
  },
  {
    id: "al-05",
    facilityId: "sg-wits-04",
    severity: "high",
    title: "Localised bulge detected",
    detail: "Central Rand No.4 SE corner showing displacement cluster in latest InSAR pass.",
    time: "2d ago",
    acknowledged: true,
  },
  {
    id: "al-06",
    facilityId: "sg-wits-09",
    severity: "moderate",
    title: "Deformation trend rising",
    detail: "West Rand Consolidated TSF 9 gradual increase to 12.7 mm/yr over 4 months.",
    time: "3d ago",
    acknowledged: true,
  },
]

export const RISK_META: Record<
  RiskLevel,
  { label: string; token: string; text: string; ring: string; dot: string; order: number }
> = {
  critical: {
    label: "Critical",
    token: "bg-risk-critical",
    text: "text-risk-critical",
    ring: "ring-risk-critical/30",
    dot: "bg-risk-critical",
    order: 0,
  },
  high: {
    label: "High",
    token: "bg-risk-high",
    text: "text-risk-high",
    ring: "ring-risk-high/30",
    dot: "bg-risk-high",
    order: 1,
  },
  moderate: {
    label: "Moderate",
    token: "bg-risk-moderate",
    text: "text-risk-moderate",
    ring: "ring-risk-moderate/30",
    dot: "bg-risk-moderate",
    order: 2,
  },
  low: {
    label: "Low",
    token: "bg-risk-low",
    text: "text-risk-low",
    ring: "ring-risk-low/30",
    dot: "bg-risk-low",
    order: 3,
  },
}

export function nationalSummary() {
  const counts = { critical: 0, high: 0, moderate: 0, low: 0 }
  let peopleAtRisk = 0
  let volume = 0
  for (const f of FACILITIES) {
    counts[f.riskLevel] += 1
    peopleAtRisk += f.peopleAtRisk
    volume += f.volumeMm3
  }
  const openAlerts = ALERTS.filter((a) => !a.acknowledged).length
  const avgGistm = Math.round(
    FACILITIES.reduce((s, f) => s + f.gistmScore, 0) / FACILITIES.length,
  )
  return {
    total: FACILITIES.length,
    counts,
    peopleAtRisk,
    volume: +volume.toFixed(1),
    openAlerts,
    avgGistm,
  }
}
