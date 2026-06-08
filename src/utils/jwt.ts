// Lightweight JWT helpers. We only read the (unverified) payload to know the
// token's expiry for client-side scheduling — the BACKEND verifies the token.

interface JwtPayload {
  exp?: number // seconds since epoch
  email?: string
  [key: string]: unknown
}

export function decodeJwt(token: string): JwtPayload | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    )
    return JSON.parse(json) as JwtPayload
  } catch {
    return null
  }
}

/** Expiry as ms-since-epoch, or null if unknown. */
export function getJwtExpiry(token: string): number | null {
  const payload = decodeJwt(token)
  return payload?.exp ? payload.exp * 1000 : null
}

/** True if the token is missing/expired (with a small skew buffer). */
export function isExpired(token: string | null, skewMs = 30_000): boolean {
  if (!token) return true
  const exp = getJwtExpiry(token)
  if (!exp) return true
  return Date.now() + skewMs >= exp
}
