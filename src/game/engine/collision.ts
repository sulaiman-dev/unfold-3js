import { Matrix4, Vector3 } from 'three'
import type { FaceId, Net } from '../types'
import type { FaceMatrices } from './FoldGraph'
import { faceById, parentFaceId } from './edges'

const EPS = 1e-5

type Tri = [Vector3, Vector3, Vector3]

function transformVertex(m: Matrix4, v: [number, number], out: Vector3): Vector3 {
  return out.set(v[0], v[1], 0).applyMatrix4(m)
}

/** Two triangles per quad face (fan from vertex 0). */
function faceTriangles(net: Net, faceId: FaceId, matrices: FaceMatrices): Tri[] {
  const face = faceById(net, faceId)
  const m = matrices[faceId]
  const world = face.vertices.map((v) => transformVertex(m, v, new Vector3()))
  if (world.length < 3) return []

  const tris: Tri[] = []
  for (let i = 1; i < world.length - 1; i++) {
    tris.push([world[0].clone(), world[i].clone(), world[i + 1].clone()])
  }
  return tris
}

/** Tree-adjacent faces share a hinge — contact is allowed. */
function areTreeAdjacent(net: Net, a: FaceId, b: FaceId): boolean {
  return parentFaceId(net, a) === b || parentFaceId(net, b) === a
}

/**
 * Möller–Trumbore style triangle–triangle intersection via separating axes
 * (robust enough for unit-scale paper faces).
 */
function triTriIntersect(a: Tri, b: Tri): boolean {
  // Early reject with AABB
  const amin = new Vector3(
    Math.min(a[0].x, a[1].x, a[2].x),
    Math.min(a[0].y, a[1].y, a[2].y),
    Math.min(a[0].z, a[1].z, a[2].z),
  )
  const amax = new Vector3(
    Math.max(a[0].x, a[1].x, a[2].x),
    Math.max(a[0].y, a[1].y, a[2].y),
    Math.max(a[0].z, a[1].z, a[2].z),
  )
  const bmin = new Vector3(
    Math.min(b[0].x, b[1].x, b[2].x),
    Math.min(b[0].y, b[1].y, b[2].y),
    Math.min(b[0].z, b[1].z, b[2].z),
  )
  const bmax = new Vector3(
    Math.max(b[0].x, b[1].x, b[2].x),
    Math.max(b[0].y, b[1].y, b[2].y),
    Math.max(b[0].z, b[1].z, b[2].z),
  )
  if (
    amax.x < bmin.x - EPS ||
    amin.x > bmax.x + EPS ||
    amax.y < bmin.y - EPS ||
    amin.y > bmax.y + EPS ||
    amax.z < bmin.z - EPS ||
    amin.z > bmax.z + EPS
  ) {
    return false
  }

  return trianglesIntersectPrecise(a, b)
}

function trianglesIntersectPrecise(a: Tri, b: Tri): boolean {
  // Plane of A vs B vertices
  const nA = new Vector3()
    .subVectors(a[1], a[0])
    .cross(new Vector3().subVectors(a[2], a[0]))
  if (nA.lengthSq() < 1e-14) return false
  nA.normalize()
  const dA = -nA.dot(a[0])

  const db = b.map((p) => nA.dot(p) + dA)
  if (
    (db[0] > EPS && db[1] > EPS && db[2] > EPS) ||
    (db[0] < -EPS && db[1] < -EPS && db[2] < -EPS)
  ) {
    return false
  }

  const nB = new Vector3()
    .subVectors(b[1], b[0])
    .cross(new Vector3().subVectors(b[2], b[0]))
  if (nB.lengthSq() < 1e-14) return false
  nB.normalize()
  const dB = -nB.dot(b[0])

  const da = a.map((p) => nB.dot(p) + dB)
  if (
    (da[0] > EPS && da[1] > EPS && da[2] > EPS) ||
    (da[0] < -EPS && da[1] < -EPS && da[2] < -EPS)
  ) {
    return false
  }

  // Coplanar or straddling — use 2D edge tests in the stronger normal plane
  // For MVP paper: treat deep coplanar overlap as collision only if centroids
  // are close and areas overlap significantly. Edge kissing is OK.
  const absNA = Math.abs(nA.z) >= Math.abs(nA.x) && Math.abs(nA.z) >= Math.abs(nA.y)
  const project = (p: Vector3): [number, number] =>
    absNA ? [p.x, p.y] : Math.abs(nA.x) >= Math.abs(nA.y) ? [p.y, p.z] : [p.x, p.z]

  return polygonsOverlap2D(
    a.map(project) as [[number, number], [number, number], [number, number]],
    b.map(project) as [[number, number], [number, number], [number, number]],
  )
}

function polygonsOverlap2D(
  a: [[number, number], [number, number], [number, number]],
  b: [[number, number], [number, number], [number, number]],
): boolean {
  // Separating axis theorem for triangles in 2D
  const axes = [...edgeNormals(a), ...edgeNormals(b)]
  for (const [ax, ay] of axes) {
    let minA = Infinity
    let maxA = -Infinity
    let minB = Infinity
    let maxB = -Infinity
    for (const [x, y] of a) {
      const d = x * ax + y * ay
      minA = Math.min(minA, d)
      maxA = Math.max(maxA, d)
    }
    for (const [x, y] of b) {
      const d = x * ax + y * ay
      minB = Math.min(minB, d)
      maxB = Math.max(maxB, d)
    }
    // Require a small penetration — ignore pure edge contact
    if (maxA <= minB + EPS * 10 || maxB <= minA + EPS * 10) {
      return false
    }
  }

  // All axes overlap with margin → treat as intersecting only if centers are close
  // (filters grazing SAT positives on near-coplanar solved edges)
  const cA = centroid2(a)
  const cB = centroid2(b)
  const dx = cA[0] - cB[0]
  const dy = cA[1] - cB[1]
  return dx * dx + dy * dy < 0.55 * 0.55
}

function edgeNormals(
  tri: [[number, number], [number, number], [number, number]],
): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i < 3; i++) {
    const [x0, y0] = tri[i]
    const [x1, y1] = tri[(i + 1) % 3]
    const ex = x1 - x0
    const ey = y1 - y0
    const len = Math.hypot(ex, ey) || 1
    out.push([-ey / len, ex / len])
  }
  return out
}

function centroid2(
  tri: [[number, number], [number, number], [number, number]],
): [number, number] {
  return [
    (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
    (tri[0][1] + tri[1][1] + tri[2][1]) / 3,
  ]
}

export type CollisionResult = {
  colliding: boolean
  pair?: [FaceId, FaceId]
}

/** Returns first intersecting non-adjacent face pair, if any. */
export function detectCollision(net: Net, matrices: FaceMatrices): CollisionResult {
  const ids = net.faces.map((f) => f.id)
  const trisByFace = new Map<FaceId, Tri[]>()
  for (const id of ids) {
    trisByFace.set(id, faceTriangles(net, id, matrices))
  }

  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i]
      const b = ids[j]
      if (areTreeAdjacent(net, a, b)) continue

      const trisA = trisByFace.get(a)!
      const trisB = trisByFace.get(b)!
      for (const ta of trisA) {
        for (const tb of trisB) {
          if (triTriIntersect(ta, tb)) {
            return { colliding: true, pair: [a, b] }
          }
        }
      }
    }
  }

  return { colliding: false }
}
