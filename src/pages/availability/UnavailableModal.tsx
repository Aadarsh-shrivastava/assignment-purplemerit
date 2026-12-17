import { useState } from 'react'
import calendarIcon from '../../assets/icons/calendar-summary.svg'
import caretLeft from '../../assets/icons/caret-left-cal.svg'
import caretRight from '../../assets/icons/caret-right-cal.svg'
import warning from '../../assets/icons/warning.svg'
import { Button, CloseX, Icon, Modal } from '../../components/ui'
import { TODAY, type BookedCall, type Override } from '../../data'

const DAY_MS = 86_400_000
const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-US', opts)
const fmtDay = (d: Date) => fmt(d, { weekday: 'short', month: 'short', day: 'numeric' })
const inRange = (d: Date, a: Date, b: Date) => d >= a && d <= b
const days = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / DAY_MS) + 1

export default function UnavailableModal({
  open,
  overrides,
  booked,
  onClose,
  onAdd,
}: {
  open: boolean
  overrides: Override[]
  booked: BookedCall[]
  onClose: () => void
  onAdd: (o: Override) => void
}) {
  return (
    <Modal open={open} onClose={onClose} width={560} label="Add unavailable days">
      {open && <Form overrides={overrides} booked={booked} onClose={onClose} onAdd={onAdd} />}
    </Modal>
  )
}

function Form({ overrides, booked, onClose, onAdd }: { overrides: Override[]; booked: BookedCall[]; onClose: () => void; onAdd: (o: Override) => void }) {
  const [month, setMonth] = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1))
  const [from, setFrom] = useState<Date | null>(null)
  const [to, setTo] = useState<Date | null>(null)
  const [note, setNote] = useState('')

  const blocked = (d: Date) => overrides.find((o) => inRange(d, o.from, o.to))
  const pick = (d: Date) => {
    if (!from || to) return (setFrom(d), setTo(null))
    if (d < from) return setFrom(d)
    // A range may not swallow an existing override.
    if (overrides.some((o) => o.from > from && o.from <= d)) return (setFrom(d), setTo(null))
    setTo(d)
  }
  const end = to ?? from
  const affected = from && end ? booked.filter((c) => inRange(c.date, from, end)) : []

  const first = month.getDay() === 0 ? 6 : month.getDay() - 1 // Monday-first grid
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))]
  while (cells.length % 7) cells.push(null)
  const shownOverrides = overrides.filter((o) => o.from.getMonth() === month.getMonth() || o.to.getMonth() === month.getMonth())
  const shift = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))

  return (
    <div className="flex flex-col gap-[18px] p-7">
      <div className="flex items-start gap-3">
        <div className="flex flex-1 flex-col gap-1">
          <h2 className="text-[20px] font-semibold text-ink">Add unavailable days</h2>
          <p className="text-[13px] text-muted">Pick the days you’re not available. No one can book you on these days.</p>
        </div>
        <CloseX onClick={onClose} />
      </div>

      <div className="flex flex-col gap-1.5 rounded-[12px] border border-line-warm p-4">
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Previous month"
            disabled={month <= new Date(TODAY.getFullYear(), TODAY.getMonth(), 1)}
            onClick={() => shift(-1)}
            className="disabled:opacity-30"
          >
            <Icon src={caretLeft} size={14} />
          </button>
          <p className="flex-1 text-center text-[14px] font-semibold text-ink">{fmt(month, { month: 'long', year: 'numeric' })}</p>
          <button type="button" aria-label="Next month" onClick={() => shift(1)}>
            <Icon src={caretRight} size={14} />
          </button>
        </div>
        <div className="grid grid-cols-7">
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
            <span key={d} className="flex h-6 items-center justify-center text-[11px] font-medium text-subtle">
              {d}
            </span>
          ))}
          {cells.map((d, i) => {
            if (!d) return <span key={i} className="h-9" />
            const past = d < TODAY
            const taken = !!blocked(d)
            const isEdge = (from && +d === +from) || (end && +d === +end)
            const isMid = from && end && inRange(d, from, end) && !isEdge
            const single = from && end && +from === +end
            return (
              <button
                key={i}
                type="button"
                disabled={past || taken}
                aria-pressed={!!(isEdge || isMid)}
                aria-label={fmtDay(d)}
                onClick={() => pick(d)}
                className={`h-9 text-[13px] ${
                  isEdge
                    ? `bg-ink font-semibold text-white ${single ? 'rounded-[8px]' : +d === +from! ? 'rounded-l-[8px]' : 'rounded-r-[8px]'}`
                    : isMid
                      ? 'bg-line font-semibold text-ink'
                      : past
                        ? 'text-[#bebdc4]'
                        : taken
                          ? 'text-subtle'
                          : 'rounded-[8px] text-ink hover:bg-warm'
                }`}
              >
                {d.getDate()}
              </button>
            )
          })}
        </div>
        {shownOverrides.map((o) => (
          <p key={o.id} className="text-[11px] text-subtle">
            {fmt(o.from, { month: 'short', day: 'numeric' })}–{o.to.getDate()} is already unavailable ({o.label})
          </p>
        ))}
      </div>

      {from && end && (
        <div className="flex items-center gap-2 rounded-[10px] bg-warm px-3 py-[10px]">
          <Icon src={calendarIcon} size={14} />
          <p className="text-[13px] font-semibold text-ink">
            {+from === +end ? fmtDay(from) : `${fmtDay(from)} – ${fmtDay(end)}`} · {days(from, end)} day{days(from, end) > 1 ? 's' : ''} unavailable
          </p>
        </div>
      )}

      <label className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold">Note for yourself (optional)</span>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. Goa shoot"
          className="rounded-[10px] border border-line-warm px-3 py-[10px] text-[14px] text-ink outline-none placeholder:text-faint focus:border-ink"
        />
      </label>

      {affected.length > 0 && (
        <div className="flex flex-col gap-[10px] rounded-[12px] bg-warn-bg px-4 py-[14px]">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-warn">
            <Icon src={warning} size={14} />
            {affected.length} booked call{affected.length > 1 ? 's fall' : ' falls'} on these days
          </p>
          {affected.map((c) => (
            <p key={c.label} className="flex gap-2">
              <span className="text-[13px] font-semibold text-ink">{c.name}</span>
              <span className="text-[12px] text-muted">{c.label}</span>
            </p>
          ))}
          <p className="text-[13px] leading-[19px] text-warn">
            These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.
          </p>
        </div>
      )}

      <div className="flex justify-end gap-[10px]">
        <Button size="md" className="border-line-warm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          tone="primary"
          size="md"
          disabled={!from}
          onClick={() => onAdd({ id: crypto.randomUUID(), from: from!, to: end!, label: note.trim() || 'Unavailable' })}
        >
          Add unavailable days
        </Button>
      </div>
    </div>
  )
}
