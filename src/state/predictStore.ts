import { create } from 'zustand'
import { track } from '../analytics/events'
import { listPredictChallenges } from '../game/predict'

const PREDICT_KEY = 'unfold.predict.v1'

type PredictSave = {
  completed: string[]
  correct: number
  attempted: number
}

function readPredict(): PredictSave {
  try {
    const raw = localStorage.getItem(PREDICT_KEY)
    if (!raw) return { completed: [], correct: 0, attempted: 0 }
    const data = JSON.parse(raw) as Partial<PredictSave>
    return {
      completed: Array.isArray(data.completed) ? data.completed : [],
      correct: Number(data.correct) || 0,
      attempted: Number(data.attempted) || 0,
    }
  } catch {
    return { completed: [], correct: 0, attempted: 0 }
  }
}

function writePredict(save: PredictSave) {
  try {
    localStorage.setItem(PREDICT_KEY, JSON.stringify(save))
  } catch {
    // ignore
  }
}

type PredictState = {
  challengeIndex: number
  selectedChoiceId: string | null
  revealed: boolean
  completed: string[]
  correct: number
  attempted: number
  hydrate: () => void
  selectChoice: (id: string) => void
  submit: () => void
  next: () => void
  resetRound: () => void
}

export const usePredictStore = create<PredictState>((set, get) => ({
  challengeIndex: 0,
  selectedChoiceId: null,
  revealed: false,
  completed: [],
  correct: 0,
  attempted: 0,

  hydrate: () => {
    const save = readPredict()
    set({
      completed: save.completed,
      correct: save.correct,
      attempted: save.attempted,
      challengeIndex: 0,
      selectedChoiceId: null,
      revealed: false,
    })
  },

  selectChoice: (id) => {
    if (get().revealed) return
    set({ selectedChoiceId: id })
  },

  submit: () => {
    const { selectedChoiceId, revealed, challengeIndex, completed, correct, attempted } = get()
    if (!selectedChoiceId || revealed) return
    const challenge = listPredictChallenges()[challengeIndex]
    if (!challenge) return

    const isCorrect = selectedChoiceId === challenge.correctChoiceId
    const nextCompleted = completed.includes(challenge.id)
      ? completed
      : [...completed, challenge.id]
    const nextCorrect = correct + (isCorrect ? 1 : 0)
    const nextAttempted = attempted + 1

    track(isCorrect ? 'predict_correct' : 'predict_wrong', {
      challengeId: challenge.id,
      kind: challenge.kind,
    })

    const save = {
      completed: nextCompleted,
      correct: nextCorrect,
      attempted: nextAttempted,
    }
    writePredict(save)
    set({
      revealed: true,
      completed: nextCompleted,
      correct: nextCorrect,
      attempted: nextAttempted,
    })
  },

  next: () => {
    const list = listPredictChallenges()
    const { challengeIndex } = get()
    const nextIndex = challengeIndex + 1 >= list.length ? 0 : challengeIndex + 1
    set({
      challengeIndex: nextIndex,
      selectedChoiceId: null,
      revealed: false,
    })
  },

  resetRound: () => {
    set({ selectedChoiceId: null, revealed: false })
  },
}))
