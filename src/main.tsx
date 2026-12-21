import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Navigate, Outlet, RouterProvider, createBrowserRouter, redirect, useNavigation } from 'react-router-dom'
import { availabilityApi } from './api/availability'
import { bookingsApi } from './api/bookings'
import { ApiWakingUp, LandingPage } from './auth/AuthShell'
import { getMe } from './auth/store'
import AppLayout from './components/AppLayout'
import './index.css'
import AvailabilityPage from './pages/availability/AvailabilityPage'
import LoginPage from './pages/auth/LoginPage'
import ProfilePage from './pages/auth/ProfilePage'
import WebsitePage from './pages/auth/WebsitePage'
import BookingsPage from './pages/bookings/BookingsPage'
import ComingSoon from './pages/ComingSoon'

// Route guards: signed-out users go to /login, signed-in but not onboarded users finish their profile first.
const signedIn = async () => (await getMe()) ?? redirect('/login')
const onboarded = async () => {
  const me = await getMe()
  if (!me) return redirect('/login')
  return me.onboarded ? me : redirect('/onboarding/profile')
}

// Landing and sign-in are for signed-out users; a live session goes straight to the app.
const signedOut = async () => {
  const me = await getMe()
  return me ? redirect(me.onboarded ? '/bookings' : '/onboarding/profile') : null
}

function RootLayout() {
  const { state } = useNavigation()
  if (state === 'loading') return <ApiWakingUp />
  return <Outlet />
}

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    // First load: loaders call the API before anything renders, so paint this until a sleeping backend answers.
    hydrateFallbackElement: <ApiWakingUp />,
    children: [
  { path: '/', element: <LandingPage />, loader: signedOut },
  { path: '/login', element: <LoginPage />, loader: signedOut },
  { path: '/onboarding/profile', element: <ProfilePage />, loader: signedIn },
  { path: '/onboarding/website', element: <WebsitePage />, loader: signedIn },
  {
    element: <AppLayout />,
    loader: onboarded,
    children: [
      {
        path: '/bookings',
        element: <BookingsPage />,
        loader: async () => {
          const [requests, upcoming] = await Promise.all([bookingsApi.pending(), bookingsApi.upcoming()])
          return { requests, upcoming }
        },
      },
      {
        path: '/bookings/availability',
        element: <AvailabilityPage />,
        loader: async () => {
          const [availability, booked] = await Promise.all([availabilityApi.get(), bookingsApi.booked()])
          return { availability, booked }
        },
      },
      // shortcut: screens not in the Figma file get a placeholder until they're designed.
      { path: '/:section', element: <ComingSoon /> },
      { path: '*', element: <Navigate to="/bookings" replace /> },
    ],
  },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
