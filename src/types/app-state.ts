export type Theme = "light" | "dark" | "system"
export type TimeFormat = "24h" | "12h"

export interface UserSettings {
  dailyWorkingMinutes: number
  maximumOvertimeMinutes: number
  overtimeGoalMinutes: number
  /** Usual `HH:mm` of each entry, used to fill a day in; null for no default. */
  defaultTimes: DefaultTimes
  /** Hour bank balance before any recorded day is counted; may be negative. */
  initialBalanceMinutes: number
  /** First day (`yyyy-MM-dd`) counted on top of the initial balance; null counts every day. */
  initialBalanceDate: string | null
  theme: Theme
  timeFormat: TimeFormat
}

export interface TimeEntries {
  clockIn: string | null
  lunchOut: string | null
  lunchIn: string | null
  clockOut: string | null
}

export type DefaultTimes = { [K in keyof TimeEntries]: string | null }

/** Copy of the settings in effect for a given workday. */
export interface WorkdaySettings {
  dailyWorkingMinutes: number
  maximumOvertimeMinutes: number
  overtimeGoalMinutes: number
}

export interface Workday {
  id: string
  /** Local calendar date, `yyyy-MM-dd`. */
  date: string
  entries: TimeEntries
  settings: WorkdaySettings
  createdAt: string
  updatedAt: string
}

export interface AppState {
  version: number
  settings: UserSettings
  /** Keyed by `Workday.date`. */
  workdays: Record<string, Workday>
}

export const DEFAULT_SETTINGS: UserSettings = {
  dailyWorkingMinutes: 480,
  maximumOvertimeMinutes: 120,
  overtimeGoalMinutes: 0,
  defaultTimes: { clockIn: "08:00", lunchOut: "12:00", lunchIn: "13:00", clockOut: "17:00" },
  initialBalanceMinutes: 0,
  initialBalanceDate: null,
  theme: "system",
  timeFormat: "24h",
}
