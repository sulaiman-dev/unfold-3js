import type { Face, Hinge, Net } from '../types'
import { CUBE_TARGET, square } from './geom'

/**
 * Z hexomino cube net:
 *
 * ```
 * U  L
 *    F  R
 *       D  B
 * ```
 */
const faces: Face[] = [
  { id: 'U', vertices: square(0, 1), label: 'Up' },
  { id: 'L', vertices: square(1, 1), label: 'Left' },
  { id: 'F', vertices: square(1, 0), label: 'Front' },
  { id: 'R', vertices: square(2, 0), label: 'Right' },
  { id: 'D', vertices: square(2, -1), label: 'Down' },
  { id: 'B', vertices: square(3, -1), label: 'Back' },
]

const hinges: Hinge[] = [
  { id: 'h-UL', faceA: 'U', faceB: 'L', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-LF', faceA: 'L', faceB: 'F', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-FR', faceA: 'F', faceB: 'R', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-RD', faceA: 'R', faceB: 'D', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-DB', faceA: 'D', faceB: 'B', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
]

export const cubeZNet: Net = {
  id: 'cube-z',
  solid: 'cube',
  faces,
  hinges,
  rootFaceId: 'F',
  foldTree: {
    F: null,
    L: 'h-LF',
    U: 'h-UL',
    R: 'h-FR',
    D: 'h-RD',
    B: 'h-DB',
  },
}
