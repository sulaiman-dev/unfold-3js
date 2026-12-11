import type { EdgeId, NetId, Puzzle, PuzzleId } from '../types'

/** Puzzle definition with optional teaching affordances. */
export type PuzzleDef = Puzzle & {
  /** Order in the MVP campaign (1-based). */
  order: number
  /** Starting fold angles (merged after flat, before locks apply as targets). */
  initialAngles?: Record<EdgeId, number>
}

export type { EdgeId, NetId, Puzzle, PuzzleId }
