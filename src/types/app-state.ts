export type Theme = "light" | "dark" | "system"
export type TimeFormat = "24h" | "12h"

export interface UserSettings {
  dailyWorkingMinutes: number
  maximumOvertimeMinutes: number
  overtimeGoalMinutes: number
  theme: Theme
  timeFormat: TimeFormat
}

export interface TimeEntries {
  clockIn: string | null
  lunchOut: string | null
  lunchIn: string | null
  clockOut: string | null
}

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
  theme: "system",
  timeFormat: "24h",
}
