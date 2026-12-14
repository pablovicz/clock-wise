import { useCallback } from "react"
import { useAppState } from "@/app/providers/app-state-context"
import { EMPTY_ENTRIES, snapshotSettings } from "../domain/workday"
import { validateEntries } from "../domain/validations"
import type { EntryField, TimeEntries, Workday, WorkdaySettings } from "../types"

export interface UseWorkdayResult {
  workday: Workday | null
  entries: TimeEntries
  /** The day's own copy, or the current settings for a day not yet recorded. */
  settings: WorkdaySettings
  /** Validates and saves an entry. Returns an error message, or null on success. */
  setEntry: (field: EntryField, value: string | null) => string | null
  /** Whether an entry could be set to `value` without breaking any rule. */
  canSetEntry: (field: EntryField, value: string) => boolean
}

export function useWorkday(dateKey: string): UseWorkdayResult {
  const { state, actions } = useAppState()
  const workday = state.workdays[dateKey] ?? null
  const entries = workday?.entries ?? EMPTY_ENTRIES
  const settings = workday?.settings ?? snapshotSettings(state.settings)

  const check = useCallback(
    (field: EntryField, value: string | null) =>
      validateEntries({ ...entries, [field]: value }, { dateKey, now: new Date() }),
    [entries, dateKey],
  )

  const setEntry = useCallback(
    (field: EntryField, value: string | null) => {
      const errors = check(field, value)
      if (errors.length > 0) {
        return value === null ? "Remove the later entries first." : errors[0].message
      }
      actions.setEntry(dateKey, field, value)
      return null
    },
    [actions, check, dateKey],
  )

  const canSetEntry = useCallback(
    (field: EntryField, value: string) => check(field, value).length === 0,
    [check],
  )

  return { workday, entries, settings, setEntry, canSetEntry }
}
