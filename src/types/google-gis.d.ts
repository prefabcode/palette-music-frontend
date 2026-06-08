// Minimal ambient types for the parts of Google Identity Services (GIS) we use.
// Full library: https://developers.google.com/identity/gsi/web/reference/js-reference

export {}

declare global {
  interface GoogleCredentialResponse {
    /** The JWT ID token. This is what we send as `Authorization: Bearer <id_token>`. */
    credential: string
    select_by?: string
  }

  interface GoogleIdConfiguration {
    client_id: string
    callback: (response: GoogleCredentialResponse) => void
    auto_select?: boolean
    cancel_on_tap_outside?: boolean
    use_fedcm_for_prompt?: boolean
    context?: 'signin' | 'signup' | 'use'
  }

  interface GoogleButtonConfiguration {
    type?: 'standard' | 'icon'
    theme?: 'outline' | 'filled_blue' | 'filled_black'
    size?: 'large' | 'medium' | 'small'
    text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin'
    shape?: 'rectangular' | 'pill' | 'circle' | 'square'
    logo_alignment?: 'left' | 'center'
    width?: number
  }

  interface GoogleAccountsId {
    initialize(config: GoogleIdConfiguration): void
    prompt(listener?: (notification: unknown) => void): void
    renderButton(parent: HTMLElement, options: GoogleButtonConfiguration): void
    disableAutoSelect(): void
    cancel(): void
  }

  interface Window {
    google?: {
      accounts: {
        id: GoogleAccountsId
      }
    }
  }
}
