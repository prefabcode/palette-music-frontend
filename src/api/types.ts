// API response/domain types, mirroring palette-music-api-contract.md.

/** Exact streamer enum strings from the backend. Casing is fixed — match verbatim. */
export type StreamerName =
  | 'Spotify'
  | 'AppleMusic'
  | 'Qobuz'
  | 'Youtube'
  | 'SoundCloud'
  | 'Tidal'
  | 'Deezer'

/** GET /user/me */
export interface Me {
  email: string
  /** null = user has not chosen a preferred streamer yet. */
  preferredStreamer: StreamerName | null
}

/** A list summary from GET /albumlists (one entry per list). */
export interface AlbumListSummary {
  listName: string
  slug: string
}

/**
 * GET /albumlists — object keyed by open-ended list-type names ("Decade",
 * "Year", possibly "Genre" in future). A key is ABSENT if no lists of that type.
 */
export type AlbumListsByType = Record<string, AlbumListSummary[]>

/** One album within a list (GET /albumlists/{slug}), with per-user flags. */
export interface UserAlbum {
  albumId: number
  albumName: string
  artistName: string
  imageUrl: string
  spotifyUrl: string | null
  qobuzUrl: string | null
  youtubeUrl: string | null
  appleMusicUrl: string | null
  soundCloudUrl: string | null
  tidalUrl: string | null
  deezerUrl: string | null
  hasListened: boolean
  hasFavorited: boolean
}

/** GET /albumlists/{slug} */
export interface AlbumListDetail {
  listName: string
  slug: string
  userAlbums: UserAlbum[]
}
