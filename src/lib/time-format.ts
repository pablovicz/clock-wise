import { format } from "date-fns"
import type { TimeFormat } from "@/types/app-state"

const pad = (value: number) => String(value).padStart(2, "0")

/** `HH:MM:SS`, floored to the second. */
export function formatCounter(ms: number): string {
  const totalSeconds = Math.floor(Math.max(0, ms) / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

/** `09h12`, floored to the minute. */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.floor(Math.max(0, ms) / 60_000)
  return formatMinutes(totalMinutes)
}

export function formatMinutes(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${pad(hours)}h${pad(minutes)}`
}

/** `+01h45` for a positive duration, `00h00` otherwise. */
export function formatSignedDuration(ms: number): string {
  const text = formatDuration(ms)
  return ms >= 60_000 ? `+${text}` : text
}

/** `+05h30` above zero, `-02h15` below, `00h00` within a minute of zero. */
export function formatBalance(ms: number): string {
  const minutes = Math.floor(Math.abs(ms) / 60_000)
  if (minutes === 0) return formatMinutes(0)
  return `${ms > 0 ? "+" : "-"}${formatMinutes(minutes)}`
}

export function formatClock(date: Date, timeFormat: TimeFormat): string {
  return format(date, timeFormat === "12h" ? "h:mm a" : "HH:mm")
}
