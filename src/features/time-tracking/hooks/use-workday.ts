import { useCallback, useMemo } from "react"
import { useAppState } from "@/app/providers/app-state-context"
import type { DefaultTimes } from "@/types/app-state"
import { EMPTY_ENTRIES, snapshotSettings, timeToIso } from "../domain/workday"
import { validateEntries } from "../domain/validations"
import {
  ENTRY_FIELDS,
  type EntryField,
  type TimeEntries,
  type Workday,
  type WorkdaySettings,
} from "../types"

export interface UseWorkdayResult {
  workday: Workday | null
  entries: TimeEntries
  /** The day's own copy, or the current settings for a day not yet recorded. */
  settings: WorkdaySettings
  /** The usual `HH:mm` of each entry, from the settings. */
  defaultTimes: DefaultTimes
  /** Validates and saves an entry. Returns an error message, or null on success. */
  setEntry: (field: EntryField, value: string | null) => string | null
  /** Whether an entry could be set to `value` without breaking any rule. */
  canSetEntry: (field: EntryField, value: string) => boolean
  /** Fills the empty entries with the default times; null when they don't fit the day. */
  fillDefaults: (() => void) | null
}

/** The empty entries that have a default time, set to that time on `dateKey`. */
export function defaultsFor(
  dateKey: string,
  entries: TimeEntries,
  defaultTimes: DefaultTimes,
): Partial<TimeEntries> {
  const changes: Partial<TimeEntries> = {}
  for (const field of ENTRY_FIELDS) {
    const time = defaultTimes[field]
    if (entries[field] === null && time !== null) changes[field] = timeToIso(dateKey, time)
  }
  return changes
}

export function useWorkday(dateKey: string): UseWorkdayResult {
  const { state, actions } = useAppState()
  const workday = state.workdays[dateKey] ?? null
  const entries = workday?.entries ?? EMPTY_ENTRIES
  const settings = workday?.settings ?? snapshotSettings(state.settings)
  const { defaultTimes } = state.settings

  const check = useCallback(
    (changes: Partial<TimeEntries>) => validateEntries({ ...entries, ...changes }, { dateKey }),
    [entries, dateKey],
  )

  const setEntry = useCallback(
    (field: EntryField, value: string | null) => {
      const errors = check({ [field]: value })
      if (errors.length > 0) {
        return value === null ? "Remove the later entries first." : errors[0].message
      }
      actions.setEntries(dateKey, { [field]: value })
      return null
    },
    [actions, check, dateKey],
  )

  const canSetEntry = useCallback(
    (field: EntryField, value: string) => check({ [field]: value }).length === 0,
    [check],
  )

  const fillDefaults = useMemo(() => {
    const changes = defaultsFor(dateKey, entries, defaultTimes)
    if (Object.keys(changes).length === 0 || check(changes).length > 0) return null
    return () => actions.setEntries(dateKey, changes)
  }, [actions, check, dateKey, defaultTimes, entries])

  return { workday, entries, settings, defaultTimes, setEntry, canSetEntry, fillDefaults }
}
