import { Badge } from '@/components/ui/badge'
import { RISK_META, type RiskLevel } from '@/lib/facilities'
import { cn } from '@/lib/utils'

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  const meta = RISK_META[level]
  return (
    <Badge variant={level} className={cn('uppercase tracking-wide', className)}>
      <span className={cn('size-1.5 rounded-full', meta.dot)} />
      {meta.label}
    </Badge>
  )
}

export function RiskDot({ level, className }: { level: RiskLevel; className?: string }) {
  const meta = RISK_META[level]
  return <span className={cn('inline-block size-2 rounded-full', meta.dot, className)} />
}
