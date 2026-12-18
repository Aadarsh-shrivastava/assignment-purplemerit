import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import { config } from '../config.ts'
import type { DB } from '../db/index.ts'
import { unauthorized } from '../lib/errors.ts'
import { newToken, sha256 } from '../lib/crypto.ts'

const COOKIE = 'sid'

declare module 'fastify' {
  interface FastifyRequest {
    userId: number | null
  }
  interface FastifyInstance {
    requireAuth: (req: FastifyRequest) => Promise<void>
    startSession: (reply: FastifyReply, userId: number) => void
    endSession: (req: FastifyRequest, reply: FastifyReply) => void
  }
}

// Opaque random session token in an httpOnly cookie; only its SHA-256 is stored.
// Called on the root instance (not app.register) so the decorators reach every route.
export function setupAuth(app: FastifyInstance, db: DB) {
  const findSession = db.prepare('SELECT user_id FROM sessions WHERE token_hash = ? AND expires_at > ?')
  const insertSession = db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
  const deleteSession = db.prepare('DELETE FROM sessions WHERE token_hash = ?')
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(new Date().toISOString())

  app.decorateRequest('userId', null)

  app.addHook('onRequest', async (req) => {
    const token = req.cookies[COOKIE]
    if (!token) return
    const row = findSession.get(sha256(token), new Date().toISOString()) as { user_id: number } | undefined
    req.userId = row?.user_id ?? null
  })

  app.decorate('requireAuth', async (req: FastifyRequest) => {
    if (!req.userId) throw unauthorized()
  })

  app.decorate('startSession', (reply: FastifyReply, userId: number) => {
    const token = newToken()
    const maxAge = config.sessionDays * 86_400
    insertSession.run(sha256(token), userId, new Date(Date.now() + maxAge * 1000).toISOString())
    const crossSite = config.corsOrigin.length > 0
    reply.setCookie(COOKIE, token, {
      path: '/',
      httpOnly: true,
      sameSite: crossSite ? 'none' : 'lax',
      secure: config.isProd || crossSite,
      maxAge,
    })
  })

  app.decorate('endSession', (req: FastifyRequest, reply: FastifyReply) => {
    const token = req.cookies[COOKIE]
    if (token) deleteSession.run(sha256(token))
    const crossSite = config.corsOrigin.length > 0
    reply.clearCookie(COOKIE, { path: '/', sameSite: crossSite ? 'none' : 'lax', secure: config.isProd || crossSite })
  })

}
