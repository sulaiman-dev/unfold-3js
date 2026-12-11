import { useLayoutEffect, useMemo, useRef } from 'react'
import { DoubleSide, Matrix4, Mesh, Shape, ShapeGeometry } from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import type { Face } from '../game/types'
import { FACE_DEFAULT, FACE_ILLEGAL, FACE_SELECTED, faceColors } from './materials'

type FaceMeshProps = {
  face: Face
  matrix: Matrix4
  selected: boolean
  illegal: boolean
  onFacePointerDown: (faceId: string, event: ThreeEvent<PointerEvent>) => void
  onFaceDoubleClick: (faceId: string) => void
}

export function FaceMesh({
  face,
  matrix,
  selected,
  illegal,
  onFacePointerDown,
  onFaceDoubleClick,
}: FaceMeshProps) {
  const meshRef = useRef<Mesh>(null)

  const geometry = useMemo(() => {
    const shape = new Shape()
    const [x0, y0] = face.vertices[0]
    shape.moveTo(x0, y0)
    for (let i = 1; i < face.vertices.length; i++) {
      const [x, y] = face.vertices[i]
      shape.lineTo(x, y)
    }
    shape.closePath()
    const geo = new ShapeGeometry(shape)
    geo.translate(0, 0, 0.001)
    return geo
  }, [face.vertices])

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return
    mesh.matrixAutoUpdate = false
    mesh.matrix.copy(matrix)
    mesh.updateMatrixWorld(true)
  }, [matrix])

  const color = illegal
    ? FACE_ILLEGAL
    : selected
      ? FACE_SELECTED
      : (faceColors[face.id] ?? FACE_DEFAULT)

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      matrixAutoUpdate={false}
      frustumCulled={false}
      onPointerDown={(e) => {
        e.stopPropagation()
        onFacePointerDown(face.id, e)
      }}
      onDoubleClick={(e) => {
        e.stopPropagation()
        onFaceDoubleClick(face.id)
      }}
    >
      {/* Lambert is cheaper than Standard on mobile; flat educational look. */}
      <meshLambertMaterial
        color={color}
        side={DoubleSide}
        transparent={selected || illegal}
        opacity={illegal ? 0.9 : selected ? 0.95 : 1}
      />
    </mesh>
  )
}
