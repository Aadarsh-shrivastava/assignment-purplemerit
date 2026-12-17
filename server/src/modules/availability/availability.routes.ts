import type { FastifyInstance } from 'fastify'
import type { DB } from '../../db/index.ts'
import { DEFAULT_AVAILABILITY } from '../../db/seed.ts'
import { badRequest } from '../../lib/errors.ts'

type Block = { start: number; end: number }
type Availability = {
  week: { on: boolean; blocks: Block[] }[]
  overrides: { id: string; from: string; to: string; label: string }[]
  rules: { break: string; notice: string; ahead: string }
  timezone: string
}

const minute = { type: 'integer', minimum: 0, maximum: 1440 } as const
const date = { type: 'string', format: 'date' } as const
const strict = (properties: Record<string, object>) => ({ type: 'object', required: Object.keys(properties), additionalProperties: false, properties })

const schema = strict({
  week: {
    type: 'array',
    minItems: 7,
    maxItems: 7,
    items: strict({ on: { type: 'boolean' }, blocks: { type: 'array', maxItems: 12, items: strict({ start: minute, end: minute }) } }),
  },
  overrides: {
    type: 'array',
    maxItems: 100,
    items: strict({ id: { type: 'string', maxLength: 40 }, from: date, to: date, label: { type: 'string', maxLength: 60 } }),
  },
  rules: strict({
    break: { enum: ['0 min', '5 min', '10 min', '15 min', '30 min'] },
    notice: { enum: ['2 hours', '12 hours', '24 hours', '48 hours'] },
    ahead: { enum: ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead'] },
  }),
  timezone: { enum: ['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)'] },
})

// Rules JSON Schema can't express: ordered, non-overlapping blocks and valid date ranges.
export function checkAvailability(a: Availability) {
  for (const day of a.week) {
    const blocks = [...day.blocks].sort((x, y) => x.start - y.start)
    blocks.forEach((b, i) => {
      if (b.start >= b.end) throw badRequest('INVALID_BLOCK', 'Each time block must end after it starts.')
      if (i > 0 && b.start < blocks[i - 1].end) throw badRequest('OVERLAPPING_BLOCKS', 'Time blocks on the same day cannot overlap.')
    })
  }
  for (const o of a.overrides) if (o.from > o.to) throw badRequest('INVALID_RANGE', 'Unavailable dates must end on or after they start.')
}

export default async function availabilityRoutes(app: FastifyInstance, { db }: { db: DB }) {
  app.addHook('preHandler', app.requireAuth)

  app.get('/', async (req) => {
    const row = db.prepare('SELECT data FROM availability WHERE user_id = ?').get(req.userId!) as { data: string } | undefined
    return { availability: row ? JSON.parse(row.data) : DEFAULT_AVAILABILITY }
  })

  app.put<{ Body: Availability }>('/', { schema: { body: schema } }, async (req) => {
    checkAvailability(req.body)
    db.prepare(
      `INSERT INTO availability (user_id, data, updated_at) VALUES (?, ?, datetime('now'))
       ON CONFLICT (user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`,
    ).run(req.userId!, JSON.stringify(req.body))
    return { availability: req.body }
  })
}
