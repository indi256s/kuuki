// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import one from '../../../../../../packages/shared/src/overview/__fixtures__/n1.json'
import fixture from '../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import aggregate from '../../../../../../packages/shared/src/overview/__fixtures__/n5001.json'
import { DEFAULT_PREFS } from '@kuuki/shared/overview/prefs'
import type { Locale } from '../../../lib/format'
import { OverviewProvider, useOverview } from '../store/overview-context'
import { CountryRanks } from './country-ranks'

const board = fixture as OverviewPayload

function Scene() {
  const { filter } = useOverview()
  return (
    <>
      <CountryRanks />
      <output aria-label="Current filters">{JSON.stringify(filter)}</output>
    </>
  )
}

const mount = (payload: OverviewPayload, locale: Locale = 'en', filter: OverviewFilter = {}) =>
  render(
    <OverviewProvider
      payload={payload}
      prefs={{ ...DEFAULT_PREFS, filter }}
      ownerKey="owner"
      locale={locale}
      live={false}
    >
      <Scene />
    </OverviewProvider>,
  )

function openRanks(
  payload: OverviewPayload = board,
  locale: Locale = 'en',
  filter: OverviewFilter = {},
) {
  const view = mount(payload, locale, filter)
  fireEvent.click(
    screen.getByRole('button', {
      name:
        locale === 'ru' ? 'Страны по завершённым перелётам' : 'Countries from completed flights',
    }),
  )
  return view
}

const rowNames = (list: HTMLElement) =>
  within(list)
    .getAllByRole('button')
    .map((row) => row.getAttribute('aria-label'))

it('lists regions by visits, most first, with no chart', () => {
  const { container } = openRanks()
  expect(rowNames(screen.getByRole('list', { name: 'Regions by visits' }))).toEqual([
    'Asia, 9 visits. Show countries',
    'Americas, 5 visits. Show countries',
    'Europe, 2 visits. Show countries',
  ])
  expect(container.querySelector('svg.kc-svg')).toBeNull()
  expect(screen.queryByRole('table')).toBeNull()
})

it('says that a region adds up the visits of its countries', () => {
  openRanks()
  expect(screen.getByText(/One visit per completed flight in each country/)).toHaveTextContent(
    'add up their visits, so a region can exceed your flight count',
  )
})

it('a region row drills in without filtering; Add filter applies the region', () => {
  openRanks()
  const filters = screen.getByLabelText('Current filters')
  fireEvent.click(screen.getByRole('button', { name: /^Asia, / }))
  expect(filters).toHaveTextContent('{}')
  const countries = rowNames(screen.getByRole('list', { name: 'Countries: Asia' }))
  expect(countries).toHaveLength(3)
  for (const name of countries) expect(name).toMatch(/, 3 visits$/)
  expect(screen.getByRole('button', { name: 'All regions' })).toHaveFocus()
  fireEvent.click(screen.getByRole('button', { name: 'Add filter' }))
  expect(filters).toHaveTextContent('"regions":["asia"]')
  fireEvent.click(screen.getByRole('button', { name: 'All regions' }))
  expect(filters).toHaveTextContent('"regions":["asia"]')
  const asia = screen.getByRole('button', {
    name: 'Asia, 9 visits, filter applied. Show countries',
  })
  expect(asia.querySelector('.globe-country-check')).not.toBeNull()
  expect(asia).toHaveFocus()
  expect(asia).not.toHaveAttribute('aria-pressed')
  expect(
    screen.getByRole('button', { name: /^Americas, / }).querySelector('.globe-country-check'),
  ).toBeNull()
})

it('turns Add filter into Remove filter on the same button while the region filter applies', () => {
  openRanks()
  const filters = screen.getByLabelText('Current filters')
  fireEvent.click(screen.getByRole('button', { name: /^Asia, / }))
  const toggle = screen.getByRole('button', { name: 'Add filter' })
  expect(screen.queryByRole('button', { name: 'Remove filter' })).toBeNull()
  toggle.focus()
  fireEvent.click(toggle)
  expect(filters).toHaveTextContent('{"regions":["asia"]}')
  expect(toggle).toHaveAccessibleName('Remove filter')
  expect(toggle).toHaveFocus()
  expect(toggle).not.toHaveAttribute('aria-pressed')
  expect(screen.queryByRole('button', { name: 'Add filter' })).toBeNull()
  fireEvent.click(toggle)
  expect(filters).toHaveTextContent('{}')
  expect(toggle).toHaveAccessibleName('Add filter')
  expect(toggle).toHaveFocus()
})

it('offers Remove filter for a region whose filter was applied elsewhere', () => {
  openRanks(board, 'en', { regions: ['asia'] })
  fireEvent.click(
    screen.getByRole('button', { name: /^Asia, .+, filter applied\. Show countries$/ }),
  )
  expect(screen.queryByRole('button', { name: 'Add filter' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Remove filter' }))
  expect(screen.getByLabelText('Current filters')).toHaveTextContent('{}')
  expect(screen.getByRole('button', { name: 'Add filter' })).toBeInTheDocument()
})

it('a country row toggles its filter and keeps focus while the list changes around it', () => {
  openRanks()
  const filters = screen.getByLabelText('Current filters')
  fireEvent.click(screen.getByRole('button', { name: /^Asia, / }))
  const countries = () => rowNames(screen.getByRole('list', { name: 'Countries: Asia' }))
  const japan = () => screen.getByRole('button', { name: 'Japan, 3 visits' })
  expect(japan()).toHaveAttribute('aria-pressed', 'false')
  japan().focus()
  fireEvent.click(japan())
  expect(filters).toHaveTextContent('"countries":["JP"]')
  expect(japan()).toHaveAttribute('aria-pressed', 'true')
  expect(japan().querySelector('.globe-country-check')).not.toBeNull()
  expect(countries()).toEqual(['Japan, 3 visits'])
  expect(japan()).toHaveFocus()
  fireEvent.click(japan())
  expect(filters).not.toHaveTextContent('JP')
  expect(japan()).toHaveAttribute('aria-pressed', 'false')
  expect(countries()).toHaveLength(3)
  expect(japan()).toHaveFocus()
})

it('the Unknown region drills in and cannot be filtered', () => {
  const { GB: _unlisted, ...regions } = board.refs.regions
  openRanks({ ...board, refs: { ...board.refs, regions } })
  fireEvent.click(screen.getByRole('button', { name: 'Unknown region, 2 visits. Show countries' }))
  expect(rowNames(screen.getByRole('list', { name: 'Countries: Unknown region' }))).toHaveLength(1)
  expect(screen.queryByRole('button', { name: 'Add filter' })).toBeNull()
})

it('flows only a list of more than twelve rows into columns', () => {
  const codes = ['AT', 'BE', 'CH', 'CZ', 'DE', 'DK', 'ES', 'FI', 'FR', 'IE', 'IT', 'NL', 'NO']
  const airports = Object.fromEntries(
    codes.map((code) => [
      `${code}X`,
      { lat: null, lon: null, city: null, name: code, country: code },
    ]),
  )
  openRanks({
    ...board,
    refs: {
      ...board.refs,
      airports,
      regions: Object.fromEntries(codes.map((code) => [code, 'europe'])),
    },
    rows: codes.map((code, index) => ({
      ...board.rows[1]!,
      id: index + 1,
      origin: `${code}X`,
      destination: `${code}X`,
    })),
  })
  expect(screen.getByRole('list', { name: 'Regions by visits' })).not.toHaveAttribute('data-long')
  fireEvent.click(screen.getByRole('button', { name: 'Europe, 13 visits. Show countries' }))
  const countries = screen.getByRole('list', { name: 'Countries: Europe' })
  expect(rowNames(countries)).toHaveLength(13)
  expect(countries).toHaveAttribute('data-long', 'true')
})

it('sums row weights in aggregate mode and groups thousands', () => {
  openRanks(aggregate as OverviewPayload)
  const asia = screen.getByRole('button', { name: 'Asia, 3,795 visits. Show countries' })
  expect(asia.querySelector('.globe-country-count')).toHaveTextContent('3,795')
})

it('is absent in Ground scope, where no flight evidence applies', () => {
  mount(
    {
      ...board,
      ground: [
        {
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
        },
      ],
    },
    'en',
    { scope: 'ground' },
  )
  expect(screen.getByLabelText('Current filters')).toHaveTextContent('"scope":"ground"')
  expect(screen.queryByRole('button', { name: 'Countries from completed flights' })).toBeNull()
})

it('names the empty state without auditor words and draws no list', () => {
  openRanks(one as OverviewPayload)
  expect(screen.getByText('No countries from completed flights.')).toBeInTheDocument()
  expect(screen.queryByRole('list')).toBeNull()
})

it('reads in Russian with real plural forms', () => {
  openRanks(board, 'ru')
  expect(rowNames(screen.getByRole('list', { name: 'Регионы по посещениям' }))).toEqual([
    'Азия, 9 посещений. Показать страны',
    'Америка, 5 посещений. Показать страны',
    'Европа, 2 посещения. Показать страны',
  ])
  expect(screen.getByText(/суммируют их посещения/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /^Азия, / }))
  expect(screen.getByRole('list', { name: 'Страны: Азия' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Добавить фильтр' }))
  expect(screen.getByRole('button', { name: 'Убрать фильтр' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Добавить фильтр' })).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Все регионы' }))
  expect(
    screen.getByRole('button', { name: 'Азия, 9 посещений, фильтр применён. Показать страны' }),
  ).toHaveFocus()
})
