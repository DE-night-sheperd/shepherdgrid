import { PageHeader } from '@/components/page-header'
import { AlertsPanel } from '@/components/alerts-panel'

export default function AlertsPage() {
  return (
    <main>
      <PageHeader
        eyebrow="Early-warning feed"
        title="Alerts"
        description="Threshold breaches and anomaly detections raised from the latest satellite passes."
      />
      <div className="px-4 py-6 sm:px-6">
        <AlertsPanel />
      </div>
    </main>
  )
}
