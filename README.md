# Creators.app — Bookings & Auth

Frontend assignment: the creator login and booking flows from the Figma design, built with Vite, React, TypeScript, Tailwind CSS v4 and React Router. Data is mocked.

## Run

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # time helper tests
npm run build
```

## Routes

- `/bookings` — requests, upcoming calls, request side panel, decline flow
- `/bookings/availability` — weekly hours, copy hours, unavailable days, booking rules, unsaved-changes guard
- `/bookings?call=soon` / `?call=live` — demo the time-based "join call" states and notifications
