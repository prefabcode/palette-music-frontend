import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AlbumListsByType, AlbumListDetail, UserAlbum } from '@/api/types'
import { getAlbumLists, getAlbumList } from '@/api/lists'
import {
  markListened,
  unmarkListened,
  markFavorited,
  unmarkFavorited,
} from '@/api/albums'

/** Default alphabetical sort: artist, then album (case-insensitive). */
function sortAlbums(albums: UserAlbum[]): UserAlbum[] {
  return [...albums].sort((a, b) => {
    const byArtist = a.artistName.localeCompare(b.artistName, undefined, {
      sensitivity: 'base',
    })
    if (byArtist !== 0) return byArtist
    return a.albumName.localeCompare(b.albumName, undefined, { sensitivity: 'base' })
  })
}

export const useListsStore = defineStore('lists', () => {
  const browse = ref<AlbumListsByType | null>(null)
  const details = ref<Record<string, AlbumListDetail>>({})
  const loadingBrowse = ref(false)
  const loadingDetail = ref(false)
  const error = ref<string | null>(null)

  /** GET /albumlists (cached after first load). */
  async function loadBrowse(force = false): Promise<void> {
    if (browse.value && !force) return
    loadingBrowse.value = true
    error.value = null
    try {
      browse.value = await getAlbumLists()
    } catch (err) {
      error.value = (err as Error).message
      throw err
    } finally {
      loadingBrowse.value = false
    }
  }

  /** GET /albumlists/{slug} (cached, albums pre-sorted alphabetically). */
  async function loadDetail(slug: string, force = false): Promise<AlbumListDetail> {
    if (details.value[slug] && !force) return details.value[slug]
    loadingDetail.value = true
    error.value = null
    try {
      const detail = await getAlbumList(slug)
      detail.userAlbums = sortAlbums(detail.userAlbums)
      details.value[slug] = detail
      return detail
    } catch (err) {
      error.value = (err as Error).message
      throw err
    } finally {
      loadingDetail.value = false
    }
  }

  /** Listened count / total for a loaded list (drives the progress bar). */
  function progressFor(slug: string): { listened: number; total: number } {
    const detail = details.value[slug]
    if (!detail) return { listened: 0, total: 0 }
    const listened = detail.userAlbums.filter((a) => a.hasListened).length
    return { listened, total: detail.userAlbums.length }
  }

  /** Apply a flag change to an album across every cached list it appears in. */
  function applyFlag(albumId: number, flag: 'hasListened' | 'hasFavorited', value: boolean) {
    for (const detail of Object.values(details.value)) {
      const album = detail.userAlbums.find((a) => a.albumId === albumId)
      if (album) album[flag] = value
    }
  }

  /** Optimistically set listened state; roll back on error. */
  async function setListened(albumId: number, next: boolean): Promise<void> {
    applyFlag(albumId, 'hasListened', next)
    try {
      await (next ? markListened(albumId) : unmarkListened(albumId))
    } catch (err) {
      applyFlag(albumId, 'hasListened', !next) // rollback
      throw err
    }
  }

  /** Optimistically set favorite state; roll back on error. */
  async function setFavorited(albumId: number, next: boolean): Promise<void> {
    applyFlag(albumId, 'hasFavorited', next)
    try {
      await (next ? markFavorited(albumId) : unmarkFavorited(albumId))
    } catch (err) {
      applyFlag(albumId, 'hasFavorited', !next) // rollback
      throw err
    }
  }

  return {
    browse,
    details,
    loadingBrowse,
    loadingDetail,
    error,
    loadBrowse,
    loadDetail,
    progressFor,
    setListened,
    setFavorited,
  }
})
