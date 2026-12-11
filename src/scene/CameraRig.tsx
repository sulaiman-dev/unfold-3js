import { OrbitControls } from '@react-three/drei'
import { useSessionStore } from '../state/sessionStore'
import { useSettingsStore } from '../state/settingsStore'

export function CameraRig() {
  const orbitEnabled = useSessionStore((s) => s.orbitEnabled)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)

  return (
    <OrbitControls
      enabled={orbitEnabled}
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      enablePan={false}
      minDistance={2}
      maxDistance={10}
      makeDefault
    />
  )
}
