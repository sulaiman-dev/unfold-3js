import type { PuzzleId } from '../types'
import { LEVELS } from './levels'
import type { PuzzleDef } from './types'

export function listPuzzles(): PuzzleDef[] {
  return [...LEVELS].sort((a, b) => a.order - b.order)
}

export function getPuzzle(id: PuzzleId): PuzzleDef {
  const puzzle = LEVELS.find((p) => p.id === id)
  if (!puzzle) {
    throw new Error(`Unknown puzzle: ${id}`)
  }
  return puzzle
}

export function getPuzzleByOrder(order: number): PuzzleDef | undefined {
  return LEVELS.find((p) => p.order === order)
}

export function getPuzzleIndex(id: PuzzleId): number {
  return listPuzzles().findIndex((p) => p.id === id)
}

export function nextPuzzleId(id: PuzzleId): PuzzleId | null {
  const list = listPuzzles()
  const i = list.findIndex((p) => p.id === id)
  if (i < 0 || i >= list.length - 1) return null
  return list[i + 1].id
}

export function prevPuzzleId(id: PuzzleId): PuzzleId | null {
  const list = listPuzzles()
  const i = list.findIndex((p) => p.id === id)
  if (i <= 0) return null
  return list[i - 1].id
}

export function firstPuzzleId(): PuzzleId {
  return listPuzzles()[0].id
}

/** Resolve `?level=` as order number (1-based) or puzzle id. */
export function resolveLevelQuery(raw: string | null): PuzzleId | null {
  if (!raw) return null
  const asOrder = Number(raw)
  if (Number.isFinite(asOrder) && asOrder >= 1) {
    return getPuzzleByOrder(asOrder)?.id ?? null
  }
  try {
    return getPuzzle(raw).id
  } catch {
    return null
  }
}

export { LEVELS }
export type { PuzzleDef }
