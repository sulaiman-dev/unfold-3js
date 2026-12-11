import { Matrix4, Vector3 } from 'three'
import type { Vec2 } from './types'

const _axis = new Vector3()
const _toChild = new Vector3()
const _lift = new Vector3()
const _p0 = new Vector3()
const _t = new Matrix4()
const _r = new Matrix4()
const _tInv = new Matrix4()

export function vec2To3(v: Vec2, z = 0, out = new Vector3()): Vector3 {
  return out.set(v[0], v[1], z)
}

export function faceCentroid2(vertices: Vec2[]): Vec2 {
  let x = 0
  let y = 0
  for (const [vx, vy] of vertices) {
    x += vx
    y += vy
  }
  const n = vertices.length || 1
  return [x / n, y / n]
}

/** Rotation about an axis through `origin` in direction `axis` (unit). */
export function rotationAroundAxis(
  origin: Vector3,
  axis: Vector3,
  angle: number,
  out = new Matrix4(),
): Matrix4 {
  _t.makeTranslation(-origin.x, -origin.y, -origin.z)
  _r.makeRotationAxis(axis, angle)
  _tInv.makeTranslation(origin.x, origin.y, origin.z)
  return out.multiplyMatrices(_tInv, _r.multiply(_t))
}

/**
 * Fold matrix in net space: positive angle lifts the child centroid toward +Z.
 * At angle 0 the matrix is identity (flat net).
 */
export function foldMatrixAroundEdge(
  edgeA: Vec2,
  edgeB: Vec2,
  childCentroid: Vec2,
  angle: number,
  out = new Matrix4(),
): Matrix4 {
  if (Math.abs(angle) < 1e-10) {
    return out.identity()
  }

  _p0.set(edgeA[0], edgeA[1], 0)
  _axis.set(edgeB[0] - edgeA[0], edgeB[1] - edgeA[1], 0)
  if (_axis.lengthSq() < 1e-12) {
    return out.identity()
  }
  _axis.normalize()

  _toChild.set(childCentroid[0] - edgeA[0], childCentroid[1] - edgeA[1], 0)
  _lift.crossVectors(_axis, _toChild)
  if (_lift.z < 0) {
    _axis.negate()
  }

  return rotationAroundAxis(_p0, _axis, angle, out)
}

export function nearlyEqual(a: number, b: number, eps = 1e-4): boolean {
  return Math.abs(a - b) <= eps
}
