import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { formatDuration, formatMinutes } from "@/lib/time-format"
import { MINUTE_MS } from "../domain/calculations"
import type { WorkdayMetrics, WorkdaySettings } from "../types"
import { TONE_FILL, TONE_TEXT } from "./tone"

interface WorkProgressProps {
  metrics: WorkdayMetrics
  settings: WorkdaySettings
}

const percent = (part: number, total: number) =>
  total <= 0 ? 0 : Math.min(100, Math.max(0, (part / total) * 100))

export function WorkProgress({ metrics, settings }: WorkProgressProps) {
  const dailyMs = settings.dailyWorkingMinutes * MINUTE_MS
  const maxOvertimeMs = settings.maximumOvertimeMinutes * MINUTE_MS
  const goalMs = settings.overtimeGoalMinutes * MINUTE_MS
  const totalMs = dailyMs + maxOvertimeMs

  const regularWidth = percent(dailyMs, totalMs)
  const fillWidth = percent(metrics.workedMs, totalMs)
  const goalPosition = goalMs > 0 ? percent(dailyMs + goalMs, totalMs) : null
  const exceeded = metrics.exceededOvertimeMs >= MINUTE_MS

  return (
    <section aria-label="Workday progress" className="w-full space-y-3">
      <div className="relative py-1.5">
        <div
          role="progressbar"
          aria-label="Worked time against the regular shift and overtime limit"
          aria-valuemin={0}
          aria-valuemax={Math.round(totalMs / MINUTE_MS)}
          aria-valuenow={Math.round(Math.min(metrics.workedMs, totalMs) / MINUTE_MS)}
          aria-valuetext={`${formatDuration(metrics.workedMs)} worked`}
          className="relative flex h-2.5 w-full overflow-hidden rounded-full"
        >
          <div className="h-full bg-muted" style={{ width: `${regularWidth}%` }} />
          {maxOvertimeMs > 0 && (
            <div
              className="h-full flex-1 bg-muted bg-[repeating-linear-gradient(135deg,transparent_0_4px,color-mix(in_oklch,var(--foreground)_8%,transparent)_4px_8px)]"
            />
          )}
          <div
            className={cn(
              "absolute inset-y-0 left-0 transition-[width] duration-700 ease-out",
              TONE_FILL[metrics.tone],
            )}
            style={{ width: `${fillWidth}%` }}
          />
          {maxOvertimeMs > 0 && (
            <div
              className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-background"
              style={{ left: `${regularWidth}%` }}
            />
          )}
        </div>

        {goalPosition !== null && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={`Overtime goal: ${formatMinutes(settings.overtimeGoalMinutes)}`}
                className="absolute inset-y-0 w-3 -translate-x-1/2 cursor-default"
                style={{ left: `${goalPosition}%` }}
              >
                <span className="mx-auto block h-full w-0.5 rounded-full bg-foreground" />
              </button>
            </TooltipTrigger>
            <TooltipContent>Overtime goal · {formatMinutes(settings.overtimeGoalMinutes)}</TooltipContent>
          </Tooltip>
        )}
      </div>

      <div className="flex items-start justify-between gap-4 text-xs">
        <div className="space-y-0.5">
          <p className="text-muted-foreground">Regular hours</p>
          <p className="font-mono tabular-nums">
            {formatDuration(Math.min(metrics.workedMs, dailyMs))}
            <span className="text-muted-foreground"> / {formatMinutes(settings.dailyWorkingMinutes)}</span>
          </p>
        </div>
        <div className="space-y-0.5 text-right">
          <p className="text-muted-foreground">Overtime</p>
          <p className={cn("font-mono tabular-nums", exceeded && TONE_TEXT.red)}>
            {formatDuration(metrics.overtimeMs)}
            <span className={exceeded ? undefined : "text-muted-foreground"}>
              {" "}
              / {formatMinutes(settings.maximumOvertimeMinutes)}
            </span>
          </p>
        </div>
      </div>
    </section>
  )
}
