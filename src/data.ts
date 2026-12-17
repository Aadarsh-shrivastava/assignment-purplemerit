// Mock data. "Today" in the design is Mon, Oct 5 2026.
import ananya from './assets/avatars/ananya.png'
import kabirBg from './assets/avatars/kabir-bg.svg'
import kabir from './assets/avatars/kabir.png'
import meeraBg from './assets/avatars/meera-bg.svg'
import meera from './assets/avatars/meera.png'
import priyaBg from './assets/avatars/priya-bg.svg'
import priya from './assets/avatars/priya.png'
import rohanBg from './assets/avatars/rohan-bg.svg'
import rohan from './assets/avatars/rohan.png'
import type { Block } from './lib/time'

export const TODAY = new Date(2026, 9, 5)

export type Photo = { bg: string; src: string; inset: string }
export type CallKind = 'Video' | 'Voice'

export type Request = {
  id: string
  name: string
  handle: string
  history: string
  fanSince: string
  photo: Photo
  kind: CallKind
  minutes: number
  price: number
  when: string
  whenShort: string
  respondIn: string
  conflict?: string
  message: string
}

export type Upcoming = {
  id: string
  name: string
  photo: Photo
  kind: CallKind
  minutes: number
  price: number
  dayLabel: string
  dayNum: number
  isToday?: boolean
  time: string
  startsIn?: string
  history: string
  when: string
  message: string
}

export const requests: Request[] = [
  {
    id: 'r1',
    name: 'Priya Sharma',
    handle: '@priya.wellness',
    history: 'First-time booking',
    fanSince: 'Fan since Aug 2026',
    photo: { bg: priyaBg, src: priya, inset: '5% 0 0 0' },
    kind: 'Video',
    minutes: 30,
    price: 1500,
    when: 'Thu, Oct 8 · 4:00 – 4:30 PM',
    whenShort: 'Thu, Oct 8 · 4:00 PM',
    respondIn: 'Respond in 22h',
    conflict: '1 other request for this time',
    message: 'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
  },
  {
    id: 'r2',
    name: 'Rohan Mehta',
    handle: '@rohan.lifts',
    history: 'Booked 2 calls before',
    fanSince: 'Fan since Mar 2025',
    photo: { bg: rohanBg, src: rohan, inset: '3.5% 5% 0 5%' },
    kind: 'Voice',
    minutes: 15,
    price: 800,
    when: 'Fri, Oct 9 · 11:00 – 11:15 AM',
    whenShort: 'Fri, Oct 9 · 11:00 AM',
    respondIn: 'Respond in 40h',
    message: 'Quick fitness Q&A, following up on your last reel.',
  },
]

export const upcoming: Upcoming[] = [
  {
    id: 'u1',
    name: 'Kabir Singh',
    photo: { bg: kabirBg, src: kabir, inset: '0 7% 0 13%' },
    kind: 'Video',
    minutes: 30,
    price: 1500,
    dayLabel: 'TODAY',
    dayNum: 5,
    isToday: true,
    time: '4:00 – 4:30 PM',
    startsIn: 'Starts in 2h 15m',
    history: 'Booked 3 calls before',
    when: 'Mon, Oct 5 · 4:00 – 4:30 PM',
    message: 'Want to talk through my content calendar for Q4.',
  },
  {
    id: 'u2',
    name: 'Ananya Rao',
    photo: { bg: rohanBg, src: ananya, inset: '0 9%' },
    kind: 'Voice',
    minutes: 15,
    price: 800,
    dayLabel: 'WED',
    dayNum: 7,
    time: '6:00 – 6:15 PM',
    history: 'First-time booking',
    when: 'Wed, Oct 7 · 6:00 – 6:15 PM',
    message: 'Would love advice on starting a yoga page.',
  },
  {
    id: 'u3',
    name: 'Meera Iyer',
    photo: { bg: meeraBg, src: meera, inset: '10.5% 4% 0 1%' },
    kind: 'Video',
    minutes: 30,
    price: 1500,
    dayLabel: 'SAT',
    dayNum: 10,
    time: '12:00 – 12:30 PM',
    history: 'Booked 1 call before',
    when: 'Sat, Oct 10 · 12:00 – 12:30 PM',
    message: 'Collab idea for a wellness series.',
  },
]

// Every booked call by date, for the "booked calls fall on these days" warning.
export const bookedCalls = [
  { name: 'Kabir Singh', date: new Date(2026, 9, 5), label: 'Mon, Oct 5 · 4:00 PM · Video' },
  { name: 'Ananya Rao', date: new Date(2026, 9, 7), label: 'Wed, Oct 7 · 6:00 PM · Voice' },
  { name: 'Meera Iyer', date: new Date(2026, 9, 10), label: 'Sat, Oct 10 · 12:00 PM · Video' },
  { name: 'Ananya Rao', date: new Date(2026, 9, 21), label: 'Wed, Oct 21 · 6:00 PM · Voice' },
  { name: 'Mamaearth', date: new Date(2026, 9, 22), label: 'Thu, Oct 22 · 2:00 PM · Video' },
]

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
export type Day = { on: boolean; blocks: Block[] }

const h = (start: number, end: number): Block => ({ start: start * 60, end: end * 60 })

export const initialWeek: Day[] = [
  { on: true, blocks: [h(10, 13), h(15, 18)] },
  { on: true, blocks: [h(10, 13), h(14, 18)] },
  { on: true, blocks: [h(10, 18)] },
  { on: true, blocks: [h(11, 13), h(14, 18)] },
  { on: true, blocks: [h(10, 16)] },
  { on: true, blocks: [h(11, 14)] },
  { on: false, blocks: [] },
]

export type Override = { id: string; from: Date; to: Date; label: string }
export const initialOverrides: Override[] = [
  { id: 'o1', from: new Date(2026, 9, 15), to: new Date(2026, 9, 18), label: 'Travelling' },
]

export const RULES = {
  break: ['0 min', '5 min', '10 min', '15 min', '30 min'],
  notice: ['2 hours', '12 hours', '24 hours', '48 hours'],
  ahead: ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead'],
}
export const RECOMMENDED = { break: '15 min', notice: '24 hours', ahead: '30 days ahead' }

export const BOOKING_LINK = 'creator.link/aisha'

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`
