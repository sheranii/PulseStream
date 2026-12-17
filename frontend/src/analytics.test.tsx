import { expect, it } from 'vitest'
import { activity } from './Analytics'
it('uses observed UTC days only', () => {
  expect(
    activity([
      { occurred_at: '2026-01-02T01:00:00+02:00' },
      { occurred_at: '2026-01-01T01:00:00Z' },
    ]),
  ).toEqual([{ day: '2026-01-01', count: 2 }])
})
