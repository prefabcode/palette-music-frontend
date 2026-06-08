// Small display helpers for the browse view.

/** Human label for an open-ended list-type key ("Decade" -> "Decades"). */
export function typeLabel(key: string): string {
  const known: Record<string, string> = {
    Decade: 'Decades',
    Year: 'Years',
    Genre: 'Genres',
  }
  if (known[key]) return known[key]
  // Fallback: capitalize and naive-pluralize an unknown future type.
  const cap = key.charAt(0).toUpperCase() + key.slice(1)
  return cap.endsWith('s') ? cap : `${cap}s`
}

/** Preferred section order; unknown types fall after, alphabetically. */
const TYPE_ORDER = ['Decade', 'Year', 'Genre']
export function sortTypeKeys(keys: string[]): string[] {
  return [...keys].sort((a, b) => {
    const ia = TYPE_ORDER.indexOf(a)
    const ib = TYPE_ORDER.indexOf(b)
    if (ia !== -1 && ib !== -1) return ia - ib
    if (ia !== -1) return -1
    if (ib !== -1) return 1
    return a.localeCompare(b)
  })
}

/** Deterministic hue (0-359) from a string, so each list gets a stable color. */
export function hueFromString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash) % 360
}

/** A rich, dark gradient derived from a slug — used as tile artwork. */
export function tileGradient(slug: string): string {
  const h = hueFromString(slug)
  const h2 = (h + 38) % 360
  return `linear-gradient(145deg, hsl(${h} 55% 26%), hsl(${h2} 50% 13%))`
}
