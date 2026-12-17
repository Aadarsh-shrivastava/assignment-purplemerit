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
// Demo clock, matching the server's DEMO_NOW, so seeded October calls read like the design.
export const NOW = new Date('2026-10-05T13:45:00+05:30')
export const CREATOR_TZ = 'Asia/Kolkata'

export type Photo = { bg: string; src: string; inset: string }
export type CallKind = 'Video' | 'Voice'

export type Request = {
  id: string
  name: string
  handle: string
  history: string
  fanSince: string
  photo: Photo | null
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
  photo: Photo | null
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

// Fan photos ship with the frontend; the API refers to them by key.
export const FAN_PHOTOS: Record<string, Photo> = {
  priya: { bg: priyaBg, src: priya, inset: '5% 0 0 0' },
  rohan: { bg: rohanBg, src: rohan, inset: '3.5% 5% 0 5%' },
  kabir: { bg: kabirBg, src: kabir, inset: '0 7% 0 13%' },
  ananya: { bg: rohanBg, src: ananya, inset: '0 9%' },
  meera: { bg: meeraBg, src: meera, inset: '10.5% 4% 0 1%' },
}

export type BookedCall = { name: string; date: Date; label: string }

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
export type Day = { on: boolean; blocks: Block[] }

export type Override = { id: string; from: Date; to: Date; label: string }
export const RULES = {
  break: ['0 min', '5 min', '10 min', '15 min', '30 min'],
  notice: ['2 hours', '12 hours', '24 hours', '48 hours'],
  ahead: ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead'],
}
export const RECOMMENDED = { break: '15 min', notice: '24 hours', ahead: '30 days ahead' }

export const BOOKING_LINK = 'creator.link/aisha'

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`
