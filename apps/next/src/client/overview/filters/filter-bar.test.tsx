// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import fixture from '../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import type { OverviewGroundJourney, OverviewPayload } from '@kuuki/shared/overview/model'
import { DEFAULT_PREFS, type OverviewPrefs } from '@kuuki/shared/overview/prefs'
import type { Locale } from '../../../lib/format'
import { OverviewProvider, useOverview } from '../store/overview-context'
import { ZeroResult } from '../page/page-states'
import { FilterBar } from './filter-bar'

vi.mock('next/navigation', () => ({
  usePathname: () => '/overview',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}))
const journey: OverviewGroundJourney = {
  id: 'g1',
  mode: 'rail',
  status: 'completed',
  startDate: '2024-05-01',
  endDate: null,
  runs: [
    [
      [13.4, 52.5],
      [11.6, 48.1],
    ],
  ],
  countries: ['DE'],
  distanceKm: 500,
}
const withGround = { ...fixture, ground: [journey] } as OverviewPayload
const noGround = { ...fixture, ground: [] } as OverviewPayload
function Filter() {
  const { filter } = useOverview()
  return <output aria-label="Active filters">{JSON.stringify(filter)}</output>
}
const mount = (payload: OverviewPayload, filter: OverviewPrefs['filter'], locale: Locale = 'en') =>
  render(
    <OverviewProvider
      payload={payload}
      prefs={{ ...structuredClone(DEFAULT_PREFS), filter }}
      ownerKey="owner"
      locale={locale}
      saver={async (prefs) => prefs}
      live={false}
    >
      <FilterBar />
      <Filter />
      <ZeroResult />
    </OverviewProvider>,
  )
const bar = () => within(screen.getByRole('group', { name: 'Overview filters' }))
afterEach(cleanup)

it('hides the scope segment without ground data, even when a scope is stored', () => {
  mount(noGround, { scope: 'ground' })
  expect(screen.queryByRole('radiogroup', { name: 'Travel scope' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Period: All time' })).toHaveTextContent('All time')
})

it('shows the segment with ground data and writes or removes filter.scope', async () => {
  const user = userEvent.setup()
  mount(withGround, {})
  expect(screen.getByRole('radiogroup', { name: 'Travel scope' })).toBeTruthy()
  await user.click(screen.getByRole('radio', { name: 'Ground' }))
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{"scope":"ground"}')
  await user.click(screen.getByRole('radio', { name: 'All' }))
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{}')
})

it('explains under Ground that a flight facet leaves ground trips out', () => {
  mount(withGround, { scope: 'ground', airlines: ['BA'] })
  expect(screen.getByText('Flight filters leave out ground trips')).toBeTruthy()
  cleanup()
  mount(withGround, { scope: 'ground', countries: ['DE'] })
  expect(screen.queryByText('Flight filters leave out ground trips')).toBeNull()
})

it('names the period on its button and keeps it out of the chip row', () => {
  mount(withGround, { period: { years: [2022, 2023, 2024] } })
  expect(screen.getByRole('button', { name: 'Period: 2022–2024' })).toHaveTextContent('2022–2024')
  expect(document.querySelector('[data-filter-chip="period"]')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Clear all' })).toBeNull()
})

it('removes one chip at a time and offers Clear all once several conditions apply', async () => {
  const user = userEvent.setup()
  mount(withGround, { scope: 'flights', period: { years: [2024] }, airlines: ['BA'] })
  await user.click(screen.getByRole('button', { name: 'Clear all' }))
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{"scope":"flights"}')
  expect(screen.getByRole('button', { name: /^Filter$/ })).toHaveFocus()
  cleanup()
  mount(withGround, { airlines: ['BA'], countries: ['GB'] })
  const removals = bar().getAllByRole('button', { name: /^Remove / })
  expect(removals).toHaveLength(2)
  await user.click(removals[0])
  expect(bar().getAllByRole('button', { name: /^Remove / })).toHaveLength(1)
  expect(bar().getByRole('button', { name: /^Remove / })).toHaveFocus()
})

it('marks a lone period as the active filter and clears it back to All time', async () => {
  const user = userEvent.setup()
  mount(noGround, { period: { years: [2020] } })
  expect(bar().getByRole('button', { name: 'Period: 2020' })).toHaveAttribute('data-active')
  expect(bar().getByText('Filtered by period')).toBeTruthy()
  const clear = bar().getByRole('button', { name: 'Clear period' })
  expect(clear).toHaveTextContent(/^Clear$/)
  await user.click(clear)
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{}')
  expect(bar().getByRole('button', { name: 'Period: All time' })).toHaveFocus()
  expect(bar().queryByText('Filtered by period')).toBeNull()
  cleanup()
  mount(withGround, { scope: 'flights', period: { years: [2020] } })
  await user.click(bar().getByRole('button', { name: 'Clear period' }))
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{"scope":"flights"}')
  expect(bar().getByRole('button', { name: 'Period: All time' })).toHaveFocus()
  cleanup()
  mount(noGround, { period: { from: '2020-01-01', to: '2020-03-31' } })
  expect(bar().getByRole('button', { name: /^Period: / })).toHaveAttribute('data-active')
  await user.click(bar().getByRole('button', { name: 'Clear period' }))
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{}')
})

it('treats an empty year list as All time', () => {
  mount(noGround, { period: { years: [] } })
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{"period":{"years":[]}}')
  expect(bar().getByRole('button', { name: 'Period: All time' })).not.toHaveAttribute('data-active')
  expect(bar().queryByText('Filtered by period')).toBeNull()
  expect(bar().queryByRole('button', { name: 'Clear period' })).toBeNull()
})

it('keeps the period note for a period with no other filter', () => {
  mount(noGround, { airlines: ['BA'] })
  expect(bar().queryByText('Filtered by period')).toBeNull()
  expect(bar().queryByRole('button', { name: 'Clear period' })).toBeNull()
  cleanup()
  mount(noGround, { period: { years: [2020] }, airlines: ['BA'] })
  expect(bar().getByRole('button', { name: 'Period: 2020' })).toHaveAttribute('data-active')
  expect(bar().getByRole('button', { name: 'Clear all' })).toBeTruthy()
  expect(bar().queryByText('Filtered by period')).toBeNull()
  expect(bar().queryByRole('button', { name: 'Clear period' })).toBeNull()
})

it('words the period note and its reset in Russian', () => {
  mount(noGround, { period: { years: [2020] } }, 'ru')
  const group = within(screen.getByRole('group', { name: 'Фильтры обзора' }))
  expect(group.getByText('Фильтр по периоду')).toBeTruthy()
  expect(group.getByRole('button', { name: 'Сбросить период' })).toHaveTextContent(/^Сбросить$/)
})

it('tells assistive technology which trigger has its panel open', async () => {
  const user = userEvent.setup()
  mount(noGround, {})
  const period = bar().getByRole('button', { name: 'Period: All time' }),
    add = bar().getByRole('button', { name: /^Filter$/ })
  for (const trigger of [period, add]) {
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  }
  await user.click(period)
  expect(await screen.findByRole('dialog', { name: 'Period' })).toBeTruthy()
  expect(period).toHaveAttribute('aria-expanded', 'true')
  expect(add).toHaveAttribute('aria-expanded', 'false')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(period).toHaveAttribute('aria-expanded', 'false')
})

it('expands only the chip whose panel is open', async () => {
  const user = userEvent.setup()
  mount(noGround, { airlines: ['BA'], countries: ['GB'] })
  const airline = bar().getByRole('button', { name: /^Airline · / }),
    country = bar().getByRole('button', { name: /^Country · / })
  for (const chip of [airline, country]) {
    expect(chip).toHaveAttribute('aria-haspopup', 'dialog')
    expect(chip).toHaveAttribute('aria-expanded', 'false')
  }
  await user.click(airline)
  expect(await screen.findByRole('dialog', { name: 'Airline' })).toBeTruthy()
  expect(airline).toHaveAttribute('aria-expanded', 'true')
  expect(country).toHaveAttribute('aria-expanded', 'false')
  expect(bar().getByRole('button', { name: /^Filter$/ })).toHaveAttribute('aria-expanded', 'false')
})

it('calls a chip collapsed when the open panel belonged to the chip it replaced', async () => {
  const user = userEvent.setup()
  mount(noGround, { airlines: ['BA'] })
  await user.click(bar().getByRole('button', { name: /^Airline · / }))
  const dialog = await screen.findByRole('dialog', { name: 'Airline' })
  await user.click(within(dialog).getByRole('checkbox', { checked: true }))
  expect(bar().queryByRole('button', { name: /^Airline · / })).toBeNull()
  await user.click(within(dialog).getAllByRole('checkbox')[0])
  const replaced = bar().getByRole('button', { name: /^Airline · / })
  expect(screen.getByRole('dialog', { name: 'Airline' })).toBeTruthy()
  expect(replaced).toHaveAttribute('aria-expanded', 'false')
  await user.click(replaced)
  expect(await screen.findByRole('dialog', { name: 'Airline' })).toBeTruthy()
  expect(replaced).toHaveAttribute('aria-expanded', 'true')
})

it('collapses the panel from its own trigger and switches panels in one click', async () => {
  const user = userEvent.setup()
  mount(noGround, {})
  const period = bar().getByRole('button', { name: 'Period: All time' }),
    add = bar().getByRole('button', { name: /^Filter$/ })
  await user.click(period)
  expect(await screen.findByRole('dialog', { name: 'Period' })).toBeTruthy()
  await user.click(period)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(period).toHaveAttribute('aria-expanded', 'false')
  expect(period).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(await screen.findByRole('dialog', { name: 'Period' })).toBeTruthy()
  act(() => period.focus())
  expect(screen.getByRole('dialog', { name: 'Period' })).toBeTruthy()
  await user.keyboard('{Enter}')
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(period).toHaveAttribute('aria-expanded', 'false')
  expect(period).toHaveFocus()
  await user.click(period)
  expect(await screen.findByRole('dialog', { name: 'Period' })).toBeTruthy()
  await user.click(add)
  expect(await screen.findByRole('dialog', { name: 'Filters' })).toBeTruthy()
  expect(screen.queryByRole('dialog', { name: 'Period' })).toBeNull()
  expect(add).toHaveAttribute('aria-expanded', 'true')
  expect(period).toHaveAttribute('aria-expanded', 'false')
})
