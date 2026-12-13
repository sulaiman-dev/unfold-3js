import { useMemo } from 'react'
import { getNet } from '../game/nets'
import type { PredictCell } from '../game/predict'
import { faceColors } from '../scene/materials'

type NetPreviewProps = {
  netId?: string
  cells?: PredictCell[]
  size?: number
}

const DEFAULT_COLORS = ['#7dd3c0', '#e8c47c', '#c4a5e8', '#7eb6e8', '#e87c8a', '#9ad27a', '#8a9aa8']

type Poly = { id: string; points: string; color: string }

/** Lightweight 2D SVG of a net — used in Predict mode (no WebGL). */
export function NetPreview({ netId, cells, size = 220 }: NetPreviewProps) {
  const polys = useMemo((): Poly[] => {
    if (cells?.length) {
      return cells.map((c, i) => {
        const x0 = c.cx - 0.5
        const y0 = -(c.cy + 0.5)
        const pts = [
          [x0, y0],
          [x0 + 1, y0],
          [x0 + 1, y0 + 1],
          [x0, y0 + 1],
        ]
        return {
          id: c.id,
          points: pts.map(([x, y]) => `${x},${y}`).join(' '),
          color: c.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length],
        }
      })
    }
    if (!netId) return []
    const net = getNet(netId)
    return net.faces.map((face, i) => ({
      id: face.id,
      // Flip Y so net layout matches engine (Y up) in SVG (Y down)
      points: face.vertices.map(([x, y]) => `${x},${-y}`).join(' '),
      color: faceColors[face.id] ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length],
    }))
  }, [netId, cells])

  if (!polys.length) return null

  const all = polys.flatMap((p) =>
    p.points.split(' ').map((pair) => {
      const [x, y] = pair.split(',').map(Number)
      return { x, y }
    }),
  )
  const pad = 0.35
  const minX = Math.min(...all.map((p) => p.x)) - pad
  const minY = Math.min(...all.map((p) => p.y)) - pad
  const maxX = Math.max(...all.map((p) => p.x)) + pad
  const maxY = Math.max(...all.map((p) => p.y)) + pad
  const vb = `${minX} ${minY} ${maxX - minX} ${maxY - minY}`

  return (
    <svg
      width={size}
      height={size}
      viewBox={vb}
      role="img"
      aria-label="Net diagram"
      style={{ display: 'block', margin: '0 auto', maxWidth: '100%' }}
    >
      {polys.map((p) => (
        <polygon
          key={p.id}
          points={p.points}
          fill={p.color}
          stroke="#0f1419"
          strokeWidth={0.06}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  )
}
