// Thin fetch wrapper for the Palette API.
// - Injects `Authorization: Bearer <id_token>` on every request.
// - Treats 204 No Content as an empty success.
// - On 401, invokes the registered unauthorized handler (re-auth) and throws.
//
// Auth wiring is injected (not imported) to avoid a circular dependency between
// this module and the auth store. Call `configureApi(...)` once during bootstrap.

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

interface ApiConfig {
  /** Returns the current Google id_token, or null if not signed in. */
  getToken: () => string | null
  /** Called when the API returns 401 (token missing/expired/invalid). */
  onUnauthorized: () => void
}

let config: ApiConfig = {
  getToken: () => null,
  onUnauthorized: () => {},
}

export function configureApi(next: ApiConfig): void {
  config = next
}

interface RequestOptions {
  method?: 'GET' | 'PUT' | 'DELETE' | 'POST'
  /** Optional JSON body. */
  body?: unknown
  signal?: AbortSignal
}

export async function request<T = unknown>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, signal } = options
  const headers: Record<string, string> = { Accept: 'application/json' }

  const token = config.getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new ApiError(0, 'Network error — could not reach the server.', err)
  }

  if (res.status === 401) {
    config.onUnauthorized()
    throw new ApiError(401, 'Unauthorized — please sign in again.')
  }

  if (!res.ok) {
    const errBody = await safeParse(res)
    throw new ApiError(res.status, `Request failed (${res.status})`, errBody)
  }

  // 204 No Content (used by the mark/unmark endpoints).
  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return undefined as T
  }

  return (await safeParse(res)) as T
}

async function safeParse(res: Response): Promise<unknown> {
  const text = await res.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
