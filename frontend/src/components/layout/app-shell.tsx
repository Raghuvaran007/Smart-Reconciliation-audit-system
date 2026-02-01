import { Button } from "../ui/button"
import { cn } from "../../utils/cn"

export function AppShell({
  title,
  subtitle,
  right,
  children,
  className,
}: {
  title: string
  subtitle?: string
  right?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="truncate text-base font-semibold tracking-tight text-gray-900">{title}</div>
              {subtitle ? <div className="truncate text-sm text-gray-600">{subtitle}</div> : null}
            </div>
            {right ? <div className="flex items-center gap-3">{right}</div> : null}
          </div>
        </div>
      </div>

      <main className={cn("mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8", className)}>
        {children}
      </main>
    </div>
  )
}

export function BackButton({ onClick, label = "Back" }: { onClick: () => void; label?: string }) {
  return (
    <Button variant="ghost" onClick={onClick}>
      ← {label}
    </Button>
  )
}

