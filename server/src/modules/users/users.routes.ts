import type { FastifyInstance } from 'fastify'
import type { DB } from '../../db/index.ts'
import { HttpError, conflict, notFound } from '../../lib/errors.ts'
import { randomId } from '../../lib/crypto.ts'
import { toPublicUser, usersService } from './users.service.ts'

const MAX_AVATAR_BYTES = 5 * 1024 * 1024
const name = { type: 'string', minLength: 1, maxLength: 50 } as const

type ProfilePatch = {
  firstName?: string
  lastName?: string
  username?: string
  site?: { color: string; font: string }
}

export default async function usersRoutes(app: FastifyInstance, { db }: { db: DB }) {
  const users = usersService(db)

  // Raw image bodies for the avatar upload; JSON stays the default everywhere else.
  app.addContentTypeParser(['image/png', 'image/jpeg'], { parseAs: 'buffer', bodyLimit: MAX_AVATAR_BYTES }, (_req, body, done) => done(null, body))

  app.get('/me', { preHandler: app.requireAuth }, async (req) => {
    const user = users.byId(req.userId!)
    if (!user) throw notFound('User')
    return { user: toPublicUser(user) }
  })

  app.patch<{ Body: ProfilePatch }>(
    '/me',
    {
      preHandler: app.requireAuth,
      schema: {
        body: {
          type: 'object',
          additionalProperties: false,
          minProperties: 1,
          properties: {
            firstName: name,
            lastName: name,
            username: { type: 'string', pattern: '^[a-zA-Z0-9._]{3,30}$' },
            site: {
              type: 'object',
              required: ['color', 'font'],
              additionalProperties: false,
              properties: {
                color: { enum: ['#5b2eff', '#2e2d34', '#f06a1d', '#e0393e'] },
                font: { enum: ['Geist', 'Figtree', 'DM Sans', 'Urbanist'] },
              },
            },
          },
        },
      },
    },
    async (req) => {
      const id = req.userId!
      const { firstName, lastName, username, site } = req.body
      if (username && !users.isUsernameFree(username, id)) {
        throw conflict('USERNAME_TAKEN', 'This username is already taken.', {
          suggestions: users.suggestUsernames(firstName ?? users.byId(id)?.first_name ?? username, lastName ?? users.byId(id)?.last_name ?? '', id),
        })
      }
      db.prepare(
        `UPDATE users SET
           first_name = COALESCE(?, first_name), last_name = COALESCE(?, last_name), username = COALESCE(?, username),
           site_color = COALESCE(?, site_color), site_font = COALESCE(?, site_font)
         WHERE id = ?`,
      ).run(firstName?.trim() ?? null, lastName?.trim() ?? null, username ?? null, site?.color ?? null, site?.font ?? null, id)
      return { user: toPublicUser(users.byId(id)!) }
    },
  )

  // Live availability check while the creator types a username.
  app.get<{ Params: { username: string }; Querystring: { firstName?: string; lastName?: string } }>(
    '/usernames/:username',
    {
      preHandler: app.requireAuth,
      schema: {
        params: { type: 'object', properties: { username: { type: 'string', pattern: '^[a-zA-Z0-9._]{3,30}$' } } },
        querystring: { type: 'object', additionalProperties: false, properties: { firstName: name, lastName: name } },
      },
    },
    async (req) => {
      const id = req.userId!
      if (users.isUsernameFree(req.params.username, id)) return { available: true, suggestions: [] }
      return { available: false, suggestions: users.suggestUsernames(req.query.firstName ?? req.params.username, req.query.lastName ?? '', id) }
    },
  )

  app.put<{ Body: Buffer }>('/me/avatar', { preHandler: app.requireAuth, bodyLimit: MAX_AVATAR_BYTES }, async (req) => {
    const mime = req.headers['content-type']
    if (!Buffer.isBuffer(req.body) || req.body.length === 0 || (mime !== 'image/png' && mime !== 'image/jpeg'))
      throw new HttpError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Please upload a PNG or JPG image.')
    // New id per upload, so the old URL can be cached forever.
    const avatarId = randomId()
    const old = users.byId(req.userId!)?.avatar_id
    db.prepare('INSERT INTO avatars (id, user_id, mime, data) VALUES (?, ?, ?, ?)').run(avatarId, req.userId!, mime, req.body)
    db.prepare('UPDATE users SET avatar_id = ? WHERE id = ?').run(avatarId, req.userId!)
    if (old) db.prepare('DELETE FROM avatars WHERE id = ?').run(old)
    return { avatarUrl: `/api/avatars/${avatarId}` }
  })

  // Public: avatars show on the creator's public site.
  app.get<{ Params: { id: string } }>('/avatars/:id', { schema: { params: { type: 'object', properties: { id: { type: 'string', maxLength: 32 } } } } }, async (req, reply) => {
    const row = db.prepare('SELECT mime, data FROM avatars WHERE id = ?').get(req.params.id) as { mime: string; data: Uint8Array } | undefined
    if (!row) throw notFound('Avatar')
    return reply.header('Cache-Control', 'public, max-age=31536000, immutable').type(row.mime).send(Buffer.from(row.data))
  })
}
