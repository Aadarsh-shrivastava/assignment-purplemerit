import { useState } from 'react'
import { useLoaderData, useNavigate } from 'react-router-dom'
import { CaretDown, ImageIcon, Lightning, Lock, PaperPlane, Play, PushPin, SealCheck, Sparkle, VideoCamera } from '../../auth/icons'
import { api, type User } from '../../auth/store'
import heroImage from '../../assets/website/hero.png'

const COLORS = [
  { name: 'Purple', value: '#592eff' },
  { name: 'Charcoal', value: '#000100' },
  { name: 'Orange', value: '#ff4d00' },
  { name: 'Red', value: '#e9281f' },
]
const FONTS = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']

const FEATURES = [
  ['Post exclusive content for your subscribers', 'M3 4.5h18v15H3zM3 15.5l5-5 4 4 3-3 6 6'],
  ['Sell memberships & one-off unlocks', 'M2.5 5.5h19v13h-19zM2.5 9.5h19M6 15h4'],
  ['Replace every other bio link with this one', 'M9.5 14.5l5-5M8 11l-2 2a3.5 3.5 0 0 0 5 5l2-2m3-3 2-2a3.5 3.5 0 0 0-5-5l-2 2'],
]

export default function WebsitePage() {
  const navigate = useNavigate()
  const me = useLoaderData() as User
  const [color, setColor] = useState(COLORS.some((c) => c.value === me.site.color) ? me.site.color : COLORS[0].value)
  const [font, setFont] = useState(me.site.font)
  const [error, setError] = useState('')
  const name = `${me.firstName ?? ''} ${me.lastName ?? ''}`.trim()
  const handle = me.username ?? ''

  const finish = async (save: boolean) => {
    try {
      if (save) await api.updateProfile({ site: { color, font } })
      navigate('/bookings')
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="min-h-screen bg-white px-12 pt-10 pb-12">
      <h1 className="text-center text-[30px] leading-9 font-semibold text-ink">Here's your website</h1>
      <p className="mt-1 text-center text-[14px] text-muted">Preview and customize the look — you can always change this later.</p>

      <div className="mx-auto mt-10 flex max-w-[1344px] flex-wrap items-start gap-[23px]">
        <div className="flex w-[800px] max-w-full flex-col gap-[42px]">
          <BrowserPreview color={color} font={font} name={name} handle={handle} avatar={me.avatarUrl ?? undefined} />
          <div className="flex gap-[17px]">
            <button type="button" onClick={() => finish(true)} className="h-16 w-[278px] rounded-[10px] text-[16px] font-semibold text-white" style={{ background: color }}>
              Complete Building the Website
            </button>
            <button type="button" onClick={() => finish(false)} className="h-16 w-[217px] rounded-[10px] border border-line text-[16px] font-semibold text-ink hover:bg-soft">
              Skip to Dashboard
            </button>
          </div>
          {error && <p role="alert" className="-mt-7 text-[13px] text-[#dc2626]">{error}</p>}
        </div>

        <div className="flex w-[512px] max-w-full flex-col gap-[13px] pt-1">
          <section className="flex flex-col gap-6 rounded-[16px] border border-line p-7 font-inter shadow-[0_4px_16px_#0000000f]">
            <h2 className="text-[20px] leading-6 font-bold text-body">Make it yours</h2>
            <p className="text-[13px] leading-4 text-muted">Pick a look for your site. You can change this anytime.</p>

            <h3 className="text-[13px] leading-4 font-medium text-muted">Color</h3>
            <div className="flex gap-4" role="radiogroup" aria-label="Color">
              {COLORS.map((c) => (
                <button key={c.name} type="button" role="radio" aria-checked={color === c.value} onClick={() => setColor(c.value)} className="flex w-12 flex-col items-center gap-[6px]">
                  <span className={`flex size-12 items-center justify-center rounded-full border-2 ${color === c.value ? 'border-[#17171c]' : 'border-transparent'}`}>
                    <span className="size-9 rounded-full" style={{ background: c.value }} />
                  </span>
                  <span className="text-[11px] leading-[13px] text-tertiary">{c.name}</span>
                </button>
              ))}
            </div>

            <h3 className="text-[13px] leading-4 font-medium text-muted">Font</h3>
            <div className="flex flex-col gap-[10px]" role="radiogroup" aria-label="Font">
              {FONTS.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={font === f}
                  onClick={() => setFont(f)}
                  className={`flex h-[45px] items-center gap-3 rounded-[10px] bg-[#f1f0ec] px-[14px] text-left ${font === f ? 'border-[1.5px] border-[#17171c]' : 'border border-line hover:bg-warm'}`}
                >
                  <span className="w-[22px] text-[18px] leading-[23px] text-body" style={{ fontFamily: `'${f}', sans-serif` }}>
                    Aa
                  </span>
                  <span className="text-[13px] leading-4 text-body">{f}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-6 rounded-[16px] border border-line p-[29px]">
            {FEATURES.map(([text, d]) => (
              <p key={text} className="flex items-center gap-3 text-[15px] text-body">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
                  <path d={d} />
                </svg>
                {text}
              </p>
            ))}
          </section>
        </div>
      </div>
    </div>
  )
}

const checker = 'bg-[repeating-conic-gradient(#ececec_0_25%,#fafafa_0_50%)] bg-[length:9px_9px]'
const CAPTION = 'text-[8.8px] leading-[11px] font-medium text-body'

// Grey photo placeholder; `locked` darkens it like the members/PPV media.
const Tile = ({ className = '', big = false, locked = false, children }: { className?: string; big?: boolean; locked?: boolean; children?: React.ReactNode }) => (
  <span className={`relative flex items-center justify-center bg-[#d0cecb] text-body ${className}`}>
    <ImageIcon size={big ? 13 : 11} />
    {locked && <span className="absolute inset-0 bg-black/[0.42]" />}
    {children}
  </span>
)

const Unlock = ({ icon = true }: { icon?: boolean }) => (
  <span className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-[3.3px] rounded-[5.5px] bg-white px-[8.8px] py-[5.5px] text-[7.7px] leading-[10px] font-semibold whitespace-nowrap text-body">
    {icon && <Lock size={8} />}
    Unlock · ₹99
  </span>
)

const Badge = ({ className, children }: { className: string; children: React.ReactNode }) => (
  <span className={`flex items-center gap-[2.2px] rounded-[3.85px] px-[4.9px] py-[2.2px] text-[6px] leading-2 font-semibold ${className}`}>{children}</span>
)

const Duration = ({ className, children }: { className: string; children: string }) => (
  <span className={`absolute rounded-[3.85px] bg-black/55 px-[4.9px] py-[2.2px] text-[6.6px] leading-[9px] font-semibold text-white ${className}`}>{children}</span>
)

// 1 big tile + a 2x2 (or 2x1 when `wide`) column, as in the multi-image grid posts.
const Grid = ({ wide = false, locked = false, more }: { wide?: boolean; locked?: boolean; more?: string }) => (
  <div className="flex h-[187px] gap-[1.65px] overflow-hidden rounded-[8.8px]">
    <Tile big locked={locked} className="w-[175px] shrink-0">
      {locked && <Unlock />}
    </Tile>
    <div className={`grid flex-1 gap-[1.65px] ${wide ? 'grid-rows-2' : 'grid-cols-2 grid-rows-2'}`}>
      {Array.from({ length: wide ? 2 : 4 }, (_, i) => (
        <Tile key={i} big={wide} locked={locked}>
          {more && i === 3 && <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-[13px] font-semibold text-white">{more}</span>}
        </Tile>
      ))}
    </div>
  </div>
)

const Meta = ({ when, badge, pinned = false }: { when: string; badge?: React.ReactNode; pinned?: boolean }) => (
  <div className="flex items-center justify-between text-[7.1px] leading-[9px] text-tertiary">
    <span className="flex items-center gap-[4px]">
      {pinned && (
        <span className="flex items-center gap-[2.75px] font-semibold">
          <PushPin size={7} className="text-body" />
          Pinned
        </span>
      )}
      {when}
    </span>
    {badge}
  </div>
)

const WAVE = [3.3, 11.1, 15.2, 13.7, 7.3, 7.5, 13.8, 15.2, 10.9]

// Scaled-down live preview of the creator's site (Figma "1a — Creator Website Home"); colour and font follow the picker.
function BrowserPreview({ color, font, name, handle, avatar }: { color: string; font: string; name: string; handle: string; avatar?: string }) {
  const button = 'flex items-center justify-center rounded-[4.4px] px-[13.2px] text-[8.8px] leading-[13px] font-semibold text-white h-[27px]'
  const posts: [React.ReactNode, string?][] = [
    [<><Meta pinned when="1h ago" /><Grid more="+3" /></>, 'Sunday market haul + what’s in my studio bag this week'],
    [
      <>
        <Meta when="2h ago" />
        <p className={`${CAPTION} line-clamp-3`}>
          Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the...
        </p>
        <span className="text-[7.1px] leading-[9px] font-semibold text-ink">see more</span>
      </>,
    ],
    [<><Meta when="5h ago" /><Grid wide /></>, 'Studio shoot'],
    [
      <>
        <Meta when="18h ago" />
        <div className="relative mx-auto flex h-[242px] w-[136px] items-center justify-center rounded-[8.8px] bg-[#242429]">
          <span className="flex size-[28.5px] items-center justify-center rounded-full bg-white/[0.92] text-body">
            <Play size={10} />
          </span>
          <Duration className="bottom-[7px] left-1/2 -translate-x-1/2">0:48</Duration>
        </div>
      </>,
      'Quick tip: reset your breath before a hard set',
    ],
    [<Meta when="20h ago" badge={<Badge className="bg-[#e6ecff] text-[#3753ca]">New Post</Badge>} />, '“Zone 2 cardio this week — who’s in?”'],
    [
      <>
        <Meta when="2 days ago" badge={<Badge className="bg-[#fce9e9] text-[#9c2227]"><Lock size={6} />PPV</Badge>} />
        <div className="relative flex h-[170px] items-center justify-center rounded-[8.8px] bg-[#242429] text-[#666673]">
          <VideoCamera size={16} />
          <span className="absolute inset-0 rounded-[8.8px] bg-black/[0.42]" />
          <Lock size={13} className="absolute top-[63px] left-1/2 -translate-x-1/2 text-white" />
          <span className="absolute top-[83px] left-1/2 -translate-x-1/2 rounded-[5.5px] bg-white px-[8.8px] py-[5.5px] text-[7.7px] leading-[10px] font-semibold whitespace-nowrap text-body">Unlock · ₹99</span>
          <Duration className="top-[8.8px] left-[8.8px]">16:9</Duration>
          <Duration className="right-[9px] bottom-[9px]">0:32</Duration>
        </div>
      </>,
      'Full studio walkthrough + gear list (members bonus cut)',
    ],
    [
      <>
        <Meta when="2d ago" />
        {[
          ['HIIT', 62],
          ['Yoga Flow', 38],
        ].map(([label, pct]) => (
          <div key={label} className="relative flex h-[22px] items-center justify-between overflow-hidden rounded-[5.5px] bg-[#f0eeeb] px-[7.7px]">
            <span className="absolute inset-y-0 left-0 rounded-[5.5px]" style={{ width: `${pct}%`, background: `${color}24` }} />
            <span className="relative text-[7.7px] leading-[10px] font-medium text-body">{label}</span>
            <span className="relative text-[7.1px] leading-[9px] font-semibold text-muted">{pct}%</span>
          </div>
        ))}
      </>,
      'Which workout style should I cover next week?',
    ],
    [<><Meta when="4 days ago" badge={<Badge className="bg-[#fcf2e0] text-[#8a5b0a]">Members</Badge>} /><Grid locked /></>, 'Behind the scenes prepping for next month’s workshop'],
    [
      <>
        <Meta when="4d ago" />
        <div className="flex h-[33px] items-center gap-[8px] rounded-[7.7px] bg-[#f0eeeb] pr-[5px] pl-[6px]">
          <span className="flex size-[21px] shrink-0 items-center justify-center rounded-full bg-body text-white">
            <Play size={8} />
          </span>
          <span className="flex flex-1 items-center gap-[2.75px]">
            {[...WAVE, ...WAVE, ...WAVE, ...WAVE.slice(0, 6)].map((h, i) => (
              <span key={i} className="w-[1.65px] rounded-full bg-tertiary" style={{ height: h }} />
            ))}
          </span>
          <span className="text-[7.1px] leading-[9px] font-semibold text-muted">1:12</span>
        </div>
      </>,
      'Voice note: staying consistent when motivation dips',
    ],
    [<><Meta when="6d ago" /><div className={`h-[154px] rounded-[8.8px] ${checker}`} /></>, 'Morning routine flatlay'],
  ]

  return (
    <div className="overflow-hidden rounded-[16px] border border-line bg-white shadow-[0_8px_24px_#00000014]">
      <div className="flex h-11 items-center gap-2 bg-[#f1f0ec] pl-4">
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="size-2 rounded-full bg-[#d1d1d1]" />
        <span className="rounded-full bg-white px-3 py-[5px] font-inter text-[12px] leading-[15px] text-tertiary">creators.app/{handle}</span>
      </div>

      <div className="relative h-[719px] overflow-y-auto bg-white [scrollbar-color:#8a8a94_#d9d9d9]" style={{ fontFamily: `'${font}', sans-serif` }}>
        <header className="sticky top-0 z-[2] flex h-[39.5px] items-center border-b-[0.55px] border-line bg-white px-[22px] text-[8.8px] leading-[11px] font-semibold">
          <span className="relative text-body">
            Home
            <span className="absolute top-[13px] left-0 h-[1.1px] w-full bg-body" />
          </span>
          <span className="ml-[17px] text-muted">Exclusive</span>
          <span className="ml-auto text-body">Log In</span>
          <span className={`ml-[13px] ${button}`} style={{ background: color }}>
            Join
          </span>
          <span className="ml-[8.5px] flex size-[20px] items-center justify-center rounded-full bg-[#fafaf8] text-body">
            <PaperPlane size={9} />
          </span>
        </header>

        <div className="flex items-start gap-[12.7px] px-[44px] pt-[16.5px]">
          <aside className="flex w-[211px] shrink-0 flex-col gap-[13.7px] py-[11px]">
            <div className="relative h-[342px] rounded-t-[13.2px] rounded-b-[8.8px] bg-[#f1f0ec]">
              <div className="relative h-[220px] overflow-hidden rounded-[13.2px]">
                <img src={heroImage} alt="" className="size-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 h-[107px] bg-gradient-to-b from-transparent to-black/60" />
              </div>
              <div className="absolute inset-x-3 top-[190.5px] flex flex-col items-center gap-[8.2px] text-center">
                <div className="flex flex-col items-center gap-[3.3px]">
                  <span className={`size-[59px] rounded-full border-[1.65px] p-[3.3px] ${checker}`} style={{ borderColor: color }}>
                    {avatar ? <img src={avatar} alt="" className="size-full rounded-full object-cover" /> : <span className="block size-full rounded-full bg-[#d9d9d9]" />}
                  </span>
                  <p className="flex items-center gap-[3.3px] text-[12px] leading-4 font-semibold text-body">
                    {name}
                    <SealCheck size={9} />
                  </p>
                </div>
                <p className="text-[7.7px] leading-[10px] text-muted">
                  Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time{' '}
                  <span className="font-semibold" style={{ color }}>
                    see more
                  </span>
                </p>
                <div className="flex w-full items-center justify-center gap-[5.5px]">
                  <span className={`w-[90.6px] ${button}`} style={{ background: color }}>
                    Send Enquiry
                  </span>
                  <span className="flex h-[26.4px] w-[90.6px] items-center justify-center gap-[2.75px] rounded-[6.6px] border-[0.55px] border-line bg-white text-[8.8px] leading-[11px] font-semibold text-body">
                    Connect
                    <CaretDown size={8} />
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-[9.9px] overflow-hidden rounded-[8.8px] bg-[#f1f0ec] p-[6.6px]">
              <p className="text-[9.9px] leading-[13px] font-semibold text-body">Highlights</p>
              <div className="flex gap-[4.4px]">
                {['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips'].map((h) => (
                  <span key={h} className="flex w-[33px] shrink-0 flex-col items-center gap-[3.3px] text-[5.5px] leading-[7px] font-medium text-muted">
                    <span className={`size-[33px] rounded-[6.6px] ${checker}`} />
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </aside>

          <main className="flex w-[302px] shrink-0 flex-col gap-[7.7px] pt-[11px]">
            <div className="flex gap-[5.5px] text-[7.7px] leading-[10px] font-semibold">
              <span className="rounded-[9.9px] bg-body px-[8.8px] py-[4.9px] text-white">All</span>
              <span className="rounded-[9.9px] border-[0.55px] border-line px-[8.8px] py-[4.9px] text-muted">Members Only</span>
              <span className="rounded-[9.9px] border-[0.55px] border-line px-[8.8px] py-[4.9px] text-muted">Public</span>
            </div>
            <p className="text-[8.2px] leading-[11px] font-semibold text-body">Recent</p>
            {posts.map(([body, caption], i) => (
              <article key={i} className="flex flex-col gap-[4.4px] border-b-[0.55px] border-[#f0eeeb] pb-[7.7px]">
                {body}
                {caption && <p className={`${CAPTION} mt-[2px]`}>{caption}</p>}
              </article>
            ))}
          </main>

          <aside className="flex w-[165px] shrink-0 flex-col gap-[13.7px]">
            <div className="flex flex-col items-center gap-[4.4px] pt-[11px]">
              <div className="relative h-[154px] w-full overflow-hidden rounded-[13.2px] p-[11px] text-white" style={{ background: `linear-gradient(135deg, ${color} 0%, #1f192f 71.43%)` }}>
                <span className="absolute -top-[44px] left-[88px] size-[121px] rounded-full bg-white/[0.08]" />
                <span className="relative flex w-fit items-center gap-[3.3px] rounded-[4.4px] bg-white/[0.16] px-[5.5px] py-[2.75px] text-[6px] leading-2 font-semibold">
                  <span className="size-[3.3px] rounded-full bg-[#ff6666]" />
                  UPCOMING EVENT
                </span>
                <div className="absolute inset-x-[11px] bottom-[11px]">
                  <p className="text-[11px] leading-[14px] font-semibold">Live Q&amp;A: Building a Slow Morning Routine</p>
                  <p className="mt-[2px] text-[7.1px] leading-[9px] text-white/75">Sun, Aug 24 · 7:00 PM</p>
                  <span className="mt-[4px] block w-fit rounded-[5.5px] bg-white px-[8.8px] py-[4.9px] text-[7.1px] leading-[9px] font-semibold text-body">Set Reminder</span>
                </div>
              </div>
              <div className="flex gap-[3.3px]">
                <span className="h-[3.3px] w-[8.8px] rounded-full bg-body" />
                <span className="size-[3.3px] rounded-full bg-line" />
                <span className="size-[3.3px] rounded-full bg-line" />
              </div>
            </div>

            <div className="flex flex-col gap-[7.1px]">
              <div className="flex items-center justify-between">
                <p className="text-[9.9px] leading-[13px] font-semibold text-body">Subscriptions</p>
                <p className="text-[7.1px] leading-[9px] font-semibold text-ink">View all ›</p>
              </div>
              {[
                ['Community', '₹199', 'Community posts & Lives'],
                ['Inner Circle', '₹599', 'Everything + 1:1 access'],
              ].map(([tier, price, desc]) => (
                <div key={tier} className="flex flex-col gap-[4.9px] rounded-[8.8px] border-[0.55px] border-line bg-[#f1f0ec] p-[11px]">
                  <div>
                    <p className="text-[8.8px] leading-[11px] font-semibold text-body">{tier}</p>
                    <p className="mt-[2.75px] text-[12px] leading-4 font-semibold text-body">
                      {price}
                      <span className="ml-[1.1px] text-[7.1px] leading-[9px] font-normal text-tertiary">/mo</span>
                    </p>
                  </div>
                  <p className="text-[7.1px] leading-[9px] text-muted">{desc}</p>
                  <span className={button} style={{ background: color }}>
                    Subscribe
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>

        <div className="pointer-events-none sticky bottom-3 z-[2] mt-6 flex justify-end px-[44px]">
          <span className="flex items-center gap-[4.4px] rounded-full bg-body px-[9.9px] py-[7.1px] text-[7.7px] leading-[10px] font-semibold text-white shadow-[0_3.3px_8.8px_#0000002e]">
            <Sparkle size={8} />
            Create your own website
          </span>
        </div>

        <footer className="mt-[22px] border-t-[0.55px] border-line px-[44px] pt-[17.6px] pb-[13px]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-[4.4px] text-[7.7px] leading-[10px] font-semibold text-muted">
              <Lightning size={9} className="text-body" />
              Powered by Creator-O
            </span>
            <span className="flex items-center gap-[6.6px] text-[7.7px] leading-[10px] font-semibold text-body">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#000100" strokeWidth={2.2} aria-hidden>
                <rect x="2" y="2" width="20" height="20" rx="6" />
                <circle cx="12" cy="12" r="4.5" />
                <circle cx="17.5" cy="6.5" r="0.6" fill="#000100" />
              </svg>
              <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden>
                <rect y="3.5" width="24" height="17" rx="5" fill="#ff0302" />
                <path d="M9.5 8.5v7l6-3.5Z" fill="#fefefe" />
              </svg>
              <svg width="11" height="11" viewBox="0 0 24 24" aria-hidden>
                <path d="M16.5 1h-4v15a3.5 3.5 0 1 1-3-3.4V8.5A7.5 7.5 0 1 0 16.5 16V8.3A8 8 0 0 0 21 9.7v-4A4.5 4.5 0 0 1 16.5 1Z" fill="#000" />
              </svg>
              <span className="ml-[4px]">2.4K Subscribers</span>
            </span>
          </div>
          <div className="mt-[13px] flex items-center justify-between border-t-[0.55px] border-[#f0eeeb] pt-[10px]">
            <span className="text-[7.1px] leading-[9px] text-tertiary">
              © 2026 {name} · creators.app/{handle}
            </span>
            <span className="rounded-[5.5px] border-[0.55px] border-line bg-[#f1f0ec] px-[11px] py-[6px] text-[7.7px] leading-[10px] font-semibold text-body">Create your own website</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
