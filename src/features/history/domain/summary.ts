import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from "date-fns"
import { calculateWorkday } from "@/features/time-tracking/domain/calculations"
import { toDateKey } from "@/features/time-tracking/domain/workday"
import type { Workday, WorkdayMetrics } from "@/features/time-tracking/types"

export interface DaySummary {
  workday: Workday
  metrics: WorkdayMetrics
  isToday: boolean
}

export interface PeriodTotals {
  days: number
  workedMs: number
  overtimeMs: number
}

/** Today runs to `now`; past days only count closed periods. */
export function summarizeDay(workday: Workday, now: Date): DaySummary {
  const isToday = workday.date === toDateKey(now)
  return {
    workday,
    metrics: calculateWorkday(workday.entries, workday.settings, isToday ? now : null),
    isToday,
  }
}

/** Workdays between two dates (inclusive), most recent first. */
export function workdaysBetween(
  workdays: Record<string, Workday>,
  start: Date,
  end: Date,
): Workday[] {
  const from = toDateKey(start)
  const to = toDateKey(end)
  return Object.values(workdays)
    .filter((workday) => workday.date >= from && workday.date <= to)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function totalize(days: DaySummary[]): PeriodTotals {
  return days.reduce<PeriodTotals>(
    (totals, day) => ({
      days: totals.days + (day.metrics.workedMs > 0 ? 1 : 0),
      workedMs: totals.workedMs + day.metrics.workedMs,
      overtimeMs: totals.overtimeMs + day.metrics.overtimeMs,
    }),
    { days: 0, workedMs: 0, overtimeMs: 0 },
  )
}

export function monthRange(month: Date): [Date, Date] {
  return [startOfMonth(month), endOfMonth(month)]
}

/** Weeks start on Monday. */
export function weekRange(date: Date): [Date, Date] {
  return [startOfWeek(date, { weekStartsOn: 1 }), endOfWeek(date, { weekStartsOn: 1 })]
}
