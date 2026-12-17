import { expect, it } from 'vitest'
import { historyPath } from './Explorer'
it('uses exact kind and zero-based paging', () => {
  expect(historyPath(' page.view ', 2)).toBe(
    '/api/events?page=2&size=20&kind=page.view',
  )
  expect(historyPath('', 0)).toBe('/api/events?page=0&size=20')
})
