import { emptySave, migrateSave, type SaveFile } from '../game/save/schema'

export const SAVE_KEY = 'unfold.save.v1'

export function readSave(): SaveFile {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return emptySave()
    return migrateSave(JSON.parse(raw) as unknown)
  } catch {
    return emptySave()
  }
}

export function writeSave(save: SaveFile): void {
  const next: SaveFile = {
    ...save,
    updatedAt: new Date().toISOString(),
  }
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(next))
  } catch {
    // Quota / private mode — ignore for MVP
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY)
  } catch {
    // ignore
  }
}
