import { currentMinuteIso } from "../domain/workday"
import { useWorkday } from "../hooks/use-workday"
import { ENTRY_FIELDS } from "../types"
import type { TimeFormat } from "@/types/app-state"
import { TimeEntryCard } from "./time-entry-card"

interface TimeEntryFormProps {
  dateKey: string
  timeFormat: TimeFormat
  /** The current time, when the day is today: enables the "Now" buttons. */
  now: Date | null
}

export function TimeEntryForm({ dateKey, timeFormat, now }: TimeEntryFormProps) {
  const { entries, setEntry, canSetEntry } = useWorkday(dateKey)
  const nowValue = now ? currentMinuteIso(now) : null

  return (
    <ul className="divide-y">
      {ENTRY_FIELDS.map((field) => (
        <TimeEntryCard
          key={field}
          field={field}
          dateKey={dateKey}
          value={entries[field]}
          timeFormat={timeFormat}
          nowValue={nowValue}
          canSetNow={nowValue !== null && canSetEntry(field, nowValue)}
          onSet={(value) => setEntry(field, value)}
        />
      ))}
    </ul>
  )
}
