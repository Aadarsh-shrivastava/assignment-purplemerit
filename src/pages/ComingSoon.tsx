import { Link } from 'react-router-dom'

export default function ComingSoon() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-2 text-center">
      <h1 className="text-[24px] font-semibold text-ink">Coming soon</h1>
      <p className="text-[14px] text-muted">This section isn’t part of the current design yet.</p>
      <Link to="/bookings" className="mt-2 text-[14px] font-semibold text-ink underline">
        Go to Bookings
      </Link>
    </div>
  )
}
