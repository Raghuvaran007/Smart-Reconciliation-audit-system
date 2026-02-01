import { cn } from "../../utils/cn"

export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: {
  title: string
  description?: string
  icon?: React.ReactNode
  action?: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-white px-6 py-12 text-center",
        className
      )}
    >
      {icon ? <div className="mb-3 text-gray-400">{icon}</div> : null}
      <div className="text-base font-semibold text-gray-900">{title}</div>
      {description ? <div className="mt-1 max-w-md text-sm text-gray-600">{description}</div> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

