import { expect, it } from 'vitest'
import { parseRequest } from './Simulator'
it('preserves replay IDs and rejects non-object payloads', () => {
  const row = { kind: 'view', id: crypto.randomUUID(), payload: {} }
  const batch = { events: [row, row] }
  expect(parseRequest(JSON.stringify(batch), true)).toEqual(batch)
  expect(() =>
    parseRequest(JSON.stringify({ ...row, payload: [] }), false),
  ).toThrow()
  expect(() => parseRequest('{"events":[]}', true)).toThrow()
})
