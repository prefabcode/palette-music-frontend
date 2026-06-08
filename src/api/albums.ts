import { request } from './client'

// Mark/unmark endpoints. No request body; identity comes from the token, the
// album from the path. All return 204 and are idempotent (set-state semantics).

export function markListened(albumId: number): Promise<void> {
  return request<void>(`/albums/${albumId}/listened`, { method: 'PUT' })
}

export function unmarkListened(albumId: number): Promise<void> {
  return request<void>(`/albums/${albumId}/listened`, { method: 'DELETE' })
}

export function markFavorited(albumId: number): Promise<void> {
  return request<void>(`/albums/${albumId}/favorite`, { method: 'PUT' })
}

export function unmarkFavorited(albumId: number): Promise<void> {
  return request<void>(`/albums/${albumId}/favorite`, { method: 'DELETE' })
}
