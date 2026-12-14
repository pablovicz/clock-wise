import { useEffect, useState } from "react"

/**
 * The current time, refreshed every `intervalMs`, aligned to the interval
 * boundary. Values are read from the clock, never incremented, so they stay
 * exact after the tab is suspended; the tab also resyncs when it becomes
 * visible again.
 */
export function useNow(intervalMs = 1000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timeout: number | undefined
    const tick = () => setNow(new Date())

    const schedule = () => {
      timeout = window.setTimeout(() => {
        tick()
        schedule()
      }, intervalMs - (Date.now() % intervalMs))
    }

    const onVisible = () => {
      if (document.visibilityState === "visible") tick()
    }

    schedule()
    document.addEventListener("visibilitychange", onVisible)
    window.addEventListener("focus", onVisible)
    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener("visibilitychange", onVisible)
      window.removeEventListener("focus", onVisible)
    }
  }, [intervalMs])

  return now
}
