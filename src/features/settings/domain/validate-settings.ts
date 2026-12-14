import type { UserSettings } from "@/types/app-state"

export type SettingsErrors = Partial<
  Record<"dailyWorkingMinutes" | "maximumOvertimeMinutes" | "overtimeGoalMinutes", string>
>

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

export function hasSettingsErrors(errors: SettingsErrors): boolean {
  return Object.keys(errors).length > 0
}
