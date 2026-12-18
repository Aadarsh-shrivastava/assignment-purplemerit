const env = process.env

export const config = {
  port: Number(env.PORT ?? 3001),
  host: env.HOST ?? '0.0.0.0',
  isProd: env.NODE_ENV === 'production',
  databasePath: env.DATABASE_PATH ?? './data/app.db',
  otpDemoCode: env.OTP_DEMO_CODE || null,
  demoMode: env.DEMO_MODE === 'true',
  demoNow: env.DEMO_NOW ? Date.parse(env.DEMO_NOW) : null,
  sessionDays: 30,
  // Comma-separated Pages/Vercel origins when the UI calls this API cross-origin (VITE_API_URL).
  corsOrigin: env.CORS_ORIGIN?.split(',').map((s) => s.trim()).filter(Boolean) ?? [],
}

// Single clock for the whole API, so the demo can freeze time at the design's date.
export const now = () => new Date(config.demoNow ?? Date.now())
