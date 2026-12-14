import { createDefaultState } from "@/infrastructure/storage/migrations"
import {
  createWorkday,
  hasAnyEntry,
  snapshotSettings,
  withEntry,
} from "@/features/time-tracking/domain/workday"
import type { EntryField } from "@/features/time-tracking/types"
import type { AppState, UserSettings } from "@/types/app-state"

export type AppStateAction =
  | { type: "settings/update"; settings: UserSettings; todayKey: string; now: Date }
  | { type: "entry/set"; dateKey: string; field: EntryField; value: string | null; now: Date }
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

    case "entry/set": {
      const existing =
        state.workdays[action.dateKey] ??
        createWorkday(action.dateKey, state.settings, action.now)
      const workday = withEntry(existing, action.field, action.value, action.now)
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
