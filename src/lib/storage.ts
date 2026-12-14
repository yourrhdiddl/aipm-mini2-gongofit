import type { SavedVersion } from '../types'

export const TRIAL_KEY = 'gongofit.trial.v1'
export const VERSIONS_KEY = 'gongofit.versions.v1'

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export function getStorage(): StorageLike | null {
  try {
    const s = window.localStorage
    const probe = '__gongofit_probe__'
    s.setItem(probe, '1')
    s.removeItem(probe)
    return s
  } catch {
    return null
  }
}

export interface TrialState {
  used: boolean
  usedAt?: string
}

export function readTrial(storage: StorageLike | null = getStorage()): TrialState {
  try {
    const raw = storage?.getItem(TRIAL_KEY)
    if (!raw) return { used: false }
    const p = JSON.parse(raw) as TrialState
    return { used: p.used === true, usedAt: p.usedAt }
  } catch {
    return { used: false }
  }
}

export function markTrialUsed(storage: StorageLike | null = getStorage(), now = new Date()): void {
  try {
    if (readTrial(storage).used) return
    storage?.setItem(TRIAL_KEY, JSON.stringify({ used: true, usedAt: now.toISOString() }))
  } catch {
    /* 저장 실패해도 체험 흐름은 계속한다 */
  }
}

export function resetTrial(storage: StorageLike | null = getStorage()): void {
  try {
    storage?.removeItem(TRIAL_KEY)
  } catch {
    /* ignore */
  }
}

export type LoadResult = { ok: true; versions: SavedVersion[] } | { ok: false; versions: [] }

export function loadVersions(storage: StorageLike | null = getStorage()): LoadResult {
  if (!storage) return { ok: false, versions: [] }
  try {
    const raw = storage.getItem(VERSIONS_KEY)
    if (!raw) return { ok: true, versions: [] }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { ok: false, versions: [] }
    return { ok: true, versions: parsed as SavedVersion[] }
  } catch {
    return { ok: false, versions: [] }
  }
}

export function saveVersion(version: SavedVersion, storage: StorageLike | null = getStorage()): boolean {
  if (!storage) return false
  try {
    const cur = loadVersions(storage)
    if (!cur.ok) return false
    storage.setItem(VERSIONS_KEY, JSON.stringify([...cur.versions, version]))
    return true
  } catch {
    return false
  }
}

export function deleteVersion(id: string, storage: StorageLike | null = getStorage()): boolean {
  if (!storage) return false
  try {
    const cur = loadVersions(storage)
    if (!cur.ok) return false
    storage.setItem(VERSIONS_KEY, JSON.stringify(cur.versions.filter((v) => v.id !== id)))
    return true
  } catch {
    return false
  }
}

/** P-04: [오류 체험]으로 실패하는 시도는 체험을 소진하지 않으므로, 오류 체험 중에는 소진 검사를 건너뛴다. */
export function isTrialBlocked(errorMode: boolean, storage: StorageLike | null = getStorage()): boolean {
  return !errorMode && readTrial(storage).used
}
