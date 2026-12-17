import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import checkCb from '../assets/icons/check-cb.svg'
import checkDay from '../assets/icons/check-day.svg'
import checkMuted from '../assets/icons/check-muted.svg'
import checkToast from '../assets/icons/check-toast.svg'
import type { Photo } from '../data'

export const Icon = ({ src, size, className = '' }: { src: string; size: number; className?: string }) => (
  <img src={src} width={size} height={size} alt="" className={`block shrink-0 ${className}`} />
)

export const PhotoAvatar = ({ photo, name, size = 24 }: { photo: Photo | null; name: string; size?: number }) =>
  photo ? (
  <span className="relative shrink-0" style={{ width: size, height: size }}>
    <img src={photo.bg} alt="" className="absolute inset-0 size-full" />
    <img src={photo.src} alt="" className="absolute object-cover" style={{ inset: photo.inset }} />
  </span>
  ) : (
    <InitialAvatar name={name} size={size} />
  )

export const InitialAvatar = ({ name, size = 24, dark = false }: { name: string; size?: number; dark?: boolean }) => (
  <span
    className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${dark ? 'bg-night text-white' : 'bg-soft text-body'}`}
    style={{ width: size, height: size, fontSize: size >= 52 ? 20 : size >= 40 ? 15 : 13 }}
  >
    {name[0]}
  </span>
)

const btnBase = 'inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] font-semibold whitespace-nowrap transition-colors'
const btnSize = { sm: 'px-[14px] py-2 text-[13px]', md: 'px-[18px] py-[11px] text-[14px]' }
const btnTone = {
  primary: 'bg-ink text-white hover:bg-black disabled:bg-[#eceae7] disabled:text-faint',
  secondary: 'border border-line bg-white text-ink hover:bg-soft',
  danger: 'bg-danger text-white hover:bg-[#c43d3d]',
  dangerOutline: 'border border-danger bg-white text-danger hover:bg-[#fdf2f2]',
}
export function Button({
  tone = 'secondary',
  size = 'sm',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof btnTone; size?: keyof typeof btnSize }) {
  return <button type="button" className={`${btnBase} ${btnSize[size]} ${btnTone[tone]} ${className}`} {...props} />
}

export function Checkbox({
  checked,
  onChange,
  size = 18,
  label,
  muted = false,
}: {
  checked: boolean
  onChange?: (v: boolean) => void
  size?: number
  label: string
  muted?: boolean
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={!onChange}
      onClick={() => onChange?.(!checked)}
      className={`flex shrink-0 items-center justify-center rounded-[5px] ${
        muted ? 'border border-[#d8d5cf] bg-warm' : checked ? 'bg-ink' : 'border-[1.5px] border-[#d8d5cf] bg-white'
      }`}
      style={{ width: size, height: size }}
    >
      {(checked || muted) && (
        <Icon src={muted ? checkMuted : size === 20 ? checkDay : checkCb} size={size === 20 ? 13 : 12} />
      )}
    </button>
  )
}

// Closes on Escape and on outside click; used by modals, popovers and menus.
export function useDismiss(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const down = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onClose()
    document.addEventListener('keydown', key)
    document.addEventListener('mousedown', down)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('mousedown', down)
    }
  }, [open, onClose])
  return ref
}

export function Modal({
  open,
  onClose,
  width,
  label,
  children,
}: {
  open: boolean
  onClose: () => void
  width: number
  label: string
  children: ReactNode
}) {
  const ref = useDismiss(open, onClose)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-6">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="max-h-full overflow-y-auto rounded-[18px] bg-white shadow-[0_8px_12px_#00000033]"
        style={{ width }}
      >
        {children}
      </div>
    </div>
  )
}

export const CloseX = ({ onClick, size = 15 }: { onClick: () => void; size?: number }) => (
  <button type="button" aria-label="Close" onClick={onClick} className="leading-none text-muted hover:text-ink" style={{ fontSize: size }}>
    ✕
  </button>
)

type Toast = { text: string; tone?: 'green' | 'teal'; undo?: () => void }
const ToastCtx = createContext<(t: Toast) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<(Toast & { key: number }) | null>(null)
  const show = useCallback((t: Toast) => setToast({ ...t, key: Date.now() }), [])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(id)
  }, [toast])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {toast && (
        <div
          key={toast.key}
          role="status"
          className={`fixed bottom-[32px] left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-[12px] px-4 py-3 text-[13px] font-medium text-white shadow-[0_8px_12px_#00000040] ${
            toast.tone === 'teal' ? 'bg-[#2e9260]' : 'bg-[#1a9e58]'
          }`}
        >
          <Icon src={checkToast} size={16} />
          <span className="whitespace-nowrap">{toast.text}</span>
          {toast.undo && (
            <button
              type="button"
              className="font-bold underline"
              onClick={() => {
                toast.undo!()
                setToast(null)
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </ToastCtx.Provider>
  )
}
