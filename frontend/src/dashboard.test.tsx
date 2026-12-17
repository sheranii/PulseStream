import { expect, it } from 'vitest'
import { distribution } from './Dashboard'
it('orders actual counts without adding missing types', () => {
  expect(distribution({ click: 2, view: 9 })).toEqual([
    { kind: 'view', count: 9 },
    { kind: 'click', count: 2 },
  ])
  expect(distribution({})).toEqual([])
})
