type EventProps = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string | number | boolean> }) => void
  }
}

/**
 * Thin analytics wrapper.
 * Set `VITE_PLAUSIBLE_DOMAIN` (e.g. unfold.example.com) to enable cookieless Plausible.
 */
export function track(event: string, props?: EventProps): void {
  if (import.meta.env.DEV) {
    console.debug(`[analytics] ${event}`, props ?? {})
  }

  const clean: Record<string, string | number | boolean> = {}
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value !== undefined) clean[key] = value
    }
  }

  if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
    window.plausible(event, Object.keys(clean).length ? { props: clean } : undefined)
  }
}

/** Inject Plausible when a domain is configured at build time. */
export function initAnalytics(): void {
  const domain = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined
  if (!domain || typeof document === 'undefined') return
  if (document.querySelector('script[data-unfold-plausible]')) return

  const script = document.createElement('script')
  script.defer = true
  script.dataset.domain = domain
  script.dataset.unfoldPlausible = '1'
  script.src = 'https://plausible.io/js/script.tagged-events.js'
  document.head.appendChild(script)
}
