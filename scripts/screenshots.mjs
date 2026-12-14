// Generates the README screenshots in docs/images with sample data and a
// fixed clock, so every run produces the same pictures.
//
//   npm run build && npm run screenshots
import { mkdir } from "node:fs/promises"
import { chromium } from "playwright"
import { preview } from "vite"

const OUT = "docs/images"
const TIMEZONE = "America/Sao_Paulo"
const TODAY = "2026-12-14"

/** [clockIn, lunchOut, lunchIn, clockOut] per past day, local times. */
const PAST_DAYS = {
  "2026-12-01": ["08:00", "12:00", "13:00", "18:30"],
  "2026-12-02": ["08:10", "12:00", "13:00", "17:40"],
  "2026-12-03": ["08:00", "12:00", "13:15", "18:00"],
  "2026-12-04": ["09:00", null, null, "15:00"],
  "2026-12-07": ["08:00", "12:00", "13:00", "19:15"],
  "2026-12-08": ["08:15", "12:30", "13:30", null],
  "2026-12-09": ["07:50", "12:00", "13:00", "18:10"],
  "2026-12-10": ["08:05", "12:10", "13:10", "17:05"],
  "2026-12-11": ["08:00", "12:00", "13:00", "17:30"],
}

const SCENARIOS = {
  overtime: { time: "18:34:34", today: ["08:08", "12:30", "13:44", null] },
  lunch: { time: "13:05:12", today: ["08:08", "12:30", null, null] },
  exceeded: { time: "19:41:08", today: ["08:08", "12:30", "13:44", null] },
}

/** Runs in the page, so `new Date(y, m, d, h, mi)` uses the browser's time zone. */
function seed({ days, theme }) {
  if (localStorage.getItem("clockwise:state:v1")) return
  const settings = { dailyWorkingMinutes: 480, maximumOvertimeMinutes: 120, overtimeGoalMinutes: 105 }
  const iso = (date, time) => {
    if (!time) return null
    const [y, m, d] = date.split("-").map(Number)
    const [h, mi] = time.split(":").map(Number)
    return new Date(y, m - 1, d, h, mi).toISOString()
  }
  const workdays = {}
  for (const [date, [clockIn, lunchOut, lunchIn, clockOut]] of Object.entries(days)) {
    const stamp = iso(date, clockIn)
    workdays[date] = {
      id: `sample-${date}`,
      date,
      entries: {
        clockIn: iso(date, clockIn),
        lunchOut: iso(date, lunchOut),
        lunchIn: iso(date, lunchIn),
        clockOut: iso(date, clockOut),
      },
      settings,
      createdAt: stamp,
      updatedAt: stamp,
    }
  }
  localStorage.setItem(
    "clockwise:state:v1",
    JSON.stringify({ version: 1, settings: { ...settings, theme, timeFormat: "24h" }, workdays }),
  )
}

const server = await preview({ preview: { port: 4320, strictPort: true }, logLevel: "warn" })
const baseUrl = "http://localhost:4320/"
const browser = await chromium.launch()
await mkdir(OUT, { recursive: true })

async function shoot(name, { scenario = "overtime", theme = "light", viewport = { width: 1280, height: 900 }, hash = "", fullPage = true, action } = {}) {
  const { time, today } = SCENARIOS[scenario]
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    timezoneId: TIMEZONE,
    locale: "en-US",
    colorScheme: theme,
  })
  const page = await context.newPage()
  await page.clock.setFixedTime(new Date(`${TODAY}T${time}-03:00`))
  await page.addInitScript(seed, { days: { ...PAST_DAYS, [TODAY]: today }, theme })
  await page.goto(baseUrl + hash)
  await page.evaluate(() => document.fonts.ready)
  await page.getByText(hash ? "Total overtime" : "Working time").first().waitFor()
  if (action) await action(page)
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage, animations: "disabled" })
  await context.close()
  console.log(`✓ ${OUT}/${name}.png`)
}

try {
  await shoot("dashboard")
  await shoot("dashboard-dark", { theme: "dark" })
  await shoot("lunch-break", { scenario: "lunch", viewport: { width: 1280, height: 560 }, fullPage: false })
  await shoot("limit-exceeded", { scenario: "exceeded", viewport: { width: 1280, height: 560 }, fullPage: false })
  await shoot("mobile", { viewport: { width: 390, height: 844 } })
  await shoot("history", { hash: "#/history", viewport: { width: 1280, height: 860 } })
  await shoot("settings", {
    viewport: { width: 1280, height: 900 },
    fullPage: false,
    action: async (page) => {
      await page.getByRole("button", { name: "Settings" }).click()
      await page.getByRole("dialog").waitFor()
    },
  })
} finally {
  await browser.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
