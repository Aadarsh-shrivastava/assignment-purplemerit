import { useState } from 'react'
import { Button, Checkbox, useDismiss } from '../../components/ui'
import { DAYS, type Day } from '../../data'
import { fmtBlocks, sameBlocks } from '../../lib/time'

const short = (d: string) => d.slice(0, 3)
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

export default function CopyHoursPopover({
  from,
  week,
  onCopy,
  onClose,
}: {
  from: number
  week: Day[]
  onCopy: (to: number[]) => void
  onClose: () => void
}) {
  const ref = useDismiss(true, onClose)
  const [picked, setPicked] = useState<number[]>([])
  const src = week[from]
  const others = DAYS.map((name, i) => ({ name, i, day: week[i] })).filter((x) => x.i !== from)
  const same = others.filter((x) => x.day.on && sameBlocks(x.day.blocks, src.blocks))
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]))
  const cta = picked.length === 1 ? `Copy to ${DAYS[picked[0]]}` : picked.length > 1 ? `Copy to ${picked.length} days` : 'Copy'

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`Copy ${DAYS[from]}’s hours`}
      className="absolute top-full right-0 z-30 mt-2 flex w-[280px] flex-col gap-[10px] rounded-[12px] border border-line-warm bg-white p-4 shadow-[0_8px_12px_#00000029]"
    >
      <p className="text-[14px] font-semibold text-ink">Copy {DAYS[from]}’s hours to</p>
      <p className="text-[12px] text-muted">{fmtBlocks(src.blocks)}</p>
      {same.length > 0 && (
        <p className="rounded-[8px] bg-warm px-[10px] py-2 text-[12px] leading-4">
          {list(same.map((x) => short(x.name)))} already {same.length > 1 ? 'have' : 'has'} these hours — nothing to copy there.
        </p>
      )}
      {others.map(({ name, i, day }) => {
        const isSame = same.some((x) => x.i === i)
        return (
          <div key={name} className="flex items-center gap-[10px] py-1">
            <Checkbox
              checked={picked.includes(i)}
              muted={isSame}
              onChange={isSame ? undefined : () => toggle(i)}
              label={name}
            />
            <button
              type="button"
              disabled={isSame}
              onClick={() => toggle(i)}
              className={`flex-1 text-left text-[13px] font-medium ${isSame ? 'text-subtle' : 'text-body'}`}
            >
              {name}
            </button>
            {isSame && <span className="text-[11px] font-medium text-subtle">Same hours</span>}
            {!day.on && <span className="text-[11px] font-medium text-subtle">Turns it on</span>}
          </div>
        )
      })}
      <p className="text-[11px] text-subtle">Replaces the hours on the days you pick.</p>
      <div className="flex justify-end gap-2">
        <Button className="border-line-warm" onClick={onClose}>
          Cancel
        </Button>
        <Button tone="primary" disabled={picked.length === 0} onClick={() => onCopy(picked)}>
          {cta}
        </Button>
      </div>
    </div>
  )
}
