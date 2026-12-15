import { CalendarClockIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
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
  const { entries, defaultTimes, setEntry, canSetEntry, fillDefaults } = useWorkday(dateKey)
  const nowValue = now ? currentMinuteIso(now) : null

  return (
    <div className="space-y-2">
      <ul className="divide-y">
        {ENTRY_FIELDS.map((field) => {
          const value = entries[field]
          return (
            <TimeEntryCard
              key={field}
              field={field}
              dateKey={dateKey}
              value={value}
              planned={now !== null && value !== null && Date.parse(value) > now.getTime()}
              defaultTime={defaultTimes[field]}
              timeFormat={timeFormat}
              nowValue={nowValue}
              canSetNow={nowValue !== null && value !== nowValue && canSetEntry(field, nowValue)}
              onSet={(next) => setEntry(field, next)}
            />
          )
        })}
      </ul>
      {fillDefaults && (
        <Button variant="outline" size="sm" className="w-full" onClick={fillDefaults}>
          <CalendarClockIcon data-icon="inline-start" />
          Fill in default times
        </Button>
      )}
    </div>
  )
}
