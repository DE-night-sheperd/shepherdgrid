import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Radar, Satellite } from 'lucide-react'

import { PageHeader } from '@/components/page-header'
import { RiskBadge } from '@/components/risk-badge'
import { SignalStatusPill } from '@/components/signal-status'
import { SeriesChart } from '@/components/series-chart'
import { GistmChecklist } from '@/components/gistm-checklist'
import { FacilityDronePanel } from '@/components/facility-drone-panel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { ALERTS, FACILITIES } from '@/lib/facilities'
import { formatNumber } from '@/lib/utils'

export function generateStaticParams() {
  return FACILITIES.map((f) => ({ id: f.id }))
}

export default async function FacilityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const facility = FACILITIES.find((f) => f.id === id)
  if (!facility) notFound()

  const relatedAlerts = ALERTS.filter((a) => a.facilityId === facility.id)
  const belowMin = facility.freeboard < facility.freeboardMin

  return (
    <main>
      <PageHeader
        eyebrow={`${facility.commodity} · ${facility.region}`}
        title={facility.name}
        description={`${facility.operator} — ${facility.province}`}
        actions={<RiskBadge level={facility.riskLevel} className="text-xs" />}
      />

      <div className="flex flex-col gap-6 px-4 py-6 sm:px-6">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> Back to national overview
        </Link>

        {/* Key stats */}
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
          {[
            { label: 'Risk score', value: `${facility.riskScore}/100` },
            {
              label: 'Deformation',
              value: `${facility.deformationRate.toFixed(1)} mm/yr`,
            },
            {
              label: 'Freeboard',
              value: `${facility.freeboard.toFixed(1)} m`,
              tone: belowMin ? 'text-risk-critical' : undefined,
            },
            { label: 'GISTM conformance', value: `${facility.gistmScore}%` },
            { label: 'Consequence class', value: facility.consequenceClass },
            { label: 'People downstream', value: formatNumber(facility.peopleAtRisk) },
            { label: 'Wall height', value: `${facility.heightM} m` },
            { label: 'Stored volume', value: `${facility.volumeMm3} Mm³` },
          ].map((s) => (
            <Card key={s.label} className="rounded-none border-none p-4">
              <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground">
                {s.label}
              </p>
              <p className={`mt-1.5 text-lg font-semibold tabular-nums ${s.tone ?? 'text-foreground'}`}>
                {s.value}
              </p>
            </Card>
          ))}
        </div>

        {/* Satellite pass telemetry */}
        <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 text-sm text-foreground">
            <Satellite className="size-4 text-primary" />
            <span className="text-muted-foreground">Last pass</span>
            <span className="font-medium tabular-nums">{facility.lastPass}</span>
          </div>
          <Separator orientation="vertical" className="hidden h-4 sm:block" />
          <div className="flex items-center gap-2.5 text-sm text-foreground">
            <Radar className="size-4 text-primary" />
            <span className="text-muted-foreground">Next pass</span>
            <span className="font-medium tabular-nums">{facility.nextPass}</span>
          </div>
          <Separator orientation="vertical" className="hidden h-4 sm:block" />
          <div className="text-sm text-muted-foreground">
            Revisit cadence <span className="font-medium text-foreground">{facility.revisitDays} days</span>
          </div>
        </Card>

        {/* Charts */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="p-4">
            <CardHeader className="p-0 pb-3">
              <CardTitle>Wall deformation (InSAR)</CardTitle>
              <p className="text-[0.7rem] text-muted-foreground">mm/yr, trailing 12 months</p>
            </CardHeader>
            <SeriesChart data={facility.deformationSeries} unit="mm/yr" color="var(--color-chart-1)" />
          </Card>
          <Card className="p-4">
            <CardHeader className="p-0 pb-3">
              <CardTitle>Pond freeboard</CardTitle>
              <p className="text-[0.7rem] text-muted-foreground">metres, trailing 12 months</p>
            </CardHeader>
            <SeriesChart
              data={facility.freeboardSeries}
              unit="m"
              color="var(--color-chart-4)"
              referenceValue={facility.freeboardMin}
              referenceLabel="Reg. minimum"
            />
          </Card>
        </div>

        <FacilityDronePanel facilityId={facility.id} />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Signals */}
          <Card className="p-4">
            <CardHeader className="p-0 pb-3">
              <CardTitle>Live EO signals</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col divide-y divide-border p-0">
              {facility.signals.map((signal) => (
                <div key={signal.key} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{signal.label}</p>
                    <p className="text-[0.7rem] text-muted-foreground">{signal.detail}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-medium tabular-nums text-foreground">
                      {signal.value}
                    </span>
                    <SignalStatusPill status={signal.status} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* GISTM */}
          <Card className="p-4">
            <CardHeader className="p-0 pb-3">
              <CardTitle>GISTM conformance</CardTitle>
              <p className="text-[0.7rem] text-muted-foreground">
                Global Industry Standard on Tailings Management
              </p>
            </CardHeader>
            <CardContent className="p-0">
              <GistmChecklist items={facility.gistm} />
            </CardContent>
          </Card>
        </div>

        {/* Related alerts */}
        {relatedAlerts.length > 0 && (
          <Card className="p-4">
            <CardHeader className="p-0 pb-3">
              <CardTitle>Alerts for this facility</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col divide-y divide-border p-0">
              {relatedAlerts.map((alert) => (
                <div key={alert.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{alert.title}</p>
                    <p className="text-[0.7rem] text-muted-foreground">{alert.detail}</p>
                  </div>
                  <span className="shrink-0 text-[0.7rem] text-muted-foreground">{alert.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
