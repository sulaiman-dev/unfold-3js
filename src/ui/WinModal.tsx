import { nextPuzzleId } from '../game/puzzles'
import { useSessionStore } from '../state/sessionStore'
import { useSettingsStore } from '../state/settingsStore'
import { useUiStore } from '../state/uiStore'
import { overlayPanel, primaryBtn, secondaryBtn } from './styles'

export function WinModal() {
  const puzzle = useSessionStore((s) => s.puzzle)
  const snapshot = useSessionStore((s) => s.snapshot)
  const reset = useSessionStore((s) => s.reset)
  const goNextLevel = useSessionStore((s) => s.goNextLevel)
  const setScreen = useUiStore((s) => s.setScreen)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)

  if (snapshot.phase !== 'won') return null

  const hasNext = nextPuzzleId(puzzle.id) != null

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 4,
        display: 'grid',
        placeItems: 'center',
        padding: 16,
        background: 'rgba(15, 20, 25, 0.45)',
      }}
    >
      <div
        style={{
          ...overlayPanel,
          width: 'min(100%, 340px)',
          textAlign: 'center',
          boxShadow: '0 0 0 1px rgba(125, 211, 192, 0.25), 0 16px 48px rgba(0,0,0,0.35)',
          animation: reducedMotion ? undefined : 'unfold-win-pop 420ms ease-out',
        }}
      >
        <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700 }}>Solved</div>
        <div style={{ marginTop: 8, fontSize: '1.25rem', fontWeight: 800 }}>{puzzle.title}</div>
        <div style={{ marginTop: 8, color: 'var(--muted)', fontSize: '0.9rem' }}>
          {snapshot.moveCount} moves
        </div>
        <div
          style={{
            marginTop: 18,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          {hasNext && (
            <button type="button" onClick={goNextLevel} style={primaryBtn}>
              Next level
            </button>
          )}
          <button type="button" onClick={reset} style={secondaryBtn}>
            Replay
          </button>
          <button type="button" onClick={() => setScreen('select')} style={secondaryBtn}>
            Levels
          </button>
        </div>
      </div>
    </div>
  )
}
