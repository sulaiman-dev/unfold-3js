import type { Face, Hinge, Net } from '../types'
import { CUBE_TARGET, square } from './geom'

/**
 * Valid T hexomino cube net (one of the 11 cube nets):
 *
 * ```
 * L  F  R  B
 *    D
 *    K   ← end of stem (becomes the remaining side after D folds)
 * ```
 *
 * Note: face ids are stable for coloring; labels match the intended solid roles
 * after a full fold with F as the root/front.
 */
const faces: Face[] = [
  { id: 'F', vertices: square(0, 0), label: 'Front' },
  { id: 'L', vertices: square(-1, 0), label: 'Left' },
  { id: 'R', vertices: square(1, 0), label: 'Right' },
  { id: 'B', vertices: square(2, 0), label: 'Back' },
  { id: 'D', vertices: square(0, -1), label: 'Down' },
  { id: 'U', vertices: square(0, -2), label: 'Up' },
]

const hinges: Hinge[] = [
  { id: 'h-FL', faceA: 'F', faceB: 'L', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-FR', faceA: 'F', faceB: 'R', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-RB', faceA: 'R', faceB: 'B', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-FD', faceA: 'F', faceB: 'D', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
  { id: 'h-DU', faceA: 'D', faceB: 'U', targetAngle: CUBE_TARGET, axis: 'shared-edge' },
]

export const cubeTNet: Net = {
  id: 'cube-t',
  solid: 'cube',
  faces,
  hinges,
  rootFaceId: 'F',
  foldTree: {
    F: null,
    L: 'h-FL',
    R: 'h-FR',
    B: 'h-RB',
    D: 'h-FD',
    U: 'h-DU',
  },
}
