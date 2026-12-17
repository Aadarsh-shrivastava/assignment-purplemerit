import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Warning } from './icons'

// Lo-fi landing page from the Figma ("Landing Page — Lo-Fi (Dummy)").
export function LandingBackdrop({ interactive = false }: { interactive?: boolean }) {
  return (
    <div className="min-h-screen bg-white text-[#9a9aa3]" aria-hidden={!interactive}>
      <nav className="flex h-[65px] items-center justify-between border-b border-[#f0f0f0] px-6">
        <span className="h-6 w-[110px] rounded bg-[#ededed]" />
        <span className="flex gap-8 text-[14px]">
          <span>Nav 1</span>
          <span>Nav 2</span>
          <span>Nav 3</span>
          <span>Nav 4</span>
        </span>
        {interactive ? (
          <span className="flex items-center gap-6 text-[14px]">
            <Link to="/login" className="hover:text-ink">
              Sign In
            </Link>
            <Link to="/login" className="rounded-[6px] bg-[#d9d9d9] px-4 py-2 text-[#6b6b73] hover:bg-[#cfcfcf]">
              Join as a Creator
            </Link>
          </span>
        ) : (
          <span className="flex items-center gap-6 text-[14px]">
            <span>Sign In</span>
            <span className="rounded-[6px] bg-[#d9d9d9] px-4 py-2 text-[#6b6b73]">Join as a Creator</span>
          </span>
        )}
      </nav>
      <section className="flex flex-col items-center px-6 pt-24 text-center">
        <p className="text-[12px] tracking-[1px]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="mt-5 max-w-[760px] text-[48px] leading-[58px] font-semibold text-[#c4c4c8]">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="mt-5 max-w-[560px] text-[16px] leading-[22px]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.
        </p>
        <div className="mt-5 flex gap-3 text-[14px]">
          <span className="rounded-[6px] bg-[#d9d9d9] px-6 py-3">Get Started</span>
          <span className="rounded-[6px] border border-[#d9d9d9] px-6 py-3">Learn More</span>
        </div>
        <div className="mt-5 flex h-[460px] w-full max-w-[1000px] items-center justify-center bg-[#f5f5f5] text-[14px]">IMAGE PLACEHOLDER</div>
      </section>
    </div>
  )
}

export const LandingPage = () => <LandingBackdrop interactive />

// Auth modal over the landing page. The first step only fades it; later steps blur it (as in the design).
export function AuthShell({ children, width = 560, blur = true, radius = 24 }: { children: ReactNode; width?: number; blur?: boolean; radius?: number }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none fixed inset-0">
        <LandingBackdrop />
      </div>
      <div className={`fixed inset-0 overflow-y-auto ${blur ? 'bg-black/[0.07] backdrop-blur-[6px]' : 'bg-white/40'}`}>
        <div className="flex min-h-full items-center justify-center p-6">
          <main
            className="w-full border border-line bg-white shadow-[0_8px_24px_#0000001a]"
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
  `h-[55px] w-full rounded-[8px] border bg-white px-4 text-[16px] text-ink outline-none placeholder:text-[#8a8a96] ${
    error ? 'border-[#dc2626]' : 'border-line focus:border-ink'
  }`

export const ErrorText = ({ children, center = false, dark = false }: { children: ReactNode; center?: boolean; dark?: boolean }) => (
  <p role="alert" className={`flex items-center gap-2 text-[13px] ${dark ? 'text-[#b42318]' : 'text-[#dc2626]'} ${center ? 'justify-center' : ''}`}>
    <Warning size={14} className="text-body" />
    {children}
  </p>
)

export function PrimaryButton({ children, className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      className={`h-12 w-full rounded-[8px] bg-ink text-[16px] font-semibold text-white disabled:bg-[#e4e4e7] disabled:text-[#a1a1aa] ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
