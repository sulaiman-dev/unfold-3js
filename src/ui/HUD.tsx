import { useState } from 'react'
import { track } from '../analytics/events'
import { listPuzzles } from '../game/puzzles'
import { useSessionStore } from '../state/sessionStore'
import { primaryBtn, secondaryBtn } from './styles'

export function HUD() {
  const puzzle = useSessionStore((s) => s.puzzle)
  const snapshot = useSessionStore((s) => s.snapshot)
  const undo = useSessionStore((s) => s.undo)
  const reset = useSessionStore((s) => s.reset)
  const leaveToSelect = useSessionStore((s) => s.leaveToSelect)
  const toggleSelectedFold = useSessionStore((s) => s.toggleSelectedFold)
  const [hintIndex, setHintIndex] = useState(0)

  const hasSelection = snapshot.selectedHingeId != null
  const hints = puzzle.hints ?? []
  const skill = puzzle.skill
  const why = puzzle.whyItMatters

  const showHint = () => {
    if (!hints.length) return
    setHintIndex((i) => (i + 1) % hints.length)
    track('hint_used', { puzzleId: puzzle.id })
  }

  return (
    <>
      <header
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: 'max(12px, env(safe-area-inset-top)) 12px 0',
          zIndex: 3,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        <button
          type="button"
          onClick={leaveToSelect}
          style={{ ...secondaryBtn, padding: '10px 14px' }}
        >
          Levels
        </button>
        <div style={{ flex: 1, minWidth: 0, pointerEvents: 'none' }}>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>
            {puzzle.order}/{listPuzzles().length}. {puzzle.title}
          </div>
          <div style={{ marginTop: 2, fontSize: '0.75rem', color: 'var(--accent)' }}>
            {skill ?? 'Spatial reasoning'}
          </div>
          <div style={{ marginTop: 2, fontSize: '0.72rem', color: 'var(--muted)' }}>
            Tap a flap · drag to fold · or press Fold
          </div>
        </div>
        {hints.length > 0 && (
          <button type="button" onClick={showHint} style={{ ...secondaryBtn, padding: '10px 14px' }}>
            Hint
          </button>
        )}
      </header>

      {(why || hints[hintIndex]) && (
        <div
          style={{
            position: 'absolute',
            top: 'max(76px, calc(env(safe-area-inset-top) + 64px))',
            left: 12,
            right: 12,
            zIndex: 3,
            pointerEvents: 'none',
            padding: '10px 12px',
            borderRadius: 12,
            background: 'rgba(15, 20, 25, 0.82)',
            border: '1px solid rgba(138, 154, 168, 0.25)',
            fontSize: '0.78rem',
            lineHeight: 1.45,
            color: 'var(--muted)',
          }}
        >
          {hints[hintIndex] && (
            <div style={{ color: 'var(--ink)' }}>
              <strong style={{ color: 'var(--accent-warm)' }}>Hint:</strong> {hints[hintIndex]}
            </div>
          )}
          {why && (
            <div style={{ marginTop: hints[hintIndex] ? 6 : 0 }}>
              <strong style={{ color: 'var(--accent)' }}>Why it matters:</strong> {why}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: 'max(14px, env(safe-area-inset-bottom))',
          display: 'flex',
          gap: 8,
          justifyContent: 'center',
          flexWrap: 'wrap',
          zIndex: 3,
        }}
      >
        <button type="button" onClick={undo} style={secondaryBtn}>
          Undo
        </button>
        <button type="button" onClick={reset} style={secondaryBtn}>
          Reset
        </button>
        <button
          type="button"
          onClick={toggleSelectedFold}
          disabled={!hasSelection}
          style={{
            ...primaryBtn,
            opacity: hasSelection ? 1 : 0.45,
          }}
        >
          Fold
        </button>
        <div
          style={{
            ...secondaryBtn,
            borderColor: 'rgba(125, 211, 192, 0.35)',
            color: 'var(--accent)',
            pointerEvents: 'none',
          }}
        >
          Moves {snapshot.moveCount}
        </div>
      </div>
    </>
  )
}
