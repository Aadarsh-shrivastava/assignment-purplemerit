import { hashPassword } from '../lib/crypto.ts'
import type { DB } from './index.ts'

export const DEMO = { email: 'aanya@example.com', password: 'Creator@123' }

const ist = (s: string) => new Date(`${s}+05:30`).toISOString()
const h = (start: number, end: number) => ({ start: start * 60, end: end * 60 })

export const DEFAULT_AVAILABILITY = {
  week: [
    { on: true, blocks: [h(10, 13), h(15, 18)] },
    { on: true, blocks: [h(10, 13), h(14, 18)] },
    { on: true, blocks: [h(10, 18)] },
    { on: true, blocks: [h(11, 13), h(14, 18)] },
    { on: true, blocks: [h(10, 16)] },
    { on: true, blocks: [h(11, 14)] },
    { on: false, blocks: [] },
  ],
  overrides: [{ id: 'o1', from: '2026-10-15', to: '2026-10-18', label: 'Travelling' }],
  rules: { break: '15 min', notice: '24 hours', ahead: '30 days ahead' },
  timezone: 'Asia/Kolkata (IST)',
}

// [status, kind, minutes, price, startsAt (IST), expiresAt, fan name, handle, avatar, fan since, prior calls, message]
const BOOKINGS = [
  ['pending', 'Video', 30, 1500, '2026-10-08T16:00', '2026-10-06T11:45', 'Priya Sharma', '@priya.wellness', 'priya', '2026-08', 0, 'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.'],
  ['pending', 'Voice', 15, 800, '2026-10-09T11:00', '2026-10-07T05:45', 'Rohan Mehta', '@rohan.lifts', 'rohan', '2025-03', 2, 'Quick fitness Q&A, following up on your last reel.'],
  ['confirmed', 'Video', 30, 1500, '2026-10-05T16:00', null, 'Kabir Singh', '@kabir.creates', 'kabir', '2025-11', 3, 'Want to talk through my content calendar for Q4.'],
  ['confirmed', 'Voice', 15, 800, '2026-10-07T18:00', null, 'Ananya Rao', '@ananya.yoga', 'ananya', '2026-09', 0, 'Would love advice on starting a yoga page.'],
  ['confirmed', 'Video', 30, 1500, '2026-10-10T12:00', null, 'Meera Iyer', '@meera.iyer', 'meera', '2026-01', 1, 'Collab idea for a wellness series.'],
  ['confirmed', 'Voice', 15, 800, '2026-10-21T18:00', null, 'Ananya Rao', '@ananya.yoga', 'ananya', '2026-09', 1, 'Follow-up on the yoga page.'],
  ['confirmed', 'Video', 30, 5000, '2026-10-22T14:00', null, 'Mamaearth', '@mamaearth', null, null, 0, 'Brand intro call.'],
] as const

// Sample bookings + hours: the demo creator gets them on first boot; other creators load them from the empty state (DEMO_MODE only).
export function seedCreator(db: DB, userId: number) {
  const insert = db.prepare(`INSERT INTO bookings
    (creator_id, status, kind, minutes, price, starts_at, expires_at, fan_name, fan_handle, fan_avatar, fan_since, fan_prior_calls, message)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  for (const [status, kind, minutes, price, startsAt, expiresAt, name, handle, avatar, since, prior, message] of BOOKINGS) {
    insert.run(userId, status, kind, minutes, price, ist(startsAt), expiresAt && ist(expiresAt), name, handle, avatar, since, prior, message)
  }
  db.prepare('INSERT OR IGNORE INTO availability (user_id, data) VALUES (?, ?)').run(userId, JSON.stringify(DEFAULT_AVAILABILITY))
}

// Idempotent: creates the demo creator on first boot only.
export async function seedDemo(db: DB) {
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(DEMO.email)) return
  const { lastInsertRowid } = db
    .prepare(`INSERT INTO users (email, password_hash, first_name, last_name, username) VALUES (?, ?, 'Aanya', 'Kapoor', 'aanya')`)
    .run(DEMO.email, await hashPassword(DEMO.password))
  seedCreator(db, Number(lastInsertRowid))
}
