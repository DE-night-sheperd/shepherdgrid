import { cn } from '@/lib/utils'
import type { SignalStatus } from '@/lib/facilities'

const STATUS_META: Record<SignalStatus, { label: string; dot: string; text: string }> = {
  alert: { label: 'Alert', dot: 'bg-risk-critical', text: 'text-risk-critical' },
  watch: { label: 'Watch', dot: 'bg-risk-moderate', text: 'text-risk-moderate' },
  nominal: { label: 'Nominal', dot: 'bg-risk-low', text: 'text-risk-low' },
}

export function SignalStatusPill({ status }: { status: SignalStatus }) {
  const meta = STATUS_META[status]
  return (
    <span className={cn('flex items-center gap-1.5 text-[0.7rem] font-medium', meta.text)}>
      <span className={cn('size-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </span>
  )
}
