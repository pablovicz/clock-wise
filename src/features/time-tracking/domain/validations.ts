import { isValid, parseISO } from "date-fns"
import { ENTRY_FIELDS, ENTRY_LABELS, type EntryField, type TimeEntries } from "../types"
import { toDateKey } from "./workday"

export interface EntryError {
  field: EntryField
  message: string
}

/** Entries an entry depends on: it cannot be set while these are empty. */
const PREREQUISITES: Record<EntryField, EntryField[]> = {
  clockIn: [],
  lunchOut: ["clockIn"],
  lunchIn: ["lunchOut"],
  clockOut: ["clockIn"],
}

/**
 * Checks a set of entries for one workday.
 *
 * Rules: valid timestamps on the workday's date, not in the future, filled in
 * sequence (the lunch pair may be skipped as a whole), and chronological
 * order `clockIn <= lunchOut <= lunchIn <= clockOut`.
 */
export function validateEntries(
  entries: TimeEntries,
  options: { dateKey?: string; now?: Date } = {},
): EntryError[] {
  const errors: EntryError[] = []
  const times: Partial<Record<EntryField, number>> = {}

  for (const field of ENTRY_FIELDS) {
    const value = entries[field]
    if (value === null) continue
    const date = parseISO(value)
    if (!isValid(date)) {
      errors.push({ field, message: `${ENTRY_LABELS[field]} is not a valid time.` })
      continue
    }
    if (options.dateKey && toDateKey(date) !== options.dateKey) {
      errors.push({
        field,
        message: `${ENTRY_LABELS[field]} must be on the same day as the workday.`,
      })
      continue
    }
    if (options.now && date.getTime() > options.now.getTime()) {
      errors.push({ field, message: `${ENTRY_LABELS[field]} can't be in the future.` })
      continue
    }
    times[field] = date.getTime()
  }

  for (const field of ENTRY_FIELDS) {
    if (entries[field] === null) continue
    for (const required of PREREQUISITES[field]) {
      if (entries[required] === null) {
        errors.push({
          field,
          message: `Register ${ENTRY_LABELS[required].toLowerCase()} before ${ENTRY_LABELS[field].toLowerCase()}.`,
        })
      }
    }
  }

  if (entries.clockOut !== null && entries.lunchOut !== null && entries.lunchIn === null) {
    errors.push({
      field: "clockOut",
      message: "Register lunch in before clock out.",
    })
  }

  let previous: EntryField | null = null
  for (const field of ENTRY_FIELDS) {
    const time = times[field]
    if (time === undefined) continue
    if (previous !== null && time < (times[previous] as number)) {
      errors.push({
        field,
        message: `${ENTRY_LABELS[field]} can't be before ${ENTRY_LABELS[previous].toLowerCase()}.`,
      })
    }
    previous = field
  }

  return errors
}
