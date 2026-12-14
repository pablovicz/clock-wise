import { act, cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest"
import { STORAGE_KEY } from "@/infrastructure/storage/local-storage"
import { App } from "./App"

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

beforeEach(() => {
  window.localStorage.clear()
  window.location.hash = ""
})
afterEach(cleanup)

describe("App (smoke)", () => {
  it("renders the dashboard and records a clock in that survives a reload", async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    expect(screen.getByText("Working time")).toBeTruthy()
    expect(screen.getByText("Not clocked in yet")).toBeTruthy()

    const nowButtons = screen.getAllByRole("button", { name: /now/i })
    await user.click(nowButtons[0])

    expect(screen.getByText("Regular shift in progress")).toBeTruthy()
    const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) as string)
    const [workday] = Object.values(stored.workdays) as { entries: { clockIn: string } }[]
    expect(workday.entries.clockIn).toBeTypeOf("string")

    unmount()
    render(<App />)
    expect(screen.getByText("Regular shift in progress")).toBeTruthy()
  })

  it("renders the history page", async () => {
    window.location.hash = "#/history"
    await act(async () => {
      render(<App />)
    })
    expect(screen.getByText("Total overtime")).toBeTruthy()
    expect(screen.getByText(/No workdays recorded/)).toBeTruthy()
  })
})
