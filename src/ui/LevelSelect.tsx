import { listPuzzles } from '../game/puzzles'
import { useProgressStore } from '../state/progressStore'
import { useSessionStore } from '../state/sessionStore'
import { useUiStore } from '../state/uiStore'
import { LegalOrPrivacy } from './LegalOrPrivacy'
import { ghostBtn, overlayPanel, primaryBtn } from './styles'

export function LevelSelect() {
  const levels = listPuzzles()
  const completed = useProgressStore((s) => s.completed)
  const bestMoves = useProgressStore((s) => s.bestMoves)
  const active = useProgressStore((s) => s.active)
  const isUnlocked = useProgressStore((s) => s.isUnlocked)
  const playPuzzle = useSessionStore((s) => s.playPuzzle)
  const resumeActive = useSessionStore((s) => s.resumeActive)
  const openSettings = useUiStore((s) => s.openSettings)
  const setScreen = useUiStore((s) => s.setScreen)

  const doneCount = completed.length

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 5,
        overflow: 'auto',
        touchAction: 'pan-y',
        background:
          'radial-gradient(ellipse at 50% 0%, rgba(125, 211, 192, 0.12), transparent 55%), var(--bg)',
        padding:
          'max(20px, env(safe-area-inset-top)) 16px max(24px, env(safe-area-inset-bottom))',
      }}
    >
      <div
        style={{
          maxWidth: 420,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <header style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '0.02em' }}>
              Unfold<span style={{ color: 'var(--accent)' }}>!</span>
            </div>
            <p style={{ margin: '6px 0 0', color: 'var(--muted)', fontSize: '0.9rem' }}>
              Learn nets used in packaging & making · {doneCount}/{levels.length} complete
            </p>
          </div>
          <button type="button" onClick={openSettings} style={ghostBtn} aria-label="Settings">
            Settings
          </button>
        </header>

        <button
          type="button"
          onClick={() => setScreen('predict')}
          style={{
            ...overlayPanel,
            textAlign: 'left',
            cursor: 'pointer',
            color: 'inherit',
            touchAction: 'manipulation',
            borderColor: 'rgba(232, 196, 124, 0.35)',
          }}
        >
          <div style={{ fontSize: '0.75rem', color: 'var(--accent-warm)', fontWeight: 700 }}>
            New in v1
          </div>
          <div style={{ marginTop: 6, fontWeight: 800, fontSize: '1.05rem' }}>Predict mode</div>
          <div style={{ marginTop: 4, fontSize: '0.8rem', color: 'var(--muted)' }}>
            Look at a net → guess the solid. Trains spatial judgment without folding.
          </div>
        </button>

        {active && isUnlocked(active.puzzleId) && (
          <div style={{ ...overlayPanel, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontWeight: 700 }}>Resume puzzle</div>
              <div style={{ marginTop: 4, color: 'var(--muted)', fontSize: '0.85rem' }}>
                You left a fold in progress.
              </div>
            </div>
            <button type="button" onClick={() => resumeActive()} style={primaryBtn}>
              Continue
            </button>
          </div>
        )}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 10,
          }}
        >
          {levels.map((level) => {
            const unlocked = isUnlocked(level.id)
            const done = completed.includes(level.id)
            const best = bestMoves[level.id]

            return (
              <button
                key={level.id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && playPuzzle(level.id)}
                style={{
                  ...overlayPanel,
                  textAlign: 'left',
                  cursor: unlocked ? 'pointer' : 'not-allowed',
                  opacity: unlocked ? 1 : 0.45,
                  padding: 14,
                  minHeight: 108,
                  touchAction: 'manipulation',
                  color: 'inherit',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: '0.75rem',
                    color: 'var(--muted)',
                  }}
                >
                  <span>#{level.order}</span>
                  <span>{done ? 'Done' : unlocked ? `D${level.difficulty}` : 'Locked'}</span>
                </div>
                <div style={{ marginTop: 8, fontWeight: 700, fontSize: '1rem' }}>{level.title}</div>
                <div style={{ marginTop: 6, fontSize: '0.75rem', color: 'var(--accent)' }}>
                  {level.skill ?? 'Spatial skill'}
                </div>
                <div style={{ marginTop: 4, fontSize: '0.72rem', color: 'var(--muted)' }}>
                  {unlocked
                    ? best != null
                      ? `Best ${best} moves`
                      : 'Tap to play'
                    : 'Complete previous level'}
                </div>
              </button>
            )
          })}
        </div>

        <LegalOrPrivacy />
      </div>
    </div>
  )
}
