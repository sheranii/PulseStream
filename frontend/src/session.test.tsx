import { expect, it, vi } from 'vitest'
import { requiresToken, signIn, signOut, didExpire } from './session'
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

it('authenticates filtered reads without attaching credentials to other origins', () => {
  expect(requiresToken('/api/events?size=6')).toBe(true)
  expect(requiresToken('/api/events/batch')).toBe(true)
  expect(requiresToken('/api/analytics')).toBe(true)
  expect(requiresToken('/api/auth/login')).toBe(false)
  expect(requiresToken('https://example.org/api/events')).toBe(false)
})
