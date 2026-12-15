import { createDefaultState } from "@/infrastructure/storage/migrations"
import {
  createWorkday,
  hasAnyEntry,
  snapshotSettings,
  withEntries,
} from "@/features/time-tracking/domain/workday"
import type { TimeEntries } from "@/features/time-tracking/types"
import type { AppState, UserSettings } from "@/types/app-state"

export type AppStateAction =
  | { type: "settings/update"; settings: UserSettings; todayKey: string; now: Date }
  | { type: "entries/set"; dateKey: string; changes: Partial<TimeEntries>; now: Date }
  | { type: "workday/delete"; dateKey: string }
  | { type: "state/replace"; state: AppState }
  | { type: "state/reset" }

export function appStateReducer(state: AppState, action: AppStateAction): AppState {
  switch (action.type) {
    case "settings/update": {
      // Today's workday follows the new settings; past workdays keep their copy.
      const today = state.workdays[action.todayKey]
      return {
        ...state,
        settings: action.settings,
        workdays: today
          ? {
              ...state.workdays,
              [action.todayKey]: {
                ...today,
                settings: snapshotSettings(action.settings),
                updatedAt: action.now.toISOString(),
              },
            }
          : state.workdays,
      }
    }

    case "entries/set": {
      const existing =
        state.workdays[action.dateKey] ??
        createWorkday(action.dateKey, state.settings, action.now)
      const workday = withEntries(existing, action.changes, action.now)
      const workdays = { ...state.workdays }
      if (hasAnyEntry(workday.entries)) workdays[action.dateKey] = workday
      else delete workdays[action.dateKey]
      return { ...state, workdays }
    }

    case "workday/delete": {
      if (!(action.dateKey in state.workdays)) return state
      const workdays = { ...state.workdays }
      delete workdays[action.dateKey]
      return { ...state, workdays }
    }

    case "state/replace":
      return action.state

    case "state/reset":
      return createDefaultState()
  }
}
