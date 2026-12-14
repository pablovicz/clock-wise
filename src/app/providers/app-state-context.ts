import { createContext, useContext } from "react"
import type { StorageIssue } from "@/infrastructure/storage/local-storage"
import type { EntryField } from "@/features/time-tracking/types"
import type { AppState, UserSettings } from "@/types/app-state"

export interface AppStateActions {
  updateSettings: (settings: UserSettings) => void
  setEntry: (dateKey: string, field: EntryField, value: string | null) => void
  deleteWorkday: (dateKey: string) => void
  replaceState: (state: AppState) => void
  resetState: () => void
}

export interface AppStateContextValue {
  state: AppState
  storageIssue: StorageIssue | null
  dismissStorageIssue: () => void
  actions: AppStateActions
}

export const AppStateContext = createContext<AppStateContextValue | null>(null)

export function useAppState(): AppStateContextValue {
  const value = useContext(AppStateContext)
  if (!value) throw new Error("useAppState must be used inside <AppStateProvider>.")
  return value
}
