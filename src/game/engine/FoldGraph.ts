import { Matrix4 } from 'three'
import type { EdgeId, FaceId, Net } from '../types'
import { foldMatrixAroundEdge } from '../math'
import {
  childCentroid,
  childFaceId,
  hingeById,
  parentFaceId,
  sharedEdgeForHinge,
} from './edges'

export type FaceMatrices = Record<FaceId, Matrix4>

/**
 * Compute per-face world matrices from hinge angles.
 * Face vertices are authored in a shared flat net coordinate system.
 */
export function computeFaceMatrices(
  net: Net,
  hingeAngles: Record<EdgeId, number>,
): FaceMatrices {
  const matrices: FaceMatrices = {}
  const children = new Map<FaceId, FaceId[]>()

  for (const face of net.faces) {
    children.set(face.id, [])
    matrices[face.id] = new Matrix4()
  }

  for (const face of net.faces) {
    const parent = parentFaceId(net, face.id)
    if (parent) {
      children.get(parent)!.push(face.id)
    }
  }

  const visit = (faceId: FaceId, accumulated: Matrix4) => {
    matrices[faceId] = accumulated.clone()

    for (const childId of children.get(faceId) ?? []) {
      const hingeId = net.foldTree[childId]
      if (!hingeId) continue
      const hinge = hingeById(net, hingeId)
      const angle = hingeAngles[hingeId] ?? 0
      const [a, b] = sharedEdgeForHinge(net, hinge)
      const centroid = childCentroid(net, hinge)
      const fold = foldMatrixAroundEdge(a, b, centroid, angle)
      const childAccum = new Matrix4().multiplyMatrices(accumulated, fold)
      visit(childId, childAccum)
    }
  }

  visit(net.rootFaceId, new Matrix4().identity())
  return matrices
}

/** Zero angles for every hinge on the net. */
export function flatAngles(net: Net): Record<EdgeId, number> {
  const angles: Record<EdgeId, number> = {}
  for (const hinge of net.hinges) {
    angles[hinge.id] = 0
  }
  return angles
}

/** All hinges at target (solved pose, ignoring collision). */
export function targetAngles(net: Net): Record<EdgeId, number> {
  const angles: Record<EdgeId, number> = {}
  for (const hinge of net.hinges) {
    angles[hinge.id] = hinge.targetAngle
  }
  return angles
}

export function assertFoldTree(net: Net): void {
  for (const face of net.faces) {
    const hingeId = net.foldTree[face.id]
    if (face.id === net.rootFaceId) {
      if (hingeId !== null) {
        throw new Error(`Root face ${face.id} must have foldTree null`)
      }
      continue
    }
    if (!hingeId) {
      throw new Error(`Face ${face.id} missing foldTree hinge`)
    }
    const hinge = hingeById(net, hingeId)
    const child = childFaceId(net, hinge)
    if (child !== face.id) {
      throw new Error(`foldTree mismatch for ${face.id}`)
    }
  }
}
