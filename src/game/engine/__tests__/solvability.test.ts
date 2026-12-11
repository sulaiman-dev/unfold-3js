import { describe, expect, it } from 'vitest'
import { cubeCrossNet, cubeTNet, cubeZNet } from '../../nets'
import { PuzzleSession } from '../PuzzleSession'

function snapAllToTarget(net: typeof cubeTNet) {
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
    // T hexomino is one of the 11 valid cube nets.
    expect(snapAllToTarget(cubeTNet).isSolved()).toBe(true)
  })

  it('Z-net is a solvable cube net', () => {
    expect(snapAllToTarget(cubeZNet).isSolved()).toBe(true)
  })
})
