import { useCallback, useEffect, useRef } from 'react'
import { useSessionStore } from '../state/sessionStore'
import { angleFromDrag } from './gestures'

type DragState = {
  hingeId: string
  startX: number
  startY: number
  startAngle: number
  pointerId: number
  moved: boolean
}

const CLICK_PX = 6

/**
 * Face pointer-down starts a fold drag.
 * Tiny movement = tap (select only); larger movement folds.
 * Orbit disabled while dragging.
 */
export function usePointerFold() {
  const dragRef = useRef<DragState | null>(null)
  const dragHinge = useSessionStore((s) => s.dragHinge)
  const commitHinge = useSessionStore((s) => s.commitHinge)
  const setOrbitEnabled = useSessionStore((s) => s.setOrbitEnabled)
  const session = useSessionStore((s) => s.session)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current
      if (!drag || e.pointerId !== drag.pointerId) return
      const dx = e.clientX - drag.startX
      const dy = e.clientY - drag.startY
      if (!drag.moved && Math.hypot(dx, dy) < CLICK_PX) return
      drag.moved = true
      e.preventDefault()
      const next = angleFromDrag(drag.startAngle, dx, dy)
      dragHinge(drag.hingeId, next)
    }

    const onUp = (e: PointerEvent) => {
      const drag = dragRef.current
      if (!drag || e.pointerId !== drag.pointerId) return
      const didDrag = drag.moved
      dragRef.current = null
      if (didDrag) {
        commitHinge()
      } else {
        // Tap only — drop empty checkpoint
        useSessionStore.getState().undo()
      }
      setOrbitEnabled(true)
    }

    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [commitHinge, dragHinge, setOrbitEnabled])

  const beginFold = useCallback(
    (faceId: string, clientX: number, clientY: number, pointerId: number) => {
      const hingeId = session.hingeForFace(faceId)
      if (!hingeId) return false

      const snap = session.getSnapshot()
      session.checkpoint()
      dragRef.current = {
        hingeId,
        startX: clientX,
        startY: clientY,
        startAngle: snap.hingeAngles[hingeId] ?? 0,
        pointerId,
        moved: false,
      }
      setOrbitEnabled(false)
      return true
    },
    [session, setOrbitEnabled],
  )

  return { beginFold }
}
