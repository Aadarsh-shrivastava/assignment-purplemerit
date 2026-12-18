import { useState } from 'react'
import { Link, useLoaderData } from 'react-router-dom'
import arrowUpRight from '../../assets/icons/arrow-up-right.svg'
import broadcast from '../../assets/icons/broadcast.svg'
import calendarBtn from '../../assets/icons/calendar-btn.svg'
import calendarMeta from '../../assets/icons/calendar-meta.svg'
import caretRightBold from '../../assets/icons/caret-right-bold.svg'
import caretRight from '../../assets/icons/caret-right.svg'
import clockConflict from '../../assets/icons/clock-conflict.svg'
import clockRow from '../../assets/icons/clock-row.svg'
import clockWarn from '../../assets/icons/clock-warn.svg'
import handshake from '../../assets/icons/handshake.svg'
import phoneChip from '../../assets/icons/phone-chip.svg'
import phoneRow from '../../assets/icons/phone-row.svg'
import sparkle from '../../assets/icons/sparkle.svg'
import trendUp from '../../assets/icons/trend-up.svg'
import videoChip from '../../assets/icons/video-chip.svg'
import videoRow from '../../assets/icons/video-row.svg'
import { useCallPhase } from '../../components/AppLayout'
import { Button, Icon, PhotoAvatar, useDismiss, useToast } from '../../components/ui'
import { bookingsApi } from '../../api/bookings'
import { inr, type Request, type Upcoming } from '../../data'
import type { Decline } from './DeclineModal'
import DeclineModal from './DeclineModal'
import RequestPanel from './RequestPanel'

const STATS = ['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings']

function StatCard({ label }: { label: string }) {
  return (
    <div className="flex h-[134px] min-w-[224px] flex-1 flex-col gap-5 rounded-[7px] border border-[#ededed] bg-white px-[10px] pt-[10px] pb-6">
      <div className="flex h-16 gap-[5px] rounded-[4px] bg-[#f5f5f5] p-[6px]">
        <span className="h-fit rounded-[4px] bg-[#e5deeb] p-[2px]">
          <Icon src={broadcast} size={15} />
        </span>
        <div className="flex flex-col gap-[3px] leading-[1.4]">
          <span className="text-[15px] text-[#757575]">{label}</span>
          <span className="text-[18px] font-semibold text-black">1,000</span>
        </div>
      </div>
      <p className="flex items-center gap-1 text-[16px] leading-[1.4]">
        <span className="p-[2px]">
          <Icon src={trendUp} size={17} />
        </span>
        <span className="font-medium text-[#393]">+12</span>
        <span className="text-[#929292]">from last week</span>
      </p>
    </div>
  )
}

const SectionHead = ({ title, count, note }: { title: string; count: number; note?: string }) => (
  <div className="flex items-center gap-2">
    <span className="text-[11px] font-semibold tracking-[0.6px] text-muted">{title}</span>
    <span className="rounded-full bg-soft px-[7px] py-[2px] text-[11px] font-semibold text-ink">{count}</span>
    <span className="flex-1" />
    {note && <span className="text-[12px] text-subtle">{note}</span>}
  </div>
)

const KindChip = ({ kind, minutes }: { kind: string; minutes: number }) => (
  <span className="flex items-center gap-1.5 rounded-full bg-white px-[10px] py-1 text-[11px] font-medium">
    <Icon src={kind === 'Video' ? videoChip : phoneChip} size={12} />
    {kind} · {minutes} min
  </span>
)

export const RespondChip = ({ text }: { text: string }) => (
  <span className="flex items-center gap-1.5 rounded-full bg-warn-bg px-[10px] py-1 text-[11px] font-medium whitespace-nowrap text-warn">
    <Icon src={clockWarn} size={11} />
    {text}
  </span>
)

function RequestCard({ r, onView, onDecline, onAccept }: { r: Request; onView: () => void; onDecline: () => void; onAccept: () => void }) {
  return (
    <article className="flex flex-col gap-[14px] rounded-[14px] border border-line p-5">
      <div className="flex items-start gap-[14px]">
        <div className="flex flex-1 items-start gap-2">
          <PhotoAvatar photo={r.photo} name={r.name} />
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-semibold text-ink">{r.name}</span>
              <KindChip kind={r.kind} minutes={r.minutes} />
            </div>
            <span className="text-[13px] text-muted">
              {r.handle} · {r.history}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="text-[15px] font-semibold text-ink">{inr(r.price)}</span>
          <RespondChip text={r.respondIn} />
        </div>
      </div>
      <div className="flex flex-col items-start gap-2">
        <span className="flex items-center gap-1.5 text-[13px] font-medium">
          <Icon src={calendarMeta} size={14} />
          {r.when}
        </span>
        {r.conflict && (
          <span className="flex items-center gap-1.5 rounded-[6px] bg-soft px-2 py-1 text-[11px] font-medium">
            <Icon src={clockConflict} size={11} />
            {r.conflict} · the first one you accept gets the slot
          </span>
        )}
      </div>
      <div className="flex items-center gap-[10px]">
        <button type="button" onClick={onView} className="flex items-center gap-1 text-[13px] font-medium hover:text-ink">
          View details
          <Icon src={caretRight} size={12} />
        </button>
        <span className="flex-1" />
        <Button onClick={onDecline}>Decline</Button>
        <Button tone="primary" onClick={onAccept}>
          Accept
        </Button>
      </div>
    </article>
  )
}

function MoreMenu({ onCancelAll }: { onCancelAll: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, () => setOpen(false))
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="More actions"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex size-[34px] items-center justify-center rounded-[8px] text-[16px] font-bold hover:bg-soft"
      >
        ⋯
      </button>
      {open && (
        <div role="menu" className="absolute top-full right-0 z-20 mt-1 w-[200px] rounded-[12px] border border-line bg-[#e5484d] p-[6px] shadow-[0_8px_12px_#00000024]">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              onCancelAll()
            }}
            className="w-full rounded-[8px] px-[10px] py-[9px] text-[13px] font-medium text-white hover:bg-white/10"
          >
            Cancel all upcoming calls
          </button>
        </div>
      )}
    </div>
  )
}

function UpcomingRow({ u, onDetails, onCancelAll }: { u: Upcoming; onDetails: () => void; onCancelAll: () => void }) {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div
        className={`flex w-[54px] flex-col items-center gap-[2px] rounded-[10px] py-2 font-semibold ${u.isToday ? 'bg-ink' : 'bg-soft'}`}
      >
        <span className={`text-[10px] tracking-[0.5px] ${u.isToday ? 'text-night-text' : 'text-subtle'}`}>{u.dayLabel}</span>
        <span className={`text-[18px] ${u.isToday ? 'text-white' : 'text-ink'}`}>{u.dayNum}</span>
      </div>
      <div className="flex min-w-0 flex-1 items-start gap-2">
        <PhotoAvatar photo={u.photo} name={u.name} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[14px] font-semibold text-ink">{u.name}</span>
          <span className="flex items-center gap-2 text-[13px] text-muted">
            <Icon src={u.kind === 'Video' ? videoRow : phoneRow} size={13} />
            <span className="truncate">
              {u.time} · {u.kind} · {u.minutes} min · {inr(u.price)}
            </span>
          </span>
        </div>
      </div>
      {u.startsIn ? (
        <span className="flex items-center gap-1.5 rounded-full bg-white px-[10px] py-1.5 text-[12px] font-medium">
          <Icon src={clockRow} size={12} />
          {u.startsIn}
        </span>
      ) : (
        <Button onClick={onDetails}>Details</Button>
      )}
      <MoreMenu onCancelAll={onCancelAll} />
    </div>
  )
}

function NextCallCard({ u }: { u: Upcoming }) {
  const phase = useCallPhase()
  const first = u.name.split(' ')[0]
  const copy = {
    later: { chip: 'Next call', when: 'in 2h 15m', btn: 'Opens at 3:50 PM', note: 'You can join 10 minutes before the call.' },
    soon: { chip: 'Next call', when: 'in 8 min', btn: 'Join call', note: `Check your camera and mic in the lobby before ${first} joins.` },
    live: { chip: 'Live now', when: 'Started 2 min ago', btn: 'Join now', note: `${first} is waiting for you.` },
  }[phase]
  const btnTone = { later: 'bg-night text-night-text', soon: 'bg-white text-ink', live: 'bg-danger text-white' }[phase]
  return (
    <section className="flex flex-col gap-[14px] rounded-[14px] bg-ink p-5">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-night px-[10px] py-1 text-[11px] font-medium text-night-text">{copy.chip}</span>
        <span className="flex-1" />
        <span className="text-[12px] font-medium text-night-text">{copy.when}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-[20px] bg-night text-[15px] font-semibold text-white">{u.name[0]}</span>
        <div className="flex flex-col gap-[3px]">
          <span className="text-[15px] font-semibold text-white">{u.name}</span>
          <span className="text-[12px] text-night-text">
            Today · 4:00 PM · {u.kind} · {u.minutes} min
          </span>
        </div>
      </div>
      <button type="button" disabled={phase === 'later'} className={`w-full rounded-[10px] px-[14px] py-2 text-[13px] font-semibold ${btnTone}`}>
        {copy.btn}
      </button>
      <p className="text-[11px] text-subtle">{copy.note}</p>
    </section>
  )
}

// First-run state: no requests and no calls yet.
function EmptyState({ onLoadSample }: { onLoadSample: () => Promise<void> }) {
  const [busy, setBusy] = useState(false)
  const steps = [
    { n: 1, title: 'Set your hours', desc: 'Pick the days and times people can book you.', cta: true },
    { n: 2, title: 'Let AI take brand calls', desc: 'Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.', optional: true },
  ]
  return (
    <div className="flex max-w-[1174px] flex-col gap-5 px-10 pt-10 pb-12">
      <header className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-9 font-semibold text-ink">Bookings</h1>
        <p className="text-[14px] leading-[18px] text-muted">Get booked for 1:1 calls by fans and brands.</p>
      </header>

      <section className="flex items-center gap-10 overflow-hidden rounded-[24px] bg-ink px-14 py-[52px]">
        <div className="flex flex-1 flex-col items-start gap-[18px]">
          <p className="text-[12px] leading-4 font-semibold tracking-[2px] text-[#aaa8b4]">BOOKINGS · 1:1 CALLS</p>
          <h2 className="whitespace-nowrap text-[38px] leading-[46px] font-semibold text-white">
            Get paid for your time,
            <br />
            and let brands come to you.
          </h2>
          <p className="max-w-[520px] text-[16px] leading-[25px] text-night-text">
            Fans book paid video or voice calls with you, and brands reach out for collabs. You approve every request.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => (setBusy(true), onLoadSample().finally(() => setBusy(false)))}
            className="flex items-center gap-2 rounded-[12px] bg-white px-[22px] py-[14px] text-[15px] leading-5 font-semibold text-ink disabled:opacity-70"
          >
            {busy ? 'Loading…' : 'Set up bookings'}
            <Icon src={arrowUpRight} size={16} className="brightness-0" />
          </button>
          <p className="text-[13px] leading-[17px] text-[#9695a0]">Demo: loads sample requests and calls so you can try the flow.</p>
        </div>

        <div className="relative h-[300px] w-[360px] shrink-0" aria-hidden>
          <span className="absolute -top-[60px] left-5 size-[420px] rounded-full border-[1.5px] border-white/[0.07]" />
          <span className="absolute top-0 left-20 size-[300px] rounded-full border-[1.5px] border-white/[0.09]" />
          <span className="absolute top-[60px] left-[140px] size-[180px] rounded-full border-[1.5px] border-white/[0.12]" />
          <div className="absolute top-[70px] left-[34px] flex w-[260px] rotate-3 flex-col gap-[10px] rounded-[14px] bg-white p-4 shadow-[0_8px_24px_#00000040]">
            <div className="flex items-center gap-2">
              <span className="flex size-6 items-center justify-center rounded-full bg-soft text-[9px] font-semibold text-body">P</span>
              <span className="flex flex-1 flex-col gap-px">
                <span className="text-[13px] leading-[17px] font-semibold text-ink">Priya Sharma</span>
                <span className="text-[11px] leading-[14px] text-muted">Video · 30 min · Thu 4:00 PM</span>
              </span>
              <span className="text-[13px] leading-[17px] font-semibold text-ink">₹1,500</span>
            </div>
            <div className="flex gap-[6px] text-[13px] leading-[17px] font-semibold">
              <span className="flex-1 rounded-[10px] border border-line py-2 text-center text-ink">Decline</span>
              <span className="flex-1 rounded-[10px] bg-ink py-2 text-center text-white">Accept</span>
            </div>
          </div>
          <span className="absolute top-[210px] left-[150px] flex items-center gap-[6px] rounded-full bg-white px-[10px] py-[6px] text-[11px] leading-[14px] font-semibold text-ink shadow-[0_8px_24px_#00000033]">
            <Icon src={handshake} size={12} className="brightness-0" />
            Nike wants a collab call
          </span>
        </div>
      </section>

      <section className="flex flex-col rounded-[20px] border border-line">
        <div className="flex items-center gap-[10px] px-7 py-[18px]">
          <p className="flex-1 text-[12px] leading-4 font-semibold tracking-[1.6px] text-muted">GET STARTED · 2 STEPS</p>
          <span className="flex gap-1">
            {steps.map((s) => (
              <span key={s.n} className="h-1 w-7 rounded-[2px] bg-line" />
            ))}
          </span>
          <span className="text-[12px] leading-4 font-medium text-muted">0 of 2 done</span>
        </div>
        <div className="flex">
          {steps.map((s) => (
            <div key={s.n} className="flex flex-1 flex-col items-start gap-[10px] px-7 pt-6 pb-7">
              <span className="flex size-[30px] items-center justify-center rounded-[8px] bg-soft text-[13px] leading-[17px] font-semibold text-body">{s.n}</span>
              <span className="flex items-center gap-2">
                <span className="text-[17px] leading-[22px] font-semibold text-ink">{s.title}</span>
                {s.optional && <span className="rounded-full bg-soft px-[10px] py-1 text-[11px] leading-[14px] font-medium text-body">Optional</span>}
              </span>
              <p className="text-[14px] leading-[21px] text-muted">{s.desc}</p>
              {s.cta && (
                <Link to="/bookings/availability" className="mt-1 flex items-center gap-2 rounded-[10px] bg-ink px-[14px] py-2 text-[13px] leading-[17px] font-semibold text-white">
                  <Icon src={calendarBtn} size={14} className="invert" />
                  Set up availability
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

const UNDO_MS = 5000

type Panel = { type: 'request'; item: Request } | { type: 'upcoming'; item: Upcoming }

export default function BookingsPage() {
  const toast = useToast()
  const data = useLoaderData() as { requests: Request[]; upcoming: Upcoming[] }
  const [requests, setRequests] = useState(data.requests)
  const [upcoming, setUpcoming] = useState(data.upcoming)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [declining, setDeclining] = useState<Request | null>(null)

  const accept = async (r: Request) => {
    setPanel(null)
    try {
      await bookingsApi.accept(r.id)
      setRequests((rs) => rs.filter((x) => x.id !== r.id))
      setUpcoming(await bookingsApi.upcoming())
      toast({ text: `Call confirmed with ${r.name.split(' ')[0]} · ${r.whenShort}` })
    } catch (err) {
      toast({ text: (err as Error).message })
    }
  }

  // The API call waits out the toast's Undo window, so Undo never has to reverse a refund.
  const commitAfterUndoWindow = (commit: () => Promise<unknown>, rollback: () => void) => {
    const timer = setTimeout(() => commit().catch((err: Error) => (rollback(), toast({ text: err.message }))), UNDO_MS)
    return () => (clearTimeout(timer), rollback())
  }

  const decline = (r: Request, d: Decline) => {
    const before = requests
    setDeclining(null)
    setPanel(null)
    setRequests((rs) => rs.filter((x) => x.id !== r.id))
    toast({
      text: `Request declined · ${r.name.split(' ')[0]} is refunded ${inr(r.price)}`,
      undo: commitAfterUndoWindow(() => bookingsApi.decline(r.id, d), () => setRequests(before)),
    })
  }

  const cancelAll = () => {
    const before = upcoming
    setUpcoming([])
    toast({ text: 'All upcoming calls cancelled · Fans are refunded', undo: commitAfterUndoWindow(bookingsApi.cancelUpcoming, () => setUpcoming(before)) })
  }

  const next = upcoming.find((u) => u.isToday)

  const loadSample = async () => {
    try {
      await bookingsApi.loadSample()
      const [r, u] = await Promise.all([bookingsApi.pending(), bookingsApi.upcoming()])
      setRequests(r)
      setUpcoming(u)
    } catch (err) {
      toast({ text: (err as Error).message })
    }
  }

  if (!requests.length && !upcoming.length && !panel && !declining) return <EmptyState onLoadSample={loadSample} />

  return (
    <div className="flex max-w-[1180px] flex-col gap-8 px-10 pt-8 pb-12">
      <header className="flex items-center gap-3">
        <div className="flex flex-1 flex-col gap-1.5">
          <h1 className="text-[24px] font-semibold text-ink">Bookings</h1>
          <p className="text-[14px] text-muted">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <Link
          to="/bookings/availability"
          className="flex items-center gap-2 rounded-[10px] border border-line bg-white px-[18px] py-[11px] text-[14px] font-semibold text-ink hover:bg-soft"
        >
          <Icon src={calendarBtn} size={16} />
          Manage availability &amp; Pricing
        </Link>
      </header>

      <div className="flex flex-col gap-6 border-b border-line pb-6">
        <div className="flex flex-wrap gap-x-6 gap-y-4">
          {STATS.map((s) => (
            <StatCard key={s} label={s} />
          ))}
        </div>
      </div>

      <div className="flex items-start gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex justify-end">
            <button type="button" className="flex items-center gap-1 text-[14px] font-medium">
              Past calls
              <Icon src={caretRight} size={12} />
            </button>
          </div>

          <section className="flex flex-col gap-3">
            <SectionHead title="NEEDS YOUR RESPONSE" count={requests.length} note="Unanswered requests expire after 48h, or 2h before the call" />
            {requests.map((r) => (
              <RequestCard
                key={r.id}
                r={r}
                onView={() => setPanel({ type: 'request', item: r })}
                onDecline={() => setDeclining(r)}
                onAccept={() => accept(r)}
              />
            ))}
            {requests.length === 0 && (
              <p className="rounded-[14px] border border-dashed border-line p-5 text-center text-[13px] text-muted">You're all caught up.</p>
            )}
          </section>

          <section className="flex flex-col gap-3">
            <SectionHead title="UPCOMING" count={upcoming.length} />
            {upcoming.length > 0 ? (
              <div className="divide-y divide-line overflow-visible rounded-[14px] border border-line">
                {upcoming.map((u) => (
                  <UpcomingRow key={u.id} u={u} onDetails={() => setPanel({ type: 'upcoming', item: u })} onCancelAll={cancelAll} />
                ))}
              </div>
            ) : (
              <p className="rounded-[14px] border border-dashed border-line p-5 text-center text-[13px] text-muted">No upcoming calls.</p>
            )}
          </section>
        </div>

        <aside className="flex w-[340px] shrink-0 flex-col gap-4">
          {next && <NextCallCard u={next} />}
          <div className="flex items-center gap-3 rounded-[12px] border border-line px-4 py-3">
            <Icon src={sparkle} size={16} />
            <p className="flex-1 text-[13px] font-medium text-ink">Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <button type="button" className="flex items-center gap-1 text-[13px] font-semibold whitespace-nowrap text-ink">
              View all
              <Icon src={caretRightBold} size={12} />
            </button>
          </div>
        </aside>
      </div>

      <RequestPanel
        panel={panel}
        onClose={() => setPanel(null)}
        onAccept={accept}
        onDecline={(r) => setDeclining(r)}
      />
      <DeclineModal request={declining} onClose={() => setDeclining(null)} onConfirm={decline} />
    </div>
  )
}

export type { Panel }
