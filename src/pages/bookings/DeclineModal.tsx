import { useState } from 'react'
import walletNote from '../../assets/icons/wallet-note.svg'
import { Button, Checkbox, CloseX, Icon, Modal } from '../../components/ui'
import { inr, type Request } from '../../data'

const REASONS = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']
const MAX = 300
export type Decline = { reason: string; message?: string; sendLink: boolean }

export default function DeclineModal({
  request,
  onClose,
  onConfirm,
}: {
  request: Request | null
  onClose: () => void
  onConfirm: (r: Request, d: Decline) => void
}) {
  return (
    <Modal open={!!request} onClose={onClose} width={560} label="Decline request">
      {/* keyed so the form resets for each request */}
      {request && <DeclineForm key={request.id} r={request} onClose={onClose} onConfirm={onConfirm} />}
    </Modal>
  )
}

function DeclineForm({ r, onClose, onConfirm }: { r: Request; onClose: () => void; onConfirm: (r: Request, d: Decline) => void }) {
  const [reason, setReason] = useState(REASONS[0])
  const [message, setMessage] = useState('')
  const [sendLink, setSendLink] = useState(true)
  const first = r.name.split(' ')[0]

  return (
    <div className="flex flex-col gap-[18px] p-7">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 flex-col gap-[3px]">
          <h2 className="text-[19px] font-semibold text-ink">Decline {first}’s request?</h2>
          <p className="text-[13px] text-muted">
            {r.whenShort} · {r.kind} · {r.minutes} min · {inr(r.price)}
          </p>
        </div>
        <CloseX onClick={onClose} />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-semibold">Reason</legend>
        <div className="flex flex-wrap gap-2">
          {REASONS.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={reason === x}
              onClick={() => setReason(x)}
              className={`rounded-full px-3 py-[7px] text-[13px] font-medium ${
                reason === x ? 'bg-ink text-white' : 'border border-line bg-white hover:bg-soft'
              }`}
            >
              {x}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex flex-col gap-1.5">
        <span className="flex gap-1.5 text-[13px]">
          <span className="font-semibold">Message for {first}</span>
          <span className="text-subtle">(optional)</span>
        </span>
        <span className="text-[12px] leading-[17px] text-muted">{first} will see this. A short note on why helps.</span>
        <span className="flex flex-col gap-[10px] rounded-[10px] border-[1.5px] border-line bg-white px-[14px] pt-3 pb-[10px] focus-within:border-ink">
          <textarea
            value={message}
            maxLength={MAX}
            rows={2}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
            className="resize-none text-[14px] leading-[21px] text-ink outline-none placeholder:text-faint"
          />
          <span className="self-end text-[11px] text-subtle">
            {message.length} / {MAX}
          </span>
        </span>
      </label>

      <div className="flex items-start gap-[10px]">
        <Checkbox checked={sendLink} onChange={setSendLink} label="Send booking link" />
        <button type="button" onClick={() => setSendLink(!sendLink)} className="flex flex-col gap-[2px] text-left">
          <span className="text-[14px] font-medium text-ink">Send my booking link so {first} can pick another time</span>
          <span className="text-[12px] text-muted">They’ll see your open times for the next 30 days.</span>
        </button>
      </div>

      <div className="flex items-center gap-2 rounded-[10px] bg-soft px-3 py-[10px]">
        <Icon src={walletNote} size={14} />
        <p className="text-[12px] leading-[17px]">
          {first} gets {inr(r.price)} back automatically. The slot opens up for others.
        </p>
      </div>

      <div className="flex justify-end gap-[10px]">
        <Button size="md" onClick={onClose}>
          Cancel
        </Button>
        <Button tone="danger" size="md" onClick={() => onConfirm(r, { reason, message: message.trim() || undefined, sendLink })}>
          Decline request
        </Button>
      </div>
    </div>
  )
}
