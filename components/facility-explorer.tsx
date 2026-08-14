'use client'

import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'

import { FacilityCard } from '@/components/facility-card'
import { FACILITIES, RISK_META, type RiskLevel } from '@/lib/facilities'
import { cn } from '@/lib/utils'

const FILTERS: Array<{ value: RiskLevel | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'low', label: 'Low' },
]

export function FacilityExplorer() {
  const [filter, setFilter] = useState<RiskLevel | 'all'>('all')
  const [query, setQuery] = useState('')

  const facilities = useMemo(() => {
    return FACILITIES.filter((f) => filter === 'all' || f.riskLevel === filter)
      .filter((f) => {
        const q = query.trim().toLowerCase()
        if (!q) return true
        return (
          f.name.toLowerCase().includes(q) ||
          f.operator.toLowerCase().includes(q) ||
          f.province.toLowerCase().includes(q) ||
          f.commodity.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => RISK_META[a.riskLevel].order - RISK_META[b.riskLevel].order || b.riskScore - a.riskScore)
  }, [filter, query])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                filter === f.value
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border text-muted-foreground hover:text-foreground',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search facility, operator, province…"
            className="h-8 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
        </div>
      </div>

      {facilities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          No facilities match this search. Try a different name, operator, or province.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {facilities.map((facility) => (
            <FacilityCard key={facility.id} facility={facility} />
          ))}
        </div>
      )}
    </div>
  )
}
