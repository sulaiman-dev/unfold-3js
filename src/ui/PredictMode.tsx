import { useEffect } from 'react'
import { listPredictChallenges } from '../game/predict'
import { usePredictStore } from '../state/predictStore'
import { useUiStore } from '../state/uiStore'
import { NetPreview } from './NetPreview'
import { ghostBtn, overlayPanel, primaryBtn, secondaryBtn } from './styles'

export function PredictMode() {
  const setScreen = useUiStore((s) => s.setScreen)
  const hydrate = usePredictStore((s) => s.hydrate)
  const challengeIndex = usePredictStore((s) => s.challengeIndex)
  const selectedChoiceId = usePredictStore((s) => s.selectedChoiceId)
  const revealed = usePredictStore((s) => s.revealed)
  const correct = usePredictStore((s) => s.correct)
  const attempted = usePredictStore((s) => s.attempted)
  const selectChoice = usePredictStore((s) => s.selectChoice)
  const submit = usePredictStore((s) => s.submit)
  const next = usePredictStore((s) => s.next)

  useEffect(() => {
    hydrate()
  }, [hydrate])

  const challenges = listPredictChallenges()
  const challenge = challenges[challengeIndex]
  if (!challenge) return null

  const isCorrect = revealed && selectedChoiceId === challenge.correctChoiceId

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 5,
        overflow: 'auto',
        touchAction: 'pan-y',
        background:
          'radial-gradient(ellipse at 70% 10%, rgba(232, 196, 124, 0.1), transparent 50%), var(--bg)',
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
          gap: 14,
        }}
      >
        <header style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>Predict</div>
            <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: '0.85rem' }}>
              Train your eye before you fold · {challenge.order}/{challenges.length}
            </p>
          </div>
          <button type="button" onClick={() => setScreen('select')} style={ghostBtn}>
            Back
          </button>
        </header>

        <div style={{ ...overlayPanel, textAlign: 'center' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 700 }}>
            {challenge.skill}
          </div>
          <p style={{ margin: '10px 0 14px', fontWeight: 600, lineHeight: 1.4 }}>
            {challenge.prompt}
          </p>
          <NetPreview netId={challenge.netId} cells={challenge.cells} size={200} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {challenge.choices.map((choice) => {
            const selected = selectedChoiceId === choice.id
            const showCorrect = revealed && choice.id === challenge.correctChoiceId
            const showWrong = revealed && selected && choice.id !== challenge.correctChoiceId
            return (
              <button
                key={choice.id}
                type="button"
                disabled={revealed}
                onClick={() => selectChoice(choice.id)}
                style={{
                  ...secondaryBtn,
                  textAlign: 'left',
                  borderColor: showCorrect
                    ? 'rgba(125, 211, 192, 0.7)'
                    : showWrong
                      ? 'rgba(232, 124, 138, 0.7)'
                      : selected
                        ? 'rgba(125, 211, 192, 0.45)'
                        : 'rgba(138, 154, 168, 0.4)',
                  background: showCorrect
                    ? 'rgba(125, 211, 192, 0.12)'
                    : showWrong
                      ? 'rgba(232, 124, 138, 0.1)'
                      : selected
                        ? 'rgba(125, 211, 192, 0.08)'
                        : 'rgba(15, 20, 25, 0.85)',
                }}
              >
                {choice.label}
              </button>
            )
          })}
        </div>

        {revealed ? (
          <div style={{ ...overlayPanel }}>
            <div
              style={{
                fontWeight: 800,
                color: isCorrect ? 'var(--accent)' : 'var(--accent-warm)',
              }}
            >
              {isCorrect ? 'Correct' : 'Not quite'}
            </div>
            <p style={{ margin: '8px 0 0', color: 'var(--muted)', lineHeight: 1.45, fontSize: '0.9rem' }}>
              {challenge.explain}
            </p>
            <button type="button" onClick={next} style={{ ...primaryBtn, width: '100%', marginTop: 14 }}>
              Next challenge
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={!selectedChoiceId}
            onClick={submit}
            style={{ ...primaryBtn, opacity: selectedChoiceId ? 1 : 0.45 }}
          >
            Check answer
          </button>
        )}

        <p style={{ margin: 0, textAlign: 'center', color: 'var(--muted)', fontSize: '0.75rem' }}>
          Score {correct}/{attempted || 0} lifetime
        </p>
      </div>
    </div>
  )
}
