import { PageHeader } from '@/components/page-header'
import { MeshStats } from '@/components/mesh-stats'
import { MeshExplorer } from '@/components/mesh-explorer'
import { meshSummary } from '@/lib/drones'

export default function DroneMeshPage() {
  const summary = meshSummary()

  return (
    <main>
      <PageHeader
        eyebrow="Mine-operated fleet · closes the satellite gap"
        title="DroneScan mesh"
        description="Facility-registered drones tasked automatically when satellite signals cross a threshold, or dispatched on demand for centimetre-resolution ground-truth."
      />
      <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
        <MeshStats summary={summary} />
        <MeshExplorer />
      </div>
    </main>
  )
}
