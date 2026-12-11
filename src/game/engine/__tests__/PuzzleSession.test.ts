import { describe, expect, it } from 'vitest'
import { cubeNet } from '../../nets/cube'
import { PuzzleSession } from '../PuzzleSession'
import { targetAngles } from '../FoldGraph'

describe('PuzzleSession', () => {
  it('starts flat and playing', () => {
    const session = new PuzzleSession({ puzzleId: 't', net: cubeNet })
    const snap = session.getSnapshot()
    expect(snap.phase).toBe('playing')
    expect(Object.values(snap.hingeAngles).every((a) => a === 0)).toBe(true)
  })

  it('snaps near-target angles and detects solve', () => {
    const session = new PuzzleSession({ puzzleId: 't', net: cubeNet })
    session.checkpoint()
    for (const hinge of cubeNet.hinges) {
      session.setHingeAngle(hinge.id, hinge.targetAngle - 0.05)
      session.selectHinge(hinge.id)
      session.commitHinge(hinge.id)
    }
    expect(session.isSolved()).toBe(true)
    expect(session.getSnapshot().phase).toBe('won')
  })

  it('undo restores a checkpoint', () => {
    const session = new PuzzleSession({ puzzleId: 't', net: cubeNet })
    session.checkpoint()
    session.setHingeAngle('h-FU', Math.PI / 4)
    session.commitHinge('h-FU')
    expect(session.getSnapshot().hingeAngles['h-FU']).toBeCloseTo(Math.PI / 4, 2)
    session.undo()
    expect(session.getSnapshot().hingeAngles['h-FU']).toBe(0)
  })

  it('reset returns to flat', () => {
    const session = new PuzzleSession({ puzzleId: 't', net: cubeNet })
    const targets = targetAngles(cubeNet)
    for (const [id, angle] of Object.entries(targets)) {
      session.setHingeAngle(id, angle)
    }
    session.reset()
    expect(session.getSnapshot().phase).toBe('playing')
    expect(Object.values(session.getSnapshot().hingeAngles).every((a) => a === 0)).toBe(true)
  })
})
