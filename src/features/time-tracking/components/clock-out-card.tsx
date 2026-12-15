import { InfoIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { formatBalance, formatClock, formatMinutes } from "@/lib/time-format"
import type { TimeFormat } from "@/types/app-state"
import type { WorkdayMetrics, WorkdaySettings } from "../types"

interface ClockOutCardProps {
  metrics: WorkdayMetrics
  settings: WorkdaySettings
  timeFormat: TimeFormat
  now: Date
}

export function ClockOutCard({ metrics, settings, timeFormat, now }: ClockOutCardProps) {
  const items = [
    { label: "Regular shift ends", time: metrics.expectedClockOut, hint: formatMinutes(settings.dailyWorkingMinutes) },
    ...(settings.overtimeGoalMinutes > 0
      ? [{ label: "Target clock out", time: metrics.targetClockOut, hint: `+${formatMinutes(settings.overtimeGoalMinutes)}` }]
      : []),
    { label: "Maximum clock out", time: metrics.maximumClockOut, hint: `+${formatMinutes(settings.maximumOvertimeMinutes)}` },
  ]

  const provisionalReason =
    metrics.status === "ON_BREAK"
      ? "Assumes you return from lunch now. The time moves until you clock back in."
      : "Does not include a lunch break yet. It will be final once you return from lunch."

  const active = metrics.status !== "COMPLETED"
  const plannedBalanceMs =
    metrics.plannedWorkedMs !== null
      ? metrics.plannedWorkedMs - settings.dailyWorkingMinutes * 60_000
      : null

  return (
    <Card size="sm">
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[0.7rem] font-medium tracking-[0.2em] text-muted-foreground uppercase">
            Clock out
          </h2>
          {metrics.forecastIsProvisional && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="outline" className="cursor-help">
                  <InfoIcon data-icon="inline-start" />
                  Provisional
                </Badge>
              </TooltipTrigger>
              <TooltipContent className="max-w-60">{provisionalReason}</TooltipContent>
            </Tooltip>
          )}
        </div>
        <dl
          className={cn(
            "grid gap-3",
            items.length === 3 ? "grid-cols-3" : "grid-cols-2",
          )}
        >
          {items.map((item) => {
            const passed = active && item.time !== null && item.time.getTime() <= now.getTime()
            return (
              <div key={item.label} className="min-w-0 space-y-1">
                <dt className="min-h-[2lh] text-xs leading-tight text-muted-foreground sm:min-h-0">{item.label}</dt>
                <dd
                  className={cn(
                    "font-mono text-2xl font-medium tabular-nums sm:text-3xl",
                    item.time === null && "text-muted-foreground/60",
                    metrics.forecastIsProvisional && "text-muted-foreground",
                    passed && "text-muted-foreground",
                  )}
                >
                  {item.time ? formatClock(item.time, timeFormat) : "--:--"}
                </dd>
                <dd className="font-mono text-xs text-muted-foreground tabular-nums">{item.hint}</dd>
              </div>
            )
          })}
        </dl>
        {metrics.plannedClockOut && plannedBalanceMs !== null && (
          <p className="text-xs text-muted-foreground">
            Planned clock out at{" "}
            <span className="font-mono text-foreground tabular-nums">
              {formatClock(metrics.plannedClockOut, timeFormat)}
            </span>
            {" · "}day balance{" "}
            <span className="font-mono text-foreground tabular-nums">
              {formatBalance(plannedBalanceMs)}
            </span>
          </p>
        )}
      </CardContent>
    </Card>
  )
}
