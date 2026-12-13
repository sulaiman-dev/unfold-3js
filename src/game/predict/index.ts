import { PREDICT_CHALLENGES } from './challenges'
import type { PredictChallenge } from './types'

export function listPredictChallenges(): PredictChallenge[] {
  return [...PREDICT_CHALLENGES].sort((a, b) => a.order - b.order)
}

export function getPredictChallenge(id: string): PredictChallenge {
  const challenge = PREDICT_CHALLENGES.find((c) => c.id === id)
  if (!challenge) throw new Error(`Unknown predict challenge: ${id}`)
  return challenge
}

export function nextPredictId(id: string): string | null {
  const list = listPredictChallenges()
  const i = list.findIndex((c) => c.id === id)
  if (i < 0 || i >= list.length - 1) return null
  return list[i + 1].id
}

export { PREDICT_CHALLENGES }
export type { PredictChallenge, PredictCell, PredictChoice } from './types'
