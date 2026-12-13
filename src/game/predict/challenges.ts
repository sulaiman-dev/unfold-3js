import type { PredictChallenge } from './types'

/**
 * Spatial prediction drills — no folding required.
 * Train “read the net” before / alongside the fold campaign.
 */
export const PREDICT_CHALLENGES: PredictChallenge[] = [
  {
    id: 'predict-01-cross-solid',
    order: 1,
    kind: 'name-solid',
    netId: 'cube-cross',
    prompt: 'This flat pattern folds into which solid?',
    choices: [
      { id: 'cube', label: 'Cube' },
      { id: 'pyramid', label: 'Square pyramid' },
      { id: 'prism', label: 'Triangular prism' },
    ],
    correctChoiceId: 'cube',
    explain:
      'A cross of six squares is a classic cube net — each square becomes one face of the box.',
    skill: 'Net recognition',
  },
  {
    id: 'predict-02-t-solid',
    order: 2,
    kind: 'name-solid',
    netId: 'cube-t',
    prompt: 'Same question — what does the T pattern become?',
    choices: [
      { id: 'tetra', label: 'Tetrahedron' },
      { id: 'cube', label: 'Cube' },
      { id: 'cylinder', label: 'Cylinder' },
    ],
    correctChoiceId: 'cube',
    explain:
      'Different flat layout, same solid. Designers pick among many cube nets to cut waste.',
    skill: 'Same solid, new net',
  },
  {
    id: 'predict-03-will-fold-yes',
    order: 3,
    kind: 'will-fold',
    netId: 'cube-z',
    prompt: 'Will this zigzag of six squares fold into a closed cube?',
    choices: [
      { id: 'yes', label: 'Yes — it is a valid cube net' },
      { id: 'no', label: 'No — faces would overlap' },
    ],
    correctChoiceId: 'yes',
    explain: 'The Z hexomino is one of the 11 valid cube nets. Chain folds still close the box.',
    skill: 'Valid net judgment',
  },
  {
    id: 'predict-04-will-fold-no',
    order: 4,
    kind: 'will-fold',
    // Straight hexomino — NOT a valid cube net (too long to wrap without gaps/overlaps).
    cells: [
      { id: 'a', cx: -2.5, cy: 0 },
      { id: 'b', cx: -1.5, cy: 0 },
      { id: 'c', cx: -0.5, cy: 0 },
      { id: 'd', cx: 0.5, cy: 0 },
      { id: 'e', cx: 1.5, cy: 0 },
      { id: 'f', cx: 2.5, cy: 0 },
    ],
    prompt: 'Six squares in a straight line — can this fold into a cube?',
    choices: [
      { id: 'yes', label: 'Yes' },
      { id: 'no', label: 'No' },
    ],
    correctChoiceId: 'no',
    explain:
      'A 1×6 strip cannot wrap a cube. Valid nets stay “compact” — this is a classic spatial test.',
    skill: 'Spot impossible nets',
  },
  {
    id: 'predict-05-branch-invalid',
    order: 5,
    kind: 'will-fold',
    // Plus with an extra square on one arm — 7 squares, cannot be a cube.
    cells: [
      { id: 'c', cx: 0, cy: 0 },
      { id: 'u', cx: 0, cy: 1 },
      { id: 'd', cx: 0, cy: -1 },
      { id: 'l', cx: -1, cy: 0 },
      { id: 'r', cx: 1, cy: 0 },
      { id: 'r2', cx: 2, cy: 0 },
      { id: 'r3', cx: 3, cy: 0 },
    ],
    prompt: 'Count the squares. Can this fold into a cube?',
    choices: [
      { id: 'yes', label: 'Yes' },
      { id: 'no', label: 'No — wrong face count' },
    ],
    correctChoiceId: 'no',
    explain: 'A cube needs exactly six faces. Seven squares means it is not a cube net.',
    skill: 'Face counting',
  },
  {
    id: 'predict-06-z-solid',
    order: 6,
    kind: 'name-solid',
    netId: 'cube-z',
    prompt: 'If you folded this Z net closed, which object would you hold?',
    choices: [
      { id: 'cube', label: 'A cube / box' },
      { id: 'wedge', label: 'A triangular wedge' },
      { id: 'flat', label: 'It stays flat — cannot close' },
    ],
    correctChoiceId: 'cube',
    explain: 'You already folded this in the campaign. Prediction + action = stronger memory.',
    skill: 'Transfer learning',
  },
  {
    id: 'predict-07-tetra-solid',
    order: 7,
    kind: 'name-solid',
    netId: 'tetrahedron-tri',
    prompt: 'Four triangles in a “central + wings” layout fold into…?',
    choices: [
      { id: 'cube', label: 'Cube' },
      { id: 'tetra', label: 'Tetrahedron (triangular pyramid)' },
      { id: 'prism', label: 'Triangular prism' },
    ],
    correctChoiceId: 'tetra',
    explain:
      'A tetrahedron has four triangular faces. This net is the classic central triangle with three flaps.',
    skill: 'New solid recognition',
  },
  {
    id: 'predict-08-tetra-faces',
    order: 8,
    kind: 'will-fold',
    netId: 'tetrahedron-tri',
    prompt: 'Will this four-triangle pattern close into a solid with no missing face?',
    choices: [
      { id: 'yes', label: 'Yes — valid tetrahedron net' },
      { id: 'no', label: 'No — needs a fifth triangle' },
    ],
    correctChoiceId: 'yes',
    explain: 'Exactly four faces for a tetrahedron. Count faces before you fold — same habit as packing design.',
    skill: 'Face counting',
  },
]
