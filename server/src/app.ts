import cookie from '@fastify/cookie'
import cors from '@fastify/cors'
import rateLimit from '@fastify/rate-limit'
import { config } from './config.ts'
import Fastify, { type FastifyError } from 'fastify'
import { openDb } from './db/index.ts'
import { seedDemo } from './db/seed.ts'
import availabilityRoutes from './modules/availability/availability.routes.ts'
import authRoutes from './modules/auth/auth.routes.ts'
import bookingsRoutes from './modules/bookings/bookings.routes.ts'
import usersRoutes from './modules/users/users.routes.ts'
import { setupAuth } from './plugins/auth.ts'

export async function buildApp({ databasePath, logger = true }: { databasePath: string; logger?: boolean }) {
  const app = Fastify({
    logger: logger && { redact: ['req.headers.cookie', 'res.headers["set-cookie"]'] },
    trustProxy: true, // behind Render/Vercel proxies; needed for the real client IP in rate limits
    bodyLimit: 64 * 1024,
  })
  const db = openDb(databasePath)
  await seedDemo(db)
  app.addHook('onClose', async () => db.close())

  if (config.corsOrigin.length) {
    await app.register(cors, { origin: config.corsOrigin, credentials: true, methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'] })
  }
  await app.register(cookie)
  await app.register(rateLimit, { max: 120, timeWindow: '1 minute' })
  setupAuth(app, db)

  // One error shape for every failure: { error: { code, message, details? } }.
  app.setErrorHandler((err: FastifyError & { details?: unknown }, req, reply) => {
    const status = err.statusCode ?? 500
    if (status >= 500) req.log.error(err)
    const code = err.validation ? 'VALIDATION_ERROR' : status === 429 ? 'RATE_LIMITED' : (err.code ?? 'INTERNAL_ERROR')
    reply.status(status).send({
      error: { code, message: status >= 500 ? 'Something went wrong. Please try again.' : err.message, ...(err.details ? { details: err.details } : {}) },
    })
  })
  app.setNotFoundHandler((req, reply) => reply.status(404).send({ error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.url} not found.` } }))

  app.get('/api/health', async () => ({ ok: true }))
  await app.register(authRoutes, { prefix: '/api/auth', db })
  await app.register(usersRoutes, { prefix: '/api', db })
  await app.register(bookingsRoutes, { prefix: '/api/bookings', db })
  await app.register(availabilityRoutes, { prefix: '/api/availability', db })

  return app
}
