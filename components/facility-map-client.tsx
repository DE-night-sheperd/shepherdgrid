'use client'

import dynamic from 'next/dynamic'

const FacilityMap = dynamic(
  () => import('@/components/facility-map').then((m) => m.FacilityMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center text-sm text-muted-foreground">
        Loading map…
      </div>
    ),
  },
)

export function FacilityMapClient() {
  return <FacilityMap />
}
