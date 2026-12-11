/** Radians of fold per pixel — higher = less drag distance on laptop trackpads. */
export const FOLD_RAD_PER_PX = 0.022

/**
 * Map pointer movement to fold angle.
 * Uses the dominant axis so trackpad / mouse feel natural in any drag direction.
 */
export function angleFromDrag(
  startAngle: number,
  deltaX: number,
  deltaY: number,
): number {
  const dominant = Math.abs(deltaY) >= Math.abs(deltaX) ? -deltaY : deltaX
  return startAngle + dominant * FOLD_RAD_PER_PX
}
