'use client'

import dynamic from 'next/dynamic'

import type { Facility } from '@/lib/facilities'

const FlightMap = dynamic(() => import('@/components/pilot/flight-map').then((m) => m.FlightMap), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[320px] w-full items-center justify-center rounded-xl border border-border text-sm text-muted-foreground">
      Loading flight map…
    </div>
  ),
})

export function FlightMapClient(props: {
  facility: Facility
  home: { lat: number; lng: number }
  position: [number, number]
  heading: number
  trail: Array<[number, number]>
}) {
  return (
    <div className="min-h-[320px] overflow-hidden rounded-xl border border-border">
      <FlightMap {...props} />
    </div>
  )
}
