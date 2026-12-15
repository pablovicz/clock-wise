export type {
  TimeEntries,
  Workday,
  WorkdaySettings,
} from "@/types/app-state"

export const ENTRY_FIELDS = ["clockIn", "lunchOut", "lunchIn", "clockOut"] as const
export type EntryField = (typeof ENTRY_FIELDS)[number]

export const ENTRY_LABELS: Record<EntryField, string> = {
  clockIn: "Clock in",
  lunchOut: "Lunch out",
  lunchIn: "Lunch in",
  clockOut: "Clock out",
}

export type WorkdayStatus =
  | "NOT_STARTED"
  | "WORKING"
  | "ON_BREAK"
  | "OVERTIME"
  | "OVERTIME_LIMIT_REACHED"
  | "COMPLETED"

export type StatusTone = "blue" | "green" | "yellow" | "red" | "gray"

/** Every duration is in milliseconds; every instant is a Date. */
export interface WorkdayMetrics {
  status: WorkdayStatus
  tone: StatusTone
  workedMs: number
  morningMs: number
  afternoonMs: number
  lunchMs: number
  overtimeMs: number
  remainingRegularMs: number
  remainingOvertimeMs: number
  exceededOvertimeMs: number
  /** Time left until the overtime limit is reached (0 once reached). */
  timeToLimitMs: number
  expectedClockOut: Date | null
  targetClockOut: Date | null
  maximumClockOut: Date | null
  /** Forecasts depend on a lunch break that has not ended yet. */
  forecastIsProvisional: boolean
  /** Clock-out entered for later today, or null. */
  plannedClockOut: Date | null
  /** Time worked by the planned clock-out, if the plan is kept. */
  plannedWorkedMs: number | null
  /** A past day with a clock-in but no clock-out. Open periods are not counted. */
  isIncomplete: boolean
}
