import type { EdgeId, PuzzleId } from '../types'

export const SAVE_VERSION = 1 as const

export type SaveFileV1 = {
  v: typeof SAVE_VERSION
  updatedAt: string
  progress: {
    completed: PuzzleId[]
    unlocked: PuzzleId[]
    bestMoves?: Record<PuzzleId, number>
  }
  settings: {
    reducedMotion: boolean
    sfx: boolean
    onboardingDone: boolean
  }
  /** Optional mid-puzzle resume payload (Phase 4 UI may persist this). */
  active?: {
    puzzleId: PuzzleId
    hingeAngles: Record<EdgeId, number>
    undoStack: Record<EdgeId, number>[]
    moveCount?: number
  }
}

export type SaveFile = SaveFileV1

export function emptySave(): SaveFileV1 {
  return {
    v: SAVE_VERSION,
    updatedAt: new Date().toISOString(),
    progress: {
      completed: [],
      unlocked: [],
      bestMoves: {},
    },
    settings: {
      reducedMotion: false,
      sfx: true,
      onboardingDone: false,
    },
  }
}

/** Migrate unknown JSON into the latest save shape (best-effort). */
export function migrateSave(raw: unknown): SaveFileV1 {
  if (!raw || typeof raw !== 'object') return emptySave()
  const data = raw as Partial<SaveFileV1>
  if (data.v !== 1) return emptySave()

  return {
    v: 1,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
    progress: {
      completed: Array.isArray(data.progress?.completed) ? data.progress.completed : [],
      unlocked: Array.isArray(data.progress?.unlocked) ? data.progress.unlocked : [],
      bestMoves:
        data.progress?.bestMoves && typeof data.progress.bestMoves === 'object'
          ? data.progress.bestMoves
          : {},
    },
    settings: {
      reducedMotion: Boolean(data.settings?.reducedMotion),
      sfx: data.settings?.sfx !== false,
      onboardingDone: Boolean(
        (data.settings as { onboardingDone?: boolean } | undefined)?.onboardingDone,
      ),
    },
    active: data.active,
  }
}
