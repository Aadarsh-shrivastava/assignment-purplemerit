import { useState } from 'react'
import { Outlet, useSearchParams } from 'react-router-dom'
import arrowUpRight from '../assets/icons/arrow-up-right.svg'
import globe from '../assets/icons/globe-link.svg'
import { BOOKING_LINK } from '../data'
import Sidebar from './Sidebar'
import { Button, Icon, InitialAvatar, ToastProvider } from './ui'

// Demo switch for time-based states: ?call=soon (10 min before) or ?call=live (call started).
export type CallPhase = 'later' | 'soon' | 'live'
export function useCallPhase(): CallPhase {
  const p = useSearchParams()[0].get('call')
  return p === 'soon' || p === 'live' ? p : 'later'
}

function CallNotification() {
  const phase = useCallPhase()
  const [dismissed, setDismissed] = useState<CallPhase | null>(null)
  if (phase === 'later' || dismissed === phase) return null
  const live = phase === 'live'
  return (
    <div role="alert" className="fixed top-6 right-6 z-40 flex w-[360px] flex-col gap-4 rounded-[14px] bg-ink p-[17px] text-white shadow-[0_8px_24px_#00000040]">
      <div className="flex items-start gap-3">
        <InitialAvatar name="K" size={40} dark />
        <div className="flex flex-1 flex-col gap-1">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.5px] text-night-text">
            {live && <span className="size-2 rounded-full bg-danger" />}
            {live ? 'LIVE NOW' : 'STARTS IN 10 MIN'}
          </span>
          <span className="text-[15px] font-semibold">
            {live ? 'Kabir is waiting — your call has started' : 'Your call with Kabir is coming up'}
          </span>
          <span className="text-[12px] text-night-text">Kabir Singh · Video · 30 min</span>
        </div>
        <button type="button" aria-label="Dismiss" onClick={() => setDismissed(phase)} className="text-[14px] text-night-text">
          ✕
        </button>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => setDismissed(phase)} className="flex-1 rounded-[10px] bg-night py-2 text-[13px] font-semibold text-night-text">
          {live ? 'Dismiss' : 'Remind me in 5 min'}
        </button>
        <button type="button" className={`flex-1 rounded-[10px] py-2 text-[13px] font-semibold ${live ? 'bg-danger text-white' : 'bg-white text-ink'}`}>
          {live ? 'Join now' : 'Open lobby'}
        </button>
      </div>
    </div>
  )
}

export function FloatingBookingLink() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard?.writeText(`https://${BOOKING_LINK}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="fixed right-10 bottom-6 z-30 flex items-center gap-[10px] rounded-full border border-line bg-white py-2 pr-2 pl-4 shadow-[0_8px_12px_#00000024]">
      <Icon src={globe} size={16} />
      <span className="flex flex-col whitespace-nowrap">
        <span className="text-[11px] font-medium text-muted">Your booking page</span>
        <span className="text-[13px] font-semibold text-ink">{BOOKING_LINK}</span>
      </span>
      <Button className="rounded-full" onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </Button>
      <a
        href={`https://${BOOKING_LINK}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 rounded-full bg-ink px-[14px] py-2 text-[13px] font-semibold text-white"
      >
        <Icon src={arrowUpRight} size={14} />
        Open
      </a>
    </div>
  )
}

export default function AppLayout() {
  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-white">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <CallNotification />
    </ToastProvider>
  )
}
