import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import './index.css'
import AvailabilityPage from './pages/availability/AvailabilityPage'
import BookingsPage from './pages/bookings/BookingsPage'
import ComingSoon from './pages/ComingSoon'

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Navigate to="/bookings" replace /> },
      { path: '/bookings', element: <BookingsPage /> },
      { path: '/bookings/availability', element: <AvailabilityPage /> },
      // shortcut: screens not in the Figma file get a placeholder until they're designed.
      { path: '/:section', element: <ComingSoon /> },
      { path: '*', element: <Navigate to="/bookings" replace /> },
    ],
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
