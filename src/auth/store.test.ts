import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EMAIL_RE, isStrongPassword } from './validation.ts'

test('email validation', () => {
  assert.ok(EMAIL_RE.test('aanya@example.com'))
  assert.ok(!EMAIL_RE.test('aanya.kapoor'))
})

test('password needs 8+ chars with letter, number, symbol', () => {
  assert.ok(!isStrongPassword('weak123'))
  assert.ok(!isStrongPassword('weakpass123'))
  assert.ok(isStrongPassword('Creator@123'))
})
