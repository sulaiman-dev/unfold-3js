import { Line } from '@react-three/drei'
import { useMemo } from 'react'
import { Vector3 } from 'three'
import type { FaceMatrices } from '../game/engine/FoldGraph'
import { sharedEdgeForHinge } from '../game/engine/edges'
import type { Net } from '../game/types'

type HingeHandlesProps = {
  net: Net
  matrices: FaceMatrices
  selectedHingeId: string | null
}

/** Subtle edge lines for hinges; selected hinge draws brighter. */
export function HingeHandles({ net, matrices, selectedHingeId }: HingeHandlesProps) {
  const lines = useMemo(() => {
    return net.hinges.map((hinge) => {
      const [a, b] = sharedEdgeForHinge(net, hinge)
      const childId = Object.entries(net.foldTree).find(([, h]) => h === hinge.id)?.[0]
      const parentId =
        childId != null
          ? hinge.faceA === childId
            ? hinge.faceB
            : hinge.faceA
          : hinge.faceA
      const m = matrices[parentId] ?? matrices[hinge.faceA]
      const p0 = new Vector3(a[0], a[1], 0.012).applyMatrix4(m)
      const p1 = new Vector3(b[0], b[1], 0.012).applyMatrix4(m)
      return { id: hinge.id, points: [p0, p1] }
    })
  }, [net, matrices])

  return (
    <group>
      {lines.map(({ id, points }) => (
        <Line
          key={id}
          points={points}
          color={id === selectedHingeId ? '#ffffff' : '#5a6a78'}
          lineWidth={id === selectedHingeId ? 2 : 1}
          transparent
          opacity={id === selectedHingeId ? 1 : 0.55}
        />
      ))}
    </group>
  )
}
