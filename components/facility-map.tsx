'use client'

import { useMemo } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import Link from 'next/link'
import 'leaflet/dist/leaflet.css'

import { FACILITIES, RISK_META } from '@/lib/facilities'

const RISK_HEX: Record<string, string> = {
  critical: '#e5484d',
  high: '#f5a524',
  moderate: '#e8d34a',
  low: '#4ade80',
}

function riskIcon(level: string) {
  const color = RISK_HEX[level] ?? '#4ade80'
  return L.divIcon({
    className: 'sg-map-marker',
    html: `<span style="
      display:block;
      width:14px;height:14px;
      border-radius:9999px;
      background:${color};
      box-shadow:0 0 0 3px ${color}33, 0 0 0 1px rgba(0,0,0,0.4);
    "></span>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -8],
  })
}

export function FacilityMap() {
  const icons = useMemo(() => {
    const map: Record<string, L.DivIcon> = {}
    for (const level of Object.keys(RISK_META)) map[level] = riskIcon(level)
    return map
  }, [])

  return (
    <MapContainer
      center={[-29.0, 24.5]}
      zoom={6}
      scrollWheelZoom
      className="h-full w-full"
      style={{ background: 'var(--color-card)' }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {FACILITIES.map((facility) => (
        <Marker key={facility.id} position={[facility.lat, facility.lng]} icon={icons[facility.riskLevel]}>
          <Popup>
            <div className="min-w-40 text-xs">
              <p className="font-semibold text-foreground">{facility.name}</p>
              <p className="text-muted-foreground">{facility.operator}</p>
              <p className="mt-1 text-muted-foreground">
                {RISK_META[facility.riskLevel].label} risk · {facility.deformationRate.toFixed(1)} mm/yr
              </p>
              <Link href={`/facility/${facility.id}`} className="mt-1.5 inline-block font-medium text-primary hover:underline">
                View facility →
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
