'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, MapIcon, TriangleAlert, Waypoints } from 'lucide-react'

import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Dashboard', icon: LayoutGrid },
  { href: '/map', label: 'Map', icon: MapIcon },
  { href: '/drones', label: 'Drone mesh', icon: Waypoints },
  { href: '/alerts', label: 'Alerts', icon: TriangleAlert },
]

export function MobileNav({ openAlerts }: { openAlerts: number }) {
  const pathname = usePathname()
  return (
    <nav className="sticky top-0 z-40 flex items-center gap-1 overflow-x-auto border-b border-border bg-sidebar px-3 py-2 md:hidden">
      {NAV.map((item) => {
        const active = pathname === item.href
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium',
              active
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-muted-foreground',
            )}
          >
            <Icon className="size-3.5" />
            {item.label}
            {item.href === '/alerts' && openAlerts > 0 && (
              <span className="rounded-full bg-risk-critical/15 px-1.5 text-[0.6rem] font-semibold text-risk-critical">
                {openAlerts}
              </span>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
