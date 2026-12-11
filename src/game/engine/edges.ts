import type { Face, FaceId, Hinge, Net, Vec2 } from '../types'
import { faceCentroid2 } from '../math'

const EPS = 1e-6

function nearly(a: number, b: number): boolean {
  return Math.abs(a - b) <= EPS
}

function samePoint(a: Vec2, b: Vec2): boolean {
  return nearly(a[0], b[0]) && nearly(a[1], b[1])
}

type Edge = { a: Vec2; b: Vec2 }

function faceEdges(face: Face): Edge[] {
  const verts = face.vertices
  const edges: Edge[] = []
  for (let i = 0; i < verts.length; i++) {
    edges.push({ a: verts[i], b: verts[(i + 1) % verts.length] })
  }
  return edges
}

function sameUndirectedEdge(e1: Edge, e2: Edge): boolean {
  return (
    (samePoint(e1.a, e2.a) && samePoint(e1.b, e2.b)) ||
    (samePoint(e1.a, e2.b) && samePoint(e1.b, e2.a))
  )
}

/** Shared edge in net layout space between two faces (endpoints unordered). */
export function findSharedEdge(faceA: Face, faceB: Face): [Vec2, Vec2] | null {
  for (const e1 of faceEdges(faceA)) {
    for (const e2 of faceEdges(faceB)) {
      if (sameUndirectedEdge(e1, e2)) {
        return [e1.a, e1.b]
      }
    }
  }
  return null
}

export function faceById(net: Net, id: FaceId): Face {
  const face = net.faces.find((f) => f.id === id)
  if (!face) throw new Error(`Face not found: ${id}`)
  return face
}

export function hingeById(net: Net, id: string): Hinge {
  const hinge = net.hinges.find((h) => h.id === id)
  if (!hinge) throw new Error(`Hinge not found: ${id}`)
  return hinge
}

/** Child face of a tree hinge (the non-parent side). */
export function childFaceId(net: Net, hinge: Hinge): FaceId {
  for (const [faceId, parentHinge] of Object.entries(net.foldTree)) {
    if (parentHinge === hinge.id) return faceId
  }
  throw new Error(`No child face for hinge ${hinge.id}`)
}

export function parentFaceId(net: Net, childId: FaceId): FaceId | null {
  const hingeId = net.foldTree[childId]
  if (!hingeId) return null
  const hinge = hingeById(net, hingeId)
  const child = childId
  return hinge.faceA === child ? hinge.faceB : hinge.faceA
}

export function sharedEdgeForHinge(net: Net, hinge: Hinge): [Vec2, Vec2] {
  const a = faceById(net, hinge.faceA)
  const b = faceById(net, hinge.faceB)
  const edge = findSharedEdge(a, b)
  if (!edge) {
    throw new Error(`Hinge ${hinge.id} faces do not share an edge in net layout`)
  }
  return edge
}

export function childCentroid(net: Net, hinge: Hinge): Vec2 {
  return faceCentroid2(faceById(net, childFaceId(net, hinge)).vertices)
}

/** Faces in the subtree rooted at `faceId` (including itself), fold-tree order. */
export function subtreeFaces(net: Net, faceId: FaceId): FaceId[] {
  const children = new Map<FaceId, FaceId[]>()
  for (const face of net.faces) {
    children.set(face.id, [])
  }
  for (const face of net.faces) {
    const parent = parentFaceId(net, face.id)
    if (parent) {
      children.get(parent)!.push(face.id)
    }
  }

  const out: FaceId[] = []
  const walk = (id: FaceId) => {
    out.push(id)
    for (const c of children.get(id) ?? []) walk(c)
  }
  walk(faceId)
  return out
}
