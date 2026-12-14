import type { StatusTone, WorkdayMetrics } from "../types"
import { formatDuration } from "@/lib/time-format"

export const TONE_TEXT: Record<StatusTone, string> = {
  blue: "text-blue-600 dark:text-blue-400",
  green: "text-emerald-600 dark:text-emerald-400",
  yellow: "text-amber-600 dark:text-amber-400",
  red: "text-red-600 dark:text-red-400",
  gray: "text-muted-foreground",
}

export const TONE_FILL: Record<StatusTone, string> = {
  blue: "bg-blue-500",
  green: "bg-emerald-500",
  yellow: "bg-amber-500",
  red: "bg-red-500",
  gray: "bg-zinc-400 dark:bg-zinc-500",
}

export const TONE_BADGE: Record<StatusTone, string> = {
  blue: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  green: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  yellow: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  red: "bg-red-500/10 text-red-700 dark:text-red-300",
  gray: "bg-muted text-muted-foreground",
}

export function statusMessage(metrics: WorkdayMetrics): string {
  switch (metrics.status) {
    case "NOT_STARTED":
      return "Not clocked in yet"
    case "ON_BREAK":
      return "On lunch break"
    case "COMPLETED":
      return metrics.exceededOvertimeMs >= 60_000
        ? `Workday completed · ${formatDuration(metrics.exceededOvertimeMs)} over the limit`
        : "Workday completed"
    case "OVERTIME_LIMIT_REACHED":
      return metrics.exceededOvertimeMs >= 60_000
        ? `Overtime limit exceeded by ${formatDuration(metrics.exceededOvertimeMs)}`
        : "Overtime limit reached"
    case "WORKING":
    case "OVERTIME":
      if (metrics.tone === "yellow") {
        return `Overtime limit in ${formatDuration(metrics.timeToLimitMs + 59_999)}`
      }
      return metrics.status === "OVERTIME" ? "Overtime in progress" : "Regular shift in progress"
  }
}
