import type { StreamerName, UserAlbum } from '@/api/types'

/** Exact streamer-name -> album URL-field mapping (casing is fixed by backend). */
const URL_FIELD: Record<StreamerName, keyof UserAlbum> = {
  Spotify: 'spotifyUrl',
  AppleMusic: 'appleMusicUrl',
  Qobuz: 'qobuzUrl',
  Youtube: 'youtubeUrl',
  SoundCloud: 'soundCloudUrl',
  Tidal: 'tidalUrl',
  Deezer: 'deezerUrl',
}

/** Human-friendly labels for display. */
export const STREAMER_LABEL: Record<StreamerName, string> = {
  Spotify: 'Spotify',
  AppleMusic: 'Apple Music',
  Qobuz: 'Qobuz',
  Youtube: 'YouTube',
  SoundCloud: 'SoundCloud',
  Tidal: 'Tidal',
  Deezer: 'Deezer',
}

/**
 * Brand color + short glyph per streamer. First-pass visuals: a brand-colored
 * chip with a short label. Real brand logos can replace this in the visual pass.
 */
export const STREAMER_BRAND: Record<StreamerName, { color: string; short: string }> = {
  Spotify: { color: '#1DB954', short: 'S' },
  AppleMusic: { color: '#FA2D48', short: 'A' },
  Youtube: { color: '#FF0000', short: 'YT' },
  SoundCloud: { color: '#FF5500', short: 'SC' },
  Tidal: { color: '#00CFE6', short: 'T' },
  Qobuz: { color: '#2A6DF4', short: 'Q' },
  Deezer: { color: '#A238FF', short: 'D' },
}

/** Stable display order for the overflow menu. */
export const STREAMER_ORDER: StreamerName[] = [
  'Spotify',
  'AppleMusic',
  'Youtube',
  'Tidal',
  'Qobuz',
  'Deezer',
  'SoundCloud',
]

export interface StreamerLink {
  name: StreamerName
  label: string
  url: string
}

function linkFor(album: UserAlbum, name: StreamerName): StreamerLink | null {
  const url = album[URL_FIELD[name]] as string | null
  return url ? { name, label: STREAMER_LABEL[name], url } : null
}

/** All available (non-null) streaming links for an album, in display order. */
export function availableLinks(album: UserAlbum): StreamerLink[] {
  return STREAMER_ORDER.map((name) => linkFor(album, name)).filter(
    (l): l is StreamerLink => l !== null,
  )
}

/**
 * Resolve the album's links into a primary (the user's preferred streamer, if
 * set and available for this album) and the rest for the overflow menu.
 *
 * - preferred set + URL exists  -> primary = preferred, overflow = the others
 * - preferred null OR no URL     -> primary = null,      overflow = all available
 */
export function resolveStreamers(
  album: UserAlbum,
  preferred: StreamerName | null,
): { primary: StreamerLink | null; overflow: StreamerLink[] } {
  const all = availableLinks(album)
  if (preferred) {
    const primary = all.find((l) => l.name === preferred) ?? null
    if (primary) {
      return { primary, overflow: all.filter((l) => l.name !== preferred) }
    }
  }
  return { primary: null, overflow: all }
}

export function useStreamers() {
  return { availableLinks, resolveStreamers, STREAMER_LABEL, STREAMER_ORDER }
}
