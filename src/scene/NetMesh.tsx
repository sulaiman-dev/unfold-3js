import type { ThreeEvent } from '@react-three/fiber'
import { useMemo } from 'react'
import { useSessionStore } from '../state/sessionStore'
import { FaceMesh } from './FaceMesh'
import { HingeHandles } from './HingeHandles'

type NetMeshProps = {
  onFacePointerDown: (faceId: string, event: ThreeEvent<PointerEvent>) => void
  onFaceDoubleClick: (faceId: string) => void
}

export function NetMesh({ onFacePointerDown, onFaceDoubleClick }: NetMeshProps) {
  const snapshot = useSessionStore((s) => s.snapshot)
  const session = useSessionStore((s) => s.session)
  const net = session.net

  const selectedChild =
    snapshot.selectedHingeId != null
      ? session.childOfHinge(snapshot.selectedHingeId)
      : null

  const illegal = new Set(snapshot.lastIllegalPair ?? [])

  const center = useMemo(() => {
    let x = 0
    let y = 0
    let n = 0
    for (const face of net.faces) {
      for (const [vx, vy] of face.vertices) {
        x += vx
        y += vy
        n += 1
      }
    }
    return n ? ([-x / n, -y / n, 0] as const) : ([0, 0, 0] as const)
  }, [net])

  return (
    <group position={center}>
      {net.faces.map((face) => (
        <FaceMesh
          key={face.id}
          face={face}
          matrix={snapshot.matrices[face.id]}
          selected={face.id === selectedChild}
          illegal={illegal.has(face.id)}
          onFacePointerDown={onFacePointerDown}
          onFaceDoubleClick={onFaceDoubleClick}
        />
      ))}
      <HingeHandles
        net={net}
        matrices={snapshot.matrices}
        selectedHingeId={snapshot.selectedHingeId}
      />
    </group>
  )
}
