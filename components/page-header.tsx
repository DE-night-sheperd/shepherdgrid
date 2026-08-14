import type { ReactNode } from 'react'

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-border px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
      <div>
        <div className="flex items-center gap-2 text-[0.65rem] font-medium uppercase tracking-widest text-muted-foreground">
          <span className="sg-pulse-dot relative flex size-1.5 items-center justify-center rounded-full text-primary">
            <span className="relative z-10 size-1.5 rounded-full bg-primary" />
          </span>
          {eyebrow}
        </div>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}
