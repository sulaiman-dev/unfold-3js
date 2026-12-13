export type PredictChoice = {
  id: string
  label: string
}

/** Flat square cells for diagrams that are not registered fold nets (e.g. invalid hexominoes). */
export type PredictCell = {
  id: string
  cx: number
  cy: number
  color?: string
}

export type PredictChallenge = {
  id: string
  order: number
  kind: 'name-solid' | 'will-fold'
  prompt: string
  /** Use a real net from the catalog when set. */
  netId?: string
  /** Custom cell layout when not using netId (invalid / alternate diagrams). */
  cells?: PredictCell[]
  choices: PredictChoice[]
  correctChoiceId: string
  explain: string
  skill: string
}
