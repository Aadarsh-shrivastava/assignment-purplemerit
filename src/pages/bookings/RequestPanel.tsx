import calendarPanel from '../../assets/icons/calendar-panel.svg'
import videoPanel from '../../assets/icons/video-panel.svg'
import walletPanel from '../../assets/icons/wallet-panel.svg'
import { FloatingBookingLink } from '../../components/AppLayout'
import { Button, CloseX, Icon, InitialAvatar, useDismiss } from '../../components/ui'
import { inr, type Request } from '../../data'
import { RespondChip, type Panel } from './BookingsPage'

const Row = ({ icon, label, value, note }: { icon: string; label: string; value: string; note?: string }) => (
  <div className="flex items-start gap-3">
    <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-soft">
      <Icon src={icon} size={15} />
    </span>
    <div className="flex flex-col gap-[2px]">
      <span className="text-[12px] text-muted">{label}</span>
      <span className="text-[14px] font-semibold text-ink">{value}</span>
      {note && <span className="text-[12px] leading-[17px] text-subtle">{note}</span>}
    </div>
  </div>
)

export default function RequestPanel({
  panel,
  onClose,
  onAccept,
  onDecline,
}: {
  panel: Panel | null
  onClose: () => void
  onAccept: (r: Request) => void
  onDecline: (r: Request) => void
}) {
  const ref = useDismiss(!!panel, onClose)
  if (!panel) return null
  const p = panel.item
  const first = p.name.split(' ')[0]
  const isRequest = panel.type === 'request'

  return (
    <>
      <FloatingBookingLink />
      <div className="fixed inset-0 z-40 bg-black/20">
        <aside
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-label={`${p.name} details`}
          className="absolute top-0 right-0 flex h-full w-[500px] flex-col gap-5 overflow-y-auto rounded-l-[16px] bg-white p-7 shadow-[-8px_0_32px_#00000029]"
        >
          <div className="flex items-start gap-[14px]">
            <InitialAvatar name={p.name} size={52} />
            <div className="flex flex-1 flex-col gap-1">
              <span className="text-[19px] font-semibold text-ink">{p.name}</span>
              <span className="text-[13px] text-muted">{isRequest ? `${panel.item.handle} · ${panel.item.fanSince}` : p.history}</span>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full bg-soft px-[10px] py-1 text-[11px] font-medium">{p.history}</span>
                {isRequest && <RespondChip text={panel.item.respondIn} />}
              </div>
            </div>
            <CloseX onClick={onClose} size={16} />
          </div>

          <hr className="border-line" />

          <div className="flex flex-col gap-[14px]">
            <Row icon={videoPanel} label="Call" value={`${p.kind} call · ${p.minutes} min`} />
            <Row
              icon={calendarPanel}
              label="When"
              value={`${p.when} IST`}
              note={isRequest && panel.item.conflict ? `${panel.item.conflict} — the first one you accept gets the slot` : undefined}
            />
            <Row
              icon={walletPanel}
              label="Payment"
              value={`${inr(p.price)} paid`}
              note={
                isRequest
                  ? `Held safely until you accept. Refunded to ${first} automatically if you decline.`
                  : 'Paid out to your wallet after the call.'
              }
            />
          </div>

          <div className="flex flex-col gap-1.5 rounded-[12px] bg-soft px-4 py-[14px]">
            <span className="text-[12px] font-semibold text-muted">Message from {first}</span>
            <p className="text-[14px] leading-[21px]">“{p.message}”</p>
          </div>

          <div className="flex-1" />

          {isRequest && (
            <div className="flex items-center justify-end gap-[10px] border-t border-line pt-4">
              <Button tone="dangerOutline" size="md" onClick={() => onDecline(panel.item)}>
                Decline
              </Button>
              <Button tone="primary" size="md" onClick={() => onAccept(panel.item)}>
                Accept
              </Button>
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
