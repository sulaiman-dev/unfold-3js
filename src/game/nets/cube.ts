import type { Face, Hinge, Net } from '../types'
import { CUBE_TARGET, square } from './geom'

/**
 * Classic cross cube net:
 *
 * ```
 *       U
 * L  F  R  B
 *       D
 * ```
 */
const faces: Face[] = [
  { id: 'F', vertices: square(0, 0), label: 'Front' },
  { id: 'U', vertices: square(0, 1), label: 'Up' },
  { id: 'D', vertices: square(0, -1), label: 'Down' },
  { id: 'L', vertices: square(-1, 0), label: 'Left' },
  { id: 'R', vertices: square(1, 0), label: 'Right' },
  { id: 'B', vertices: square(2, 0), label: 'Back' },
]

const hinges: Hinge[] = [
  { id: 'h-FU', faceA: 'F', faceB: 'U', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-FD', faceA: 'F', faceB: 'D', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-FL', faceA: 'F', faceB: 'L', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-FR', faceA: 'F', faceB: 'R', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-RB', faceA: 'R', faceB: 'B', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
]

export const cubeCrossNet: Net = {
  id: 'cube-cross',
  solid: 'cube',
  faces,
  hinges,
  rootFaceId: 'F',
  foldTree: {
    F: null,
    U: 'h-FU',
    D: 'h-FD',
    L: 'h-FL',
    R: 'h-FR',
    B: 'h-RB',
  },
}

/** @deprecated Prefer cubeCrossNet — kept for existing imports/tests. */
export const cubeNet = cubeCrossNet
