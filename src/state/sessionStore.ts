import { create } from 'zustand'
import { track } from '../analytics/events'
import { playSfx, unlockAudio } from '../audio/sfx'
import { PuzzleSession, type SessionDetail } from '../game/engine/PuzzleSession'
import { getNet } from '../game/nets'
import {
  firstPuzzleId,
  getPuzzle,
  nextPuzzleId,
  resolveLevelQuery,
  type PuzzleDef,
} from '../game/puzzles'
import type { EdgeId, FaceId, PuzzleId } from '../game/types'
import { useProgressStore } from './progressStore'
import { useUiStore } from './uiStore'

type SessionState = {
  session: PuzzleSession
  puzzle: PuzzleDef
  snapshot: SessionDetail
  orbitEnabled: boolean
  loadPuzzle: (puzzleId: PuzzleId, opts?: { restore?: boolean }) => void
  playPuzzle: (puzzleId: PuzzleId) => void
  resumeActive: () => boolean
  leaveToSelect: () => void
  goNextLevel: () => void
  loadFromUrlOrDefault: () => void
  selectFace: (faceId: FaceId) => void
  dragHinge: (hingeId: EdgeId, angle: number) => void
  commitHinge: () => void
  undo: () => void
  reset: () => void
  toggleSelectedFold: () => void
  setOrbitEnabled: (enabled: boolean) => void
}

function createSession(puzzle: PuzzleDef): PuzzleSession {
  return new PuzzleSession({
    puzzleId: puzzle.id,
    net: getNet(puzzle.netId),
    lockedHinges: puzzle.lockedHinges,
    initialAngles: puzzle.initialAngles,
  })
}

function publish(session: PuzzleSession): SessionDetail {
  return session.getSnapshot()
}

function bootPuzzle(): PuzzleDef {
  return getPuzzle(firstPuzzleId())
}

let illegalClearTimer: ReturnType<typeof setTimeout> | null = null
let lastIllegalSfxAt = 0

function scheduleIllegalClear(): void {
  if (illegalClearTimer) clearTimeout(illegalClearTimer)
  illegalClearTimer = setTimeout(() => {
    const { session } = useSessionStore.getState()
    session.clearIllegal()
    useSessionStore.setState({ snapshot: publish(session) })
  }, 280)
}

function playIllegalFeedback(): void {
  const now = Date.now()
  if (now - lastIllegalSfxAt > 220) {
    playSfx('illegal')
    lastIllegalSfxAt = now
  }
  scheduleIllegalClear()
}

export const useSessionStore = create<SessionState>((set, get) => {
  const puzzle = bootPuzzle()
  const session = createSession(puzzle)

  return {
    session,
    puzzle,
    snapshot: publish(session),
    orbitEnabled: true,

    loadPuzzle: (puzzleId, opts) => {
      const next = getPuzzle(puzzleId)
      const session = createSession(next)

      if (opts?.restore) {
        const active = useProgressStore.getState().active
        if (active && active.puzzleId === puzzleId) {
          session.restoreAngles(active.hingeAngles, active.moveCount)
        }
      }

      track('level_start', { puzzleId: next.id, difficulty: next.difficulty })
      set({
        puzzle: next,
        session,
        snapshot: publish(session),
        orbitEnabled: true,
      })

      const url = new URL(window.location.href)
      url.searchParams.set('level', String(next.order))
      window.history.replaceState({}, '', url)
    },

    playPuzzle: (puzzleId) => {
      const progress = useProgressStore.getState()
      if (!progress.isUnlocked(puzzleId)) return
      progress.clearActive()
      get().loadPuzzle(puzzleId)
      useUiStore.getState().setScreen('play')
    },

    resumeActive: () => {
      const active = useProgressStore.getState().active
      if (!active) return false
      if (!useProgressStore.getState().isUnlocked(active.puzzleId)) return false
      get().loadPuzzle(active.puzzleId, { restore: true })
      useUiStore.getState().setScreen('play')
      return true
    },

    leaveToSelect: () => {
      const { session, puzzle, snapshot } = get()
      if (snapshot.phase !== 'won') {
        const exported = session.exportActive()
        useProgressStore.getState().setActive({
          puzzleId: puzzle.id,
          hingeAngles: exported.hingeAngles,
          undoStack: exported.undoStack,
          moveCount: snapshot.moveCount,
        })
        const near = session.net.hinges.filter((h) => {
          const angle = snapshot.hingeAngles[h.id] ?? 0
          return Math.abs(angle - h.targetAngle) < 0.1
        }).length
        track('level_quit', {
          puzzleId: puzzle.id,
          progressPct: Math.round((near / Math.max(1, session.net.hinges.length)) * 100),
        })
      }
      useUiStore.getState().setScreen('select')
    },

    goNextLevel: () => {
      const { puzzle } = get()
      const nextId = nextPuzzleId(puzzle.id)
      if (!nextId) {
        useUiStore.getState().setScreen('select')
        return
      }
      get().playPuzzle(nextId)
    },

    loadFromUrlOrDefault: () => {
      const params = new URLSearchParams(window.location.search)
      const resolved = resolveLevelQuery(params.get('level'))
      if (resolved && useProgressStore.getState().isUnlocked(resolved)) {
        get().playPuzzle(resolved)
        return
      }
      useUiStore.getState().setScreen('select')
    },

    selectFace: (faceId) => {
      unlockAudio()
      const { session } = get()
      session.selectFace(faceId)
      set({ snapshot: publish(session) })
    },

    dragHinge: (hingeId, angle) => {
      const { session } = get()
      session.dragHinge(hingeId, angle)
      const snap = publish(session)
      if (snap.lastIllegalPair) {
        track('fold_illegal', { puzzleId: session.puzzleId })
        playIllegalFeedback()
      }
      set({ snapshot: snap })
    },

    commitHinge: () => {
      const { session, puzzle } = get()
      const before = session.getSnapshot()
      const hingeId = before.selectedHingeId
      const prevAngle = hingeId != null ? (before.hingeAngles[hingeId] ?? 0) : 0
      session.commitHinge()
      const snap = publish(session)
      if (hingeId) {
        track('fold_commit', { puzzleId: session.puzzleId, hingeId })
        const nextAngle = snap.hingeAngles[hingeId] ?? 0
        const hinge = session.net.hinges.find((h) => h.id === hingeId)
        const snappedToTarget =
          hinge != null && Math.abs(nextAngle - hinge.targetAngle) < 1e-4 && Math.abs(prevAngle - nextAngle) > 1e-4
        if (snappedToTarget || Math.abs(nextAngle - prevAngle) > 1e-3) {
          playSfx('snap')
        }
      }
      if (snap.phase === 'won') {
        playSfx('win')
        track('level_complete', {
          puzzleId: session.puzzleId,
          moves: snap.moveCount,
          durationMs: 0,
        })
        useProgressStore.getState().markComplete(puzzle.id, snap.moveCount)
      }
      set({ snapshot: snap })
    },

    undo: () => {
      const { session } = get()
      session.undo()
      track('undo', { puzzleId: session.puzzleId })
      set({ snapshot: publish(session) })
    },

    reset: () => {
      const { session, puzzle } = get()
      session.reset()
      track('level_start', { puzzleId: puzzle.id, difficulty: puzzle.difficulty })
      set({ snapshot: publish(session) })
    },

    toggleSelectedFold: () => {
      const { session } = get()
      unlockAudio()
      const before = session.getSnapshot().selectedHingeId
      if (!before) return
      const ok = session.toggleHinge(before)
      if (!ok) return
      playSfx('snap')
      track('fold_commit', { puzzleId: session.puzzleId, hingeId: before })
      const snap = publish(session)
      if (snap.phase === 'won') {
        playSfx('win')
        track('level_complete', {
          puzzleId: session.puzzleId,
          moves: snap.moveCount,
          durationMs: 0,
        })
        useProgressStore.getState().markComplete(get().puzzle.id, snap.moveCount)
      }
      set({ snapshot: snap })
    },

    setOrbitEnabled: (enabled) => set({ orbitEnabled: enabled }),
  }
})
