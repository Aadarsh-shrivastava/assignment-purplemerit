import { CREATOR_TZ, FAN_PHOTOS, NOW, type BookedCall, type CallKind, type Request, type Upcoming } from '../data'
import { request } from '../lib/api'
import { fmtRange, fmtTime } from '../lib/time'

export type ApiBooking = {
  id: string
  status: 'pending' | 'confirmed' | 'declined' | 'cancelled'
  kind: CallKind
  minutes: number
  price: number
  startsAt: string
  endsAt: string
  expiresAt: string | null
  message: string
  conflicts: number
  fan: { name: string; handle: string | null; avatar: string | null; since: string | null; priorCalls: number }
}

const HOUR = 3_600_000
const partsFmt = new Intl.DateTimeFormat('en-US', { timeZone: CREATOR_TZ, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })

// Wall-clock parts in the creator's time zone, whatever the viewer's zone is.
function local(iso: string | Date) {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date(iso)).map((x) => [x.type, x.value]))
  return { weekday: p.weekday, month: p.month, day: Number(p.day), minutes: Number(p.hour) * 60 + Number(p.minute), date: `${p.month} ${p.day}` }
}

const history = (n: number) => (n === 0 ? 'First-time booking' : `Booked ${n} call${n > 1 ? 's' : ''} before`)
const fanSince = (ym: string | null) =>
  ym ? `Fan since ${new Date(`${ym}-01T00:00:00`).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}` : 'New fan'

function slot(b: ApiBooking) {
  const s = local(b.startsAt)
  const range = fmtRange({ start: s.minutes, end: s.minutes + b.minutes })
  return { s, range, day: `${s.weekday}, ${s.date}` }
}

export function toRequest(b: ApiBooking): Request {
  const { s, range, day } = slot(b)
  const left = Math.max(1, Math.round((Date.parse(b.expiresAt ?? b.startsAt) - NOW.getTime()) / HOUR))
  return {
    id: b.id,
    name: b.fan.name,
    handle: b.fan.handle ?? '',
    history: history(b.fan.priorCalls),
    fanSince: fanSince(b.fan.since),
    photo: (b.fan.avatar && FAN_PHOTOS[b.fan.avatar]) || null,
    kind: b.kind,
    minutes: b.minutes,
    price: b.price,
    when: `${day} · ${range}`,
    whenShort: `${day} · ${fmtTime(s.minutes)}`,
    respondIn: `Respond in ${left}h`,
    conflict: b.conflicts ? `${b.conflicts} other request${b.conflicts > 1 ? 's' : ''} for this time` : undefined,
    message: b.message,
  }
}

export function toUpcoming(b: ApiBooking): Upcoming {
  const { s, range, day } = slot(b)
  const isToday = s.date === local(NOW).date
  const mins = Math.round((Date.parse(b.startsAt) - NOW.getTime()) / 60_000)
  return {
    id: b.id,
    name: b.fan.name,
    photo: (b.fan.avatar && FAN_PHOTOS[b.fan.avatar]) || null,
    kind: b.kind,
    minutes: b.minutes,
    price: b.price,
    dayLabel: isToday ? 'TODAY' : s.weekday.toUpperCase(),
    dayNum: s.day,
    isToday,
    time: range,
    startsIn: isToday && mins > 0 ? `Starts in ${Math.floor(mins / 60)}h ${mins % 60}m` : undefined,
    history: history(b.fan.priorCalls),
    when: `${day} · ${range}`,
    message: b.message,
  }
}

export function toBookedCall(b: ApiBooking): BookedCall {
  const s = local(b.startsAt)
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: CREATOR_TZ }).format(new Date(b.startsAt)).split('-').map(Number)
  return { name: b.fan.name, date: new Date(y, m - 1, d), label: `${s.weekday}, ${s.date} · ${fmtTime(s.minutes)} · ${b.kind}` }
}

type List = { bookings: ApiBooking[] }
const WEEK = 7 * 24 * HOUR

export const bookingsApi = {
  pending: () => request<List>('GET', '/bookings?status=pending').then((r) => r.bookings.map(toRequest)),
  // "Upcoming" on the Bookings page is the next 7 days.
  upcoming: () =>
    request<List>('GET', `/bookings?status=confirmed&to=${encodeURIComponent(new Date(NOW.getTime() + WEEK).toISOString())}`).then((r) =>
      r.bookings.map(toUpcoming),
    ),
  booked: () => request<List>('GET', '/bookings?status=confirmed').then((r) => r.bookings.map(toBookedCall)),
  accept: (id: string) => request('POST', `/bookings/${id}/accept`),
  decline: (id: string, body: { reason: string; message?: string; sendLink: boolean }) => request('POST', `/bookings/${id}/decline`, body),
  cancelUpcoming: () => request<{ cancelled: number }>('POST', '/bookings/cancel-upcoming'),
  loadSample: () => request<void>('POST', '/bookings/sample'),
}
