import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function FacilityNotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-sm text-muted-foreground">No facility matches this ID.</p>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="size-3.5" /> Back to national overview
      </Link>
    </main>
  )
}
