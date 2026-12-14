import { createContext, useContext } from "react"

export type ResolvedTheme = "light" | "dark"

export const ResolvedThemeContext = createContext<ResolvedTheme>("light")

export function useResolvedTheme(): ResolvedTheme {
  return useContext(ResolvedThemeContext)
}
