import { describe, expect, it } from "vitest"
import { formatClock, formatCounter, formatDuration } from "@/lib/time-format"
import type { TimeEntries, WorkdaySettings } from "../types"
import { calculateWorkday, MINUTE_MS } from "./calculations"
import { EMPTY_ENTRIES, timeToIso } from "./workday"

const DAY = "2026-12-14"

function at(time: string): string {
  const iso = timeToIso(DAY, time)
  if (!iso) throw new Error(`bad time ${time}`)
  return iso
}

function now(time: string): Date {
  return new Date(at(time))
}

function entries(partial: Partial<Record<keyof TimeEntries, string>>): TimeEntries {
  return {
    ...EMPTY_ENTRIES,
    ...Object.fromEntries(Object.entries(partial).map(([k, v]) => [k, at(v)])),
  }
}

const settings: WorkdaySettings = {
  dailyWorkingMinutes: 480,
  maximumOvertimeMinutes: 120,
  overtimeGoalMinutes: 0,
}

const clock = (date: Date | null) => (date ? formatClock(date, "24h") : null)

describe("calculateWorkday — specification test cases", () => {
  it("TC01: regular workday totals 08h00 with no overtime", () => {
    const m = calculateWorkday(
      entries({ clockIn: "08:08", lunchOut: "12:30", lunchIn: "13:44", clockOut: "17:22" }),
      settings,
      now("20:00"),
    )
    expect(formatDuration(m.workedMs)).toBe("08h00")
    expect(formatDuration(m.overtimeMs)).toBe("00h00")
    expect(formatDuration(m.lunchMs)).toBe("01h14")
    expect(m.status).toBe("COMPLETED")
    expect(m.tone).toBe("gray")
  })

  it("TC02: forecasts regular, target and maximum clock out", () => {
    const m = calculateWorkday(
      entries({ clockIn: "08:08", lunchOut: "12:30", lunchIn: "13:44" }),
      { ...settings, overtimeGoalMinutes: 105 },
      now("15:00"),
    )
    expect(clock(m.expectedClockOut)).toBe("17:22")
    expect(clock(m.targetClockOut)).toBe("19:07")
    expect(clock(m.maximumClockOut)).toBe("19:22")
    expect(m.forecastIsProvisional).toBe(false)
  })

  it("TC03: reports overtime exceeding the limit", () => {
    const m = calculateWorkday(
      entries({ clockIn: "08:08", lunchOut: "12:30", lunchIn: "13:44", clockOut: "19:37" }),
      settings,
      now("20:00"),
    )
    expect(formatDuration(m.workedMs)).toBe("10h15")
    expect(formatDuration(m.overtimeMs)).toBe("02h15")
    expect(formatDuration(m.exceededOvertimeMs)).toBe("00h15")
    expect(m.remainingOvertimeMs).toBe(0)
  })
})

describe("calculateWorkday — statuses and live counting", () => {
  it("has not started without a clock in", () => {
    const m = calculateWorkday(EMPTY_ENTRIES, settings, now("09:00"))
    expect(m.status).toBe("NOT_STARTED")
    expect(m.workedMs).toBe(0)
    expect(m.expectedClockOut).toBeNull()
    expect(m.tone).toBe("gray")
  })

  it("counts up to now while working, to the second", () => {
    const m = calculateWorkday(
      entries({ clockIn: "08:00" }),
      settings,
      new Date(now("10:30").getTime() + 15_000),
    )
    expect(m.status).toBe("WORKING")
    expect(m.tone).toBe("blue")
    expect(formatCounter(m.workedMs)).toBe("02:30:15")
    expect(formatCounter(m.remainingRegularMs)).toBe("05:29:45")
  })

  it("pauses the counter during lunch and gives a provisional forecast", () => {
    const e = entries({ clockIn: "08:00", lunchOut: "12:00" })
    const at1300 = calculateWorkday(e, settings, now("13:00"))
    const at1330 = calculateWorkday(e, settings, now("13:30"))
    expect(at1300.status).toBe("ON_BREAK")
    expect(at1300.tone).toBe("gray")
    expect(at1300.workedMs).toBe(at1330.workedMs)
    expect(formatDuration(at1330.workedMs)).toBe("04h00")
    expect(formatDuration(at1330.lunchMs)).toBe("01h30")
    expect(at1330.forecastIsProvisional).toBe(true)
    expect(clock(at1330.expectedClockOut)).toBe("17:30")
  })

  it("gives a provisional forecast before lunch", () => {
    const m = calculateWorkday(entries({ clockIn: "08:00" }), settings, now("10:00"))
    expect(m.forecastIsProvisional).toBe(true)
    expect(clock(m.expectedClockOut)).toBe("16:00")
  })

  it("supports a workday without lunch break", () => {
    const m = calculateWorkday(
      entries({ clockIn: "09:00", clockOut: "17:30" }),
      settings,
      now("18:00"),
    )
    expect(m.status).toBe("COMPLETED")
    expect(formatDuration(m.workedMs)).toBe("08h30")
    expect(formatDuration(m.overtimeMs)).toBe("00h30")
    expect(m.lunchMs).toBe(0)
    expect(m.forecastIsProvisional).toBe(false)
    expect(clock(m.expectedClockOut)).toBe("17:00")
  })

  it("freezes the total after clock out", () => {
    const e = entries({ clockIn: "08:00", lunchOut: "12:00", lunchIn: "13:00", clockOut: "16:00" })
    const a = calculateWorkday(e, settings, now("16:30"))
    const b = calculateWorkday(e, settings, now("23:59"))
    expect(a.workedMs).toBe(b.workedMs)
    expect(formatDuration(a.workedMs)).toBe("07h00")
    expect(formatDuration(a.remainingRegularMs)).toBe("01h00")
    expect(a.overtimeMs).toBe(0)
  })

  it("moves through overtime, warning and limit reached", () => {
    const e = entries({ clockIn: "08:00", lunchOut: "12:00", lunchIn: "13:00" })
    const overtime = calculateWorkday(e, settings, now("18:00"))
    expect(overtime.status).toBe("OVERTIME")
    expect(overtime.tone).toBe("green")
    expect(formatDuration(overtime.overtimeMs)).toBe("01h00")
    expect(formatDuration(overtime.remainingOvertimeMs)).toBe("01h00")

    const warning = calculateWorkday(e, settings, now("18:45"))
    expect(warning.status).toBe("OVERTIME")
    expect(warning.tone).toBe("yellow")

    const limit = calculateWorkday(e, settings, now("19:00"))
    expect(limit.status).toBe("OVERTIME_LIMIT_REACHED")
    expect(limit.tone).toBe("red")

    const beyond = calculateWorkday(e, settings, now("19:20"))
    expect(beyond.status).toBe("OVERTIME_LIMIT_REACHED")
    expect(formatDuration(beyond.exceededOvertimeMs)).toBe("00h20")
  })

  it("reaches the limit at the regular end when no overtime is allowed", () => {
    const m = calculateWorkday(
      entries({ clockIn: "08:00" }),
      { ...settings, maximumOvertimeMinutes: 0 },
      now("16:00"),
    )
    expect(m.status).toBe("OVERTIME_LIMIT_REACHED")
  })

  it("does not count open periods for a past incomplete day", () => {
    const working = calculateWorkday(entries({ clockIn: "08:00" }), settings, null)
    expect(working.isIncomplete).toBe(true)
    expect(working.workedMs).toBe(0)

    const afterLunch = calculateWorkday(
      entries({ clockIn: "08:00", lunchOut: "12:00", lunchIn: "13:00" }),
      settings,
      null,
    )
    expect(afterLunch.isIncomplete).toBe(true)
    expect(formatDuration(afterLunch.workedMs)).toBe("04h00")
  })

  it("is deterministic and recalculates after a retroactive edit", () => {
    const e = entries({ clockIn: "08:00", lunchOut: "12:00", lunchIn: "13:00" })
    const before = calculateWorkday(e, settings, now("15:00"))
    expect(calculateWorkday(e, settings, now("15:00"))).toEqual(before)

    const edited = calculateWorkday({ ...e, clockIn: at("07:30") }, settings, now("15:00"))
    expect(edited.workedMs - before.workedMs).toBe(30 * MINUTE_MS)
  })

  it("never yields negative durations when now is before an entry", () => {
    const m = calculateWorkday(entries({ clockIn: "10:00" }), settings, now("09:00"))
    expect(m.workedMs).toBe(0)
  })
})

describe("planned entries", () => {
  const plannedDay = entries({ clockIn: "08:00", lunchOut: "12:00", lunchIn: "13:30", clockOut: "17:30" })

  it("does not count entries later than now", () => {
    const m = calculateWorkday(plannedDay, settings, now("10:00"))
    expect(m.status).toBe("WORKING")
    expect(formatDuration(m.workedMs)).toBe("02h00")
    expect(m.lunchMs).toBe(0)
  })

  it("forecasts with the planned lunch length", () => {
    const m = calculateWorkday(plannedDay, settings, now("10:00"))
    expect(formatClock(m.expectedClockOut as Date, "24h")).toBe("17:30")
    expect(m.forecastIsProvisional).toBe(false)
  })

  it("shows the planned clock-out and its day balance", () => {
    const m = calculateWorkday(plannedDay, settings, now("10:00"))
    expect(formatClock(m.plannedClockOut as Date, "24h")).toBe("17:30")
    expect(formatDuration(m.plannedWorkedMs as number)).toBe("08h00")
  })

  it("is on break between a past lunch out and a planned lunch in", () => {
    const m = calculateWorkday(plannedDay, settings, now("12:30"))
    expect(m.status).toBe("ON_BREAK")
    expect(formatDuration(m.lunchMs)).toBe("00h30")
  })

  it("completes the day once the planned clock-out has passed", () => {
    const m = calculateWorkday(plannedDay, settings, now("18:00"))
    expect(m.status).toBe("COMPLETED")
    expect(m.plannedClockOut).toBeNull()
    expect(formatDuration(m.workedMs)).toBe("08h00")
  })

  it("has not started before a planned clock-in", () => {
    const m = calculateWorkday(plannedDay, settings, now("07:00"))
    expect(m.status).toBe("NOT_STARTED")
    expect(m.workedMs).toBe(0)
  })
})
