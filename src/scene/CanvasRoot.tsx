import { Canvas } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { useCallback } from 'react'
import { usePointerFold } from '../input/usePointerFold'
import { useSessionStore } from '../state/sessionStore'
import { useSettingsStore } from '../state/settingsStore'
import { CameraRig } from './CameraRig'
import { NetMesh } from './NetMesh'

/** Full-viewport WebGL shell. DPR capped for mobile battery/perf. */
export function CanvasRoot() {
  const { beginFold } = usePointerFold()
  const selectFace = useSessionStore((s) => s.selectFace)
  const toggleSelectedFold = useSessionStore((s) => s.toggleSelectedFold)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)

  const onFacePointerDown = useCallback(
    (faceId: string, event: ThreeEvent<PointerEvent>) => {
      selectFace(faceId)
      const native = event.nativeEvent
      beginFold(faceId, native.clientX, native.clientY, native.pointerId)
    },
    [beginFold, selectFace],
  )

  const onFaceDoubleClick = useCallback(
    (faceId: string) => {
      selectFace(faceId)
      // Defer so selection lands before toggle reads selectedHingeId
      queueMicrotask(() => toggleSelectedFold())
    },
    [selectFace, toggleSelectedFold],
  )

  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [1.2, -2.8, 4.2], fov: 42, near: 0.1, far: 100 }}
      gl={{
        antialias: !reducedMotion,
        powerPreference: 'high-performance',
        stencil: false,
        depth: true,
      }}
      style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none' }}
      onCreated={({ camera, gl }) => {
        camera.up.set(0, 0, 1)
        camera.lookAt(0.5, 0, 0)
        gl.setClearColor('#0f1419')
      }}
    >
      <color attach="background" args={['#0f1419']} />
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, -2, 6]} intensity={0.85} />
      <NetMesh
        onFacePointerDown={onFacePointerDown}
        onFaceDoubleClick={onFaceDoubleClick}
      />
      <CameraRig />
    </Canvas>
  )
}
