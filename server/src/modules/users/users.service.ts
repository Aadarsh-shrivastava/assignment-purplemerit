import type { DB } from '../../db/index.ts'

export type UserRow = {
  id: number
  email: string | null
  phone: string | null
  password_hash: string | null
  first_name: string | null
  last_name: string | null
  username: string | null
  avatar_id: string | null
  site_color: string
  site_font: string
}

// Never returns password_hash.
export const toPublicUser = (u: UserRow) => ({
  id: u.id,
  email: u.email,
  phone: u.phone,
  firstName: u.first_name,
  lastName: u.last_name,
  username: u.username,
  avatarUrl: u.avatar_id ? `/api/avatars/${u.avatar_id}` : null,
  site: { color: u.site_color, font: u.site_font },
  onboarded: !!u.username,
})

export const RESERVED_USERNAMES = new Set(['admin', 'api', 'app', 'creator', 'creators', 'help', 'login', 'maya', 'settings', 'support'])

export function usersService(db: DB) {
  const byId = db.prepare('SELECT * FROM users WHERE id = ?')
  const byEmail = db.prepare('SELECT * FROM users WHERE email = ?')
  const byPhone = db.prepare('SELECT * FROM users WHERE phone = ?')
  const byUsername = db.prepare('SELECT id FROM users WHERE username = ?')

  return {
    byId: (id: number) => byId.get(id) as UserRow | undefined,
    byEmail: (email: string) => byEmail.get(email) as UserRow | undefined,
    byPhone: (phone: string) => byPhone.get(phone) as UserRow | undefined,

    isUsernameFree(username: string, exceptUserId: number) {
      if (RESERVED_USERNAMES.has(username.toLowerCase())) return false
      const row = byUsername.get(username) as { id: number } | undefined
      return !row || row.id === exceptUserId
    },

    suggestUsernames(first: string, last: string, userId: number) {
      const f = first.toLowerCase().replace(/[^a-z0-9]/g, '')
      const l = last.toLowerCase().replace(/[^a-z0-9]/g, '')
      const withLast = l ? [`${f}.${l}`, `${f}_${l[0]}`] : []
      const options = [...withLast, `its${f}`, `${f}${l}`, `${f}.creates`, `the${f}`, `${f}.official`]
      return [...new Set(options)].filter((u) => u.length >= 3 && this.isUsernameFree(u, userId)).slice(0, 3)
    },
  }
}
