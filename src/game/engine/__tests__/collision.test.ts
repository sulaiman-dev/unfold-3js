import { describe, expect, it } from 'vitest'
import { cubeNet } from '../../nets/cube'
import { computeFaceMatrices, flatAngles } from '../FoldGraph'
import { detectCollision } from '../collision'

describe('collision', () => {
  it('finds no collision on a flat net', () => {
    const matrices = computeFaceMatrices(cubeNet, flatAngles(cubeNet))
    expect(detectCollision(cubeNet, matrices).colliding).toBe(false)
  })

  it('ignores tree-adjacent faces when folded 90°', () => {
    const angles = flatAngles(cubeNet)
    angles['h-FU'] = Math.PI / 2
    const matrices = computeFaceMatrices(cubeNet, angles)
    const result = detectCollision(cubeNet, matrices)
    // Single fold should not collide with non-adjacent faces
    expect(result.colliding).toBe(false)
  })
})
