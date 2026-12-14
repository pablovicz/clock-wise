import type { AppState } from "@/types/app-state"
import { createDefaultState, migrateState } from "./migrations"

export const STORAGE_KEY = "overclock:state:v1"
const CORRUPTED_KEY_PREFIX = "overclock:corrupted:"

export type StorageIssue = "unavailable" | "corrupted" | "write-failed"

export interface LoadResult {
  state: AppState
  issue: StorageIssue | null
}

function getStorage(): Storage | null {
  try {
    const storage = window.localStorage
    const probe = "overclock:probe"
    storage.setItem(probe, probe)
    storage.removeItem(probe)
    return storage
  } catch {
    return null
  }
}

/** Reads and migrates a serialized state. Throws if it is not valid. */
export function deserializeState(serialized: string): AppState {
  return migrateState(JSON.parse(serialized))
}

export function serializeState(state: AppState): string {
  return JSON.stringify(state)
}

/**
 * Loads the persisted state. Never throws: when storage is unavailable or the
 * data is corrupted it returns a default state and reports the issue. Corrupted
 * data is kept under a separate key so it is not lost.
 */
export function loadState(): LoadResult {
  const storage = getStorage()
  if (!storage) return { state: createDefaultState(), issue: "unavailable" }

  const serialized = storage.getItem(STORAGE_KEY)
  if (serialized === null) return { state: createDefaultState(), issue: null }

  try {
    return { state: deserializeState(serialized), issue: null }
  } catch {
    try {
      storage.setItem(`${CORRUPTED_KEY_PREFIX}${new Date().toISOString()}`, serialized)
    } catch {
      // Not enough space to keep a copy: nothing else to do.
    }
    return { state: createDefaultState(), issue: "corrupted" }
  }
}

export function saveState(state: AppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, serializeState(state))
    return true
  } catch {
    return false
  }
}

export function clearStoredState(): void {
  try {
    const storage = window.localStorage
    for (const key of Object.keys(storage)) {
      if (key.startsWith("overclock:")) storage.removeItem(key)
    }
  } catch {
    // Storage unavailable: nothing was stored.
  }
}
