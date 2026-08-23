import { Check, Send } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export interface LogEntry {
  id: string
  time: Date
  command: string
  status: 'sent' | 'acknowledged'
}

export function CommandLog({ entries }: { entries: LogEntry[] }) {
  return (
    <Card className="p-4">
      <CardHeader className="p-0 pb-3">
        <CardTitle>Command log</CardTitle>
        <p className="text-[0.7rem] text-muted-foreground">Uplink history for this session</p>
      </CardHeader>
      <CardContent className="p-0">
        {entries.length === 0 ? (
          <p className="text-xs text-muted-foreground">No commands sent yet — takeoff to begin.</p>
        ) : (
          <ul className="flex max-h-56 flex-col gap-1.5 overflow-y-auto pr-1">
            {entries.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-1.5 text-xs">
                <span className="flex items-center gap-2 text-foreground">
                  {entry.status === 'sent' ? (
                    <Send className="size-3 shrink-0 text-muted-foreground" />
                  ) : (
                    <Check className="size-3 shrink-0 text-risk-low" />
                  )}
                  {entry.command}
                </span>
                <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                  <span className={cn('font-medium', entry.status === 'acknowledged' ? 'text-risk-low' : 'text-muted-foreground')}>
                    {entry.status === 'acknowledged' ? 'Acknowledged' : 'Sent'}
                  </span>
                  <span className="font-mono tabular-nums">
                    {entry.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
