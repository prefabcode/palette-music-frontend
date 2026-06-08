// Wrapper around Google Identity Services (GIS).
// The GIS script is loaded in index.html. This module initializes it, renders
// the official sign-in button, and surfaces credential (id_token) responses.

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID

type CredentialListener = (idToken: string) => void

let initPromise: Promise<void> | null = null
let listener: CredentialListener | null = null

/** Resolves once `window.google.accounts.id` is available (script may load async). */
function waitForGis(timeoutMs = 10000): Promise<GoogleAccountsId> {
  return new Promise((resolve, reject) => {
    const existing = window.google?.accounts?.id
    if (existing) return resolve(existing)

    const start = Date.now()
    const timer = window.setInterval(() => {
      const gis = window.google?.accounts?.id
      if (gis) {
        window.clearInterval(timer)
        resolve(gis)
      } else if (Date.now() - start > timeoutMs) {
        window.clearInterval(timer)
        reject(new Error('Google Identity Services failed to load.'))
      }
    }, 50)
  })
}

/**
 * Initialize GIS with our client id and a credential callback.
 * `auto_select` lets returning users (with a live Google session) be signed in
 * silently on load / refresh.
 */
export function initGoogle(onCredential: CredentialListener): Promise<void> {
  listener = onCredential
  if (!initPromise) initPromise = doInit()
  return initPromise
}

async function doInit(): Promise<void> {
  if (!CLIENT_ID || CLIENT_ID.startsWith('your-client-id')) {
    throw new Error(
      'VITE_GOOGLE_CLIENT_ID is not set. Add your Google OAuth Client ID to .env.',
    )
  }

  const gis = await waitForGis()
  gis.initialize({
    client_id: CLIENT_ID,
    callback: (response) => listener?.(response.credential),
    auto_select: true,
    cancel_on_tap_outside: false,
    use_fedcm_for_prompt: true,
  })
}

/** Render the official "Sign in with Google" button into the given element. */
export async function renderGoogleButton(el: HTMLElement): Promise<void> {
  // Ensure initialize() has completed first (avoids GSI render-before-init).
  if (initPromise) await initPromise
  const gis = await waitForGis()
  gis.renderButton(el, {
    type: 'standard',
    theme: 'filled_black',
    size: 'large',
    text: 'continue_with',
    shape: 'pill',
    logo_alignment: 'left',
  })
}

/** Trigger One Tap / silent prompt — used on load and to re-auth after a 401. */
export async function promptGoogle(): Promise<void> {
  if (initPromise) await initPromise
  const gis = await waitForGis()
  gis.prompt()
}

/** Forget the auto-selected account so the next sign-in is an explicit choice. */
export function disableAutoSelect(): void {
  window.google?.accounts?.id?.disableAutoSelect()
}
