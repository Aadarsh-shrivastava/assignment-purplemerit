import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react'
import { useLoaderData, useNavigate } from 'react-router-dom'
import { AuthShell, ErrorText, fieldClass } from '../../auth/AuthShell'
import { ImageIcon, User, Warning } from '../../auth/icons'
import { api, type User as Me } from '../../auth/store'
import { ApiError } from '../../lib/api'

const MAX_BYTES = 5 * 1024 * 1024
const CROP = 376 // crop area, px
const RING = 280 // circle diameter, px

export default function ProfilePage() {
  const navigate = useNavigate()
  const me = useLoaderData() as Me
  const [first, setFirst] = useState(me.firstName ?? '')
  const [last, setLast] = useState(me.lastName ?? '')
  const [username, setUsername] = useState(me.username ?? '')
  const [avatar, setAvatar] = useState(me.avatarUrl ?? '')
  const [photoError, setPhotoError] = useState('')
  const [suggestions, setSuggestions] = useState<string[] | null>(null)
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [crop, setCrop] = useState<{ src: string } | { failed: Blob } | null>(null)
  const taken = suggestions !== null
  const fileRef = useRef<HTMLInputElement>(null)

  const pick = () => fileRef.current?.click()

  const onFile = (file?: File) => {
    if (!file) return
    if (!['image/png', 'image/jpeg'].includes(file.type)) return setPhotoError('Please upload a PNG or JPG image.')
    if (file.size > MAX_BYTES) return setPhotoError('This file is too large. Please use a PNG or JPG under 5MB.')
    setPhotoError('')
    setCrop({ src: URL.createObjectURL(file) })
  }

  const upload = async (image: Blob) => {
    setUploading(true)
    try {
      setAvatar(await api.uploadAvatar(image))
      setPhotoError('')
      setCrop(null)
    } catch {
      setCrop({ failed: image })
    }
    setUploading(false)
  }

  // Check availability as they type (debounced), like the design's "username taken" state.
  useEffect(() => {
    const name = username.trim()
    if (!/^[a-zA-Z0-9._]{3,30}$/.test(name)) return
    let live = true
    const t = setTimeout(() => {
      api
        .checkUsername(name, first.trim(), last.trim())
        .then((r) => live && setSuggestions(r.available ? null : r.suggestions))
        .catch(() => {}) // the PATCH on submit still checks
    }, 400)
    return () => ((live = false), clearTimeout(t))
  }, [username, first, last])

  const filled = first.trim() && last.trim() && username.trim()
  const ready = filled && avatar && !taken

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!avatar) return setPhotoError('A profile photo is required')
    setBusy(true)
    try {
      await api.updateProfile({ firstName: first.trim(), lastName: last.trim(), username: username.trim() })
      navigate('/onboarding/website')
    } catch (err) {
      if (err instanceof ApiError && err.code === 'USERNAME_TAKEN') setSuggestions((err.details?.suggestions as string[]) ?? [])
      else setFormError((err as Error).message)
      setBusy(false)
    }
  }
  const buttonTone = ready ? 'bg-[#592eff] text-white' : photoError ? 'bg-[#8b8b94] text-white' : 'bg-ink text-white'

  return (
    <AuthShell width={440} radius={20} anchor="profile">
      <form onSubmit={submit} noValidate className="flex flex-col px-10 pt-[44px] pb-12 font-inter">
        <h1 className="text-center text-[28px] font-bold text-ink">Complete your profile</h1>
        <p className="mt-[18px] text-center text-[14px] text-muted">This is how fans will see you.</p>

        <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={(e) => (onFile(e.target.files?.[0]), (e.target.value = ''))} />
        <div className="mt-[22px] flex flex-col items-center">
          {avatar ? (
            <>
              <img src={avatar} alt="Profile photo" className="size-[85px] rounded-full object-cover" />
              <button type="button" onClick={pick} className="mt-[10px] -mb-[3px] text-[13px] text-muted underline underline-offset-2 hover:text-ink">
                Replace Photo
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={pick}
              aria-label="Upload profile photo"
              className={`relative flex size-[90px] items-center justify-center rounded-full bg-[#d9d9d9] text-[#7f7f7f] ${photoError ? 'ring-2 ring-[#e5484d] ring-inset' : ''}`}
            >
              <User size={45} />
              <span className="absolute right-0 bottom-0 flex size-[22px] items-center justify-center rounded-full bg-[#2e2d34] text-[14px] leading-none font-semibold text-white">+</span>
            </button>
          )}
        </div>
        {photoError && (
          <div className="mt-6">
            <ErrorText center dark>
              {photoError}
            </ErrorText>
          </div>
        )}

        <div className="mt-[23px] grid grid-cols-2 gap-3">
          <Field label="First Name" value={first} onChange={setFirst} placeholder="First name" autoComplete="given-name" />
          <Field label="Last Name" value={last} onChange={setLast} placeholder="Last name" autoComplete="family-name" />
        </div>
        <div className="mt-[23px]">
          <Field
            label="Username"
            value={username}
            onChange={(v) => (setUsername(v.replace(/[^a-zA-Z0-9._]/g, '')), setSuggestions(null), setFormError(''))}
            placeholder="Choose a username"
            autoComplete="username"
            error={taken}
          />
          {taken && (
            <div className="mt-1 flex flex-col gap-1.5">
              <ErrorText>This username is already taken.</ErrorText>
              {suggestions && suggestions.length > 0 && (
                <div className="flex flex-wrap items-start gap-2 text-[12px] leading-[15px] text-[#73737a]">
                  Try:
                  {suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => (setUsername(s), setSuggestions(null))} className="rounded-full bg-[#f2f2f5] px-[10px] py-1 text-ink first-of-type:ml-1 hover:bg-[#e9e9ee]">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <p className="mt-[23px] text-center text-[12px] text-muted">creators.app/{username.trim() || 'username'}</p>

        {formError && (
          <div className="mt-6">
            <ErrorText center>{formError}</ErrorText>
          </div>
        )}
        <button type="submit" disabled={!filled || busy} className={`mt-[22px] h-12 w-full rounded-[8px] text-[16px] font-medium disabled:bg-[#e5e5e8] disabled:text-[#a6a6ad] ${buttonTone}`}>
          Continue
        </button>
      </form>

      {crop && 'src' in crop && (
        <CropModal
          src={crop.src}
          busy={uploading}
          onCancel={() => setCrop(null)}
          onSave={upload}
        />
      )}
      {crop && 'failed' in crop && (
        <Dialog title="Upload failed" sub="Check your connection and try again." onCancel={() => setCrop(null)} action="Try Again" onAction={() => upload(crop.failed)} busy={uploading}>
          <div className="flex size-full flex-col items-center justify-center gap-5 bg-[#f0efec]">
            <span className="flex size-14 items-center justify-center rounded-full bg-white">
              <Warning size={24} className="text-ink" />
            </span>
            <span className="text-[14px] font-medium text-body">Upload failed</span>
          </div>
        </Dialog>
      )}
    </AuthShell>
  )
}

function Field(p: { label: string; value: string; onChange: (v: string) => void; placeholder: string; autoComplete: string; error?: boolean }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[13px] font-medium text-muted">{p.label}</span>
      <input value={p.value} onChange={(e) => p.onChange(e.target.value)} placeholder={p.placeholder} autoComplete={p.autoComplete} aria-invalid={p.error} className={fieldClass(p.error)} />
    </label>
  )
}

function Dialog(p: { title: string; sub: string; children: React.ReactNode; extra?: React.ReactNode; onCancel: () => void; action: string; onAction: () => void; busy?: boolean }) {
  return (
    <div className="fixed inset-0 z-10 flex items-start justify-center overflow-y-auto bg-black/[0.02] p-6 pt-[max(24px,calc(50vh-320px))]" role="dialog" aria-modal aria-label={p.title}>
      <div className="w-full max-w-[440px] rounded-[20px] bg-white px-8 pt-[30px] pb-8 font-inter shadow-[0_12px_32px_#0000002e]">
        <h2 className="text-center text-[22px] font-bold text-body">{p.title}</h2>
        <p className="mt-[15px] text-center text-[13px] leading-4 text-muted">{p.sub}</p>
        <div className="mx-auto mt-[22px] overflow-hidden rounded-[12px]" style={{ width: CROP, height: CROP, maxWidth: '100%' }}>
          {p.children}
        </div>
        {p.extra}
        <div className="mt-5 grid grid-cols-[158px_1fr] gap-3">
          <button type="button" onClick={p.onCancel} className="h-12 text-[14px] text-muted hover:text-ink">
            Cancel
          </button>
          <button type="button" onClick={p.onAction} disabled={p.busy} className="h-12 rounded-[8px] bg-ink text-[16px] font-medium text-white disabled:opacity-60">
            {p.action}
          </button>
        </div>
      </div>
    </div>
  )
}

function CropModal({ src, busy, onCancel, onSave }: { src: string; busy: boolean; onCancel: () => void; onSave: (image: Blob) => void }) {
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [zoom, setZoom] = useState(1.5)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number } | null>(null)

  // Image "cover"s the crop area at zoom 1; offset is clamped so the ring stays filled.
  const base = img ? CROP / Math.min(img.naturalWidth, img.naturalHeight) : 1
  const w = (img?.naturalWidth ?? 0) * base * zoom
  const h = (img?.naturalHeight ?? 0) * base * zoom
  const clamp = (p: { x: number; y: number }) => ({
    x: Math.max(Math.min(p.x, (w - RING) / 2), -(w - RING) / 2),
    y: Math.max(Math.min(p.y, (h - RING) / 2), -(h - RING) / 2),
  })
  const at = clamp(pos)

  const move = (e: PointerEvent) => {
    if (!drag.current) return
    setPos(clamp({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y }))
  }

  const save = () => {
    if (!img) return
    const out = 300
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = out
    const scale = base * zoom
    // Ring's top-left, in source-image pixels.
    const sx = (w / 2 - at.x - RING / 2) / scale
    const sy = (h / 2 - at.y - RING / 2) / scale
    canvas.getContext('2d')!.drawImage(img, sx, sy, RING / scale, RING / scale, 0, 0, out, out)
    canvas.toBlob((blob) => blob && onSave(blob), 'image/jpeg', 0.9)
  }

  return (
    <Dialog title="Crop your photo" sub="For best results, use a PNG or JPG image at least 300 × 300px." onCancel={onCancel} action="Save Photo" onAction={save} busy={busy} extra={
      <div className="mx-auto mt-5 flex items-center gap-4" style={{ maxWidth: CROP }}>
        <ImageIcon size={16} className="text-body" />
        <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(+e.target.value)} aria-label="Zoom" className="zoom-range h-1 flex-1" />
        <ImageIcon size={19} className="text-body" />
      </div>
    }>
      <div
        className="relative size-full cursor-grab touch-none overflow-hidden bg-[#f0efec] active:cursor-grabbing"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX - at.x, y: e.clientY - at.y }
        }}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          onLoad={(e) => setImg(e.currentTarget)}
          className="absolute top-1/2 left-1/2 max-w-none select-none"
          style={{ width: w || undefined, height: h || undefined, transform: `translate(calc(-50% + ${at.x}px), calc(-50% + ${at.y}px))` }}
        />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_999px_#ffffff33]" style={{ width: RING, height: RING }} />
      </div>
    </Dialog>
  )
}
