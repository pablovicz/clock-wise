import type {
  StatusTone,
  TimeEntries,
  WorkdayMetrics,
  WorkdaySettings,
  WorkdayStatus,
} from "../types"

export const MINUTE_MS = 60_000
export const OVERTIME_WARNING_MS = 15 * MINUTE_MS

function toMs(iso: string | null): number | null {
  if (iso === null) return null
  const ms = Date.parse(iso)
  return Number.isNaN(ms) ? null : ms
}

function span(start: number, end: number): number {
  return Math.max(0, end - start)
}

interface Periods {
  morningMs: number
  afternoonMs: number
  lunchMs: number
}

/** Lengths of the work and lunch periods; an open period runs to `endMs`, if given. */
function measurePeriods(
  clockIn: number | null,
  lunchOut: number | null,
  lunchIn: number | null,
  clockOut: number | null,
  endMs: number | null,
): Periods {
  const periods: Periods = { morningMs: 0, afternoonMs: 0, lunchMs: 0 }
  if (clockIn === null) return periods

  if (lunchOut !== null) {
    periods.morningMs = span(clockIn, lunchOut)
    if (lunchIn !== null) {
      periods.lunchMs = span(lunchOut, lunchIn)
      const end = clockOut ?? endMs
      if (end !== null) periods.afternoonMs = span(lunchIn, end)
    } else if (clockOut === null && endMs !== null) {
      periods.lunchMs = span(lunchOut, endMs)
    }
  } else {
    const end = clockOut ?? endMs
    if (end !== null) periods.morningMs = span(clockIn, end)
  }
  return periods
}

/**
 * Derives every figure of a workday from its entries.
 *
 * `now` is the end of any open period (current day). Pass `null` for a past
 * day: periods still open are then not counted, so an incomplete day never
 * accrues time up to the following day.
 *
 * Entries later than `now` are planned: they are not counted as worked or as
 * lunch until their time comes, but they shape the clock-out forecast.
 */
export function calculateWorkday(
  entries: TimeEntries,
  settings: WorkdaySettings,
  now: Date | null,
): WorkdayMetrics {
  const nowMs = now ? now.getTime() : null
  const plan = {
    clockIn: toMs(entries.clockIn),
    lunchOut: toMs(entries.lunchOut),
    lunchIn: toMs(entries.lunchIn),
    clockOut: toMs(entries.clockOut),
  }
  const happened = (ms: number | null) => (ms !== null && nowMs !== null && ms > nowMs ? null : ms)
  const clockIn = happened(plan.clockIn)
  const lunchOut = happened(plan.lunchOut)
  const lunchIn = happened(plan.lunchIn)
  const clockOut = happened(plan.clockOut)

  const dailyMs = settings.dailyWorkingMinutes * MINUTE_MS
  const maximumOvertimeMs = settings.maximumOvertimeMinutes * MINUTE_MS
  const overtimeGoalMs = settings.overtimeGoalMinutes * MINUTE_MS

  const { morningMs, afternoonMs, lunchMs } = measurePeriods(
    clockIn,
    lunchOut,
    lunchIn,
    clockOut,
    nowMs,
  )

  const workedMs = morningMs + afternoonMs
  const overtimeMs = Math.max(0, workedMs - dailyMs)
  const remainingRegularMs = Math.max(0, dailyMs - workedMs)
  const remainingOvertimeMs = Math.max(0, maximumOvertimeMs - overtimeMs)
  const exceededOvertimeMs = Math.max(0, overtimeMs - maximumOvertimeMs)
  const timeToLimitMs = Math.max(0, dailyMs + maximumOvertimeMs - workedMs)

  let status: WorkdayStatus
  if (clockIn === null) status = "NOT_STARTED"
  else if (clockOut !== null) status = "COMPLETED"
  else if (lunchOut !== null && lunchIn === null) status = "ON_BREAK"
  else if (workedMs >= dailyMs + maximumOvertimeMs) status = "OVERTIME_LIMIT_REACHED"
  else if (workedMs >= dailyMs) status = "OVERTIME"
  else status = "WORKING"

  let expectedClockOut: Date | null = null
  let targetClockOut: Date | null = null
  let maximumClockOut: Date | null = null
  let forecastIsProvisional = false

  if (plan.clockIn !== null) {
    // A planned lunch counts with its planned length.
    const forecastLunchMs =
      plan.lunchOut !== null && plan.lunchIn !== null ? span(plan.lunchOut, plan.lunchIn) : lunchMs
    const expected = plan.clockIn + dailyMs + forecastLunchMs
    expectedClockOut = new Date(expected)
    targetClockOut = new Date(expected + overtimeGoalMs)
    maximumClockOut = new Date(expected + maximumOvertimeMs)
    forecastIsProvisional = plan.clockOut === null && plan.lunchIn === null
  }

  let plannedClockOut: Date | null = null
  let plannedWorkedMs: number | null = null
  if (plan.clockOut !== null && clockOut === null) {
    const planned = measurePeriods(plan.clockIn, plan.lunchOut, plan.lunchIn, plan.clockOut, null)
    plannedClockOut = new Date(plan.clockOut)
    plannedWorkedMs = planned.morningMs + planned.afternoonMs
  }

  return {
    status,
    tone: getStatusTone(status, timeToLimitMs),
    workedMs,
    morningMs,
    afternoonMs,
    lunchMs,
    overtimeMs,
    remainingRegularMs,
    remainingOvertimeMs,
    exceededOvertimeMs,
    timeToLimitMs,
    expectedClockOut,
    targetClockOut,
    maximumClockOut,
    forecastIsProvisional,
    plannedClockOut,
    plannedWorkedMs,
    isIncomplete: nowMs === null && clockIn !== null && clockOut === null,
  }
}

export function getStatusTone(
  status: WorkdayStatus,
  timeToLimitMs: number,
): StatusTone {
  switch (status) {
    case "NOT_STARTED":
    case "ON_BREAK":
    case "COMPLETED":
      return "gray"
    case "OVERTIME_LIMIT_REACHED":
      return "red"
    case "WORKING":
    case "OVERTIME":
      if (timeToLimitMs <= OVERTIME_WARNING_MS) return "yellow"
      return status === "OVERTIME" ? "green" : "blue"
  }
}
