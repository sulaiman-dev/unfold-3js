import { describe, expect, it } from 'vitest'
import { cubeCrossNet, cubeTNet, cubeZNet, tetrahedronNet } from '../../nets'
import { TETRA_TARGET } from '../../nets/geom'
import { assertFoldTree } from '../FoldGraph'
import { findSharedEdge, faceById } from '../edges'
import { PuzzleSession } from '../PuzzleSession'
import type { Net } from '../../types'

function snapAllToTarget(net: Net) {
  const session = new PuzzleSession({ puzzleId: 'diag', net })
  for (const hinge of net.hinges) {
    const ok = session.setHingeAngle(hinge.id, hinge.targetAngle)
    expect(ok).toBe(true)
  }
  return session
}

describe('net solvability', () => {
  it('cross can reach all target hinges', () => {
    expect(snapAllToTarget(cubeCrossNet).isSolved()).toBe(true)
  })

  it('T-net is a solvable cube net (level 4)', () => {
    expect(snapAllToTarget(cubeTNet).isSolved()).toBe(true)
  })

  it('Z-net is a solvable cube net', () => {
    expect(snapAllToTarget(cubeZNet).isSolved()).toBe(true)
  })

  it('tetrahedron net has valid tree, shared edges, and solves', () => {
    expect(() => assertFoldTree(tetrahedronNet)).not.toThrow()
    for (const hinge of tetrahedronNet.hinges) {
      expect(hinge.targetAngle).toBeCloseTo(TETRA_TARGET, 5)
      expect(
        findSharedEdge(faceById(tetrahedronNet, hinge.faceA), faceById(tetrahedronNet, hinge.faceB)),
      ).not.toBeNull()
    }
    expect(snapAllToTarget(tetrahedronNet).isSolved()).toBe(true)
  })
})
