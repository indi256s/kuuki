// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import { Section } from './section'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))

const add = vi.fn(),
  clear = vi.fn()
const admit = (
  filter: OverviewFilter = {},
  arrMinutes: (number | null)[] = [],
  weights: number[] = [],
) => {
  const payload = structuredClone(fixture) as OverviewPayload
  payload.rows = [365, 370, 375, 378, 380, 1385].map((depMinute, i) => ({
    ...payload.rows[0],
    id: i + 1,
    weight: weights[i] ?? 1,
    state: 'logged',
    origin: 'IST',
    destination: ['CDG', 'LHR', 'CDG', 'LHR', 'FRA', 'NRT'][i],
    date: '2025-01-03',
    depMinute,
    arrMinute: arrMinutes[i] ?? null,
  }))
  context.current = {
    scope: computeOverview(payload, filter),
    all: computeOverview(payload, {}),
    filter,
    locale: 'en',
    actions: { add, clear },
    isCurrent: () => true,
  } as unknown as typeof context.current
}
const russian = () => {
  context.current = { ...context.current, locale: 'ru' }
}
const oneArrival = [null, null, null, null, null, 9 * 60 + 10]
const hero = (view: { container: HTMLElement }) =>
  view.container.querySelector('.ov3-card-value-text')
const caption = (view: { container: HTMLElement }) =>
  view.container.querySelector('.ov3-card-caption')
const next = () => fireEvent.click(screen.getByRole('button', { name: 'Show next clock reading' }))
const column = (hour: string) =>
  screen.getByRole('button', { name: new RegExp(`^${hour}:00–${hour}:59`) })

beforeEach(() => {
  add.mockClear()
  clear.mockClear()
  admit()
})
afterEach(cleanup)

it('opens on the busiest hour; a pick on the chart moves the hero and the display and does not filter', () => {
  const view = render(<Section span="full" />)
  expect(hero(view)).toHaveTextContent('06:00')
  expect(caption(view)).toHaveTextContent(/^Busiest hour · 5 departures · 83% of timed departures$/)
  expect(screen.queryByRole('button', { name: /^Only/ })).toBeNull()
  fireEvent.click(column('23'))
  expect(hero(view)).toHaveTextContent('23:00')
  expect(caption(view)).toHaveTextContent(/^1 departure · 17% of timed departures$/)
  expect(view.container.querySelector('.ov3-clock-figure')).toHaveAttribute('data-side', 'b')
  expect(add).not.toHaveBeenCalled()
})

it('"Only …" applies the departure hour facet', () => {
  render(<Section span="full" />)
  fireEvent.click(column('23'))
  fireEvent.click(screen.getByRole('button', { name: 'Only 23:00' }))
  expect(add).toHaveBeenCalledWith('depHours', 23)
})

it('picking the busiest hour column offers "Only …", which the headline does not', () => {
  const view = render(<Section span="full" />)
  expect(column('06')).toHaveAttribute('aria-current', 'true')
  fireEvent.click(column('06'))
  expect(hero(view)).toHaveTextContent('06:00')
  fireEvent.click(screen.getByRole('button', { name: 'Only 06:00' }))
  expect(add).toHaveBeenCalledWith('depHours', 6)
})

it('an hour with arrivals only can be picked and "Only …" applies the arrival hour', () => {
  admit({}, oneArrival)
  const view = render(<Section span="full" />)
  fireEvent.click(screen.getByRole('button', { name: /^09:00–09:59 · 0 departures, 1 arrival/ }))
  expect(hero(view)).toHaveTextContent('09:00')
  expect(caption(view)).toHaveTextContent('0 departures, 1 arrival')
  fireEvent.click(screen.getByRole('button', { name: 'Only 09:00' }))
  expect(add).toHaveBeenCalledWith('arrHours', 9)
})

it('the figure button steps busiest hour, earliest, latest and back', () => {
  const view = render(<Section span="full" />)
  expect(hero(view)).toHaveTextContent('06:00')
  next()
  expect(hero(view)).toHaveTextContent('06:05')
  expect(caption(view)).toHaveTextContent(/^Earliest departure · IST → CDG · busiest hour 06:00$/)
  expect(caption(view)!.textContent).toContain('IST\u00a0→\u00a0CDG')
  next()
  expect(hero(view)).toHaveTextContent('23:05')
  expect(caption(view)).toHaveTextContent(/^Latest departure · IST → NRT · busiest hour 06:00$/)
  next()
  expect(hero(view)).toHaveTextContent('06:00')
  expect(caption(view)).toHaveTextContent(/^Busiest hour · 5 departures/)
  expect(screen.queryByRole('button', { name: /^Only/ })).toBeNull()
})

it('picking the picked hour again, or Escape inside the card, returns to the busiest hour', () => {
  const view = render(<Section span="full" />)
  fireEvent.click(column('23'))
  expect(hero(view)).toHaveTextContent('23:00')
  fireEvent.click(column('23'))
  expect(hero(view)).toHaveTextContent('06:00')
  next()
  expect(hero(view)).toHaveTextContent('06:05')
  fireEvent.keyDown(screen.getByRole('button', { name: 'Show next clock reading' }), {
    key: 'Escape',
  })
  expect(hero(view)).toHaveTextContent('06:00')
  expect(screen.queryByRole('button', { name: /^Only/ })).toBeNull()
})

it('with no arrival times the chart is departures only', () => {
  const view = render(<Section span="full" />)
  const chart = screen.getByRole('group', { name: 'Departures by hour · local time' })
  expect(chart.querySelector('.stage-bar[data-down]')).toBeNull()
  expect(screen.getByRole('button', { name: /^23:00–23:59 · 1 departure$/ })).toBeInTheDocument()
  const table = screen.getByRole('table', { name: 'Departures by hour · local time' })
  expect(
    within(table)
      .getAllByRole('columnheader')
      .map((cell) => cell.textContent),
  ).toEqual(['Hour', 'Departures'])
  fireEvent.click(screen.getByRole('button', { name: 'Time of day' }))
  expect(view.container.querySelector('.ov3-card-coverage')).toHaveTextContent(
    /^No arrival times recorded$/,
  )
  expect(view.container).not.toHaveTextContent(/\d arrivals?\b|flights with arrival times/)
})

it('with any arrival time the chart stays mirrored', () => {
  admit({}, oneArrival)
  const view = render(<Section span="full" />)
  const chart = screen.getByRole('group', { name: 'Departures ↑ · arrivals ↓ · local time' })
  expect(chart.querySelectorAll('.stage-bar[data-down]')).toHaveLength(24)
  expect(caption(view)).toHaveTextContent(/^Busiest hour · 5 departures, 0 arrivals · /)
  const table = screen.getByRole('table', { name: 'Departures ↑ · arrivals ↓ · local time' })
  expect(within(table).getByRole('columnheader', { name: 'Arrivals' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Time of day' }))
  expect(view.container.querySelector('.ov3-card-coverage')).toHaveTextContent(
    /^Based on 1 of 6 flights with arrival times$/,
  )
})

it('writes the departures-only readings in Russian', () => {
  russian()
  const view = render(<Section span="full" />)
  expect(caption(view)).toHaveTextContent(
    /^Самый частый час · 5 вылетов · 83% вылетов со временем$/,
  )
  expect(
    screen.getByRole('group', { name: 'Вылеты по часам · по местному времени' }),
  ).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Время суток' }))
  expect(view.container.querySelector('.ov3-card-coverage')).toHaveTextContent(
    /^Время прилёта не указано$/,
  )
})

it('groups thousands in the column label of an hour with 1,000 departures or more', () => {
  admit({}, [], [1, 1, 1, 1, 1, 1200])
  const view = render(<Section span="full" />)
  expect(hero(view)).toHaveTextContent('23:00')
  const chart = screen.getByRole('group', { name: 'Departures by hour · local time' })
  expect(within(chart).getByText('1,200')).toBeInTheDocument()
})

it('shows the empty state when the filter leaves too few timed flights', () => {
  admit({ depHours: [23] })
  render(<Section span="full" />)
  expect(screen.getByText('Too few departure times')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(clear).toHaveBeenCalled()
})
