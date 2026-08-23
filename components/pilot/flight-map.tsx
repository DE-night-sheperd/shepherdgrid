'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { Circle, MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

import type { Facility } from '@/lib/facilities'

function droneIcon(headingDeg: number) {
  return L.divIcon({
    className: 'sg-drone-marker',
    html: `<div style="
      width:22px;height:22px;
      display:flex;align-items:center;justify-content:center;
      transform:rotate(${headingDeg}deg);
      filter:drop-shadow(0 0 4px color-mix(in oklch, var(--color-primary) 70%, transparent));
    ">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--color-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 2 L19 21 L12 17 L5 21 Z" fill="var(--color-primary)" />
      </svg>
    </div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  })
}

function homeIcon() {
  return L.divIcon({
    className: 'sg-home-marker',
    html: `<div style="
      width:12px;height:12px;border-radius:9999px;
      background:var(--color-card);
      border:2px solid var(--color-muted-foreground);
    "></div>`,
    iconSize: [12, 12],
    iconAnchor: [6, 6],
  })
}

function Recenter({ position }: { position: [number, number] }) {
  const map = useMap()
  const initialized = useRef(false)
  useEffect(() => {
    if (!initialized.current) {
      map.setView(position, map.getZoom())
      initialized.current = true
    }
  }, [map, position])
  return null
}

export function FlightMap({
  facility,
  home,
  position,
  heading,
  trail,
}: {
  facility: Facility
  home: { lat: number; lng: number }
  position: [number, number]
  heading: number
  trail: Array<[number, number]>
}) {
  return (
    <MapContainer
      center={position}
      zoom={16}
      scrollWheelZoom
      className="h-full w-full"
      style={{ background: 'var(--color-card)' }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      <Circle
        center={[home.lat, home.lng]}
        radius={400}
        pathOptions={{ color: 'var(--color-muted-foreground)', fillOpacity: 0.04, weight: 1, dashArray: '4 6' }}
      />
      <Polyline positions={trail} pathOptions={{ color: 'var(--color-primary)', weight: 2, opacity: 0.7 }} />
      <Marker position={[home.lat, home.lng]} icon={homeIcon()} />
      <Marker position={position} icon={droneIcon(heading)} />
      <Recenter position={position} />
    </MapContainer>
  )
}
