import { describe, expect, it } from 'vitest'
import { getNet, listNets } from '../../nets'
import { assertFoldTree } from '../../engine/FoldGraph'
import { findSharedEdge, faceById } from '../../engine/edges'
import {
  firstPuzzleId,
  getPuzzle,
  listPuzzles,
  resolveLevelQuery,
} from '../index'

describe('puzzle catalog', () => {
  it('ships twelve ordered levels', () => {
    const levels = listPuzzles()
    expect(levels).toHaveLength(12)
    expect(levels.map((l) => l.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
  })

  it('references only registered nets', () => {
    const netIds = new Set(listNets().map((n) => n.id))
    for (const level of listPuzzles()) {
      expect(netIds.has(level.netId)).toBe(true)
      expect(() => getNet(level.netId)).not.toThrow()
    }
  })

  it('resolves ?level= by order and by id', () => {
    expect(resolveLevelQuery('1')).toBe(firstPuzzleId())
    expect(resolveLevelQuery('level-03-cross')).toBe('level-03-cross')
    expect(resolveLevelQuery('nope')).toBeNull()
  })

  it('locks reference real hinges', () => {
    for (const level of listPuzzles()) {
      const net = getNet(level.netId)
      for (const id of level.lockedHinges ?? []) {
        expect(net.hinges.some((h) => h.id === id)).toBe(true)
      }
    }
  })
})

describe('cube nets', () => {
  it('each net has a valid fold tree and shared hinge edges', () => {
    for (const net of listNets()) {
      expect(() => assertFoldTree(net)).not.toThrow()
      for (const hinge of net.hinges) {
        const edge = findSharedEdge(faceById(net, hinge.faceA), faceById(net, hinge.faceB))
        expect(edge).not.toBeNull()
      }
    }
  })
})

describe('getPuzzle', () => {
  it('returns First Fold as level 1', () => {
    expect(getPuzzle(firstPuzzleId()).title).toBe('First Fold')
  })
})
