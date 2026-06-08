import { request } from './client'
import type { Me } from './types'

/**
 * GET /user/me — bootstrap / current-user endpoint.
 * Provisions the user on first sign-in; returns email + preferredStreamer.
 * Safe (idempotent) to call on every app load.
 */
export function getMe(signal?: AbortSignal): Promise<Me> {
  return request<Me>('/user/me', { signal })
}
