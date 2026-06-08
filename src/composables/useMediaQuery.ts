import { onBeforeUnmount, ref } from 'vue'

/** Reactive `matchMedia` — true while the query matches. */
export function useMediaQuery(query: string) {
  const matches = ref(false)

  // SSR-safe guard (no-op if matchMedia is unavailable).
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mql = window.matchMedia(query)
    matches.value = mql.matches
    const handler = (e: MediaQueryListEvent) => (matches.value = e.matches)
    mql.addEventListener('change', handler)
    onBeforeUnmount(() => mql.removeEventListener('change', handler))
  }

  return matches
}

/** Convenience: desktop = viewport >= 768px (matches $bp-md). */
export function useIsDesktop() {
  return useMediaQuery('(min-width: 768px)')
}
