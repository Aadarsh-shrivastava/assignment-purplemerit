// Times are minutes since midnight.
export type Block = { start: number; end: number }

const parts = (m: number) => {
  const h = Math.floor(m / 60) % 24
  return { h12: h % 12 || 12, min: String(m % 60).padStart(2, '0'), ap: h < 12 ? 'AM' : 'PM' }
}

export const fmtTime = (m: number) => {
  const p = parts(m)
  return `${p.h12}:${p.min} ${p.ap}`
}

// "3:00 – 6:00 PM" when both share AM/PM, else "10:00 AM – 1:00 PM" (matches the design copy).
export const fmtRange = ({ start, end }: Block) => {
  const a = parts(start)
  const b = parts(end)
  return a.ap === b.ap ? `${a.h12}:${a.min} – ${fmtTime(end)}` : `${fmtTime(start)} – ${fmtTime(end)}`
}

export const fmtBlocks = (blocks: Block[]) => blocks.map(fmtRange).join(', ')

export const sameBlocks = (a: Block[], b: Block[]) =>
  a.length === b.length && a.every((x, i) => x.start === b[i].start && x.end === b[i].end)

export const overlaps = (m: number, blocks: Block[]) => blocks.some((b) => m >= b.start && m <= b.end)

export const HALF_HOURS = Array.from({ length: 48 }, (_, i) => i * 30)
