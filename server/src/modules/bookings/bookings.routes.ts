import type { FastifyInstance } from 'fastify'
import { config, now } from '../../config.ts'
import type { DB } from '../../db/index.ts'
import { seedCreator } from '../../db/seed.ts'
import { conflict, notFound } from '../../lib/errors.ts'

type Row = {
  id: number
  status: string
  kind: string
  minutes: number
  price: number
  starts_at: string
  expires_at: string | null
  message: string
  fan_name: string
  fan_handle: string | null
  fan_avatar: string | null
  fan_since: string | null
  fan_prior_calls: number
  conflicts: number
}

const toBooking = (r: Row) => ({
  id: String(r.id),
  status: r.status,
  kind: r.kind,
  minutes: r.minutes,
  price: r.price,
  startsAt: r.starts_at,
  endsAt: new Date(Date.parse(r.starts_at) + r.minutes * 60_000).toISOString(),
  expiresAt: r.expires_at,
  message: r.message,
  conflicts: r.conflicts,
  fan: { name: r.fan_name, handle: r.fan_handle, avatar: r.fan_avatar, since: r.fan_since, priorCalls: r.fan_prior_calls },
})

// Other live bookings of this creator whose time overlaps this one.
const END = (t: string) => `datetime(${t}.starts_at, '+' || ${t}.minutes || ' minutes')`
const OVERLAP = `(SELECT COUNT(*) FROM bookings o
  WHERE o.creator_id = b.creator_id AND o.id != b.id AND o.status IN ('pending', 'confirmed')
    AND datetime(o.starts_at) < ${END('b')} AND ${END('o')} > datetime(b.starts_at))`

const idParams = { type: 'object', required: ['id'], properties: { id: { type: 'integer', minimum: 1 } } } as const

export default async function bookingsRoutes(app: FastifyInstance, { db }: { db: DB }) {
  app.addHook('preHandler', app.requireAuth)

  const findOwn = (id: number, creatorId: number) =>
    db.prepare(`SELECT *, ${OVERLAP} AS conflicts FROM bookings b WHERE id = ? AND creator_id = ?`).get(id, creatorId) as Row | undefined

  // pending = unanswered and not expired; confirmed = calls from now on, optionally before `to`.
  app.get<{ Querystring: { status: 'pending' | 'confirmed'; to?: string } }>(
    '/',
    {
      schema: {
        querystring: {
          type: 'object',
          required: ['status'],
          additionalProperties: false,
          properties: { status: { enum: ['pending', 'confirmed'] }, to: { type: 'string', format: 'date-time' } },
        },
      },
    },
    async (req) => {
      const at = now().toISOString()
      const { status, to } = req.query
      const rows = db
        .prepare(
          `SELECT *, ${OVERLAP} AS conflicts FROM bookings b
           WHERE creator_id = ? AND status = ?
             AND (? = 'confirmed' OR expires_at > ?)
             AND (? = 'pending' OR ${END('b')} > datetime(?))
             AND (? IS NULL OR starts_at < ?)
           ORDER BY starts_at`,
        )
        .all(req.userId!, status, status, at, status, at, to ? new Date(to).toISOString() : null, to ? new Date(to).toISOString() : null) as Row[]
      return { bookings: rows.map(toBooking) }
    },
  )

  app.post<{ Params: { id: number } }>('/:id/accept', { schema: { params: idParams } }, async (req) => {
    const b = findOwn(req.params.id, req.userId!)
    if (!b) throw notFound('Booking')
    if (b.status !== 'pending' || (b.expires_at && b.expires_at <= now().toISOString()))
      throw conflict('BOOKING_NOT_PENDING', 'This request is no longer waiting for a response.')
    const clash = db
      .prepare(
        `SELECT 1 FROM bookings o WHERE o.creator_id = ? AND o.status = 'confirmed'
         AND datetime(o.starts_at) < datetime(?, '+' || ? || ' minutes') AND ${END('o')} > datetime(?)`,
      )
      .get(req.userId!, b.starts_at, b.minutes, b.starts_at)
    if (clash) throw conflict('SLOT_TAKEN', 'You already have a call at this time.')
    db.prepare(`UPDATE bookings SET status = 'confirmed', expires_at = NULL WHERE id = ?`).run(b.id)
    return { booking: toBooking(findOwn(b.id, req.userId!)!) }
  })

  app.post<{ Params: { id: number }; Body: { reason: string; message?: string; sendLink: boolean } }>(
    '/:id/decline',
    {
      schema: {
        params: idParams,
        body: {
          type: 'object',
          required: ['reason', 'sendLink'],
          additionalProperties: false,
          properties: {
            reason: { enum: ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other'] },
            message: { type: 'string', maxLength: 300 },
            sendLink: { type: 'boolean' },
          },
        },
      },
    },
    async (req) => {
      const b = findOwn(req.params.id, req.userId!)
      if (!b) throw notFound('Booking')
      if (b.status !== 'pending') throw conflict('BOOKING_NOT_PENDING', 'This request is no longer waiting for a response.')
      // shortcut: no payments yet; a real decline would trigger the fan's refund here.
      db.prepare(`UPDATE bookings SET status = 'declined', decline_reason = ?, decline_message = ?, send_link = ? WHERE id = ?`).run(
        req.body.reason,
        req.body.message?.trim() || null,
        req.body.sendLink ? 1 : 0,
        b.id,
      )
      return { booking: toBooking(findOwn(b.id, req.userId!)!) }
    },
  )

  app.post('/cancel-upcoming', async (req) => {
    const { changes } = db
      .prepare(`UPDATE bookings SET status = 'cancelled' WHERE creator_id = ? AND status = 'confirmed' AND starts_at > ?`)
      .run(req.userId!, now().toISOString())
    return { cancelled: Number(changes) }
  })

  // Demo only: fills an empty account with the sample requests and calls so the flows can be tried.
  if (config.demoMode) {
    app.post('/sample', async (req, reply) => {
      const live = db.prepare(`SELECT 1 FROM bookings WHERE creator_id = ? AND status IN ('pending', 'confirmed')`).get(req.userId!)
      if (live) throw conflict('HAS_BOOKINGS', 'You already have bookings.')
      seedCreator(db, req.userId!)
      return reply.status(201).send()
    })
  }
}
