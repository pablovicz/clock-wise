import { describe, expect, it } from "vitest"
import { DEFAULT_SETTINGS } from "@/types/app-state"
import { validateDefaultTimes, validateSettings, validateUserSettings } from "./validate-settings"

const base = { dailyWorkingMinutes: 480, maximumOvertimeMinutes: 120, overtimeGoalMinutes: 105 }

describe("validateSettings", () => {
  it("accepts the defaults", () => {
    expect(validateSettings(base)).toEqual({})
  })

  it("rejects a zero working day", () => {
    expect(validateSettings({ ...base, dailyWorkingMinutes: 0 })).toHaveProperty("dailyWorkingMinutes")
  })

  it("rejects a goal above the limit", () => {
    expect(validateSettings({ ...base, overtimeGoalMinutes: 121 })).toHaveProperty("overtimeGoalMinutes")
  })

  it("rejects negative and fractional values", () => {
    expect(validateSettings({ ...base, maximumOvertimeMinutes: -1 })).toHaveProperty("maximumOvertimeMinutes")
    expect(validateSettings({ ...base, dailyWorkingMinutes: 480.5 })).toHaveProperty("dailyWorkingMinutes")
  })

  it("rejects more than 24 hours in a day", () => {
    expect(
      validateSettings({ dailyWorkingMinutes: 1400, maximumOvertimeMinutes: 60, overtimeGoalMinutes: 0 }),
    ).toHaveProperty("maximumOvertimeMinutes")
  })
})

describe("validateDefaultTimes", () => {
  const times = DEFAULT_SETTINGS.defaultTimes

  it("accepts the defaults, a day without lunch and no defaults at all", () => {
    expect(validateDefaultTimes(times)).toBeNull()
    expect(validateDefaultTimes({ ...times, lunchOut: null, lunchIn: null })).toBeNull()
    expect(validateDefaultTimes({ clockIn: null, lunchOut: null, lunchIn: null, clockOut: null })).toBeNull()
  })

  it("rejects times out of order, half a lunch and invalid times", () => {
    expect(validateDefaultTimes({ ...times, lunchIn: "11:00" })).not.toBeNull()
    expect(validateDefaultTimes({ ...times, lunchIn: null })).not.toBeNull()
    expect(validateDefaultTimes({ ...times, clockIn: "8:00" })).not.toBeNull()
  })
})

describe("validateUserSettings", () => {
  it("accepts negative initial balances within the limit", () => {
    expect(validateUserSettings({ ...DEFAULT_SETTINGS, initialBalanceMinutes: -600 })).toEqual({})
    expect(
      validateUserSettings({ ...DEFAULT_SETTINGS, initialBalanceMinutes: 10_000 * 60 }),
    ).toHaveProperty("initialBalanceMinutes")
  })
})
