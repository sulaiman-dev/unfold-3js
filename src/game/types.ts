/**
 * Core domain contracts for Unfold!
 */

export type FaceId = string
export type EdgeId = string
export type PuzzleId = string
export type NetId = string

export type Vec2 = [number, number]

export type Face = {
  id: FaceId
  /** Polygon in shared flat net layout space (CCW). */
  vertices: Vec2[]
  label?: string
}

export type Hinge = {
  id: EdgeId
  faceA: FaceId
  faceB: FaceId
  /** Target fold angle in radians; 0 = flat open. */
  targetAngle: number
  axis: 'shared-edge'
}

export type Net = {
  id: NetId
  solid: string
  faces: Face[]
  hinges: Hinge[]
  rootFaceId: FaceId
  /** Spanning tree: parent hinge per face (null for root). */
  foldTree: Record<FaceId, EdgeId | null>
}

export type Puzzle = {
  id: PuzzleId
  netId: NetId
  title: string
  difficulty: 1 | 2 | 3
  lockedHinges?: EdgeId[]
  targetMode: 'closed-solid'
  hints?: string[]
  /** Real-world skill this level trains. */
  skill?: string
  /** Short “why this matters” line for learners. */
  whyItMatters?: string
}

export type SessionPhase = 'loading' | 'playing' | 'won'

export type SessionSnapshot = {
  puzzleId: PuzzleId | null
  phase: SessionPhase
  hingeAngles: Record<EdgeId, number>
  selectedHingeId: EdgeId | null
}
