'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, MapIcon, TriangleAlert, Waypoints } from 'lucide-react'

import { cn } from '@/lib/utils'
import { RISK_META, type RiskLevel } from '@/lib/facilities'

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutGrid },
  { href: '/map', label: 'Map', icon: MapIcon },
  { href: '/drones', label: 'Drone mesh', icon: Waypoints },
  { href: '/alerts', label: 'Alerts', icon: TriangleAlert },
]

export function SidebarNav({
  counts,
  openAlerts,
}: {
  counts: Record<RiskLevel, number>
  openAlerts: number
}) {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar md:flex">
      <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-4">
        <div className="sg-radar size-8 shrink-0 overflow-hidden rounded-full bg-primary/10">
          <svg viewBox="0 0 20 20" className="relative z-10 size-4 text-primary" fill="none" stroke="currentColor" strokeWidth="0.5">
            <path
              d="M14.2 14.2H17V6.9375C17 4.76288 15.2371 3 13.0625 3H5.8V5.8M14.2 14.2V7.79063L7.79062 14.2H14.2ZM14.2 14.2V17H6.9375C4.76288 17 3 15.2371 3 13.0625V5.8H5.8M5.8 5.8V12.2313L12.2313 5.8H5.8Z"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-sidebar-foreground">
            ShepherdGrid
          </p>
          <p className="truncate text-[0.65rem] uppercase tracking-widest text-muted-foreground">
            TSF Earth Observation
          </p>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5 px-3 py-3">
        {NAV.map((item) => {
          const active = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                active
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                  : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="size-4" strokeWidth={2} />
                {item.label}
              </span>
              {item.href === '/alerts' && openAlerts > 0 && (
                <span className="rounded-full bg-risk-critical/15 px-1.5 py-0.5 text-[0.65rem] font-semibold text-risk-critical tabular-nums">
                  {openAlerts}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-2 border-t border-sidebar-border px-5 py-4">
        <p className="text-[0.65rem] uppercase tracking-widest text-muted-foreground">
          National risk mix
        </p>
        <div className="flex h-1.5 overflow-hidden rounded-full bg-muted">
          {(Object.keys(RISK_META) as RiskLevel[]).map((level) => {
            const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1
            const pct = (counts[level] / total) * 100
            if (pct <= 0) return null
            return (
              <div
                key={level}
                className={RISK_META[level].token}
                style={{ width: `${pct}%` }}
                title={`${RISK_META[level].label}: ${counts[level]}`}
              />
            )
          })}
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1">
          {(Object.keys(RISK_META) as RiskLevel[]).map((level) => (
            <div key={level} className="flex items-center gap-1.5 text-[0.7rem] text-muted-foreground">
              <span className={cn('size-1.5 rounded-full', RISK_META[level].dot)} />
              {RISK_META[level].label}
              <span className="ml-auto tabular-nums text-foreground">{counts[level]}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}
