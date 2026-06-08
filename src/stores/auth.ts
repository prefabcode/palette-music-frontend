import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Me } from '@/api/types'
import { getMe } from '@/api/user'
import { configureApi } from '@/api/client'
import { initGoogle, promptGoogle, disableAutoSelect } from '@/services/google'
import { isExpired } from '@/utils/jwt'

// How long to wait for GIS auto-select to produce a credential on load before
// concluding "no live Google session" and showing the landing page.
const SILENT_AUTH_GRACE_MS = 1500

// Session-scoped persistence of the short-lived id_token so a page refresh keeps
// the user signed in (GIS silent auto-select is unreliable). Cleared on tab
// close (sessionStorage) and ignored once expired.
const TOKEN_KEY = 'pm_id_token'

export const useAuthStore = defineStore('auth', () => {
  const idToken = ref<string | null>(null)
  const user = ref<Me | null>(null)
  const ready = ref(false) // first auth attempt has settled
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!idToken.value && !isExpired(idToken.value))
  const preferredStreamer = computed(() => user.value?.preferredStreamer ?? null)

  let readyResolve: (() => void) | null = null
  const readyPromise = new Promise<void>((resolve) => {
    readyResolve = resolve
  })
  function settle() {
    ready.value = true
    readyResolve?.()
    readyResolve = null
  }

  /** Called by GIS when a credential (id_token) arrives. */
  async function onCredential(token: string): Promise<void> {
    idToken.value = token
    sessionStorage.setItem(TOKEN_KEY, token)
    error.value = null
    try {
      await bootstrap()
    } finally {
      settle()
    }
  }

  /** GET /user/me — provisions the user and loads email + preferredStreamer. */
  async function bootstrap(): Promise<void> {
    user.value = await getMe()
  }

  /** Wire the API client and initialize Google sign-in. Call once on app start. */
  async function init(): Promise<void> {
    configureApi({
      getToken: () => idToken.value,
      onUnauthorized: handleUnauthorized,
    })

    // Rehydrate a still-valid token from a previous load (survives refresh).
    const stored = sessionStorage.getItem(TOKEN_KEY)
    let rehydrated = false
    if (stored && !isExpired(stored)) {
      idToken.value = stored
      rehydrated = true
      bootstrap()
        .catch(() => {
          // Token rejected by the server — drop it and fall back to sign-in.
          idToken.value = null
          sessionStorage.removeItem(TOKEN_KEY)
        })
        .finally(() => settle())
    } else if (stored) {
      sessionStorage.removeItem(TOKEN_KEY)
    }

    // Always initialize GIS so re-auth (after a 401) and the sign-in button
    // work — but only run the silent prompt if we aren't already signed in.
    try {
      await initGoogle(onCredential)
      if (!rehydrated) await promptGoogle()
    } catch (err) {
      if (!rehydrated) error.value = (err as Error).message
    }

    // If nothing has produced a credential within the grace period, settle as
    // signed-out so the router guard can route to the landing page.
    if (!rehydrated) {
      window.setTimeout(() => {
        if (!idToken.value) settle()
      }, SILENT_AUTH_GRACE_MS)
    }
  }

  /** Re-trigger Google sign-in (e.g. from the landing button or after a 401). */
  async function signIn(): Promise<void> {
    await promptGoogle()
  }

  function signOut(): void {
    idToken.value = null
    user.value = null
    sessionStorage.removeItem(TOKEN_KEY)
    disableAutoSelect()
  }

  /** Invoked by the API client on a 401. Clear state and redirect to landing. */
  async function handleUnauthorized(): Promise<void> {
    idToken.value = null
    user.value = null
    sessionStorage.removeItem(TOKEN_KEY)
    const { default: router } = await import('@/router')
    if (router.currentRoute.value.name !== 'landing') {
      router.replace({ name: 'landing' })
    }
  }

  function ensureReady(): Promise<void> {
    return readyPromise
  }

  return {
    idToken,
    user,
    ready,
    error,
    isAuthenticated,
    preferredStreamer,
    init,
    signIn,
    signOut,
    bootstrap,
    ensureReady,
  }
})
