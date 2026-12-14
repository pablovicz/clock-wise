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

/**
 * Derives every figure of a workday from its entries.
 *
 * `now` is the end of any open period (current day). Pass `null` for a past
 * day: periods still open are then not counted, so an incomplete day never
 * accrues time up to the following day.
 */
export function calculateWorkday(
  entries: TimeEntries,
  settings: WorkdaySettings,
  now: Date | null,
): WorkdayMetrics {
  const nowMs = now ? now.getTime() : null
  const clockIn = toMs(entries.clockIn)
  const lunchOut = toMs(entries.lunchOut)
  const lunchIn = toMs(entries.lunchIn)
  const clockOut = toMs(entries.clockOut)

  const dailyMs = settings.dailyWorkingMinutes * MINUTE_MS
  const maximumOvertimeMs = settings.maximumOvertimeMinutes * MINUTE_MS
  const overtimeGoalMs = settings.overtimeGoalMinutes * MINUTE_MS

  let morningMs = 0
  let afternoonMs = 0
  let lunchMs = 0

  if (clockIn !== null) {
    if (lunchOut !== null) {
      morningMs = span(clockIn, lunchOut)
      if (lunchIn !== null) {
        lunchMs = span(lunchOut, lunchIn)
        const end = clockOut ?? nowMs
        if (end !== null) afternoonMs = span(lunchIn, end)
      } else if (clockOut === null && nowMs !== null) {
        lunchMs = span(lunchOut, nowMs)
      }
    } else {
      const end = clockOut ?? nowMs
      if (end !== null) morningMs = span(clockIn, end)
    }
  }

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

  if (clockIn !== null) {
    const expected = clockIn + dailyMs + lunchMs
    expectedClockOut = new Date(expected)
    targetClockOut = new Date(expected + overtimeGoalMs)
    maximumClockOut = new Date(expected + maximumOvertimeMs)
    forecastIsProvisional = clockOut === null && lunchIn === null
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
