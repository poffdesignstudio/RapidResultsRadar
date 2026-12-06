import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'

process.env.SESSION_SECRET = 'test-secret-for-auth-tests'

const { makeSession, renewedSession, validSession } = await import('../src/web/auth.js')

const DAY = 86400000
const TEN_YEARS = 3650

/** Sign an expiry the way auth.ts does (HMAC-SHA256 hex of the expiry text). */
function tokenWithExpiry(exp: number): string {
  const text = String(exp)
  return `${text}.${createHmac('sha256', process.env.SESSION_SECRET!).update(text).digest('hex')}`
}

test('a fresh token is valid and does not need renewal', async () => {
  const s = await makeSession()
  assert.equal(s.maxAge, TEN_YEARS * 86400)
  assert.equal(await validSession(s.value), true)
  assert.equal(await renewedSession(s.value), null)
})

test('an old-style 30-day token is valid and gets renewed to a full-length session', async () => {
  const old = tokenWithExpiry(Date.now() + 29 * DAY) // what pre-fix logins issued
  assert.equal(await validSession(old), true)
  const renewed = await renewedSession(old)
  assert.ok(renewed)
  assert.equal(renewed.maxAge, TEN_YEARS * 86400)
  const newExp = Number(renewed.value.split('.')[0])
  assert.ok(newExp - Date.now() > (TEN_YEARS - 1) * DAY, 'renewed token carries the new long expiry')
  assert.equal(await validSession(renewed.value), true)
  assert.equal(await renewedSession(renewed.value), null, 'the renewed token is fresh again')
})

test('an expired token is invalid and is not renewed', async () => {
  const expired = tokenWithExpiry(Date.now() - 1000)
  assert.equal(await validSession(expired), false)
  assert.equal(await renewedSession(expired), null)
})

test('a tampered signature is invalid and is not renewed', async () => {
  const exp = String(Date.now() + 29 * DAY)
  const tampered = `${exp}.${'0'.repeat(64)}`
  assert.equal(await validSession(tampered), false)
  assert.equal(await renewedSession(tampered), null)
})

test('a missing token is invalid and is not renewed', async () => {
  assert.equal(await validSession(undefined), false)
  assert.equal(await renewedSession(undefined), null)
  assert.equal(await renewedSession(''), null)
})
