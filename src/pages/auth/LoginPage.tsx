import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthShell, ErrorText, PrimaryButton, fieldClass } from '../../auth/AuthShell'
import { AppleLogo, ArrowLeft, Envelope, Eye, EyeOff, GoogleLogo, Phone } from '../../auth/icons'
import { api, type User } from '../../auth/store'
import { EMAIL_RE, isStrongPassword } from '../../auth/validation'

type Step = 'start' | 'password' | 'create' | 'reset' | 'inbox' | 'otp'

export default function LoginPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('start')
  const [mode, setMode] = useState<'email' | 'phone'>('email')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  const done = (user: User) => navigate(user.onboarded ? '/bookings' : '/onboarding/profile', { replace: true })
  const fullPhone = `+91${phone}`
  const back = (to: Step) => () => setStep(to)

  if (step === 'start')
    return (
      <AuthShell anchor={mode}>
        <StartStep
          mode={mode}
          setMode={setMode}
          email={email}
          setEmail={setEmail}
          phone={phone}
          setPhone={setPhone}
          onEmail={async () => setStep((await api.emailExists(email)) ? 'password' : 'create')}
          onPhone={async () => {
            await api.sendOtp(fullPhone)
            setStep('otp')
          }}
          onSocial={async () => done(await api.socialLogin())}
        />
      </AuthShell>
    )

  return (
    <AuthShell anchor={step === 'reset' || step === 'inbox' ? 'password' : step}>
      <div className="flex flex-col px-12 pt-12 pb-12">
        <button type="button" aria-label="Back" onClick={back(step === 'reset' ? 'password' : step === 'inbox' ? 'reset' : 'start')} className="mb-6 w-fit text-muted hover:text-ink">
          <ArrowLeft />
        </button>
        {step !== 'otp' && <EmailPill email={email} onEdit={back('start')} />}
        {step === 'password' && <PasswordStep email={email} onForgot={back('reset')} onDone={done} />}
        {step === 'create' && <CreateStep email={email} onDone={done} />}
        {step === 'reset' && <ResetStep email={email} onSent={back('inbox')} />}
        {step === 'inbox' && <InboxStep email={email} onBack={back('password')} onResend={back('reset')} />}
        {step === 'otp' && <OtpStep phone={fullPhone} onDone={done} />}
      </div>
    </AuthShell>
  )
}

const Heading = ({ title, sub }: { title: string; sub: ReactNode }) => (
  <div className="mb-[23px] flex flex-col gap-1.5">
    <h1 className="text-[18px] font-medium text-body">{title}</h1>
    <p className="text-[16px] text-muted">{sub}</p>
  </div>
)

const EmailPill = ({ email, onEdit }: { email: string; onEdit: () => void }) => (
  <div className="mb-6 flex h-[56px] items-center justify-between rounded-[8px] bg-[#f1f0ec] px-4">
    <span className="text-[16px] text-body">{email}</span>
    <button type="button" onClick={onEdit} className="text-[16px] font-semibold text-ink">
      Edit
    </button>
  </div>
)

const formatPhone = (d: string) => (d ? `+91 ${d.slice(0, 5)}${d.length > 5 ? ' ' + d.slice(5) : ''}` : '')

function StartStep(p: {
  mode: 'email' | 'phone'
  setMode: (m: 'email' | 'phone') => void
  email: string
  setEmail: (v: string) => void
  phone: string
  setPhone: (v: string) => void
  onEmail: () => Promise<void>
  onPhone: () => Promise<void>
  onSocial: () => Promise<void>
}) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isEmail = p.mode === 'email'

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (isEmail && !EMAIL_RE.test(p.email.trim())) return setError('Please enter a valid email address.')
    setBusy(true)
    try {
      await (isEmail ? p.onEmail() : p.onPhone())
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <>
      <form onSubmit={submit} noValidate className="flex flex-col px-12 pt-12 pb-8">
        <span className="mx-auto size-[72px] rounded-full bg-[repeating-conic-gradient(#ececec_0_25%,#fafafa_0_50%)] bg-[length:9px_9px]" aria-hidden />
        <h1 className="mt-6 text-center text-[20px] leading-7 font-semibold text-body">Welcome to Creators.app</h1>
        <p className="mt-1 text-center text-[16px] leading-6 text-muted">Please sign in or sign up below.</p>

        <div className="mt-6 mb-6 flex items-center justify-between">
          <label htmlFor="identity" className="text-[16px] font-semibold text-body">
            {isEmail ? 'Email' : 'Mobile number'}
          </label>
          <button
            type="button"
            onClick={() => {
              setError('')
              p.setMode(isEmail ? 'phone' : 'email')
            }}
            className="flex items-center gap-1.5 text-[16px] font-semibold text-muted hover:text-ink [&>svg]:text-body"
          >
            {isEmail ? <Phone /> : <Envelope />}
            {isEmail ? 'Use Mobile Number' : 'Use Email'}
          </button>
        </div>

        {isEmail ? (
          <input
            id="identity"
            type="email"
            autoComplete="email"
            autoFocus
            value={p.email}
            onChange={(e) => (p.setEmail(e.target.value), setError(''))}
            placeholder="you@email.com"
            aria-invalid={!!error}
            className={fieldClass(!!error)}
          />
        ) : (
          <input
            id="identity"
            type="tel"
            autoComplete="tel-national"
            autoFocus
            value={formatPhone(p.phone)}
            onChange={(e) => (p.setPhone(e.target.value.replace(/^\+91\s?/, '').replace(/\D/g, '').slice(0, 10)), setError(''))}
            placeholder="+91 00000 00000"
            className={fieldClass()}
          />
        )}
        {error && (
          <div className="mt-6">
            <ErrorText>{error}</ErrorText>
          </div>
        )}
        <PrimaryButton className="mt-6" disabled={busy || (isEmail ? !p.email.trim() : p.phone.length !== 10)}>
          {isEmail ? 'Continue with Email' : 'Send Code'}
        </PrimaryButton>
      </form>

      {/* The divider stays in phone mode too (the design keeps it under the button). */}
      {!isEmail && <hr className="border-[#f0eeeb]" />}
      {isEmail && (
        <div className="flex flex-col gap-3 border-t border-[#f0eeeb] px-12 pt-8 pb-12">
          {[
            ['Google', <GoogleLogo key="g" size={20} />],
            ['Apple', <AppleLogo key="a" size={20} />],
          ].map(([name, logo]) => (
            <button
              key={name as string}
              type="button"
              onClick={() => p.onSocial().catch((err: Error) => setError(err.message))}
              className="flex h-[42px] items-center justify-center gap-2.5 rounded-[12px] border border-line bg-[#fafaf8] text-[16px] font-semibold text-body hover:bg-[#f3f3f1]"
            >
              {logo}
              Sign in with {name}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function PasswordInput({ value, onChange, placeholder, error, autoComplete }: { value: string; onChange: (v: string) => void; placeholder: string; error?: boolean; autoComplete: string }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        autoFocus
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        aria-invalid={error}
        className={`${fieldClass(error)} pr-14`}
      />
      <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute top-1/2 right-4 -translate-y-1/2 text-body">
        {show ? <EyeOff /> : <Eye />}
      </button>
    </div>
  )
}

function PasswordStep({ email, onForgot, onDone }: { email: string; onForgot: () => void; onDone: (u: User) => void }) {
  const [pw, setPw] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      onDone(await api.login(email, pw))
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="flex flex-col">
      <Heading title="Enter your password" sub="Welcome back! Enter your password to continue." />
      <PasswordInput value={pw} onChange={(v) => (setPw(v), setError(''))} placeholder="Enter your password" error={!!error} autoComplete="current-password" />
      {error && (
        <div className="mt-2">
          <ErrorText>{error}</ErrorText>
        </div>
      )}
      <button type="button" onClick={onForgot} className="mt-[9px] self-end text-[16px] font-semibold text-ink">
        Forgot password?
      </button>
      <PrimaryButton className="mt-[23px]" disabled={!pw || busy}>
        Log In
      </PrimaryButton>
    </form>
  )
}

function CreateStep({ email, onDone }: { email: string; onDone: (u: User) => void }) {
  const [pw, setPw] = useState('')
  const [touched, setTouched] = useState(false)
  const [busy, setBusy] = useState(false)
  const [serverError, setServerError] = useState('')
  const strong = isStrongPassword(pw)
  // Show the rule as an error once they've typed enough to be judged (or left the field).
  const showError = !strong && pw.length > 0 && (touched || pw.length >= 8)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!strong) return setTouched(true)
    setBusy(true)
    try {
      onDone(await api.signup(email, pw))
    } catch (err) {
      setServerError((err as Error).message)
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="flex flex-col" onBlur={() => pw && setTouched(true)}>
      <Heading title="Create a password" sub="You're creating a new Creators.app account." />
      <PasswordInput value={pw} onChange={(v) => (setPw(v), setServerError(''))} placeholder="Create a password" error={showError || !!serverError} autoComplete="new-password" />
      <div className="mt-3 mb-[23px]">
        {serverError ? (
          <ErrorText>{serverError}</ErrorText>
        ) : showError ? (
          <ErrorText>Password must be 8+ characters and include a letter, a number, and a symbol.</ErrorText>
        ) : (
          <p className="font-inter text-[12px] leading-4 text-muted">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>
        )}
      </div>
      <PrimaryButton disabled={!strong || busy}>Create Account</PrimaryButton>
    </form>
  )
}

function ResetStep({ email, onSent }: { email: string; onSent: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        try {
          await api.sendResetLink(email)
          onSent()
        } catch (err) {
          setError((err as Error).message)
          setBusy(false)
        }
      }}
    >
      <Heading title="Reset your password" sub="We'll send a reset link to the email above." />
      {error && (
        <div className="-mt-3 mb-5">
          <ErrorText>{error}</ErrorText>
        </div>
      )}
      <PrimaryButton disabled={busy}>Send Reset Link</PrimaryButton>
    </form>
  )
}

function InboxStep({ email, onBack, onResend }: { email: string; onBack: () => void; onResend: () => void }) {
  return (
    <div className="flex flex-col">
      <Heading title="Check your inbox" sub={`We've sent a password reset link to ${email}.`} />
      <PrimaryButton type="button" onClick={onBack}>
        Back to Log In
      </PrimaryButton>
      <p className="mt-6 font-inter text-[13px] leading-4 text-muted">
        Didn't get it?{' '}
        <button type="button" onClick={onResend} className="hover:text-ink">
          Resend link
        </button>
      </p>
    </div>
  )
}

const OTP_LEN = 6

function OtpStep({ phone, onDone }: { phone: string; onDone: (u: User) => void }) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LEN).fill(''))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [left, setLeft] = useState(30)
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (left <= 0) return
    const id = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(id)
  }, [left])

  const setAt = (i: number, v: string) => {
    setError('')
    const chars = v.replace(/\D/g, '').split('')
    if (!chars.length) return setDigits((d) => d.map((x, j) => (j === i ? '' : x)))
    // Typing or pasting fills from this box onward.
    setDigits((d) => d.map((x, j) => (j >= i && j < i + chars.length ? chars[j - i] : x)))
    refs.current[Math.min(i + chars.length, OTP_LEN - 1)]?.focus()
  }

  const code = digits.join('')
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      onDone(await api.verifyOtp(phone, code))
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col">
      <Heading title="Enter verification code" sub={`We sent a 6-digit code to ${formatPhone(phone.slice(3))}.`} />
      <div className="flex justify-between" role="group" aria-label="Verification code">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            value={d}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            autoFocus={i === 0}
            aria-label={`Digit ${i + 1}`}
            aria-invalid={!!error}
            onChange={(e) => setAt(i, e.target.value.slice(d ? 1 : 0) || e.target.value)}
            onKeyDown={(e) => e.key === 'Backspace' && !d && i > 0 && refs.current[i - 1]?.focus()}
            className={`size-[56px] rounded-[8px] border text-center text-[20px] outline-none ${
              error ? 'border-[#dc2626] text-[#dc2626]' : 'border-line text-ink focus:border-ink'
            }`}
          />
        ))}
      </div>
      {error && (
        <div className="mt-6">
          <ErrorText>{error}</ErrorText>
        </div>
      )}
      <p className="mt-6 text-center font-inter text-[12px] leading-4 text-muted">
        Didn't get a code?{' '}
        {left > 0 ? (
          <span className="text-body">Resend in 00:{String(left).padStart(2, '0')}</span>
        ) : (
          <button
            type="button"
            className="font-semibold text-body hover:text-ink"
            onClick={async () => {
              try {
                await api.sendOtp(phone)
                setDigits(Array(OTP_LEN).fill(''))
                setLeft(30)
              } catch (err) {
                setError((err as Error).message)
              }
            }}
          >
            Resend code
          </button>
        )}
      </p>
      <PrimaryButton className="mt-6" disabled={code.length !== OTP_LEN || busy}>
        Verify
      </PrimaryButton>
    </form>
  )
}
