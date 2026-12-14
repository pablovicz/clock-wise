import { DEFAULT_SETTINGS, type AppState } from "@/types/app-state"
import { parseAppState, StateValidationError } from "./schema"

export const CURRENT_VERSION = 1

/**
 * `MIGRATIONS[n]` turns a version `n` state into a version `n + 1` state.
 * Add an entry here (and bump CURRENT_VERSION) whenever the schema changes.
 */
const MIGRATIONS: Record<number, (state: Record<string, unknown>) => Record<string, unknown>> =
  {}

export function createDefaultState(): AppState {
  return { version: CURRENT_VERSION, settings: { ...DEFAULT_SETTINGS }, workdays: {} }
}

/** Upgrades any known version of the persisted state, then validates it. */
export function migrateState(raw: unknown): AppState {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new StateValidationError("The file is not a Clockwise backup.")
  }
  let state = raw as Record<string, unknown>
  let version = state.version

  if (typeof version !== "number" || !Number.isInteger(version) || version < 1) {
    throw new StateValidationError("The data has no valid schema version.")
  }
  if (version > CURRENT_VERSION) {
    throw new StateValidationError(
      `The data was written by a newer version of Clockwise (schema v${version}).`,
    )
  }

  while (version < CURRENT_VERSION) {
    const migrate = MIGRATIONS[version]
    if (!migrate) {
      throw new StateValidationError(`No migration from schema v${version}.`)
    }
    state = migrate(state)
    version += 1
    state.version = version
  }

  return parseAppState(state, CURRENT_VERSION)
}
