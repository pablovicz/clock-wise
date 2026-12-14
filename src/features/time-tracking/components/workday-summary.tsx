import { cn } from "@/lib/utils"
import { formatDuration } from "@/lib/time-format"
import type { WorkdayMetrics } from "../types"
import { TONE_TEXT } from "./tone"

export function WorkdaySummary({ metrics }: { metrics: WorkdayMetrics }) {
  const rows = [
    { label: "Worked today", value: metrics.workedMs },
    { label: "Lunch break", value: metrics.lunchMs },
    { label: "Remaining regular hours", value: metrics.remainingRegularMs },
    { label: "Overtime", value: metrics.overtimeMs },
    { label: "Remaining overtime", value: metrics.remainingOvertimeMs },
    ...(metrics.exceededOvertimeMs >= 60_000
      ? [{ label: "Over the limit", value: metrics.exceededOvertimeMs, className: TONE_TEXT.red }]
      : []),
  ]

  return (
    <dl className="divide-y">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center justify-between py-2.5 text-sm">
          <dt className={cn("text-muted-foreground", "className" in row && row.className)}>
            {row.label}
          </dt>
          <dd className={cn("font-mono tabular-nums", "className" in row && row.className)}>
            {formatDuration(row.value)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
