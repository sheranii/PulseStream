import { expect, it, vi } from 'vitest'
import { signIn, signOut, didExpire } from './session'
it('expires the session without persisting a bearer token', () => {
  vi.useFakeTimers()
  const token =
    'test.' + btoa(JSON.stringify({ exp: Date.now() / 1000 + 2 })) + '.test'
  signIn(token, 'sample@example.org')
  expect(JSON.stringify(localStorage)).not.toContain(token)
  vi.advanceTimersByTime(2100)
  expect(didExpire()).toBe(true)
  signOut()
  vi.useRealTimers()
})
