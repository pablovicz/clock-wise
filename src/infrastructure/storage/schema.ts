import { isValid, parseISO } from "date-fns"
import {
  hasSettingsErrors,
  validateSettings,
  validateUserSettings,
} from "@/features/settings/domain/validate-settings"
import { isValidDateKey } from "@/features/time-tracking/domain/workday"
import {
  DEFAULT_SETTINGS,
  type AppState,
  type DefaultTimes,
  type TimeEntries,
  type UserSettings,
  type Workday,
  type WorkdaySettings,
} from "@/types/app-state"

export class StateValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "StateValidationError"
  }
}

type UnknownRecord = Record<string, unknown>

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function fail(path: string, expected: string): never {
  throw new StateValidationError(`Invalid value at "${path}": expected ${expected}.`)
}

function readMinutes(record: UnknownRecord, key: string, path: string): number {
  const value = record[key]
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    fail(`${path}.${key}`, "a whole number of minutes")
  }
  return value
}

function readTimestamp(value: unknown, path: string): string {
  if (typeof value !== "string" || !isValid(parseISO(value))) {
    fail(path, "an ISO 8601 timestamp")
  }
  return value
}

function readNullableTimestamp(value: unknown, path: string): string | null {
  return value === null || value === undefined ? null : readTimestamp(value, path)
}

function parseDurations(value: unknown, path: string): WorkdaySettings {
  if (!isRecord(value)) fail(path, "an object")
  const durations: WorkdaySettings = {
    dailyWorkingMinutes: readMinutes(value, "dailyWorkingMinutes", path),
    maximumOvertimeMinutes: readMinutes(value, "maximumOvertimeMinutes", path),
    overtimeGoalMinutes: readMinutes(value, "overtimeGoalMinutes", path),
  }
  const errors = validateSettings(durations)
  if (hasSettingsErrors(errors)) {
    throw new StateValidationError(`${path}: ${Object.values(errors)[0]}`)
  }
  return durations
}

function parseSettings(value: unknown): UserSettings {
  if (!isRecord(value)) fail("settings", "an object")
  const theme = value.theme ?? DEFAULT_SETTINGS.theme
  if (theme !== "light" && theme !== "dark" && theme !== "system") {
    fail("settings.theme", '"light", "dark" or "system"')
  }
  const timeFormat = value.timeFormat ?? DEFAULT_SETTINGS.timeFormat
  if (timeFormat !== "24h" && timeFormat !== "12h") {
    fail("settings.timeFormat", '"24h" or "12h"')
  }
  const settings: UserSettings = {
    ...parseDurations(value, "settings"),
    // Fields added after the first release fall back to their defaults.
    defaultTimes: parseDefaultTimes(value.defaultTimes ?? DEFAULT_SETTINGS.defaultTimes),
    initialBalanceMinutes: readBalance(value.initialBalanceMinutes ?? 0),
    initialBalanceDate: readNullableDateKey(value.initialBalanceDate, "settings.initialBalanceDate"),
    theme,
    timeFormat,
  }
  const errors = validateUserSettings(settings)
  if (hasSettingsErrors(errors)) {
    throw new StateValidationError(`settings: ${Object.values(errors)[0]}`)
  }
  return settings
}

function parseDefaultTimes(value: unknown): DefaultTimes {
  const path = "settings.defaultTimes"
  if (!isRecord(value)) fail(path, "an object")
  const read = (key: keyof DefaultTimes): string | null => {
    const time = value[key]
    if (time === null || time === undefined) return null
    if (typeof time !== "string") fail(`${path}.${key}`, "an HH:mm time or null")
    return time
  }
  return {
    clockIn: read("clockIn"),
    lunchOut: read("lunchOut"),
    lunchIn: read("lunchIn"),
    clockOut: read("clockOut"),
  }
}

function readBalance(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    fail("settings.initialBalanceMinutes", "a whole number of minutes")
  }
  return value
}

function readNullableDateKey(value: unknown, path: string): string | null {
  if (value === null || value === undefined) return null
  if (typeof value !== "string" || !isValidDateKey(value)) fail(path, "a yyyy-MM-dd date")
  return value
}

function parseEntries(value: unknown, path: string): TimeEntries {
  if (!isRecord(value)) fail(path, "an object")
  return {
    clockIn: readNullableTimestamp(value.clockIn, `${path}.clockIn`),
    lunchOut: readNullableTimestamp(value.lunchOut, `${path}.lunchOut`),
    lunchIn: readNullableTimestamp(value.lunchIn, `${path}.lunchIn`),
    clockOut: readNullableTimestamp(value.clockOut, `${path}.clockOut`),
  }
}

function parseWorkday(key: string, value: unknown): Workday {
  const path = `workdays.${key}`
  if (!isRecord(value)) fail(path, "an object")
  if (typeof value.id !== "string" || value.id === "") fail(`${path}.id`, "a string")
  if (typeof value.date !== "string" || !isValidDateKey(value.date)) {
    fail(`${path}.date`, "a yyyy-MM-dd date")
  }
  if (value.date !== key) fail(`${path}.date`, `"${key}"`)
  return {
    id: value.id,
    date: value.date,
    entries: parseEntries(value.entries, `${path}.entries`),
    settings: parseDurations(value.settings, `${path}.settings`),
    createdAt: readTimestamp(value.createdAt, `${path}.createdAt`),
    updatedAt: readTimestamp(value.updatedAt, `${path}.updatedAt`),
  }
}

/** Validates an already-migrated state object and returns a clean copy. */
export function parseAppState(value: unknown, version: number): AppState {
  if (!isRecord(value)) fail("(root)", "an object")
  if (value.version !== version) fail("version", String(version))
  if (!isRecord(value.workdays)) fail("workdays", "an object")

  const workdays: Record<string, Workday> = {}
  for (const [key, workday] of Object.entries(value.workdays)) {
    workdays[key] = parseWorkday(key, workday)
  }

  return { version, settings: parseSettings(value.settings), workdays }
}
