'use client'

import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { SeriesPoint } from '@/lib/facilities'

function ChartTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean
  payload?: Array<{ value: number }>
  label?: string
  unit: string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-2.5 py-1.5 text-xs shadow-lg">
      <p className="text-muted-foreground">{label}</p>
      <p className="font-medium tabular-nums text-foreground">
        {payload[0].value.toFixed(2)} {unit}
      </p>
    </div>
  )
}

export function SeriesChart({
  data,
  unit,
  color = 'var(--color-primary)',
  referenceValue,
  referenceLabel,
}: {
  data: SeriesPoint[]
  unit: string
  color?: string
  referenceValue?: number
  referenceLabel?: string
}) {
  const gradientId = `sg-fill-${unit.replace(/[^a-z0-9]/gi, '')}`

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
        <XAxis
          dataKey="t"
          tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
          tickLine={false}
          axisLine={{ stroke: 'var(--color-border)' }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'var(--color-muted-foreground)' }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip content={<ChartTooltip unit={unit} />} />
        {referenceValue !== undefined && (
          <ReferenceLine
            y={referenceValue}
            stroke="var(--color-risk-critical)"
            strokeDasharray="4 4"
            label={{
              value: referenceLabel,
              position: 'insideTopRight',
              fill: 'var(--color-risk-critical)',
              fontSize: 10,
            }}
          />
        )}
        <Area
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
