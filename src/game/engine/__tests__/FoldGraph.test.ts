import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { cubeNet } from '../../nets/cube'
import { assertFoldTree, computeFaceMatrices, flatAngles } from '../FoldGraph'
import { faceById } from '../edges'

describe('FoldGraph', () => {
  it('has a valid fold tree for the cube net', () => {
    expect(() => assertFoldTree(cubeNet)).not.toThrow()
  })

  it('keeps the net flat at zero angles', () => {
    const matrices = computeFaceMatrices(cubeNet, flatAngles(cubeNet))
    const up = faceById(cubeNet, 'U')
    const world = up.vertices.map((v) => new Vector3(v[0], v[1], 0).applyMatrix4(matrices.U))
    for (const p of world) {
      expect(Math.abs(p.z)).toBeLessThan(1e-6)
    }
  })

  it('lifts the Up face into the XZ plane after a 90° fold on h-FU', () => {
    const angles = flatAngles(cubeNet)
    angles['h-FU'] = Math.PI / 2
    const matrices = computeFaceMatrices(cubeNet, angles)
    // Edge at y=0.5; centroid (0,1) → (0, 0.5, 0.5)
    const centroid = new Vector3(0, 1, 0).applyMatrix4(matrices.U)
    expect(centroid.z).toBeCloseTo(0.5, 5)
    expect(centroid.y).toBeCloseTo(0.5, 5)
  })

  it('folds Back via Right so Back leaves the XY plane', () => {
    const angles = flatAngles(cubeNet)
    angles['h-FR'] = Math.PI / 2
    angles['h-RB'] = Math.PI / 2
    const matrices = computeFaceMatrices(cubeNet, angles)
    const centroid = new Vector3(2, 0, 0).applyMatrix4(matrices.B)
    expect(Math.abs(centroid.z) + Math.abs(centroid.x - 2)).toBeGreaterThan(0.5)
  })
})
