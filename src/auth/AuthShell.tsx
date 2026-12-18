import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Warning } from './icons'

// Lo-fi landing page from the Figma ("Landing Page — Lo-Fi (Dummy)").
export function LandingBackdrop({ interactive = false }: { interactive?: boolean }) {
  return (
    <div className="min-h-screen bg-white text-[#9a9aa3]" aria-hidden={!interactive}>
      <nav className="flex h-[65px] items-center justify-between bg-[#f5f5f5] px-6 font-inter text-[14px] leading-[17px]">
        <span className="h-6 w-[110px] bg-[#bfbfbf]" />
        <span className="flex items-center gap-8 bg-white text-[#737373]">
          <span>Nav 1</span>
          <span>Nav 2</span>
          <span>Nav 3</span>
          <span>Nav 4</span>
        </span>
        {interactive ? (
          <span className="flex items-center gap-6 text-[#000100]">
            <Link to="/login" className="hover:text-ink">
              Sign In
            </Link>
            <Link to="/login" className="rounded-[4px] bg-[#1e1e1e] px-4 py-2 text-white hover:bg-body">
              Join as a Creator
            </Link>
          </span>
        ) : (
          <span className="flex items-center gap-6 text-[#000100]">
            <span>Sign In</span>
            <span className="rounded-[4px] bg-[#1e1e1e] px-4 py-2 text-white">Join as a Creator</span>
          </span>
        )}
      </nav>
      <section className="flex flex-col items-center px-6 pt-24 text-center">
        <p className="text-[12px] leading-[15px] tracking-[1px]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mt-5 max-w-[760px] font-inter text-[48px] leading-[58px] font-bold text-[#333333]">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="mt-5 max-w-[560px] text-[16px] leading-[22px]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className="mt-5 flex items-start gap-3 text-[14px] leading-[17px]">
          <span className="rounded-[4px] bg-[#4d4d4d] px-6 py-3 font-inter text-white">Get Started</span>
          <span className="rounded-[6px] border border-[#d9d9d9] px-6 py-3">Learn More</span>
        </div>
        <div className="mt-5 flex h-[460px] w-full max-w-[1000px] items-center justify-center bg-[#eeeeee] text-[14px]">IMAGE PLACEHOLDER</div>
      </section>
    </div>
  )
}

export const LandingPage = () => <LandingBackdrop interactive />

export function ApiWakingUp() {
  return (
    <div className="relative">
      <LandingBackdrop />
      <p className="fixed inset-x-0 bottom-10 px-6 text-center font-inter text-[14px] leading-5 text-ink">
        Waking up the demo API… first visit on free hosting can take up to a minute.
      </p>
    </div>
  )
}

// Auth modal over the landing page, which sits 24px higher than on its own (as in every auth frame).
// Every step uses the same blur, so switching modals never changes the background.
// The card is centred when `anchor` changes (a new step), then keeps its top fixed so errors grow it downward, like the design.
export function AuthShell({
  children,
  anchor,
  width = 560,
  radius = 24,
}: {
  children: ReactNode
  anchor: string
  width?: number
  radius?: number
}) {
  const card = useRef<HTMLElement>(null)
  const [top, setTop] = useState<number | null>(null)
  useLayoutEffect(() => {
    const place = () => setTop(Math.max(24, (window.innerHeight - card.current!.offsetHeight) / 2))
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [anchor])

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0 -translate-y-6">
        <LandingBackdrop />
      </div>
      <div className="fixed inset-0 overflow-y-auto bg-black/[0.01] backdrop-blur-[10px]">
        <div className={`flex min-h-full justify-center p-6 ${top === null ? 'items-center' : 'items-start'}`} style={top === null ? undefined : { paddingTop: top }}>
          <main
            ref={card}
            className="w-full border border-line bg-white shadow-[0_4px_12px_#00000014]"
            style={{ maxWidth: width, borderRadius: radius }}
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

export const fieldClass = (error?: boolean) =>
  `h-[56px] w-full rounded-[8px] bg-white px-4 text-[16px] text-ink outline-none placeholder:text-tertiary ${
    error ? 'border-[1.5px] border-[#db332e]' : 'border border-line'
  }`

export const ErrorText = ({ children, center = false, dark = false }: { children: ReactNode; center?: boolean; dark?: boolean }) => (
  <p role="alert" className={`flex items-center gap-1.5 font-inter text-[12px] leading-4 ${dark ? 'text-[#9c2226]' : 'text-[#db332e]'} ${center ? 'justify-center' : ''}`}>
    <Warning size={12} className="text-body" />
    {children}
  </p>
)

export function PrimaryButton({ children, className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      className={`h-12 w-full rounded-[8px] bg-ink text-[16px] font-semibold text-white disabled:bg-[#e6e6e8] disabled:text-[#a6a6ad] ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
