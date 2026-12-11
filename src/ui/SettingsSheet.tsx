import type { CSSProperties } from 'react'
import { useSettingsStore } from '../state/settingsStore'
import { useUiStore } from '../state/uiStore'
import { ghostBtn, overlayPanel, secondaryBtn } from './styles'

export function SettingsSheet() {
  const open = useUiStore((s) => s.settingsOpen)
  const closeSettings = useUiStore((s) => s.closeSettings)
  const sfx = useSettingsStore((s) => s.sfx)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)
  const setSfx = useSettingsStore((s) => s.setSfx)
  const setReducedMotion = useSettingsStore((s) => s.setReducedMotion)
  const resetOnboarding = useSettingsStore((s) => s.resetOnboarding)
  const setOnboardingVisible = useUiStore((s) => s.setOnboardingVisible)

  if (!open) return null

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 7,
        background: 'rgba(15, 20, 25, 0.55)',
        display: 'grid',
        placeItems: 'end center',
        padding: '16px 16px max(20px, env(safe-area-inset-bottom))',
      }}
      onClick={closeSettings}
    >
      <div
        style={{ ...overlayPanel, width: 'min(100%, 400px)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Settings</div>
          <button type="button" onClick={closeSettings} style={ghostBtn}>
            Close
          </button>
        </div>

        <label style={rowStyle}>
          <span>Sound effects</span>
          <input type="checkbox" checked={sfx} onChange={(e) => setSfx(e.target.checked)} />
        </label>

        <label style={rowStyle}>
          <span>Reduced motion</span>
          <input
            type="checkbox"
            checked={reducedMotion}
            onChange={(e) => setReducedMotion(e.target.checked)}
          />
        </label>

        <button
          type="button"
          style={{ ...secondaryBtn, width: '100%', marginTop: 8 }}
          onClick={() => {
            resetOnboarding()
            closeSettings()
            setOnboardingVisible(true)
          }}
        >
          Replay tips
        </button>
      </div>
    </div>
  )
}

const rowStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: 12,
  marginTop: 16,
  fontSize: '0.95rem',
  touchAction: 'manipulation',
}
