import { expect, it } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { Theme } from './Shell'
it('stores only the theme preference', () => {
  const view = render(<Theme />)
  fireEvent.click(view.getByRole('button'))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('theme')).toBe('dark')
  view.unmount()
})
