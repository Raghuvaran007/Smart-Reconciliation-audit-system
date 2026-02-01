import { cn } from "../../utils/cn"
import { Button } from "./button"

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
  className,
}: {
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-6 py-10 text-center",
        className
      )}
    >
      <div className="text-base font-semibold text-rose-900">{title}</div>
      {description ? <div className="mt-1 max-w-md text-sm text-rose-800">{description}</div> : null}
      {onRetry ? (
        <div className="mt-5">
          <Button variant="outline" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : null}
    </div>
  )
}

