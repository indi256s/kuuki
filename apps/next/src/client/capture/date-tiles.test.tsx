// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DateTiles } from './date-tiles'

describe('DateTiles', () => {
  it('names the third tile by its visible Other date while it offers the calendar', () => {
    render(<DateTiles value="" onChange={() => {}} locale="en" />)
    const other = screen.getByRole('radio', { name: 'Other date' })
    expect(other).not.toHaveAttribute('aria-label')
    expect(other).not.toBeChecked()
    expect(other).not.toHaveAccessibleDescription()
    expect(other.closest('label')).toHaveTextContent(/^Other date$/)
  })

  it('names the tile by the full date it shows, with no separate description', () => {
    render(<DateTiles value="2025-03-04" onChange={() => {}} locale="en" />)
    const other = screen.getByRole('radio', { name: 'Tue 4 Mar 2025' })
    expect(other).toBeChecked()
    expect(other).not.toHaveAccessibleDescription()
    expect(other.closest('label')).toHaveTextContent(/^4 Mar Tue 2025$/)
  })

  it('names the tile in Russian, before and after a date is picked', () => {
    const { rerender } = render(<DateTiles value="" onChange={() => {}} locale="ru" />)
    const other = screen.getByRole('radio', { name: 'Другая дата' })
    expect(other).not.toHaveAttribute('aria-label')
    expect(other.closest('label')).toHaveTextContent(/^Другая дата$/)
    rerender(<DateTiles value="2025-03-04" onChange={() => {}} locale="ru" />)
    expect(screen.getByRole('radio', { name: 'вт 4 мар 2025' })).not.toHaveAccessibleDescription()
  })

  it('keeps Today and Yesterday named by their visible title and date', () => {
    render(<DateTiles value="" onChange={() => {}} locale="en" />)
    expect(screen.getByRole('radio', { name: /^Today \w{3} \d{1,2} \w{3}$/ })).not.toHaveAttribute(
      'aria-label',
    )
    expect(
      screen.getByRole('radio', { name: /^Yesterday \w{3} \d{1,2} \w{3}$/ }),
    ).not.toHaveAttribute('aria-label')
  })
})
