import { ApiError, request, resolveApiUrl } from '../lib/api'

export type User = {
  id: number
  email: string | null
  phone: string | null
  firstName: string | null
  lastName: string | null
  username: string | null
  avatarUrl: string | null
  site: { color: string; font: string }
  onboarded: boolean
}

type UserRes = { user: User }
const user = (p: Promise<UserRes>) =>
  p.then((r) => ({ ...r.user, avatarUrl: r.user.avatarUrl ? resolveApiUrl(r.user.avatarUrl) : null }))

export const api = {
  emailExists: (email: string) => request<{ exists: boolean }>('POST', '/auth/lookup', { email: email.trim() }).then((r) => r.exists),
  login: (email: string, password: string) => user(request('POST', '/auth/login', { email: email.trim(), password })),
  signup: (email: string, password: string) => user(request('POST', '/auth/signup', { email: email.trim(), password })),
  sendResetLink: (email: string) => request('POST', '/auth/password-reset', { email: email.trim() }),
  sendOtp: (phone: string) => request('POST', '/auth/otp', { phone }),
  verifyOtp: (phone: string, code: string) => user(request('POST', '/auth/otp/verify', { phone, code })),
  socialLogin: () => user(request('POST', '/auth/demo')),
  logout: () => request('POST', '/auth/logout'),
  updateProfile: (patch: Partial<Pick<User, 'firstName' | 'lastName' | 'username' | 'site'>>) => user(request('PATCH', '/me', patch)),
  checkUsername: (username: string, firstName: string, lastName: string) => {
    const q = new URLSearchParams({ ...(firstName && { firstName }), ...(lastName && { lastName }) })
    return request<{ available: boolean; suggestions: string[] }>('GET', `/usernames/${encodeURIComponent(username)}?${q}`)
  },
  uploadAvatar: (image: Blob) =>
    request<{ avatarUrl: string }>('PUT', '/me/avatar', image).then((r) => resolveApiUrl(r.avatarUrl)),
}

// null when signed out; other errors propagate to the route's error boundary.
export async function getMe() {
  try {
    return await user(request('GET', '/me'))
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null
    throw err
  }
}
