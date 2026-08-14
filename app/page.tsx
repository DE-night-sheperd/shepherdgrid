import { PageHeader } from '@/components/page-header'
import { NationalStats } from '@/components/national-stats'
import { FacilityExplorer } from '@/components/facility-explorer'
import { nationalSummary } from '@/lib/facilities'

export default function DashboardPage() {
  const summary = nationalSummary()

  return (
    <main>
      <PageHeader
        eyebrow="Live · Sentinel-1 / Sentinel-2"
        title="National tailings risk overview"
        description="Satellite-derived deformation, freeboard, and vegetation signals across every registered TSF, refreshed on each satellite revisit."
      />
      <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
        <NationalStats summary={summary} />
        <FacilityExplorer />
      </div>
    </main>
  )
}
