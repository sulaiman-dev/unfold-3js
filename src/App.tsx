import { useEffect } from 'react'
import { CanvasRoot } from './scene/CanvasRoot'
import { useProgressStore } from './state/progressStore'
import { useSessionStore } from './state/sessionStore'
import { useSettingsStore } from './state/settingsStore'
import { useUiStore } from './state/uiStore'
import { Shell } from './ui/Shell'

export default function App() {
  const hydrateProgress = useProgressStore((s) => s.hydrateFromStorage)
  const hydrateSettings = useSettingsStore((s) => s.hydrateFromStorage)
  const setOnboardingVisible = useUiStore((s) => s.setOnboardingVisible)
  const loadFromUrlOrDefault = useSessionStore((s) => s.loadFromUrlOrDefault)

  useEffect(() => {
    hydrateProgress()
    hydrateSettings()
    loadFromUrlOrDefault()
    if (!useSettingsStore.getState().onboardingDone) {
      setOnboardingVisible(true)
    }
  }, [hydrateProgress, hydrateSettings, loadFromUrlOrDefault, setOnboardingVisible])

  return (
    <Shell>
      <CanvasRoot />
    </Shell>
  )
}
