import { beforeEach, describe, expect, it, vi } from "vitest"
import { createWorkday, timeToIso, withEntries } from "@/features/time-tracking/domain/workday"
import { DEFAULT_SETTINGS } from "@/types/app-state"
import { loadState, saveState, STORAGE_KEY } from "./local-storage"
import { createDefaultState, migrateState } from "./migrations"

function sampleState() {
  const state = createDefaultState()
  const now = new Date(timeToIso("2026-12-14", "09:00") as string)
  const workday = withEntries(
    createWorkday("2026-12-14", DEFAULT_SETTINGS, now),
    { clockIn: timeToIso("2026-12-14", "08:08") },
    now,
  )
  state.workdays[workday.date] = workday
  return state
}

describe("local storage persistence", () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it("starts from defaults when nothing is stored", () => {
    expect(loadState()).toEqual({ state: createDefaultState(), issue: null })
  })

  it("survives a reload", () => {
    const state = sampleState()
    expect(saveState(state)).toBe(true)
    expect(loadState()).toEqual({ state, issue: null })
  })

  it("persists under the versioned key", () => {
    saveState(createDefaultState())
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) as string)).toMatchObject({
      version: 1,
      settings: { dailyWorkingMinutes: 480, maximumOvertimeMinutes: 120, theme: "system" },
      workdays: {},
    })
  })

  it("recovers from corrupted data and keeps a copy", () => {
    window.localStorage.setItem(STORAGE_KEY, "{not json")
    const result = loadState()
    expect(result.issue).toBe("corrupted")
    expect(result.state).toEqual(createDefaultState())
    const backups = Object.keys(window.localStorage).filter((key) => key.startsWith("clockwise:corrupted:"))
    expect(backups).toHaveLength(1)
  })

  it("rejects structurally invalid data", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, settings: { ...DEFAULT_SETTINGS, dailyWorkingMinutes: 0 }, workdays: {} }),
    )
    expect(loadState().issue).toBe("corrupted")
  })

  it("reports unavailable storage", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("SecurityError")
    })
    expect(loadState().issue).toBe("unavailable")
    expect(saveState(createDefaultState())).toBe(false)
  })
})

describe("migrateState", () => {
  it("fills settings added after the first release with defaults", () => {
    const { timeFormat: _omit, ...legacySettings } = DEFAULT_SETTINGS
    void _omit
    const state = migrateState({ version: 1, settings: legacySettings, workdays: {} })
    expect(state.settings.timeFormat).toBe("24h")
  })

  it("fills the default times and the hour bank for older data", () => {
    const { defaultTimes: _times, initialBalanceMinutes: _balance, initialBalanceDate: _date, ...legacy } =
      DEFAULT_SETTINGS
    void [_times, _balance, _date]
    const state = migrateState({ version: 1, settings: legacy, workdays: {} })
    expect(state.settings.defaultTimes).toEqual(DEFAULT_SETTINGS.defaultTimes)
    expect(state.settings.initialBalanceMinutes).toBe(0)
    expect(state.settings.initialBalanceDate).toBeNull()
  })

  it("keeps a negative initial balance and rejects default times out of order", () => {
    const settings = { ...DEFAULT_SETTINGS, initialBalanceMinutes: -150, initialBalanceDate: "2026-12-01" }
    expect(migrateState({ version: 1, settings, workdays: {} }).settings.initialBalanceMinutes).toBe(-150)
    const unordered = { ...DEFAULT_SETTINGS, defaultTimes: { ...DEFAULT_SETTINGS.defaultTimes, lunchOut: "07:00" } }
    expect(() => migrateState({ version: 1, settings: unordered, workdays: {} })).toThrow()
  })

  it("rejects unknown and future versions", () => {
    expect(() => migrateState({ settings: DEFAULT_SETTINGS, workdays: {} })).toThrow()
    expect(() => migrateState({ version: 99, settings: DEFAULT_SETTINGS, workdays: {} })).toThrow()
    expect(() => migrateState([])).toThrow()
  })

  it("rejects a workday stored under the wrong date", () => {
    const state = sampleState()
    const workday = state.workdays["2026-12-14"]
    expect(() =>
      migrateState({ ...state, workdays: { "2026-12-15": workday } }),
    ).toThrow()
  })
})
