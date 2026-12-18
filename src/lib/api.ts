// Thin fetch wrapper for the Fastify API. Default base is same-origin /api (Vite dev proxy + Cloudflare _redirects).
const API_BASE = (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') || '/api'
const crossOrigin = API_BASE.startsWith('http')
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
