import type { CSSProperties } from 'react'

export const overlayPanel: CSSProperties = {
  background: 'rgba(15, 20, 25, 0.94)',
  border: '1px solid rgba(138, 154, 168, 0.28)',
  borderRadius: 16,
  padding: 20,
}

export const primaryBtn: CSSProperties = {
  pointerEvents: 'auto',
  border: 'none',
  background: 'var(--accent)',
  color: '#0f1419',
  borderRadius: 999,
  padding: '12px 20px',
  fontSize: '0.95rem',
  fontWeight: 700,
  touchAction: 'manipulation',
}

export const secondaryBtn: CSSProperties = {
  pointerEvents: 'auto',
  border: '1px solid rgba(138, 154, 168, 0.4)',
  background: 'rgba(15, 20, 25, 0.85)',
  color: 'var(--ink)',
  borderRadius: 999,
  padding: '12px 18px',
  fontSize: '0.9rem',
  fontWeight: 600,
  touchAction: 'manipulation',
}

export const ghostBtn: CSSProperties = {
  ...secondaryBtn,
  background: 'transparent',
  borderColor: 'transparent',
  color: 'var(--muted)',
  padding: '10px 12px',
}
