// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { TravelPatterns } from './travel-patterns'

const add = vi.fn()
vi.mock('../../store/overview-context', () => ({
  useOverview: () => ({ locale: 'en', actions: { add }, isCurrent: () => true }),
}))
vi.mock('../manufacturers/aircraft-review', () => ({ PayloadAircraftReview: () => null }))

beforeEach(() => add.mockClear())

const daytime = (unknown: number) => ({
  id: 'daytime' as const,
  total: 2 + unknown,
  categories: [
    { key: 'day', count: 1 },
    { key: 'night', count: 1 },
    { key: 'unknown', count: unknown },
  ],
})
const haul = (unknown: number) => ({
  id: 'haul' as const,
  total: 4 + unknown,
  categories: [
    { key: 'long', count: 1 },
    { key: 'short-medium', count: 3 },
    { key: 'unknown', count: unknown },
  ],
})

it('inspects without filtering and uses the whole journal denominator in expanded evidence', () => {
  render(
    <TravelPatterns
      filtered
      patterns={[daytime(2)]}
      baseline={[
        {
          id: 'daytime',
          total: 10,
          categories: [
            { key: 'day', count: 7 },
            { key: 'night', count: 1 },
            { key: 'unknown', count: 2 },
          ],
        },
      ]}
    />,
  )
  const compare = screen.getByRole('button', { name: 'Compare with the whole journal' })
  expect(compare).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(screen.getByRole('button', { name: 'Day departures: 1\u00a0flight · 25%' }))
  expect(add).not.toHaveBeenCalled()
  expect(compare).toHaveAttribute('aria-expanded', 'true')
  const table = screen.getByRole('table')
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((header) => header.textContent),
  ).toEqual(['Category', 'Selected flights', 'Whole journal'])
  expect(within(table).getByText('7 · 70%')).toBeVisible()
  expect(screen.getByText('Whole journal: 10 flights')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: 'Filter Overview' }))
  expect(add.mock.calls).toEqual([
    ['departureBands', 'morning'],
    ['departureBands', 'afternoon'],
    ['departureBands', 'evening'],
  ])
})

it('offers a filter after keyboard inspection without repeating unfiltered legend numbers', async () => {
  const user = userEvent.setup()
  const patterns = [haul(0)]
  const { container } = render(
    <TravelPatterns filtered={false} patterns={patterns} baseline={patterns} />,
  )
  expect(screen.queryByRole('button', { name: 'Filter by flight length' })).toBeNull()
  const segment = screen.getByRole('button', { name: 'Long haul: 1\u00a0flight · 25%' })
  segment.focus()
  await user.keyboard('{Enter}')
  expect(add).not.toHaveBeenCalled()
  expect(segment).toHaveAttribute('aria-pressed', 'true')
  expect(container.querySelector('details')).toBeNull()
  expect(screen.getByRole('button', { name: 'Filter by flight length' })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
  expect(screen.queryByRole('table')).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent(/^Long haul$/)
  expect(screen.getByText('1 · 25%')).toBeVisible()
  await user.click(screen.getByRole('button', { name: 'Filter Overview' }))
  expect(add).toHaveBeenCalledWith('haul', 'long')
})

it('names the inner disclosure after what it opens', () => {
  const patterns = [daytime(0)]
  const { rerender } = render(
    <TravelPatterns filtered={false} patterns={patterns} baseline={patterns} />,
  )
  expect(screen.getByRole('button', { name: 'How day and night are counted' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  expect(screen.queryByRole('button', { name: 'Filter Overview' })).toBeNull()
  rerender(<TravelPatterns filtered patterns={patterns} baseline={patterns} />)
  expect(screen.getByRole('button', { name: 'Compare with the whole journal' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  expect(screen.queryByRole('button', { name: 'How day and night are counted' })).toBeNull()
})

it('offers Add times under the departure legend, outside the disclosure, only when times are missing', () => {
  const missing = [haul(1), daytime(2)]
  const { unmount } = render(
    <TravelPatterns filtered={false} patterns={missing} baseline={missing} />,
  )
  expect(screen.getByRole('button', { name: 'How day and night are counted' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  const link = screen.getByRole('link', { name: 'Add times' })
  expect(link).toHaveAttribute('href', '/journal?missing=times')
  expect(link).toHaveAttribute('data-variant', 'secondary')
  expect(link.closest('.ui-disclosure')).toBeNull()
  expect(screen.getAllByRole('link')).toHaveLength(1)
  unmount()
  const timed = [haul(1), daytime(0)]
  render(<TravelPatterns filtered={false} patterns={timed} baseline={timed} />)
  expect(screen.queryByRole('link')).toBeNull()
})
