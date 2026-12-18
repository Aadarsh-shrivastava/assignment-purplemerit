import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { FastifyInstance } from 'fastify'

process.env.OTP_DEMO_CODE = '123456'
process.env.DEMO_NOW = '2026-10-05T13:45:00+05:30'
process.env.DEMO_MODE = 'true'
const { buildApp } = await import('../src/app.ts')

let app: FastifyInstance
before(async () => {
  app = await buildApp({ databasePath: ':memory:', logger: false })
})
after(() => app.close())

const call = (method: 'GET' | 'POST' | 'PATCH' | 'PUT', url: string, payload?: object, cookie?: string) =>
  app.inject({ method, url, payload, headers: cookie ? { cookie } : {} })
const sid = (res: { cookies: { name: string; value: string }[] }) => `sid=${res.cookies.find((c) => c.name === 'sid')!.value}`

test('lookup tells existing from new accounts', async () => {
  assert.equal((await call('POST', '/api/auth/lookup', { email: 'aanya@example.com' })).json().exists, true)
  assert.equal((await call('POST', '/api/auth/lookup', { email: 'new@example.com' })).json().exists, false)
  assert.equal((await call('POST', '/api/auth/lookup', { email: 'aanya.kapoor' })).json().error.code, 'VALIDATION_ERROR')
})

test('login: wrong password is 401, right one sets an httpOnly session', async () => {
  const bad = await call('POST', '/api/auth/login', { email: 'aanya@example.com', password: 'nope' })
  assert.equal(bad.statusCode, 401)
  const ok = await call('POST', '/api/auth/login', { email: 'aanya@example.com', password: 'Creator@123' })
  assert.equal(ok.statusCode, 200)
  assert.equal(ok.cookies[0].httpOnly, true)
  const me = await call('GET', '/api/me', undefined, sid(ok))
  assert.equal(me.json().user.username, 'aanya')
  assert.equal(me.json().user.password_hash, undefined)
  assert.equal((await call('GET', '/api/me')).statusCode, 401)
})

test('signup rejects weak passwords, then onboards with username checks', async () => {
  assert.equal((await call('POST', '/api/auth/signup', { email: 'new@example.com', password: 'weak123' })).json().error.code, 'WEAK_PASSWORD')
  const res = await call('POST', '/api/auth/signup', { email: 'new@example.com', password: 'Str0ng!pass' })
  assert.equal(res.statusCode, 201)
  const cookie = sid(res)
  const taken = await call('PATCH', '/api/me', { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya' }, cookie)
  assert.equal(taken.statusCode, 409)
  assert.deepEqual(taken.json().error.details.suggestions, ['aanya.kapoor', 'aanya_k', 'itsaanya'])
  const ok = await call('PATCH', '/api/me', { firstName: 'Aanya', lastName: 'Kapoor', username: 'aanya.kapoor' }, cookie)
  assert.equal(ok.json().user.onboarded, true)
})

test('phone OTP: wrong code is rejected, right code signs in', async () => {
  const phone = '+919876543210'
  assert.equal((await call('POST', '/api/auth/otp', { phone })).statusCode, 202)
  assert.equal((await call('POST', '/api/auth/otp/verify', { phone, code: '000000' })).json().error.code, 'OTP_INVALID')
  const ok = await call('POST', '/api/auth/otp/verify', { phone, code: '123456' })
  assert.equal(ok.json().user.phone, phone)
  // Codes are single-use.
  assert.equal((await call('POST', '/api/auth/otp/verify', { phone, code: '123456' })).json().error.code, 'OTP_EXPIRED')
})

test('bookings: list, accept, decline', async () => {
  const cookie = sid(await call('POST', '/api/auth/login', { email: 'aanya@example.com', password: 'Creator@123' }))
  const pending = (await call('GET', '/api/bookings?status=pending', undefined, cookie)).json().bookings
  assert.deepEqual(pending.map((b: { fan: { name: string } }) => b.fan.name), ['Priya Sharma', 'Rohan Mehta'])
  const week = (await call('GET', '/api/bookings?status=confirmed&to=2026-10-12T00:00:00%2B05:30', undefined, cookie)).json().bookings
  assert.equal(week.length, 3)

  assert.equal((await call('POST', `/api/bookings/${pending[0].id}/accept`, {}, cookie)).json().booking.status, 'confirmed')
  assert.equal((await call('POST', `/api/bookings/${pending[0].id}/accept`, {}, cookie)).statusCode, 409)
  const declined = await call('POST', `/api/bookings/${pending[1].id}/decline`, { reason: 'Other', sendLink: true }, cookie)
  assert.equal(declined.json().booking.status, 'declined')
  assert.equal((await call('GET', '/api/bookings?status=pending', undefined, cookie)).json().bookings.length, 0)
})

test('new accounts start empty and can load the sample bookings once', async () => {
  const cookie = sid(await call('POST', '/api/auth/signup', { email: 'fresh@example.com', password: 'Str0ng!pass' }))
  assert.equal((await call('GET', '/api/bookings?status=pending', undefined, cookie)).json().bookings.length, 0)
  assert.equal((await call('POST', '/api/bookings/sample', {}, cookie)).statusCode, 201)
  assert.equal((await call('GET', '/api/bookings?status=pending', undefined, cookie)).json().bookings.length, 2)
  assert.equal((await call('POST', '/api/bookings/sample', {}, cookie)).statusCode, 409)
})

test('availability rejects overlapping blocks and saves valid data', async () => {
  const cookie = sid(await call('POST', '/api/auth/login', { email: 'aanya@example.com', password: 'Creator@123' }))
  const { availability } = (await call('GET', '/api/availability', undefined, cookie)).json()
  availability.week[0].blocks = [{ start: 600, end: 780 }, { start: 700, end: 800 }]
  assert.equal((await call('PUT', '/api/availability', availability, cookie)).json().error.code, 'OVERLAPPING_BLOCKS')
  availability.week[0].blocks = [{ start: 600, end: 780 }]
  assert.equal((await call('PUT', '/api/availability', availability, cookie)).statusCode, 200)
  assert.deepEqual((await call('GET', '/api/availability', undefined, cookie)).json().availability.week[0].blocks, [{ start: 600, end: 780 }])
})

test('username suggestions never end in a separator', async () => {
  const phone = '+919999999999'
  await call('POST', '/api/auth/otp', { phone })
  const cookie = sid(await call('POST', '/api/auth/otp/verify', { phone, code: '123456' }))
  const res = await call('PATCH', '/api/me', { username: 'maya' }, cookie)
  assert.deepEqual(res.json().error.details.suggestions, ['itsmaya', 'maya.creates', 'themaya'])
})

test('username availability is checked live', async () => {
  const phone = '+919888888888'
  await call('POST', '/api/auth/otp', { phone })
  const cookie = sid(await call('POST', '/api/auth/otp/verify', { phone, code: '123456' }))
  assert.deepEqual((await call('GET', '/api/usernames/maya?firstName=Maya&lastName=Chen', undefined, cookie)).json(), {
    available: false,
    suggestions: ['maya.chen', 'maya_c', 'itsmaya'],
  })
  assert.equal((await call('GET', '/api/usernames/someone.new', undefined, cookie)).json().available, true)
})
