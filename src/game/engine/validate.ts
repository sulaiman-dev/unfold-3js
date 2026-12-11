import type { EdgeId, Net } from '../types'
import { nearlyEqual } from '../math'

export const ANGLE_EPS = 0.1 // ~6°
export const SNAP_THRESHOLD = 0.28 // ~16° — easier desktop release snap

export function hingesAtTargets(
  net: Net,
  hingeAngles: Record<EdgeId, number>,
  eps = ANGLE_EPS,
): boolean {
  return net.hinges.every((h) => nearlyEqual(hingeAngles[h.id] ?? 0, h.targetAngle, eps))
}

/**
 * MVP win condition: all hinges near targets.
 * Collision is enforced during folding; edge-kissing on a closed solid
 * is too noisy to require a clean collision result at the goal pose.
 */
export function isSolved(net: Net, hingeAngles: Record<EdgeId, number>): boolean {
  return hingesAtTargets(net, hingeAngles)
}

export function snapAngle(angle: number, target: number, threshold = SNAP_THRESHOLD): number {
  if (Math.abs(angle - target) <= threshold) return target
  if (Math.abs(angle - 0) <= threshold * 0.5) return 0
  return angle
}

export function clampAngle(angle: number, target: number): number {
  const max = Math.max(target, 0) + 0.12
  const min = Math.min(target, 0) - 0.02
  return Math.min(max, Math.max(min, angle))
}
