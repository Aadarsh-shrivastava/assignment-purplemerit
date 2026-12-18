import { useState } from 'react'
import { NavLink, useLoaderData, useNavigate } from 'react-router-dom'
import bookOpen from '../assets/icons/book-open.svg'
import calendar from '../assets/icons/calendar-nav.svg'
import caretDown from '../assets/icons/caret-down.svg'
import chartBar from '../assets/icons/chart-bar.svg'
import chat from '../assets/icons/chat-circle-dots.svg'
import handshake from '../assets/icons/handshake.svg'
import house from '../assets/icons/house.svg'
import images from '../assets/icons/images.svg'
import lightning from '../assets/icons/lightning.svg'
import wallet from '../assets/icons/wallet.svg'
import { api, type User } from '../auth/store'
import { Icon, useDismiss } from './ui'

type Item = { label: string; icon: string; to: string; badge?: number }
const sections: { title: string; items: Item[] }[] = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Home', to: '/home', icon: house },
      { label: 'Bookings', icon: calendar, to: '/bookings' },
      { label: 'Messages', to: '/messages', icon: chat },
      { label: 'Analytics', to: '/analytics', icon: chartBar },
    ],
  },
  {
    title: 'MAIN',
    items: [
      { label: 'Brands & Work', to: '/brands', icon: handshake, badge: 3 },
      { label: 'DM Automation', to: '/dm-automation', icon: lightning },
      { label: 'Scheduling Posts', to: '/scheduling', icon: images },
    ],
  },
  {
    title: 'MORE',
    items: [
      { label: 'Wallet & Earnings', to: '/wallet', icon: wallet },
      { label: 'Learn & Earn', to: '/learn', icon: bookOpen },
    ],
  },
]

const Caption = ({ children, className = '' }: { children: string; className?: string }) => (
  <p className={`pt-1 pb-1.5 text-[12px] leading-4 text-tertiary ${className}`}>{children}</p>
)

const itemClass = 'flex w-full items-center justify-between rounded-[8px] px-[10px] py-[9px] text-[16px] leading-6'

function NavItem({ item }: { item: Item }) {
  const inner = (
    <>
      <span className="flex items-center gap-[10px]">
        <Icon src={item.icon} size={16} />
        {item.label}
      </span>
      {item.badge && (
        <span className="flex size-[18px] items-center justify-center rounded-[9px] bg-[#e5484d] text-[12px] leading-4 text-white">
          {item.badge}
        </span>
      )}
    </>
  )
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) => `${itemClass} ${isActive ? 'bg-[#f0eeeb]' : 'hover:bg-[#f0eeeb]/60'}`}
    >
      {inner}
    </NavLink>
  )
}

const initials = (u: User) => ((u.firstName?.[0] ?? '') + (u.lastName?.[0] ?? '')).toUpperCase() || (u.email ?? u.phone ?? '?')[0].toUpperCase()

function AccountMenu({ me }: { me: User }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, () => setOpen(false))
  const logout = async () => {
    await api.logout().catch(() => {})
    navigate('/login', { replace: true })
  }
  return (
    <div ref={ref} className="relative">
      {open && (
        <div role="menu" className="absolute bottom-full left-0 mb-2 w-full rounded-[12px] border border-[#e3e0db] bg-white p-[6px] shadow-[0_8px_12px_#00000024]">
          <button type="button" role="menuitem" onClick={logout} className="w-full rounded-[8px] px-[10px] py-[9px] text-left text-[14px] font-medium text-danger hover:bg-soft">
            Log out
          </button>
        </div>
      )}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-[63px] w-full items-center justify-between rounded-[12px] border border-[#e3e0db] bg-[#fafaf8] px-[10px] py-[9px] text-left"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-[#2b2b2b] font-manrope text-[12px] font-semibold tracking-[0.12px] text-white">
          {initials(me)}
        </span>
        <span className="w-[130px] font-manrope">
          <span className="block truncate text-[14px] leading-6 font-semibold">{[me.firstName, me.lastName].filter(Boolean).join(' ') || 'Creator'}</span>
          <span className="block truncate text-[11px] text-tertiary">{me.email ?? me.phone}</span>
        </span>
        <span className="flex w-4 flex-col gap-px">
          <Icon src={caretDown} size={16} className="rotate-180" />
          <Icon src={caretDown} size={16} />
        </span>
      </button>
    </div>
  )
}

export default function Sidebar() {
  const me = useLoaderData() as User
  return (
    <aside className="sticky top-0 flex h-screen w-[266px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-line bg-white px-5 py-6">
      <div className="flex items-center gap-2">
        <span className="size-6 rounded-[6px] bg-ink" />
        <span className="text-[16px] leading-6 font-semibold">Creators.app</span>
      </div>

      <div className="flex flex-col gap-2">
        <Caption>YOUR WEBSITE</Caption>
        <button type="button" className="flex h-14 w-[224px] items-center gap-[10px] rounded-[12px] border border-[#e3e0db] bg-[#fafaf8] px-[11px] text-left">
          <span className="flex size-8 items-center justify-center rounded-full bg-[#2b2b2b] font-manrope text-[12px] font-semibold tracking-[0.12px] text-white">
            {initials(me)}
          </span>
          <span className="flex-1 truncate font-manrope text-[13px] font-medium">creators.app/{me.username}</span>
          <Icon src={caretDown} size={16} className="-rotate-90" />
        </button>
      </div>

      {sections.map((s) => (
        <nav key={s.title} className="flex flex-col gap-[2px]">
          <Caption className="pl-[10px]">{s.title}</Caption>
          {s.items.map((i) => (
            <NavItem key={i.label} item={i} />
          ))}
        </nav>
      ))}

      <div className="flex-1" />

      <AccountMenu me={me} />
    </aside>
  )
}
