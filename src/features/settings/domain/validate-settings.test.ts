import { describe, expect, it } from "vitest"
import { validateSettings } from "./validate-settings"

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
