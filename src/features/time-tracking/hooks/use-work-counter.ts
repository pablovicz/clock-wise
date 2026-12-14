import { useMemo } from "react"
import { useNow } from "@/hooks/use-now"
import { calculateWorkday } from "../domain/calculations"
import type { TimeEntries, WorkdayMetrics, WorkdaySettings } from "../types"

/** The clock driving the live counter: one tick per second. */
export function useCounterClock(): Date {
  return useNow(1000)
}

/**
 * Live metrics for the current day. They are derived from the recorded
 * timestamps and the clock on every tick; nothing is incremented or stored.
 */
export function useWorkCounter(
  entries: TimeEntries,
  settings: WorkdaySettings,
  now: Date,
): WorkdayMetrics {
  return useMemo(() => calculateWorkday(entries, settings, now), [entries, settings, now])
}
