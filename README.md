# Creators.app — Bookings & Auth

The creator login and booking flows from the Figma design.

- **Frontend:** Vite, React, TypeScript, Tailwind CSS v4, React Router (`src/`)
- **API:** Fastify 5 on Node's built-in SQLite (`server/`), no build step (Node runs the TypeScript directly)

## Run

Needs Node 22.18+.

```bash
npm install && npm --prefix server install
cp server/.env.example server/.env

npm run dev:api   # API on http://localhost:3001
npm run dev       # app on http://localhost:5173, /api is proxied to the API
npm test          # frontend + API tests
npm run build
```

## Demo accounts

| Flow | Use |
| --- | --- |
| Existing account | `aanya@example.com` / `Creator@123` |
| New account | any other email, password with 8+ chars, a letter, a number and a symbol |
| Phone | any Indian mobile number, code `123456` (`OTP_DEMO_CODE`) |
| Taken usernames | `aanya`, `maya`, `creator` |

Google/Apple sign into the demo account (`DEMO_MODE=true`) until real OAuth is added. The API freezes "now" at Oct 5 2026 (`DEMO_NOW`) so the seeded calls match the design.

## API

All errors use one shape: `{ "error": { "code", "message", "details?" } }`. Sessions are httpOnly cookies; only a SHA-256 of the token is stored. Passwords use scrypt. Auth endpoints are rate limited.

| Method | Path | |
| --- | --- | --- |
| POST | `/api/auth/lookup` | `{ email }` → `{ exists }` |
| POST | `/api/auth/login` | `{ email, password }` → `{ user }` + cookie |
| POST | `/api/auth/signup` | `{ email, password }` → 201 `{ user }` + cookie |
| POST | `/api/auth/password-reset` | `{ email }` → 202 |
| POST | `/api/auth/otp` | `{ phone }` → 202 |
| POST | `/api/auth/otp/verify` | `{ phone, code }` → `{ user }` + cookie |
| POST | `/api/auth/logout` | → 204 |
| GET | `/api/me` | → `{ user }` |
| PATCH | `/api/me` | `{ firstName?, lastName?, username?, site? }` → `{ user }`; 409 `USERNAME_TAKEN` with suggestions |
| PUT | `/api/me/avatar` | raw PNG/JPG body, max 5 MB → `{ avatarUrl }` |
| GET | `/api/avatars/:id` | image (public, cached) |
| GET | `/api/bookings?status=pending\|confirmed&to=` | → `{ bookings }` |
| POST | `/api/bookings/:id/accept` | 409 if not pending or the slot is taken |
| POST | `/api/bookings/:id/decline` | `{ reason, message?, sendLink }` |
| POST | `/api/bookings/cancel-upcoming` | → `{ cancelled }` |
| GET/PUT | `/api/availability` | weekly hours, unavailable days, rules, time zone |

```
server/src/
  server.ts            entry: listen + graceful shutdown
  app.ts               buildApp(): plugins, error handler, routes (tests use app.inject)
  config.ts            env + demo clock
  db/                  schema.sql, connection, demo seed
  lib/                 crypto (scrypt, tokens), HTTP errors
  plugins/auth.ts      cookie sessions, requireAuth
  modules/<feature>/   routes + schemas per feature (auth, users, bookings, availability)
```

## Deploy

- **API:** Render, from `render.yaml`. On the free plan the SQLite file resets on redeploy and the demo data is re-seeded. Add a disk for durable data.
- **App:** Vercel. `vercel.json` proxies `/api/*` to the Render URL, so the browser stays same-origin and needs no CORS.

## Routes

- `/` landing → `/login` (email or phone, password, reset, OTP) → `/onboarding/profile` → `/onboarding/website`
- `/bookings` — requests, upcoming calls, request side panel, decline flow (signed-in only)
- `/bookings/availability` — weekly hours, copy hours, unavailable days, booking rules, unsaved-changes guard
- `/bookings?call=soon` / `?call=live` — demo the time-based "join call" states and notifications
