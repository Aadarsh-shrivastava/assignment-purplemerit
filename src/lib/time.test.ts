import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fmtRange, fmtTime, overlaps, sameBlocks } from './time.ts'

test('fmtTime', () => {
  assert.equal(fmtTime(0), '12:00 AM')
  assert.equal(fmtTime(19 * 60), '7:00 PM')
  assert.equal(fmtTime(12 * 60 + 30), '12:30 PM')
})

test('fmtRange matches design copy', () => {
  assert.equal(fmtRange({ start: 600, end: 780 }), '10:00 AM – 1:00 PM')
  assert.equal(fmtRange({ start: 900, end: 1080 }), '3:00 – 6:00 PM')
})

test('sameBlocks / overlaps', () => {
  assert.ok(sameBlocks([{ start: 1, end: 2 }], [{ start: 1, end: 2 }]))
  assert.ok(!sameBlocks([{ start: 1, end: 2 }], []))
  assert.ok(overlaps(1080, [{ start: 900, end: 1080 }]))
  assert.ok(!overlaps(1110, [{ start: 900, end: 1080 }]))
})
