import { describe, expect, it } from "vitest"
import { formatBalance, formatDuration } from "@/lib/time-format"
import { createWorkday, timeToIso } from "@/features/time-tracking/domain/workday"
import type { Workday } from "@/features/time-tracking/types"
import { DEFAULT_SETTINGS } from "@/types/app-state"
import {
  hourBankBalance,
  monthRange,
  summarizeDay,
  totalize,
  weekRange,
  workdaysBetween,
} from "./summary"

function day(date: string, times: [string, string, string, string | null]): Workday {
  const workday = createWorkday(date, DEFAULT_SETTINGS, new Date())
  const [clockIn, lunchOut, lunchIn, clockOut] = times.map((t) => (t ? timeToIso(date, t) : null))
  return { ...workday, entries: { clockIn, lunchOut, lunchIn, clockOut } }
}

const workdays: Record<string, Workday> = {
  "2026-11-30": day("2026-11-30", ["08:00", "12:00", "13:00", "18:00"]), // 09h00, +01h00
  "2026-12-09": day("2026-12-09", ["08:00", "12:00", "13:00", "18:20"]), // 09h20, +01h20
  "2026-12-10": day("2026-12-10", ["08:00", "12:00", "13:00", "17:00"]), // 08h00
  "2026-12-11": day("2026-12-11", ["08:00", "12:00", "13:00", null]), // incomplete: 04h00
  "2026-12-14": day("2026-12-14", ["08:00", "12:00", "13:00", null]), // today, running
}

const now = new Date(timeToIso("2026-12-14", "18:30") as string)

describe("history summary", () => {
  it("lists a month's workdays, most recent first", () => {
    const [start, end] = monthRange(now)
    expect(workdaysBetween(workdays, start, end).map((w) => w.date)).toEqual([
      "2026-12-14",
      "2026-12-11",
      "2026-12-10",
      "2026-12-09",
    ])
  })

  it("totals overtime for the month, counting today live", () => {
    const [start, end] = monthRange(now)
    const totals = totalize(workdaysBetween(workdays, start, end).map((w) => summarizeDay(w, now)))
    // 01h20 (Dec 9) + 01h30 (today, 08:00–12:00 + 13:00–18:30)
    expect(formatDuration(totals.overtimeMs)).toBe("02h50")
    expect(totals.days).toBe(4)
  })

  it("does not count an incomplete past day beyond its closed periods", () => {
    const summary = summarizeDay(workdays["2026-12-11"], now)
    expect(summary.metrics.isIncomplete).toBe(true)
    expect(formatDuration(summary.metrics.workedMs)).toBe("04h00")
  })

  it("totals the week starting on Monday", () => {
    const [start, end] = weekRange(new Date(timeToIso("2026-12-10", "12:00") as string))
    const dates = workdaysBetween(workdays, start, end).map((w) => w.date)
    expect(dates).toEqual(["2026-12-11", "2026-12-10", "2026-12-09"])
  })
})

describe("hourBankBalance", () => {
  const bank = (initialBalanceMinutes: number, initialBalanceDate: string | null = null) =>
    formatBalance(hourBankBalance(workdays, { initialBalanceMinutes, initialBalanceDate }, now))

  it("adds closed days in full and today's overtime so far", () => {
    // +01h00 (Nov 30) +01h20 (Dec 9) +00h00 (Dec 10) +01h30 (today); Dec 11 is incomplete.
    expect(bank(0)).toBe("+03h50")
  })

  it("starts from a negative initial balance", () => {
    expect(bank(-300)).toBe("-01h10")
  })

  it("skips days before the initial balance date", () => {
    expect(bank(60, "2026-12-01")).toBe("+03h50")
  })

  it("subtracts a short closed day", () => {
    const short = { "2026-12-10": day("2026-12-10", ["08:00", "12:00", "13:00", "16:00"]) }
    expect(
      formatBalance(hourBankBalance(short, { initialBalanceMinutes: 0, initialBalanceDate: null }, now)),
    ).toBe("-01h00")
  })

  it("does not dip while today is still under its hours", () => {
    const early = new Date(timeToIso("2026-12-14", "10:00") as string)
    const today = { "2026-12-14": workdays["2026-12-14"] }
    expect(
      formatBalance(hourBankBalance(today, { initialBalanceMinutes: 0, initialBalanceDate: null }, early)),
    ).toBe("00h00")
  })
})
