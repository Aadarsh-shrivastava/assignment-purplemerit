import { useEffect, useRef, useState } from 'react'
import caretDown from '../../assets/icons/caret-down-11.svg'
import checkList from '../../assets/icons/check-list.svg'
import { Icon, useDismiss } from '../../components/ui'
import { HALF_HOURS, fmtTime } from '../../lib/time'

// Custom list so taken times can show "In use" (a native <select> can't style that row).
export default function TimeSelect({
  value,
  onChange,
  isTaken,
  min = 0,
  label,
}: {
  value: number
  onChange: (m: number) => void
  isTaken: (m: number) => boolean
  min?: number
  label: string
}) {
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, () => setOpen(false))
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' })
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-[92px] items-center justify-between rounded-[8px] bg-soft px-[10px] py-2 text-[13px] font-medium text-ink"
      >
        {fmtTime(value)}
        <Icon src={caretDown} size={11} />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-30 mt-1 w-[190px] rounded-[10px] border border-line-warm bg-white px-[6px] pt-[6px] pb-[10px] shadow-[0_8px_12px_#00000024]">
          <div ref={listRef} role="listbox" aria-label={label} className="flex max-h-[200px] flex-col gap-[2px] overflow-y-auto">
            {HALF_HOURS.filter((m) => m >= min).map((m) => {
              const taken = isTaken(m)
              const selected = m === value
              return (
                <button
                  key={m}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={taken}
                  onClick={() => {
                    onChange(m)
                    setOpen(false)
                  }}
                  className={`flex items-center rounded-[6px] px-[10px] py-[7px] text-left text-[13px] ${
                    taken ? 'text-[#bebdc4]' : selected ? 'bg-warm font-semibold text-ink' : 'text-ink hover:bg-warm'
                  }`}
                >
                  <span className="flex-1">{fmtTime(m)}</span>
                  {taken && <span className="text-[10px] font-medium">In use</span>}
                  {selected && <Icon src={checkList} size={12} />}
                </button>
              )
            })}
          </div>
          <hr className="my-[2px] border-line-warm" />
          <p className="px-1 pt-1 text-[11px] text-subtle">Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  )
}
