import { CheckCircle2, CircleAlert, CircleDashed } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { GistmItem } from '@/lib/facilities'

const STATUS_META = {
  conformant: { icon: CheckCircle2, text: 'text-risk-low', label: 'Conformant' },
  partial: { icon: CircleDashed, text: 'text-risk-moderate', label: 'Partial' },
  gap: { icon: CircleAlert, text: 'text-risk-critical', label: 'Gap' },
} as const

export function GistmChecklist({ items }: { items: GistmItem[] }) {
  return (
    <ul className="flex flex-col divide-y divide-border">
      {items.map((item) => {
        const meta = STATUS_META[item.status]
        const Icon = meta.icon
        return (
          <li key={item.clause} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
            <Icon className={cn('size-4 shrink-0', meta.text)} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-foreground">{item.label}</p>
              <p className="text-[0.7rem] text-muted-foreground">Clause {item.clause}</p>
            </div>
            <span className={cn('text-[0.7rem] font-medium', meta.text)}>{meta.label}</span>
          </li>
        )
      })}
    </ul>
  )
}
