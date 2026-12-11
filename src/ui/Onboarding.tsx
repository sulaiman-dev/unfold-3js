import { useState } from 'react'
import { useSettingsStore } from '../state/settingsStore'
import { useUiStore } from '../state/uiStore'
import { ghostBtn, overlayPanel, primaryBtn, secondaryBtn } from './styles'

const STEPS = [
  {
    title: 'Pick a flap',
    body: 'Tap any colored face (not the center). That face is the flap you will fold.',
  },
  {
    title: 'Fold the easy way',
    body: 'Press the Fold button (or double-click the flap) to snap 0° ↔ 90°. Dragging still works if you prefer.',
  },
  {
    title: 'Build a real skill',
    body: 'You are reading a net — the same flat pattern used for packaging, sheet metal, and papercraft. Close every flap to finish the solid.',
  },
] as const

export function Onboarding() {
  const visible = useUiStore((s) => s.onboardingVisible)
  const setOnboardingVisible = useUiStore((s) => s.setOnboardingVisible)
  const completeOnboarding = useSettingsStore((s) => s.completeOnboarding)
  const [step, setStep] = useState(0)

  if (!visible) return null

  const last = step >= STEPS.length - 1
  const current = STEPS[step]

  const finish = () => {
    completeOnboarding()
    setOnboardingVisible(false)
    setStep(0)
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 8,
        display: 'grid',
        placeItems: 'end center',
        padding: '16px 16px max(20px, env(safe-area-inset-bottom))',
        background: 'rgba(15, 20, 25, 0.55)',
      }}
    >
      <div style={{ ...overlayPanel, width: 'min(100%, 400px)' }}>
        <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
          Tip {step + 1}/{STEPS.length}
        </div>
        <div style={{ marginTop: 8, fontSize: '1.2rem', fontWeight: 800 }}>{current.title}</div>
        <p style={{ margin: '10px 0 0', color: 'var(--muted)', lineHeight: 1.45 }}>{current.body}</p>
        <div
          style={{
            marginTop: 18,
            display: 'flex',
            gap: 8,
            justifyContent: 'space-between',
            flexWrap: 'wrap',
          }}
        >
          <button type="button" onClick={finish} style={ghostBtn}>
            Skip
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            {step > 0 && (
              <button type="button" onClick={() => setStep((s) => s - 1)} style={secondaryBtn}>
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => (last ? finish() : setStep((s) => s + 1))}
              style={primaryBtn}
            >
              {last ? 'Start folding' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
