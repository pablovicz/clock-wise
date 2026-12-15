import { endOfMonth, endOfWeek, startOfMonth, startOfWeek } from "date-fns"
import { calculateWorkday, MINUTE_MS } from "@/features/time-tracking/domain/calculations"
import { toDateKey } from "@/features/time-tracking/domain/workday"
import type { Workday, WorkdayMetrics } from "@/features/time-tracking/types"
import type { UserSettings } from "@/types/app-state"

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

/**
 * Hour bank balance: the initial balance plus, for each day from the
 * initial balance date on, the time worked beyond (or short of) that day's
 * working hours. A closed day counts in full, positive or negative. Today,
 * while still open, counts only its overtime so far, so the balance doesn't
 * dip during the day. An incomplete past day is not counted.
 */
export function hourBankBalance(
  workdays: Record<string, Workday>,
  settings: Pick<UserSettings, "initialBalanceMinutes" | "initialBalanceDate">,
  now: Date,
): number {
  const todayKey = toDateKey(now)
  const from = settings.initialBalanceDate
  let balanceMs = settings.initialBalanceMinutes * MINUTE_MS
  for (const workday of Object.values(workdays)) {
    if (workday.date > todayKey || (from !== null && workday.date < from)) continue
    const { metrics, isToday } = summarizeDay(workday, now)
    if (metrics.status === "COMPLETED") {
      balanceMs += metrics.workedMs - workday.settings.dailyWorkingMinutes * MINUTE_MS
    } else if (isToday) {
      balanceMs += metrics.overtimeMs
    }
  }
  return balanceMs
}

export function monthRange(month: Date): [Date, Date] {
  return [startOfMonth(month), endOfMonth(month)]
}

/** Weeks start on Monday. */
export function weekRange(date: Date): [Date, Date] {
  return [startOfWeek(date, { weekStartsOn: 1 }), endOfWeek(date, { weekStartsOn: 1 })]
}
