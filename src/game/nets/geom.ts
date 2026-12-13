import type { Vec2 } from '../types'

const HALF = 0.5

/** Unit square centered at (cx, cy), CCW from bottom-left. */
export function square(cx: number, cy: number): Vec2[] {
  return [
    [cx - HALF, cy - HALF],
    [cx + HALF, cy - HALF],
    [cx + HALF, cy + HALF],
    [cx - HALF, cy + HALF],
  ]
}

/** Reflect point `p` across the infinite line through `a` → `b`. */
export function reflectPointOverLine(p: Vec2, a: Vec2, b: Vec2): Vec2 {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const lenSq = dx * dx + dy * dy || 1
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq
  const projX = a[0] + t * dx
  const projY = a[1] + t * dy
  return [2 * projX - p[0], 2 * projY - p[1]]
}

/**
 * Ensure CCW winding in 2D (positive cross area).
 */
export function ensureCcw(verts: Vec2[]): Vec2[] {
  let area = 0
  for (let i = 0; i < verts.length; i++) {
    const [x0, y0] = verts[i]
    const [x1, y1] = verts[(i + 1) % verts.length]
    area += x0 * y1 - x1 * y0
  }
  return area >= 0 ? verts : [...verts].reverse()
}

export const CUBE_TARGET = Math.PI / 2

/** Fold from flat (π) down to tetra dihedral arccos(1/3). */
export const TETRA_TARGET = Math.acos(-1 / 3)

export const EQ_HEIGHT = Math.sqrt(3) / 2
