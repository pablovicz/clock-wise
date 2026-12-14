import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react"
import { toast } from "sonner"
import {
  clearStoredState,
  deserializeState,
  loadState,
  saveState,
  serializeState,
  STORAGE_KEY,
  type StorageIssue,
} from "@/infrastructure/storage/local-storage"
import { toDateKey } from "@/features/time-tracking/domain/workday"
import { AppStateContext, type AppStateContextValue } from "./app-state-context"
import { appStateReducer } from "./app-state-reducer"

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadState)
  const [state, dispatch] = useReducer(appStateReducer, initial.state)
  const [storageIssue, setStorageIssue] = useState<StorageIssue | null>(initial.issue)
  const lastSerialized = useRef<string | null>(null)

  // Persist on change only: the state never changes on the per-second tick.
  useEffect(() => {
    if (initial.issue === "unavailable") return
    const serialized = serializeState(state)
    if (serialized === lastSerialized.current) return
    lastSerialized.current = serialized
    if (!saveState(state)) {
      setStorageIssue("write-failed")
    }
  }, [state, initial.issue])

  // Keep several open tabs in step.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY || event.newValue === null) return
      try {
        const next = deserializeState(event.newValue)
        lastSerialized.current = event.newValue
        dispatch({ type: "state/replace", state: next })
      } catch {
        // Another tab wrote something unreadable: keep the current state.
      }
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      storageIssue,
      dismissStorageIssue: () => setStorageIssue(null),
      actions: {
        updateSettings: (settings) => {
          const now = new Date()
          dispatch({ type: "settings/update", settings, todayKey: toDateKey(now), now })
        },
        setEntry: (dateKey, field, value) =>
          dispatch({ type: "entry/set", dateKey, field, value, now: new Date() }),
        deleteWorkday: (dateKey) => dispatch({ type: "workday/delete", dateKey }),
        replaceState: (next) => dispatch({ type: "state/replace", state: next }),
        resetState: () => {
          clearStoredState()
          lastSerialized.current = null
          dispatch({ type: "state/reset" })
          toast.success("All local data was cleared.")
        },
      },
    }),
    [state, storageIssue],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}
