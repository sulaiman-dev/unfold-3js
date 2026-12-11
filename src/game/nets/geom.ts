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

export const CUBE_TARGET = Math.PI / 2
