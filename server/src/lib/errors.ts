export class HttpError extends Error {
  statusCode: number
  code: string
  details?: Record<string, unknown>

  constructor(statusCode: number, code: string, message: string, details?: Record<string, unknown>) {
    super(message)
    this.statusCode = statusCode
    this.code = code
    this.details = details
  }
}

export const badRequest = (code: string, message: string) => new HttpError(400, code, message)
export const unauthorized = (message = 'Please sign in.') => new HttpError(401, 'UNAUTHORIZED', message)
export const notFound = (what = 'Resource') => new HttpError(404, 'NOT_FOUND', `${what} not found.`)
export const conflict = (code: string, message: string, details?: Record<string, unknown>) => new HttpError(409, code, message, details)
