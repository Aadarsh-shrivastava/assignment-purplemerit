// Small stroke icons for the auth screens (Phosphor-style), coloured via currentColor.
type P = { size?: number; className?: string }
const svg = (size: number, className = '', children: React.ReactNode, vb = 24) => (
  <svg width={size} height={size} viewBox={`0 0 ${vb} ${vb}`} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden>
    {children}
  </svg>
)

export const ArrowLeft = ({ size = 16, className }: P) => svg(size, className, <path d="M20 12H4m6-6-6 6 6 6" />)
export const Warning = ({ size = 16, className }: P) =>
  svg(size, className, <><path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 3.5h.01" /></>)
export const Phone = ({ size = 16, className }: P) => svg(size, className, <><rect x="6" y="2.5" width="12" height="19" rx="2" /><path d="M10 5.5h4" /></>)
export const Envelope = ({ size = 16, className }: P) => svg(size, className, <><rect x="3" y="5" width="18" height="14" rx="1" /><path d="m3 5 9 8 9-8M3 19l7-7m11 7-7-7" /></>)
export const Eye = ({ size = 20, className }: P) => svg(size, className, <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>)
export const EyeOff = ({ size = 20, className }: P) =>
  svg(size, className, <><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /></>)
export const User = ({ size = 32, className }: P) => svg(size, className, <><circle cx="12" cy="8" r="3.6" /><path d="M5 20.5v-2A3.5 3.5 0 0 1 8.5 15h7a3.5 3.5 0 0 1 3.5 3.5v2Z" /></>)
export const ImageIcon = ({ size = 14, className }: P) => svg(size, className, <><rect x="3" y="4" width="18" height="16" rx="1.5" /><path d="m3 16 5-5 4 4 3-3 6 6" /><circle cx="15.5" cy="8.5" r="1.3" /></>)

export const GoogleLogo = ({ size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden className="shrink-0">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
)

export const AppleLogo = ({ size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
    <path fill="#000" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8s2.3-1.3 3.1-2.5c1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z" />
  </svg>
)

// Website preview icons.
export const PaperPlane = ({ size = 16, className }: P) => svg(size, className, <path d="M21 3 3 10.5l7 3 3 7.5L21 3Zm-11 10.5L21 3" />)
export const SealCheck = ({ size = 16, className }: P) =>
  svg(size, className, <><path d="M12 2.5 14.4 4.3l3 .1.9 2.8 2.3 1.9-1 2.9 1 2.9-2.3 1.9-.9 2.8-3 .1L12 21.5l-2.4-1.8-3-.1-.9-2.8-2.3-1.9 1-2.9-1-2.9 2.3-1.9.9-2.8 3-.1Z" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>)
export const CaretDown = ({ size = 16, className }: P) => svg(size, className, <path d="m6 9 6 6 6-6" />)
export const PushPin = ({ size = 16, className }: P) => svg(size, className, <path d="M15 3l6 6-4 1-4 4 .5 4.5L4.5 9.5 9 10l4-4 2-3ZM3 21l5.5-5.5" />)
export const Play = ({ size = 16, className }: P) => svg(size, className, <path d="M7 4.5v15l12-7.5Z" fill="currentColor" />)
export const VideoCamera = ({ size = 16, className }: P) => svg(size, className, <path d="M3 6.5h12v11H3zM15 10.5l6-3.5v10l-6-3.5" />)
export const Lock = ({ size = 16, className }: P) => svg(size, className, <path d="M5 10.5h14v10H5zM8 10.5V7a4 4 0 0 1 8 0v3.5" />)
export const Sparkle = ({ size = 16, className }: P) => svg(size, className, <path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="currentColor" />)
export const Lightning = ({ size = 16, className }: P) => svg(size, className, <path d="M13 2 4 14h7l-1 8 9-12h-7Z" fill="currentColor" />)
