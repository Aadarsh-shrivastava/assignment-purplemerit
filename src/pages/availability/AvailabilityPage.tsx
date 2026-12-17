import { useEffect, useState } from 'react'
import { Link, useBlocker } from 'react-router-dom'
import arrowLeft from '../../assets/icons/arrow-left.svg'
import caretDown11 from '../../assets/icons/caret-down-11.svg'
import caretDown12 from '../../assets/icons/caret-down-12.svg'
import checkDay from '../../assets/icons/check-day.svg'
import dot from '../../assets/icons/dot.svg'
import globe from '../../assets/icons/globe-tz.svg'
import shield from '../../assets/icons/shield.svg'
import { FloatingBookingLink } from '../../components/AppLayout'
import { Button, Checkbox, Icon, Modal, useToast } from '../../components/ui'
import { DAYS, RECOMMENDED, RULES, initialOverrides, initialWeek, type Day, type Override } from '../../data'
import { fmtRange, overlaps, type Block } from '../../lib/time'
import CopyHoursPopover from './CopyHoursPopover'
import TimeSelect from './TimeSelect'
import UnavailableModal from './UnavailableModal'

const TIMEZONES = ['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)']
type State = { week: Day[]; overrides: Override[]; rules: typeof RECOMMENDED; tz: string }
type Change = 'weekly hours' | 'unavailable days' | 'booking rules' | 'time zone'

const initial: State = { week: initialWeek, overrides: initialOverrides, rules: RECOMMENDED, tz: TIMEZONES[0] }
// Module-level so saved changes survive leaving and re-entering the page (until a backend exists).
let saved = initial

function PillSelect({ value, options, onChange, label, className = '' }: { value: string; options: string[]; onChange: (v: string) => void; label: string; className?: string }) {
  return (
    <span className={`relative inline-flex items-center ${className}`}>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-[8px] bg-soft py-[7px] pr-[27px] pl-[10px] text-[13px] font-medium text-ink outline-none"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <Icon src={caretDown11} size={11} className="pointer-events-none absolute right-[10px]" />
    </span>
  )
}

function BlockEditor({ day, onSave, onCancel }: { day: Day; onSave: (b: Block) => void; onCancel: () => void }) {
  const last = day.blocks.at(-1)?.end ?? 9 * 60
  const [start, setStart] = useState(Math.min(last + 60, 22 * 60))
  const [end, setEnd] = useState(Math.min(start + 120, 23 * 60 + 30))
  const taken = (m: number) => overlaps(m, day.blocks)
  // End may touch nothing in use between start and end.
  const endTaken = (m: number) => m <= start || day.blocks.some((b) => b.start > start && b.start < m) || taken(m)
  return (
    <div className="flex items-center gap-[6px] rounded-[10px] border border-ink p-1">
      <TimeSelect label="Start time" value={start} isTaken={taken} onChange={(m) => (setStart(m), end <= m && setEnd(Math.min(m + 60, 23 * 60 + 30)))} />
      <span className="text-[13px]">–</span>
      <TimeSelect label="End time" value={end} min={start + 30} isTaken={endTaken} onChange={setEnd} />
      <button type="button" aria-label="Add hours" onClick={() => onSave({ start, end })} className="flex size-7 items-center justify-center rounded-[8px] bg-ink">
        <Icon src={checkDay} size={14} />
      </button>
      <button type="button" aria-label="Cancel" onClick={onCancel} className="flex size-7 items-center justify-center rounded-[8px] text-[12px] text-muted hover:bg-soft">
        ✕
      </button>
    </div>
  )
}

const Card = ({ title, desc, children, className = '' }: { title: string; desc: string; children: React.ReactNode; className?: string }) => (
  <section className={`flex flex-col rounded-[14px] border border-line p-5 ${className}`}>
    <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
    <p className="text-[12px] text-muted">{desc}</p>
    {children}
  </section>
)

export default function AvailabilityPage() {
  const toast = useToast()
  const [s, setS] = useState<State>(saved)
  const [lastChange, setLastChange] = useState<Change>('weekly hours')
  const [saving, setSaving] = useState(false)
  const [editing, setEditing] = useState<number | null>(null)
  const [copyFrom, setCopyFrom] = useState<number | null>(null)
  const [addingDays, setAddingDays] = useState(false)

  const dirty = JSON.stringify(s) !== JSON.stringify(saved)
  const blocker = useBlocker(dirty && !saving)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const update = (change: Change, next: Partial<State>) => {
    setLastChange(change)
    setS((cur) => ({ ...cur, ...next }))
  }
  const setDay = (i: number, day: Day) => update('weekly hours', { week: s.week.map((d, j) => (j === i ? day : d)) })

  const save = (then?: () => void) => {
    setSaving(true)
    // shortcut: fake network delay; replace with an API call when the backend lands.
    setTimeout(() => {
      saved = s
      setSaving(false)
      toast({ text: 'Availability saved · Your booked calls stay as they are', tone: 'teal' })
      then?.()
    }, 800)
  }

  return (
    <div className="flex max-w-[1180px] flex-col gap-6 px-10 pt-7 pb-28">
      <Link to="/bookings" className="flex w-fit items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink">
        <Icon src={arrowLeft} size={14} />
        Bookings
      </Link>

      <header className="flex items-center gap-3">
        <div className="flex flex-1 flex-col gap-1.5">
          <h1 className="text-[24px] font-semibold text-ink">Availability</h1>
          <p className="text-[14px] text-muted">Set when people can book you, and what your calls cost.</p>
        </div>
        <span className="relative flex items-center">
          <Icon src={globe} size={14} className="pointer-events-none absolute left-[14px]" />
          <select
            aria-label="Time zone"
            value={s.tz}
            onChange={(e) => update('time zone', { tz: e.target.value })}
            className="appearance-none rounded-[10px] border border-line bg-white py-[10px] pr-[34px] pl-[36px] text-[13px] font-medium outline-none"
          >
            {TIMEZONES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <Icon src={caretDown12} size={12} className="pointer-events-none absolute right-[14px]" />
        </span>
        <Button tone="primary" size="md" disabled={!dirty || saving} onClick={() => save()} className={saving ? '!bg-ink/70 !text-white' : ''}>
          {saving ? 'Saving…' : dirty ? 'Save changes' : 'Save availability'}
        </Button>
      </header>

      <div className="flex items-start gap-6">
        <section className="flex min-w-0 flex-1 flex-col gap-[18px] rounded-[14px] border border-line p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-[16px] font-semibold text-ink">Weekly hours</h2>
            <p className="text-[13px] leading-[18px] text-muted">
              Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.
            </p>
          </div>

          <div className="flex flex-col divide-y divide-line">
            {s.week.map((day, i) => (
              <div key={DAYS[i]} className="flex items-center gap-4 py-3">
                <Checkbox
                  size={20}
                  label={DAYS[i]}
                  checked={day.on}
                  onChange={(on) => setDay(i, { on, blocks: on && !day.blocks.length ? [{ start: 600, end: 1080 }] : day.blocks })}
                />
                <span className={`w-[100px] text-[14px] ${day.on ? 'font-semibold text-ink' : 'font-medium text-subtle'}`}>{DAYS[i]}</span>
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  {day.on ? (
                    <>
                      {day.blocks.map((b) => (
                        <span key={b.start} className="rounded-[8px] border border-[#d8d5cf] bg-white px-3 py-[7px] text-[13px] font-medium text-ink">
                          {fmtRange(b)}
                        </span>
                      ))}
                      {editing === i ? (
                        <BlockEditor
                          day={day}
                          onCancel={() => setEditing(null)}
                          onSave={(b) => {
                            setDay(i, { ...day, blocks: [...day.blocks, b].sort((x, y) => x.start - y.start) })
                            setEditing(null)
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          aria-label={`Add hours on ${DAYS[i]}`}
                          onClick={() => setEditing(i)}
                          className="flex size-[30px] items-center justify-center rounded-[8px] border border-line text-[16px] font-medium hover:bg-soft"
                        >
                          +
                        </button>
                      )}
                    </>
                  ) : (
                    <span className="text-[13px] text-subtle">Unavailable</span>
                  )}
                </div>
                <div className="relative">
                  <button
                    type="button"
                    disabled={!day.on}
                    onClick={() => setCopyFrom(copyFrom === i ? null : i)}
                    className="text-[12px] font-medium text-subtle hover:text-ink disabled:hover:text-subtle"
                  >
                    Copy
                  </button>
                  {copyFrom === i && (
                    <CopyHoursPopover
                      from={i}
                      week={s.week}
                      onClose={() => setCopyFrom(null)}
                      onCopy={(to) => {
                        update('weekly hours', { week: s.week.map((d, j) => (to.includes(j) ? { on: true, blocks: day.blocks } : d)) })
                        setCopyFrom(null)
                      }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-[10px] rounded-[10px] bg-soft px-[14px] py-3">
            <Icon src={shield} size={14} />
            <p className="text-[12px] leading-[18px]">
              Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests
              expire after 48h or 2h before the call.
            </p>
          </div>
        </section>

        <div className="flex w-[360px] shrink-0 flex-col gap-4">
          <Card title="Unavailable days" desc="No one can book you on these days. If your AI agent is on, it still takes brand calls." className="gap-3">
            {s.overrides.map((o) => (
              <div key={o.id} className="flex items-center gap-3 rounded-[10px] bg-soft px-3 py-[10px]">
                <span className="flex w-11 flex-col items-center font-semibold">
                  <span className="text-[10px] text-subtle">{o.from.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</span>
                  <span className="text-[15px] text-ink">{+o.from === +o.to ? o.from.getDate() : `${o.from.getDate()}–${o.to.getDate()}`}</span>
                </span>
                <span className="flex flex-1 flex-col gap-[2px]">
                  <span className="text-[13px] font-semibold text-ink">{o.label}</span>
                  <span className="text-[12px] text-muted">Unavailable all day</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${o.label}`}
                  onClick={() => update('unavailable days', { overrides: s.overrides.filter((x) => x.id !== o.id) })}
                  className="text-[12px] text-subtle hover:text-ink"
                >
                  ✕
                </button>
              </div>
            ))}
            <Button className="w-full" onClick={() => setAddingDays(true)}>
              Add unavailable days
            </Button>
          </Card>

          <Card title="Booking rules" desc="Recommended settings — most creators keep these." className="gap-[14px]">
            {(
              [
                ['Break between calls', 'break'],
                ['Notice before a booking', 'notice'],
                ['Book up to', 'ahead'],
              ] as const
            ).map(([label, key]) => (
              <div key={key} className="flex items-center gap-[10px]">
                <span className="flex-1 text-[13px] font-medium">{label}</span>
                <PillSelect label={label} value={s.rules[key]} options={RULES[key]} onChange={(v) => update('booking rules', { rules: { ...s.rules, [key]: v } })} />
              </div>
            ))}
            <button type="button" onClick={() => update('booking rules', { rules: RECOMMENDED })} className="w-fit text-[12px] font-semibold hover:text-ink">
              Reset to recommended
            </button>
          </Card>

          <Card
            title="Barter collaborations"
            desc="Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count."
            className="gap-[10px]"
          >
            <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
              <Icon src={dot} size={8} />
              Available to you — under 10,000 Instagram followers
            </p>
            <p className="text-[12px] text-muted">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
          </Card>
        </div>
      </div>

      <FloatingBookingLink />

      <UnavailableModal
        open={addingDays}
        overrides={s.overrides}
        onClose={() => setAddingDays(false)}
        onAdd={(o) => {
          update('unavailable days', { overrides: [...s.overrides, o].sort((a, b) => +a.from - +b.from) })
          setAddingDays(false)
        }}
      />

      <Modal open={blocker.state === 'blocked'} onClose={() => blocker.reset?.()} width={440} label="Unsaved changes">
        <div className="flex flex-col gap-[14px] p-6">
          <h2 className="text-[18px] font-semibold text-ink">Save changes to availability?</h2>
          <p className="text-[14px] leading-[21px] text-muted">You changed your {lastChange}. If you leave now, these changes won’t be saved.</p>
          <div className="flex gap-[10px]">
            <Button
              size="md"
              className="flex-1"
              onClick={() => {
                setS(saved)
                blocker.proceed?.()
              }}
            >
              Discard
            </Button>
            <Button tone="primary" size="md" className="flex-1" disabled={saving} onClick={() => save(() => blocker.proceed?.())}>
              {saving ? 'Saving…' : 'Save and leave'}
            </Button>
          </div>
          <button type="button" onClick={() => blocker.reset?.()} className="text-[13px] font-semibold">
            Keep editing
          </button>
        </div>
      </Modal>
    </div>
  )
}
