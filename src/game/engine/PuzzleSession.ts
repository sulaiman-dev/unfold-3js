import type { EdgeId, FaceId, Net, PuzzleId, SessionPhase, SessionSnapshot } from '../types'
import { computeFaceMatrices, flatAngles, type FaceMatrices } from './FoldGraph'
import { detectCollision } from './collision'
import { childFaceId, hingeById, parentFaceId } from './edges'
import { clampAngle, isSolved, snapAngle } from './validate'

export type SessionConfig = {
  puzzleId: PuzzleId
  net: Net
  lockedHinges?: EdgeId[]
  /** Applied after flat init; locked hinges still force target angles. */
  initialAngles?: Record<EdgeId, number>
}

export type SessionDetail = SessionSnapshot & {
  netId: string
  moveCount: number
  lastIllegalPair: [FaceId, FaceId] | null
  matrices: FaceMatrices
}

export class PuzzleSession {
  readonly puzzleId: PuzzleId
  readonly net: Net
  private locked: Set<EdgeId>
  private initialAngles: Record<EdgeId, number>
  private angles: Record<EdgeId, number>
  private selectedHingeId: EdgeId | null = null
  private phase: SessionPhase = 'playing'
  private undoStack: Record<EdgeId, number>[] = []
  private moveCount = 0
  private lastIllegalPair: [FaceId, FaceId] | null = null

  constructor(config: SessionConfig) {
    this.puzzleId = config.puzzleId
    this.net = config.net
    this.locked = new Set(config.lockedHinges ?? [])
    this.initialAngles = { ...(config.initialAngles ?? {}) }
    this.angles = this.buildStartAngles()
  }

  private buildStartAngles(): Record<EdgeId, number> {
    const angles = flatAngles(this.net)
    for (const [id, angle] of Object.entries(this.initialAngles)) {
      if (id in angles) angles[id] = angle
    }
    for (const id of this.locked) {
      angles[id] = hingeById(this.net, id).targetAngle
    }
    return angles
  }

  getSnapshot(): SessionDetail {
    return {
      puzzleId: this.puzzleId,
      netId: this.net.id,
      phase: this.phase,
      hingeAngles: { ...this.angles },
      selectedHingeId: this.selectedHingeId,
      moveCount: this.moveCount,
      lastIllegalPair: this.lastIllegalPair,
      matrices: computeFaceMatrices(this.net, this.angles),
    }
  }

  selectHinge(id: EdgeId | null): void {
    if (id && this.locked.has(id)) return
    this.selectedHingeId = id
  }

  /** Select the fold-tree hinge for a face (no-op for root). */
  selectFace(faceId: FaceId): void {
    if (faceId === this.net.rootFaceId) {
      this.selectedHingeId = null
      return
    }
    const hingeId = this.net.foldTree[faceId]
    if (!hingeId || this.locked.has(hingeId)) return
    this.selectedHingeId = hingeId
  }

  hingeForFace(faceId: FaceId): EdgeId | null {
    return this.net.foldTree[faceId] ?? null
  }

  parentOf(faceId: FaceId): FaceId | null {
    return parentFaceId(this.net, faceId)
  }

  childOfHinge(hingeId: EdgeId): FaceId {
    return childFaceId(this.net, hingeById(this.net, hingeId))
  }

  setHingeAngle(id: EdgeId, radians: number): boolean {
    if (this.phase === 'won') return false
    if (this.locked.has(id)) return false

    const hinge = hingeById(this.net, id)
    const next = clampAngle(radians, hinge.targetAngle)
    this.angles[id] = next

    // Soft collision: warn visually but never hard-block.
    // Hard rejection made valid cube nets (esp. T/Z) feel unsolvable mid-fold.
    const matrices = computeFaceMatrices(this.net, this.angles)
    const hit = detectCollision(this.net, matrices)
    this.lastIllegalPair = hit.colliding ? (hit.pair ?? null) : null

    this.checkWin()
    return true
  }

  /** One-tap fold: toggle selected hinge between flat and target. */
  toggleHinge(id?: EdgeId): boolean {
    const hingeId = id ?? this.selectedHingeId
    if (!hingeId || this.locked.has(hingeId) || this.phase === 'won') return false
    const hinge = hingeById(this.net, hingeId)
    const current = this.angles[hingeId] ?? 0
    const midway = hinge.targetAngle * 0.45
    const next = current < midway ? hinge.targetAngle : 0
    this.checkpoint()
    this.selectedHingeId = hingeId
    const ok = this.setHingeAngle(hingeId, next)
    if (ok) this.moveCount += 1
    this.checkWin()
    return ok
  }

  /** Live drag helper — sets angle from absolute value. */
  dragHinge(id: EdgeId, radians: number): boolean {
    this.selectedHingeId = id
    return this.setHingeAngle(id, radians)
  }

  /** Call when a drag starts so Undo restores pre-drag angles. */
  checkpoint(): void {
    this.pushUndo()
  }

  commitHinge(id?: EdgeId): void {
    const hingeId = id ?? this.selectedHingeId
    if (!hingeId || this.locked.has(hingeId)) return

    const hinge = hingeById(this.net, hingeId)
    const current = this.angles[hingeId] ?? 0
    const snapped = snapAngle(current, hinge.targetAngle)

    const ok = this.setHingeAngle(hingeId, snapped)
    if (!ok) return

    if (Math.abs((this.undoStack.at(-1)?.[hingeId] ?? current) - snapped) > 1e-4) {
      this.moveCount += 1
    } else if (this.undoStack.length) {
      // No meaningful change — drop the checkpoint
      this.undoStack.pop()
    }
    this.checkWin()
  }

  undo(): void {
    if (this.phase === 'won') {
      this.phase = 'playing'
    }
    const prev = this.undoStack.pop()
    if (!prev) return
    this.angles = { ...prev }
    this.lastIllegalPair = null
    this.moveCount = Math.max(0, this.moveCount - 1)
  }

  reset(): void {
    this.pushUndo()
    this.angles = this.buildStartAngles()
    this.selectedHingeId = null
    this.phase = 'playing'
    this.lastIllegalPair = null
    this.moveCount = 0
  }

  /** Restore a mid-puzzle save (angles only; undo stack cleared). */
  restoreAngles(angles: Record<EdgeId, number>, moveCount = 0): void {
    const next = flatAngles(this.net)
    for (const [id, angle] of Object.entries(angles)) {
      if (id in next) next[id] = angle
    }
    for (const id of this.locked) {
      next[id] = hingeById(this.net, id).targetAngle
    }
    this.angles = next
    this.undoStack = []
    this.moveCount = moveCount
    this.selectedHingeId = null
    this.lastIllegalPair = null
    this.phase = isSolved(this.net, this.angles) ? 'won' : 'playing'
  }

  exportActive(): { hingeAngles: Record<EdgeId, number>; undoStack: Record<EdgeId, number>[] } {
    return {
      hingeAngles: { ...this.angles },
      undoStack: this.undoStack.map((frame) => ({ ...frame })),
    }
  }

  clearIllegal(): void {
    this.lastIllegalPair = null
  }

  isSolved(): boolean {
    return isSolved(this.net, this.angles)
  }

  private pushUndo(): void {
    this.undoStack.push({ ...this.angles })
    if (this.undoStack.length > 64) {
      this.undoStack.shift()
    }
  }

  private checkWin(): void {
    if (isSolved(this.net, this.angles)) {
      this.phase = 'won'
    }
  }
}
