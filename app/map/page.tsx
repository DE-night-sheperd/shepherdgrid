import { PageHeader } from '@/components/page-header'
import { FacilityMapClient } from '@/components/facility-map-client'

const LEGEND = [
  { level: 'Critical', color: 'bg-risk-critical' },
  { level: 'High', color: 'bg-risk-high' },
  { level: 'Moderate', color: 'bg-risk-moderate' },
  { level: 'Low', color: 'bg-risk-low' },
]

export default function MapPage() {
  return (
    <main className="flex h-screen flex-col">
      <PageHeader
        eyebrow="National coverage"
        title="Facility map"
        description="Every monitored TSF plotted by satellite-derived risk level."
        actions={
          <div className="flex items-center gap-3">
            {LEGEND.map((l) => (
              <span key={l.level} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={`size-2 rounded-full ${l.color}`} />
                {l.level}
              </span>
            ))}
          </div>
        }
      />
      <div className="min-h-0 flex-1 px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="h-full w-full overflow-hidden rounded-xl border border-border">
          <FacilityMapClient />
        </div>
      </div>
    </main>
  )
}
