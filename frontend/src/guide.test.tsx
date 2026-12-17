import { it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Guide } from './Guide'
it('documents the acknowledgment boundary', () => {
  const view = render(<Guide />)
  expect(view.getByText(/202 confirms/)).toBeTruthy()
  view.unmount()
})
