import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, TriangleAlert } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { PilotConsole } from '@/components/pilot/pilot-console'
import { DRONES, droneById } from '@/lib/drones'
import { FACILITIES } from '@/lib/facilities'

export function generateStaticParams() {
  return DRONES.map((d) => ({ droneId: d.id }))
}

export default async function DronePilotPage({
  params,
}: {
  params: Promise<{ droneId: string }>
}) {
  const { droneId } = await params
  const drone = droneById(droneId)
  if (!drone) notFound()
  const facility = FACILITIES.find((f) => f.id === drone.facilityId)
  if (!facility) notFound()

  return (
    <main>
      <PageHeader
        eyebrow={`Live ops · ${facility.name}`}
        title={`Pilot console — ${drone.name}`}
        description={`${drone.model} · ${drone.sensor} sensor · Operated by ${drone.operatorTeam}`}
      />
      <div className="px-4 pt-4 sm:px-6">
        <Link href="/drones" className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> Back to drone mesh
        </Link>
      </div>
      <div className="px-4 pt-4 sm:px-6">
        <div className="flex items-start gap-2 rounded-xl border border-risk-moderate/30 bg-risk-moderate/5 p-3 text-xs text-muted-foreground">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-risk-moderate" />
          <p>
            Demo mode: video and telemetry are simulated locally in your browser — there is no live radio or video
            link to a physical aircraft. The video panel, telemetry HUD, and command dispatch are built as the
            real integration points: swap in a WebRTC/RTSP relay for the feed and a MAVLink or manufacturer SDK
            bridge for commands to fly an actual drone.
          </p>
        </div>
      </div>
      <PilotConsole drone={drone} facility={facility} />
    </main>
  )
}
