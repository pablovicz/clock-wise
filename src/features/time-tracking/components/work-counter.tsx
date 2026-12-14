import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { formatCounter } from "@/lib/time-format"
import type { WorkdayMetrics } from "../types"
import { statusMessage, TONE_BADGE, TONE_FILL } from "./tone"

interface WorkCounterProps {
  now: Date
  metrics: WorkdayMetrics
}

export function WorkCounter({ now, metrics }: WorkCounterProps) {
  const running = metrics.status !== "NOT_STARTED" && metrics.tone !== "gray"
  const counter = formatCounter(metrics.workedMs)

  return (
    <section aria-labelledby="working-time" className="flex flex-col items-center gap-3 text-center">
      <p className="text-sm text-muted-foreground">{format(now, "EEEE, MMMM d")}</p>
      <h2
        id="working-time"
        className="text-[0.7rem] font-medium tracking-[0.2em] text-muted-foreground uppercase"
      >
        Working time
      </h2>
      <p
        className={cn(
          "font-mono text-6xl font-medium tracking-tight tabular-nums sm:text-7xl md:text-8xl",
          metrics.status === "NOT_STARTED" ? "text-muted-foreground/60" : "text-foreground",
        )}
        aria-label={`Worked ${counter}`}
      >
        {counter}
      </p>
      <span
        role="status"
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium",
          TONE_BADGE[metrics.tone],
        )}
      >
        <span className="relative flex size-2">
          {running && (
            <span
              className={cn(
                "absolute inline-flex size-full animate-ping rounded-full opacity-60",
                TONE_FILL[metrics.tone],
              )}
            />
          )}
          <span className={cn("relative inline-flex size-2 rounded-full", TONE_FILL[metrics.tone])} />
        </span>
        {statusMessage(metrics)}
      </span>
    </section>
  )
}
