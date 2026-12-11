import { create } from 'zustand'
import { firstPuzzleId, listPuzzles } from '../game/puzzles'
import type { EdgeId, PuzzleId } from '../game/types'
import { emptySave } from '../game/save/schema'
import { readSave, writeSave } from '../lib/storage'

type ActiveSave = {
  puzzleId: PuzzleId
  hingeAngles: Record<EdgeId, number>
  undoStack: Record<EdgeId, number>[]
  moveCount: number
}

type ProgressState = {
  completed: PuzzleId[]
  unlocked: PuzzleId[]
  bestMoves: Record<PuzzleId, number>
  active: ActiveSave | null
  markComplete: (puzzleId: PuzzleId, moves: number) => void
  isUnlocked: (puzzleId: PuzzleId) => boolean
  setActive: (active: ActiveSave | null) => void
  clearActive: () => void
  hydrateFromStorage: () => void
}

function defaultUnlocked(): PuzzleId[] {
  return [firstPuzzleId()]
}

function persistProgress(state: {
  completed: PuzzleId[]
  unlocked: PuzzleId[]
  bestMoves: Record<PuzzleId, number>
  active: ActiveSave | null
}) {
  const save = readSave()
  writeSave({
    ...save,
    progress: {
      completed: state.completed,
      unlocked: state.unlocked,
      bestMoves: state.bestMoves,
    },
    settings: save.settings ?? emptySave().settings,
    active: state.active
      ? {
          puzzleId: state.active.puzzleId,
          hingeAngles: state.active.hingeAngles,
          undoStack: state.active.undoStack,
          moveCount: state.active.moveCount,
        }
      : undefined,
  })
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  completed: [],
  unlocked: defaultUnlocked(),
  bestMoves: {},
  active: null,

  hydrateFromStorage: () => {
    const save = readSave()
    const unlocked =
      save.progress.unlocked.length > 0 ? save.progress.unlocked : defaultUnlocked()
    set({
      completed: save.progress.completed,
      unlocked,
      bestMoves: save.progress.bestMoves ?? {},
      active: save.active
        ? {
            puzzleId: save.active.puzzleId,
            hingeAngles: save.active.hingeAngles,
            undoStack: save.active.undoStack,
            moveCount: save.active.moveCount ?? 0,
          }
        : null,
    })
  },

  isUnlocked: (puzzleId) => {
    const { unlocked, completed } = get()
    if (puzzleId === firstPuzzleId()) return true
    return unlocked.includes(puzzleId) || completed.includes(puzzleId)
  },

  setActive: (active) => {
    const { completed, unlocked, bestMoves } = get()
    set({ active })
    persistProgress({ completed, unlocked, bestMoves, active })
  },

  clearActive: () => {
    const { completed, unlocked, bestMoves } = get()
    set({ active: null })
    persistProgress({ completed, unlocked, bestMoves, active: null })
  },

  markComplete: (puzzleId, moves) => {
    const { completed, unlocked, bestMoves } = get()
    const nextCompleted = completed.includes(puzzleId)
      ? completed
      : [...completed, puzzleId]

    const nextBest = { ...bestMoves }
    const prev = nextBest[puzzleId]
    if (prev === undefined || moves < prev) {
      nextBest[puzzleId] = moves
    }

    const list = listPuzzles()
    const idx = list.findIndex((p) => p.id === puzzleId)
    const nextUnlocked = [...unlocked]
    if (idx >= 0 && idx < list.length - 1) {
      const nextId = list[idx + 1].id
      if (!nextUnlocked.includes(nextId)) nextUnlocked.push(nextId)
    }

    set({
      completed: nextCompleted,
      unlocked: nextUnlocked,
      bestMoves: nextBest,
      active: null,
    })

    persistProgress({
      completed: nextCompleted,
      unlocked: nextUnlocked,
      bestMoves: nextBest,
      active: null,
    })
  },
}))
