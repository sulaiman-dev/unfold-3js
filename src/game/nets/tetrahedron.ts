import type { Face, Hinge, Net, Vec2 } from '../types'
import { EQ_HEIGHT, TETRA_TARGET, ensureCcw, reflectPointOverLine } from './geom'

/**
 * Regular tetrahedron net: central triangle + three wings.
 *
 * ```
 *      L
 *       \
 *   B — Base — R
 * ```
 * (Bottom wing hangs below Base.)
 */
const A: Vec2 = [0, 0]
const B: Vec2 = [1, 0]
const C: Vec2 = [0.5, EQ_HEIGHT]

const baseVerts = ensureCcw([A, B, C])
const bottomTip = reflectPointOverLine(C, A, B)
const leftTip = reflectPointOverLine(B, A, C)
const rightTip = reflectPointOverLine(A, B, C)

const faces: Face[] = [
  { id: 'T0', vertices: baseVerts, label: 'Base' },
  { id: 'T1', vertices: ensureCcw([A, B, bottomTip]), label: 'Bottom' },
  { id: 'T2', vertices: ensureCcw([A, C, leftTip]), label: 'Left' },
  { id: 'T3', vertices: ensureCcw([B, C, rightTip]), label: 'Right' },
]

const hinges: Hinge[] = [
  { id: 'h-T0-T1', faceA: 'T0', faceB: 'T1', targetAngle: TETRA_TARGET, axis: 'shared-edge' },
  { id: 'h-T0-T2', faceA: 'T0', faceB: 'T2', targetAngle: TETRA_TARGET, axis: 'shared-edge' },
  { id: 'h-T0-T3', faceA: 'T0', faceB: 'T3', targetAngle: TETRA_TARGET, axis: 'shared-edge' },
]

export const tetrahedronNet: Net = {
  id: 'tetrahedron-tri',
  solid: 'tetrahedron',
  faces,
  hinges,
  rootFaceId: 'T0',
  foldTree: {
    T0: null,
    T1: 'h-T0-T1',
    T2: 'h-T0-T2',
    T3: 'h-T0-T3',
  },
}
