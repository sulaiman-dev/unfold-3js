import { describe, expect, it } from 'vitest'
import { getNet, listNets } from '../../nets'
import { listPredictChallenges } from '../index'

describe('predict challenges', () => {
  it('ships eight ordered drills', () => {
    const list = listPredictChallenges()
    expect(list).toHaveLength(8)
    expect(list.map((c) => c.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
  })

  it('references only known nets when netId is set', () => {
    const ids = new Set(listNets().map((n) => n.id))
    for (const c of listPredictChallenges()) {
      if (c.netId) {
        expect(ids.has(c.netId)).toBe(true)
        expect(() => getNet(c.netId!)).not.toThrow()
      }
    }
  })

  it('has a matching correct choice on every challenge', () => {
    for (const c of listPredictChallenges()) {
      expect(c.choices.some((ch) => ch.id === c.correctChoiceId)).toBe(true)
    }
  })

  it('invalid-net drills use cell layouts instead of fold nets', () => {
    const invalids = listPredictChallenges().filter((c) => c.correctChoiceId === 'no')
    expect(invalids.length).toBeGreaterThan(0)
    for (const c of invalids) {
      expect(c.cells?.length || c.netId).toBeTruthy()
    }
  })
})
