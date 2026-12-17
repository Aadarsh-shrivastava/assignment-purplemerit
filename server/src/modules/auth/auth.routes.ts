import type { FastifyInstance } from 'fastify'
import { config } from '../../config.ts'
import { tx, type DB } from '../../db/index.ts'
import { DEMO, seedCreator } from '../../db/seed.ts'
import { HttpError, badRequest, conflict } from '../../lib/errors.ts'
import { hashPassword, isStrongPassword, randomCode, sha256, verifyPassword } from '../../lib/crypto.ts'
import { toPublicUser, usersService } from '../users/users.service.ts'

const email = { type: 'string', format: 'email', maxLength: 254 } as const
const phone = { type: 'string', pattern: '^\\+91[6-9]\\d{9}$' } as const
const body = (properties: Record<string, object>) => ({
  type: 'object',
  required: Object.keys(properties),
  additionalProperties: false,
  properties,
})

// Tighter than the global limit: these endpoints guess passwords and codes.
const strict = { config: { rateLimit: { max: 10, timeWindow: '1 minute' } } }

const OTP_TTL_MS = 5 * 60_000
const OTP_MAX_ATTEMPTS = 5

export default async function authRoutes(app: FastifyInstance, { db }: { db: DB }) {
  const users = usersService(db)
  const createUser = (fields: { email?: string; phone?: string; passwordHash?: string }) =>
    tx(db, () => {
      const { lastInsertRowid } = db
        .prepare('INSERT INTO users (email, phone, password_hash) VALUES (?, ?, ?)')
        .run(fields.email ?? null, fields.phone ?? null, fields.passwordHash ?? null)
      const id = Number(lastInsertRowid)
      seedCreator(db, id)
      return users.byId(id)!
    })

  // Decides the next screen: password (existing) or create-password (new).
  app.post<{ Body: { email: string } }>('/lookup', { ...strict, schema: { body: body({ email }) } }, async (req) => ({
    exists: !!users.byEmail(req.body.email.trim()),
  }))

  app.post<{ Body: { email: string; password: string } }>(
    '/login',
    { ...strict, schema: { body: body({ email, password: { type: 'string', minLength: 1, maxLength: 200 } }) } },
    async (req, reply) => {
      const user = users.byEmail(req.body.email.trim())
      if (!user || !(await verifyPassword(req.body.password, user.password_hash)))
        throw new HttpError(401, 'INVALID_CREDENTIALS', 'Incorrect password. Try again or reset it.')
      app.startSession(reply, user.id)
      return { user: toPublicUser(user) }
    },
  )

  app.post<{ Body: { email: string; password: string } }>(
    '/signup',
    { ...strict, schema: { body: body({ email, password: { type: 'string', maxLength: 200 } }) } },
    async (req, reply) => {
      const address = req.body.email.trim()
      if (!isStrongPassword(req.body.password))
        throw badRequest('WEAK_PASSWORD', 'Password must be 8+ characters and include a letter, a number, and a symbol.')
      if (users.byEmail(address)) throw conflict('EMAIL_TAKEN', 'An account with this email already exists.')
      const user = createUser({ email: address, passwordHash: await hashPassword(req.body.password) })
      app.startSession(reply, user.id)
      return reply.status(201).send({ user: toPublicUser(user) })
    },
  )

  // Always 202 so the response doesn't reveal whether the account exists.
  app.post<{ Body: { email: string } }>('/password-reset', { ...strict, schema: { body: body({ email }) } }, async (req, reply) => {
    // shortcut: no email provider yet; log instead of sending. Plug in Resend/SES here.
    if (users.byEmail(req.body.email.trim())) req.log.info({ email: req.body.email }, 'password reset requested')
    return reply.status(202).send()
  })

  app.post<{ Body: { phone: string } }>('/otp', { config: { rateLimit: { max: 3, timeWindow: '1 minute' } }, schema: { body: body({ phone }) } }, async (req, reply) => {
    const code = config.otpDemoCode ?? randomCode()
    db.prepare(
      `INSERT INTO otp_codes (phone, code_hash, expires_at, attempts) VALUES (?, ?, ?, 0)
       ON CONFLICT (phone) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0`,
    ).run(req.body.phone, sha256(code), new Date(Date.now() + OTP_TTL_MS).toISOString())
    // shortcut: no SMS provider yet; the code goes to the server log. Plug in Twilio/MSG91 here.
    if (!config.isProd) req.log.info({ phone: req.body.phone, code }, 'OTP issued')
    return reply.status(202).send()
  })

  app.post<{ Body: { phone: string; code: string } }>(
    '/otp/verify',
    { ...strict, schema: { body: body({ phone, code: { type: 'string', pattern: '^\\d{6}$' } }) } },
    async (req, reply) => {
      const row = db.prepare('SELECT code_hash, expires_at, attempts FROM otp_codes WHERE phone = ?').get(req.body.phone) as
        | { code_hash: string; expires_at: string; attempts: number }
        | undefined
      if (!row || row.expires_at < new Date().toISOString() || row.attempts >= OTP_MAX_ATTEMPTS)
        throw badRequest('OTP_EXPIRED', 'This code has expired. Request a new one.')
      if (row.code_hash !== sha256(req.body.code)) {
        db.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE phone = ?').run(req.body.phone)
        throw badRequest('OTP_INVALID', "That code didn't match. Try again.")
      }
      db.prepare('DELETE FROM otp_codes WHERE phone = ?').run(req.body.phone)
      const user = users.byPhone(req.body.phone) ?? createUser({ phone: req.body.phone })
      app.startSession(reply, user.id)
      return { user: toPublicUser(user) }
    },
  )

  // shortcut: stands in for Google/Apple OAuth by signing into the demo creator; only when DEMO_MODE=true.
  if (config.demoMode) {
    app.post('/demo', strict, async (_req, reply) => {
      const user = users.byEmail(DEMO.email)!
      app.startSession(reply, user.id)
      return { user: toPublicUser(user) }
    })
  }

  app.post('/logout', async (req, reply) => {
    app.endSession(req, reply)
    return reply.status(204).send()
  })
}
