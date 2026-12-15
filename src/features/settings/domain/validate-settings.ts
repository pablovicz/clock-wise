import { isValidDateKey, isValidTimeString } from "@/features/time-tracking/domain/workday"
import { ENTRY_FIELDS } from "@/features/time-tracking/types"
import type { DefaultTimes, UserSettings } from "@/types/app-state"

export type SettingsErrors = Partial<
  Record<
    | "dailyWorkingMinutes"
    | "maximumOvertimeMinutes"
    | "overtimeGoalMinutes"
    | "defaultTimes"
    | "initialBalanceMinutes"
    | "initialBalanceDate",
    string
  >
>

/** The largest initial hour bank balance, either way: 9999 hours. */
export const MAX_BALANCE_MINUTES = 9999 * 60

const DAY_MINUTES = 24 * 60

function isWholeNonNegative(value: number): boolean {
  return Number.isInteger(value) && value >= 0
}

export function validateSettings(
  settings: Pick<
    UserSettings,
    "dailyWorkingMinutes" | "maximumOvertimeMinutes" | "overtimeGoalMinutes"
  >,
): SettingsErrors {
  const errors: SettingsErrors = {}
  const { dailyWorkingMinutes, maximumOvertimeMinutes, overtimeGoalMinutes } = settings

  if (!isWholeNonNegative(dailyWorkingMinutes) || dailyWorkingMinutes === 0) {
    errors.dailyWorkingMinutes = "Daily working hours must be greater than zero."
  } else if (dailyWorkingMinutes > DAY_MINUTES) {
    errors.dailyWorkingMinutes = "Daily working hours can't exceed 24 hours."
  }

  if (!isWholeNonNegative(maximumOvertimeMinutes)) {
    errors.maximumOvertimeMinutes = "Maximum overtime can't be negative."
  } else if (dailyWorkingMinutes + maximumOvertimeMinutes > DAY_MINUTES) {
    errors.maximumOvertimeMinutes = "Working hours plus overtime can't exceed 24 hours."
  }

  if (!isWholeNonNegative(overtimeGoalMinutes)) {
    errors.overtimeGoalMinutes = "Overtime goal can't be negative."
  } else if (overtimeGoalMinutes > maximumOvertimeMinutes) {
    errors.overtimeGoalMinutes = "Overtime goal can't exceed the maximum overtime."
  }

  return errors
}

/** Times must be valid `HH:mm`, in entry order, with the lunch pair set together. */
export function validateDefaultTimes(times: DefaultTimes): string | null {
  for (const field of ENTRY_FIELDS) {
    const value = times[field]
    if (value !== null && !isValidTimeString(value)) return "Enter valid default times."
  }
  if ((times.lunchOut === null) !== (times.lunchIn === null)) {
    return "Set both lunch times, or leave both empty."
  }
  // `HH:mm` strings sort chronologically.
  const set = ENTRY_FIELDS.map((field) => times[field]).filter((value) => value !== null)
  for (let index = 1; index < set.length; index++) {
    if (set[index] < set[index - 1]) {
      return "Default times must follow the order clock in, lunch out, lunch in, clock out."
    }
  }
  return null
}

/** Every rule of the settings form: durations, default times and the hour bank. */
export function validateUserSettings(settings: UserSettings): SettingsErrors {
  const errors = validateSettings(settings)

  const timesError = validateDefaultTimes(settings.defaultTimes)
  if (timesError) errors.defaultTimes = timesError

  const balance = settings.initialBalanceMinutes
  if (!Number.isInteger(balance) || Math.abs(balance) > MAX_BALANCE_MINUTES) {
    errors.initialBalanceMinutes = "The initial balance must be a whole number of minutes, up to 9999 hours."
  }
  if (settings.initialBalanceDate !== null && !isValidDateKey(settings.initialBalanceDate)) {
    errors.initialBalanceDate = "Enter a valid date."
  }

  return errors
}

export function hasSettingsErrors(errors: SettingsErrors): boolean {
  return Object.keys(errors).length > 0
}
