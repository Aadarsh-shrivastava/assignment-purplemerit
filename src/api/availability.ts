import type { Day, Override, RECOMMENDED } from '../data'
import { request } from '../lib/api'

export type AvailabilityState = { week: Day[]; overrides: Override[]; rules: typeof RECOMMENDED; tz: string }
type ApiAvailability = {
  week: Day[]
  overrides: { id: string; from: string; to: string; label: string }[]
  rules: typeof RECOMMENDED
  timezone: string
}

// Unavailable days are calendar dates ("2026-10-15"), so they're kept as local dates, never shifted by time zone.
const toDate = (ymd: string) => {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const toYmd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const fromApi = (a: ApiAvailability): AvailabilityState => ({
  week: a.week,
  overrides: a.overrides.map((o) => ({ ...o, from: toDate(o.from), to: toDate(o.to) })),
  rules: a.rules,
  tz: a.timezone,
})

const toApi = (s: AvailabilityState): ApiAvailability => ({
  week: s.week,
  overrides: s.overrides.map((o) => ({ id: o.id, label: o.label, from: toYmd(o.from), to: toYmd(o.to) })),
  rules: s.rules,
  timezone: s.tz,
})

type Res = { availability: ApiAvailability }
export const availabilityApi = {
  get: () => request<Res>('GET', '/availability').then((r) => fromApi(r.availability)),
  save: (s: AvailabilityState) => request<Res>('PUT', '/availability', toApi(s)).then((r) => fromApi(r.availability)),
}
