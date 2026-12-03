// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { Chip } from './chip'

const props = {
  label: 'Year · 2025',
  removeLabel: 'Remove Year',
  onOpen: vi.fn(),
  onRemove: vi.fn(),
}

it('tells assistive technology that its body opens a dialog and whether that dialog is open', () => {
  const { rerender } = render(<Chip {...props} popup="dialog" />)
  const body = screen.getByRole('button', { name: 'Year · 2025' })
  expect(body).toHaveAttribute('aria-haspopup', 'dialog')
  expect(body).toHaveAttribute('aria-expanded', 'false')
  rerender(<Chip {...props} popup="dialog" expanded />)
  expect(body).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('button', { name: 'Remove Year' })).not.toHaveAttribute('aria-expanded')
})

it('claims no popup when its body opens none', () => {
  render(<Chip {...props} expanded />)
  const body = screen.getByRole('button', { name: 'Year · 2025' })
  expect(body).not.toHaveAttribute('aria-haspopup')
  expect(body).not.toHaveAttribute('aria-expanded')
})
