// Default /api uses the Vite dev proxy. Production (Cloudflare): set VITE_API_URL to your Render /api base.
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || '/api'
const crossOrigin = API_BASE.startsWith('http')

/** Turn `/api/…` paths into absolute Render URLs for `<img src>` (fetch uses API_BASE; img does not). */
export function resolveApiUrl(path: string) {
  if (!path.startsWith('/api/') || !API_BASE.startsWith('http')) return path
  return `${API_BASE}${path.slice(4)}`
}
export class ApiError extends Error {
  status: number
  code: string
  details?: Record<string, unknown>

  constructor(status: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

export async function request<T = void>(method: string, path: string, body?: unknown): Promise<T> {
  const isBlob = body instanceof Blob
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: crossOrigin ? 'include' : 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': isBlob ? body.type : 'application/json' },
      body: body === undefined ? undefined : isBlob ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Check your connection and try again.')
  }
  if (res.status === 204 || res.status === 202) return undefined as T
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const e = data?.error
    throw new ApiError(res.status, e?.code ?? 'HTTP_ERROR', e?.message ?? 'Something went wrong. Please try again.', e?.details)
  }
  return data as T
}
