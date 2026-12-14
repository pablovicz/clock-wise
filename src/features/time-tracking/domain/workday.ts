import { format, isValid, parse, parseISO, startOfMinute } from "date-fns"
import type { UserSettings } from "@/types/app-state"
import type { EntryField, TimeEntries, Workday, WorkdaySettings } from "../types"

export const DATE_KEY_FORMAT = "yyyy-MM-dd"

export const EMPTY_ENTRIES: TimeEntries = {
  clockIn: null,
  lunchOut: null,
  lunchIn: null,
  clockOut: null,
}

export function toDateKey(date: Date): string {
  return format(date, DATE_KEY_FORMAT)
}

export function fromDateKey(dateKey: string): Date {
  return parse(dateKey, DATE_KEY_FORMAT, new Date())
}

export function isValidDateKey(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && isValid(fromDateKey(value))
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

export function isValidTimeString(value: string): boolean {
  return TIME_PATTERN.test(value)
}

/** Combines a local date and an `HH:mm` time into an ISO 8601 timestamp. */
export function timeToIso(dateKey: string, time: string): string | null {
  if (!isValidTimeString(time) || !isValidDateKey(dateKey)) return null
  const date = parse(`${dateKey} ${time}`, `${DATE_KEY_FORMAT} HH:mm`, new Date())
  return isValid(date) ? date.toISOString() : null
}

/** Local `HH:mm` of an ISO timestamp. */
export function isoToTime(iso: string): string {
  return format(parseISO(iso), "HH:mm")
}

/** Entries are recorded to the minute, so totals match the times displayed. */
export function currentMinuteIso(now: Date): string {
  return startOfMinute(now).toISOString()
}

export function snapshotSettings(settings: UserSettings): WorkdaySettings {
  return {
    dailyWorkingMinutes: settings.dailyWorkingMinutes,
    maximumOvertimeMinutes: settings.maximumOvertimeMinutes,
    overtimeGoalMinutes: settings.overtimeGoalMinutes,
  }
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
}

export function createWorkday(
  dateKey: string,
  settings: UserSettings,
  now: Date,
): Workday {
  const timestamp = now.toISOString()
  return {
    id: createId(),
    date: dateKey,
    entries: { ...EMPTY_ENTRIES },
    settings: snapshotSettings(settings),
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export function withEntry(
  workday: Workday,
  field: EntryField,
  value: string | null,
  now: Date,
): Workday {
  return {
    ...workday,
    entries: { ...workday.entries, [field]: value },
    updatedAt: now.toISOString(),
  }
}

export function hasAnyEntry(entries: TimeEntries): boolean {
  return Object.values(entries).some((value) => value !== null)
}
