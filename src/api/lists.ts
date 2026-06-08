import { request } from './client'
import type { AlbumListsByType, AlbumListDetail } from './types'

/** GET /albumlists — all lists grouped by type. */
export function getAlbumLists(signal?: AbortSignal): Promise<AlbumListsByType> {
  return request<AlbumListsByType>('/albumlists', { signal })
}

/** GET /albumlists/{slug} — one list with its albums + per-user flags. */
export function getAlbumList(slug: string, signal?: AbortSignal): Promise<AlbumListDetail> {
  return request<AlbumListDetail>(`/albumlists/${encodeURIComponent(slug)}`, { signal })
}
