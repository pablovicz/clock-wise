import { useEffect, useState, type ReactNode } from "react"
import type { Theme } from "@/types/app-state"
import { useAppState } from "./app-state-context"
import { ResolvedThemeContext, type ResolvedTheme } from "./theme-context"

const DARK_QUERY = "(prefers-color-scheme: dark)"

function systemTheme(): ResolvedTheme {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light"
}

function resolve(theme: Theme, system: ResolvedTheme): ResolvedTheme {
  return theme === "system" ? system : theme
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { theme } = useAppState().state.settings
  const [system, setSystem] = useState<ResolvedTheme>(systemTheme)
  const resolved = resolve(theme, system)

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY)
    const onChange = () => setSystem(systemTheme())
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle("dark", resolved === "dark")
    root.style.colorScheme = resolved
  }, [resolved])

  return (
    <ResolvedThemeContext.Provider value={resolved}>{children}</ResolvedThemeContext.Provider>
  )
}
