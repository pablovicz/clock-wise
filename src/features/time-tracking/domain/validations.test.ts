import { describe, expect, it } from "vitest"
import type { TimeEntries } from "../types"
import { validateEntries } from "./validations"
import { EMPTY_ENTRIES, isValidTimeString, timeToIso } from "./workday"

const DAY = "2026-12-14"
const at = (time: string) => timeToIso(DAY, time) as string
const entries = (partial: Partial<TimeEntries>): TimeEntries => ({ ...EMPTY_ENTRIES, ...partial })
const fields = (e: TimeEntries, now?: Date) =>
  validateEntries(e, { dateKey: DAY, now }).map((error) => error.field)

describe("validateEntries", () => {
  it("accepts a complete ordered day and partial days", () => {
    expect(
      fields(entries({ clockIn: at("08:08"), lunchOut: at("12:30"), lunchIn: at("13:44"), clockOut: at("17:22") })),
    ).toEqual([])
    expect(fields(entries({ clockIn: at("08:00") }))).toEqual([])
    expect(fields(entries({ clockIn: at("08:00"), lunchOut: at("12:00") }))).toEqual([])
  })

  it("accepts a day closed without lunch break", () => {
    expect(fields(entries({ clockIn: at("08:00"), clockOut: at("16:00") }))).toEqual([])
  })

  it("rejects lunch in before lunch out", () => {
    expect(
      fields(entries({ clockIn: at("08:00"), lunchOut: at("12:00"), lunchIn: at("11:00") })),
    ).toEqual(["lunchIn"])
  })

  it("rejects clock out before clock in", () => {
    expect(fields(entries({ clockIn: at("08:00"), clockOut: at("07:00") }))).toEqual(["clockOut"])
  })

  it("rejects entries without their prerequisite", () => {
    expect(fields(entries({ lunchOut: at("12:00") }))).toContain("lunchOut")
    expect(fields(entries({ clockIn: at("08:00"), lunchIn: at("13:00") }))).toContain("lunchIn")
    expect(fields(entries({ clockOut: at("17:00") }))).toContain("clockOut")
    expect(
      fields(entries({ clockIn: at("08:00"), lunchOut: at("12:00"), clockOut: at("17:00") })),
    ).toEqual(["clockOut"])
  })

  it("rejects invalid timestamps, other days and future times", () => {
    expect(fields(entries({ clockIn: "not a date" }))).toEqual(["clockIn"])
    expect(fields(entries({ clockIn: timeToIso("2026-12-13", "08:00") }))).toEqual(["clockIn"])
    expect(fields(entries({ clockIn: at("10:00") }), new Date(at("09:00")))).toEqual(["clockIn"])
  })
})

describe("isValidTimeString", () => {
  it("accepts HH:mm only", () => {
    expect(isValidTimeString("08:08")).toBe(true)
    expect(isValidTimeString("23:59")).toBe(true)
    expect(isValidTimeString("24:00")).toBe(false)
    expect(isValidTimeString("8:08")).toBe(false)
    expect(isValidTimeString("12:60")).toBe(false)
  })
})
