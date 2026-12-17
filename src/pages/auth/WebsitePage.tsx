import { useState } from 'react'
import { useLoaderData, useNavigate } from 'react-router-dom'
import { ImageIcon } from '../../auth/icons'
import { api, type User } from '../../auth/store'

const COLORS = [
  { name: 'Purple', value: '#5b2eff' },
  { name: 'Charcoal', value: '#2e2d34' },
  { name: 'Orange', value: '#f06a1d' },
  { name: 'Red', value: '#e0393e' },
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
  const [color, setColor] = useState(me.site.color)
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
          <section className="rounded-[16px] border border-line p-[29px]">
            <h2 className="text-[20px] leading-6 font-semibold text-ink">Make it yours</h2>
            <p className="mt-6 text-[14px] text-muted">Pick a look for your site. You can change this anytime.</p>

            <h3 className="mt-6 text-[14px] font-medium text-ink">Color</h3>
            <div className="mt-6 flex gap-4" role="radiogroup" aria-label="Color">
              {COLORS.map((c) => (
                <button key={c.name} type="button" role="radio" aria-checked={color === c.value} onClick={() => setColor(c.value)} className="flex w-12 flex-col items-center gap-[6px]">
                  <span className={`size-12 rounded-[10px] ${color === c.value ? 'ring-2 ring-ink ring-offset-2' : ''}`} style={{ background: c.value }} />
                  <span className="text-[11px] text-muted">{c.name}</span>
                </button>
              ))}
            </div>

            <h3 className="mt-6 text-[14px] font-medium text-ink">Font</h3>
            <div className="mt-6 flex flex-col gap-[10px]" role="radiogroup" aria-label="Font">
              {FONTS.map((f) => (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={font === f}
                  onClick={() => setFont(f)}
                  className={`flex h-[45px] items-center gap-3 rounded-[10px] border px-[15px] text-left ${font === f ? 'border-ink' : 'border-line hover:bg-soft'}`}
                  style={{ fontFamily: `'${f}', sans-serif` }}
                >
                  <span className="w-[22px] text-[18px] font-semibold text-ink">Aa</span>
                  <span className="text-[14px] text-body">{f}</span>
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

const POSTS = [
  { when: '1h ago', title: 'Sunday market haul + what’s in my studio bag this week', media: 'grid' },
  { when: '2h ago', title: 'Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice…', media: '' },
  { when: '5h ago', title: 'Studio shoot', media: 'grid' },
  { when: '18h ago', title: 'Quick tip: reset your breath before a hard set', media: 'reel' },
] as const

// Scaled-down live preview of the creator's site; colour and font follow the picker.
function BrowserPreview({ color, font, name, handle, avatar }: { color: string; font: string; name: string; handle: string; avatar?: string }) {
  return (
    <div className="overflow-hidden rounded-[12px] border border-line shadow-[0_4px_16px_#0000000f]">
      <div className="flex h-11 items-center gap-2 border-b border-line bg-soft px-4">
        <span className="size-2 rounded-full bg-[#ff5f57]" />
        <span className="size-2 rounded-full bg-[#febc2e]" />
        <span className="size-2 rounded-full bg-[#28c840]" />
        <span className="ml-2 rounded-[6px] bg-white px-3 py-1 text-[11px] text-muted">creators.app/{handle}</span>
      </div>

      <div className="h-[719px] overflow-y-auto bg-white" style={{ fontFamily: `'${font}', sans-serif` }}>
        <header className="sticky top-0 z-[1] flex h-10 items-center border-b border-line bg-white/95 px-[22px] text-[10px]">
          <span className="border-b pb-1 font-semibold text-ink" style={{ borderColor: color }}>
            Home
          </span>
          <span className="ml-5 text-muted">Exclusive</span>
          <span className="ml-auto text-muted">Log In</span>
          <span className="ml-3 rounded-[6px] px-3 py-[6px] font-semibold text-white" style={{ background: color }}>
            Join
          </span>
        </header>

        <div className="flex gap-3 px-11 py-4">
          <aside className="w-[211px] shrink-0">
            <div className="h-[220px] rounded-[10px] bg-[linear-gradient(160deg,#ece7df,#d8d2c8)]" />
            <div className="-mt-7 flex flex-col items-center px-3 text-center">
              {avatar ? (
                <img src={avatar} alt="" className="size-[59px] rounded-full border-2 border-white object-cover" />
              ) : (
                <span className="size-[59px] rounded-full border-2 border-white bg-[#d9d9d9]" />
              )}
              <p className="mt-1 text-[13px] font-semibold text-ink">{name}</p>
              <p className="mt-1 text-[9px] leading-[13px] text-muted">Sharing what’s helping me build a life that feels good, one mindful step at a time.</p>
              <div className="mt-3 flex w-full gap-1 text-[10px]">
                <span className="flex-1 rounded-[6px] py-[6px] font-semibold text-white" style={{ background: color }}>
                  Subscribe
                </span>
                <span className="flex-1 rounded-[6px] border border-line py-[6px] text-ink">Connect ▾</span>
              </div>
            </div>
            <p className="mt-5 px-2 text-[11px] font-semibold text-ink">Highlights</p>
            <div className="mt-2 flex gap-1 px-2">
              {['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel'].map((h) => (
                <span key={h} className="flex w-[33px] flex-col items-center gap-1 text-[7px] text-muted">
                  <span className="size-[33px] rounded-full border-2" style={{ borderColor: color }} />
                  {h}
                </span>
              ))}
            </div>
          </aside>

          <main className="w-[302px] shrink-0">
            <div className="mt-3 flex gap-1 text-[9px]">
              <span className="rounded-full px-2 py-1 text-white" style={{ background: color }}>
                All
              </span>
              <span className="rounded-full border border-line px-2 py-1 text-muted">Members Only</span>
              <span className="rounded-full border border-line px-2 py-1 text-muted">Public</span>
            </div>
            <p className="mt-2 text-[10px] font-semibold text-ink">Recent</p>
            {POSTS.map((post) => (
              <article key={post.when} className="border-b border-line py-2">
                <p className="text-[8px] text-subtle">{post.when}</p>
                {post.media === 'grid' && (
                  <div className="mt-1 grid h-[187px] grid-cols-[175px_1fr] gap-[2px]">
                    <span className="flex items-center justify-center rounded-l-[6px] bg-[#eeece8] text-subtle">
                      <ImageIcon />
                    </span>
                    <span className="grid grid-rows-2 gap-[2px]">
                      <span className="rounded-tr-[6px] bg-[#e7e4df]" />
                      <span className="rounded-br-[6px] bg-[#e7e4df]" />
                    </span>
                  </div>
                )}
                {post.media === 'reel' && <div className="mx-auto mt-1 h-[242px] w-[136px] rounded-[6px] bg-[#2e2d34]" />}
                <p className="mt-1 text-[10px] leading-[14px] text-ink">{post.title}</p>
              </article>
            ))}
          </main>

          <aside className="w-[165px] shrink-0 pt-3">
            <div className="rounded-[10px] border border-line p-3">
              <p className="text-[7px] font-semibold tracking-[0.5px] text-subtle">UPCOMING EVENT</p>
              <p className="mt-1 text-[10px] leading-[13px] font-semibold text-ink">Live Q&amp;A: Building a Slow Morning Routine</p>
              <p className="mt-1 text-[8px] text-muted">Sun, Aug 24 · 7:00 PM</p>
              <span className="mt-2 block rounded-[6px] border py-1 text-center text-[9px] font-semibold" style={{ borderColor: color, color }}>
                Set Reminder
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-[11px] font-semibold text-ink">Subscriptions</p>
              <p className="text-[8px] text-muted">View all ›</p>
            </div>
            {[
              ['Community', '₹199', 'Community posts & Lives'],
              ['Inner Circle', '₹599', 'Everything + 1:1 access'],
            ].map(([tier, price, desc]) => (
              <div key={tier} className="mt-2 rounded-[10px] border border-line p-3">
                <p className="text-[10px] font-semibold text-ink">{tier}</p>
                <p className="text-[12px] font-semibold" style={{ color }}>
                  {price}
                  <span className="text-[8px] font-normal text-muted">/mo</span>
                </p>
                <p className="text-[8px] text-muted">{desc}</p>
              </div>
            ))}
          </aside>
        </div>

        <footer className="mt-6 flex items-center justify-between border-t border-line px-11 py-4 text-[8px] text-subtle">
          <span>
            © 2026 {name} · creators.app/{handle}
          </span>
          <span className="rounded-[6px] border border-line px-3 py-[6px] text-ink">Create your own website</span>
        </footer>
      </div>
    </div>
  )
}
