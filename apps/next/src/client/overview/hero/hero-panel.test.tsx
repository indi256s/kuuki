// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import { DEFAULT_PREFS } from '@kuuki/shared/overview/prefs'
import board from '../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import type { Locale } from '../../../lib/format'
import { OverviewProvider } from '../store/overview-context'
import { HeroPanel } from './hero-panel'

vi.mock('next/navigation', () => ({
  usePathname: () => '/dev/overview',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}))
afterEach(cleanup)

const flightsOnly = board as OverviewPayload
const withGround: OverviewPayload = {
  ...flightsOnly,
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
}
const saver = async (prefs: typeof DEFAULT_PREFS) => prefs
const hero = (payload: OverviewPayload, filter: OverviewFilter, locale: Locale = 'en') => {
  const { container } = render(
    <OverviewProvider
      payload={payload}
      prefs={{ ...DEFAULT_PREFS, filter }}
      ownerKey="hero-owner"
      locale={locale}
      live={false}
      saver={saver}
    >
      <HeroPanel />
    </OverviewProvider>,
  )
  return {
    container,
    distanceNote: container.querySelector('[data-record="km"] .ov3-hero-note')?.textContent ?? null,
    countrySource:
      container.querySelector('[data-record="countries"] .ov3-hero-note')?.textContent ?? null,
  }
}

it.each<[string, OverviewPayload, OverviewFilter, Locale, string | null, string]>([
  ['all travel', withGround, {}, 'en', 'includes 500 km by ground', 'in your Passport'],
  ['flights scope', withGround, { scope: 'flights' }, 'en', null, 'by air'],
  [
    'a period with both kinds',
    withGround,
    { period: { years: [2024] } },
    'en',
    'includes 500 km by ground',
    'by air and ground',
  ],
  ['a flight facet', withGround, { airlines: ['QR'] }, 'en', null, 'by air'],
  ['a journal without ground trips', flightsOnly, {}, 'en', null, 'in your Passport'],
  [
    'a Passport still being counted',
    { ...flightsOnly, derivedReady: false },
    {},
    'en',
    null,
    'last published total',
  ],
  ['all travel in Russian', withGround, {}, 'ru', 'включая 500 км по земле', 'в паспорте'],
  [
    'a period with both kinds in Russian',
    withGround,
    { period: { years: [2024] } },
    'ru',
    'включая 500 км по земле',
    'по воздуху и по земле',
  ],
])('names the base of distance and geography for %s', (_, payload, filter, locale, km, source) => {
  const view = hero(payload, filter, locale)
  expect(view.distanceNote).toBe(km)
  expect(view.countrySource).toBe(source)
})

it('leads the ground scope with its own distance and source', () => {
  const view = hero(withGround, { scope: 'ground' })
  expect(view.container.querySelector('.ov3-hero-lead dt')).toHaveTextContent('Distance')
  expect(view.container.querySelector('.ov3-hero-lead dd')).toHaveTextContent(/^500\skm$/)
  expect(view.container.querySelector('[data-record="km"]')).toBeNull()
  expect(view.countrySource).toBe('by ground')
})

it.each<[Locale, string]>([
  ['en', 'Journal omits time of day.'],
  ['ru', 'В журнале без фильтров «время суток».'],
])('names a filter the Journal cannot apply in %s', (locale, line) => {
  const view = hero(flightsOnly, { departureBands: ['morning'] }, locale)
  expect(view.container.querySelector('.ov3-hero-journal p')).toHaveTextContent(line)
})
