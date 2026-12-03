// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import { DEFAULT_PREFS } from '@kuuki/shared/overview/prefs'
import { aggregateRows } from '@kuuki/shared/overview/aggregate'
import board from '../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import type { Locale } from '../../../lib/format'
import { OverviewPage } from './overview-page'

vi.mock('next/navigation', () => ({
  usePathname: () => '/dev/overview',
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}))
const payload = board as OverviewPayload
const saver = async (prefs: typeof DEFAULT_PREFS) => prefs
const withGround: OverviewPayload = {
  ...payload,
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
const viewport = (phone: boolean) =>
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: phone && query === '(max-width: 700px)',
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })),
  )
const open = (
  ownerKey: string,
  filter: OverviewFilter,
  { journal = payload, locale = 'en' as Locale } = {},
) => {
  const { container } = render(
    <OverviewPage
      payload={journal}
      prefs={{ ...DEFAULT_PREFS, filter }}
      ownerKey={ownerKey}
      name=""
      locale={locale}
      live={false}
      saver={saver}
    />,
  )
  return {
    container,
    figures: container.querySelector<HTMLElement>('[data-region="figures"]')!,
    status: container.querySelector<HTMLElement>('.ov3-layout-status')!,
  }
}
const press = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
beforeEach(() =>
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  ),
)
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it.each(['desktop', 'mobile'])(
  'loads the last %s card without scrolling it into view',
  async (surface) => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: surface === 'mobile' && query === '(max-width: 700px)',
        media: query,
        addEventListener() {},
        removeEventListener() {},
      })),
    )
    const { container } = render(
      <OverviewPage
        payload={payload}
        prefs={DEFAULT_PREFS}
        ownerKey="eager-cards-owner"
        name=""
        locale="en"
        live={false}
        saver={saver}
      />,
    )
    const aircraft = await waitFor(() => {
      const card = container.querySelector<HTMLElement>('[data-section="aircraft"]')
      expect(card).not.toBeNull()
      return card!
    })
    if (surface === 'mobile') {
      expect(
        await within(aircraft).findByText('Most flown maker', {}, { timeout: 3000 }),
      ).toBeVisible()
      const rankings = container.querySelector<HTMLElement>('[data-section="rankings"]')!
      expect(
        await within(rankings).findByText('Turkish Airlines', {}, { timeout: 3000 }),
      ).toBeVisible()
      expect(screen.queryByText(/^Top · /)).toBeNull()
    } else
      expect(
        await within(aircraft).findByRole('button', { name: /^Airbus,/ }, { timeout: 3000 }),
      ).toBeVisible()
    expect(aircraft.querySelector('[aria-busy="true"]')).toBeNull()
  },
)

it('keeps grouped Russian hours and their unit in the flight-time total', () => {
  const longFlight: OverviewPayload = {
    ...payload,
    rows: [{ ...payload.rows[0], weight: 1, durationMinutes: 60_000, durationSource: 'times' }],
  }
  render(
    <OverviewPage
      payload={longFlight}
      prefs={DEFAULT_PREFS}
      ownerKey="long-duration-owner"
      name=""
      locale="ru"
      live={false}
      saver={saver}
    />,
  )
  const totals = screen.getByRole('region', { name: 'Итоги за период' })
  const duration = within(totals).getByText('Время перелётов').nextElementSibling
  expect(duration).toHaveTextContent(/1\s000\sч/)
})

it('saved exact-day preferences show unavailable monthly detail and recover after a real day-payload refresh', async () => {
  const rows = [
    { ...payload.rows[0], id: 1, date: '2024-03-01', state: 'logged' as const },
    { ...payload.rows[0], id: 2, date: '2024-03-02', state: 'logged' as const },
  ]
  const legacy: OverviewPayload = {
    ...payload,
    mode: 'aggregate',
    etag: 'W/"ov3-range-owner-1-0"',
    rows: aggregateRows(rows),
  }
  const daily: OverviewPayload = {
    ...legacy,
    aggregateResolution: 'day',
    etag: 'W/"ov5-day-range-owner-1-0"',
    rows: aggregateRows(rows, 'day'),
  }
  const prefs = {
    ...structuredClone(DEFAULT_PREFS),
    filter: { period: { from: '2024-03-02', to: '2024-03-02' } },
  }
  const save = vi.fn(saver),
    fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json(daily))
  vi.stubGlobal('fetch', fetcher)
  render(
    <OverviewPage
      payload={legacy}
      prefs={prefs}
      ownerKey="range-owner"
      name=""
      locale="en"
      live={true}
      saver={save}
    />,
  )
  expect(screen.getByRole('alert')).toHaveTextContent('This summary has no exact dates.')
  expect(screen.queryByRole('region', { name: 'Totals for the period' })).toBeNull()
  expect(screen.queryByText('Loading overview')).toBeNull()
  expect(screen.queryByRole('link', { name: 'Import flights' })).toBeNull()
  expect(save).not.toHaveBeenCalled()
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Try again' })))
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  expect(
    within(screen.getByRole('region', { name: 'Totals for the period' })).getByLabelText('Flights'),
  ).toHaveTextContent('1')
  expect(
    fetcher.mock.calls.filter((call) => String(call[0]) === '/api/me/overview/data'),
  ).toHaveLength(1)
  expect(save).not.toHaveBeenCalled()
})

it('shows the first-run state after revalidation removes the last flight', async () => {
  const one: OverviewPayload = {
    ...payload,
    rows: [payload.rows[0]],
    etag: 'W/"ov3-last-owner-1-0"',
    derivedReady: true,
    passport: {
      ...payload.passport,
      countries: 0,
      countryCodes: [],
      regions: 0,
    },
  }
  const empty: OverviewPayload = {
    ...one,
    rows: [],
    etag: 'W/"ov3-last-owner-2-0"',
  }
  vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(Response.json(empty)))
  render(
    <OverviewPage
      payload={one}
      prefs={DEFAULT_PREFS}
      ownerKey="last-owner"
      name=""
      locale="en"
      live={true}
      saver={saver}
    />,
  )
  expect(screen.getByRole('button', { name: 'Fullscreen' })).toBeVisible()
  expect(screen.getByRole('list', { name: 'Visits per country' })).toBeVisible()
  await act(async () => window.dispatchEvent(new Event('focus')))
  await waitFor(() => expect(screen.getByRole('link', { name: 'Import flights' })).toBeVisible())
  expect(screen.queryByRole('button', { name: 'Fullscreen' })).toBeNull()
  expect(screen.queryByRole('list', { name: 'Visits per country' })).toBeNull()
  expect(screen.queryByText(/in your journal/)).toBeNull()
})

it('omits unavailable chapters without a goal band, keeping the saved layout', async () => {
  const few: OverviewPayload = {
    ...payload,
    rows: payload.rows.slice(0, 4).map((row, index) => ({ ...row, id: index + 1, weight: 1 })),
    etag: 'W/"ov3-few-owner-1-0"',
  }
  const save = vi.fn(saver)
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })),
  )
  const { container } = render(
    <OverviewPage
      payload={few}
      prefs={DEFAULT_PREFS}
      ownerKey="few-owner"
      name=""
      locale="en"
      live={true}
      saver={save}
    />,
  )
  await screen.findByRole('heading', { level: 1 })
  expect(screen.queryByRole('region', { name: 'Next up' })).toBeNull()
  await waitFor(() => expect(container.querySelector('[data-section="records"]')).not.toBeNull())
  expect(container.querySelector('[data-section="routes"]')).toBeNull()
  expect(save).not.toHaveBeenCalled()
})

it('keeps a chapter in the grid when only the filter drops it below its gate', async () => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })),
  )
  const { container } = render(
    <OverviewPage
      payload={payload}
      prefs={{ ...DEFAULT_PREFS, filter: { airlines: ['BA'] } }}
      ownerKey="gate-owner"
      name=""
      locale="en"
      live={true}
      saver={saver}
    />,
  )
  await screen.findByRole('heading', { level: 1 })
  const order = () =>
    [...container.querySelectorAll('[data-surface="sections"] > [data-section]')].map((node) =>
      node.getAttribute('data-section'),
    )
  await waitFor(() => expect(order()).toEqual(DEFAULT_PREFS.layout.order))
})

it('renders no aviation chapter under the ground scope', async () => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })),
  )
  const { container } = render(
    <OverviewPage
      payload={withGround}
      prefs={{ ...DEFAULT_PREFS, filter: { scope: 'ground' } }}
      ownerKey="ground-owner"
      name=""
      locale="en"
      live={true}
      saver={saver}
    />,
  )
  await screen.findByRole('heading', { level: 1 })
  expect(container.querySelector('[data-section]')).toBeNull()
  expect(container.querySelector('[data-surface]')).toBeNull()
  const line = screen.getByText('Sections cover flights only, so Ground has none.')
  expect(line.closest('.ov3-layout-status')).toBeNull()
  expect(screen.queryByText(/in your journal/)).toBeNull()
  press('Show all travel')
  await waitFor(() => expect(container.querySelector('[data-surface]')).not.toBeNull())
  const all = screen.getByRole('radio', { name: 'All' })
  expect(all).toBeChecked()
  expect(all).toHaveFocus()
  expect(screen.queryByRole('button', { name: 'Show all travel' })).toBeNull()
})

it('explains the ground scope and its way back in Russian', () => {
  viewport(false)
  open('ground-ru-owner', { scope: 'ground' }, { journal: withGround, locale: 'ru' })
  expect(
    screen.getByText(
      'Разделы рассказывают только о перелётах, поэтому в режиме «По земле» их нет.',
    ),
  ).toBeVisible()
  expect(screen.getByRole('button', { name: 'Показать все поездки' })).toBeVisible()
})

it.each<[string, OverviewFilter, string]>([
  [
    'a period',
    { scope: 'ground', period: { years: [2014] } },
    'No ground trips match these filters',
  ],
  [
    'a flight filter',
    { scope: 'ground', airlines: ['BA'] },
    'Flight filters leave out ground trips',
  ],
])('shows only the zero card when %s leaves the ground scope empty', (_, filter, note) => {
  viewport(false)
  const { container, figures } = open('ground-zero-owner', filter, { journal: withGround })
  expect(within(figures).getByRole('heading', { level: 2, name: 'Nothing matches' })).toBeVisible()
  expect(within(figures).getByText(note)).toBeVisible()
  expect(screen.queryByText('Sections cover flights only, so Ground has none.')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Show all travel' })).toBeNull()
  expect(container.querySelector('[data-surface]')).toBeNull()
})

it('reads mobile controls and facts before the map while upcoming bookings remain global in a filtered scope', () => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(max-width: 700px)',
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })),
  )
  const { container } = render(
    <OverviewPage
      payload={payload}
      prefs={{ ...DEFAULT_PREFS, filter: { period: { years: [2025] } } }}
      ownerKey="mobile-order-owner"
      name="Aviator"
      locale="en"
      live={false}
      saver={saver}
    />,
  )
  const heading = screen.getByRole('heading', { level: 1, name: 'Overview' })
  expect(heading).toHaveAttribute('tabindex', '-1')
  const next = screen.getByRole('button', { name: /^Open flight/ })
  expect(next).toHaveAccessibleName(/ · [A-Z]{3} → [A-Z]{3} · /)
  expect(container.querySelector('.ov3-next-route')).toHaveTextContent(/^[A-Z]{3} → [A-Z]{3}$/)
  const controls = screen.getByLabelText('Overview filters')
  const facts = screen.getByRole('region', { name: 'Totals for the period' })
  const map = screen.getByRole('region', { name: 'Places by air' })
  for (const [before, after] of [
    [controls, next],
    [next, facts],
    [facts, map],
  ]) {
    expect(before.compareDocumentPosition(after) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  }
  expect(screen.getByRole('link', { name: /more booked/ })).toHaveAttribute(
    'href',
    '/journal?status=upcoming',
  )
  expect(container.querySelectorAll('[aria-label="Overview filters"]')).toHaveLength(1)
})

it.each([
  ['desktop', false],
  ['phone', true],
])('puts a filter that matches nothing where the figures were on %s', (_, phone) => {
  viewport(phone)
  const { container, figures } = open('zero-owner', {
    airlines: ['BA'],
    period: { years: [2014] },
    departureBands: ['night'],
  })
  const card = within(figures)
  expect(card.getByRole('heading', { level: 2, name: 'Nothing matches' })).toBeVisible()
  expect(card.getByRole('button', { name: 'Remove last filter' })).toBeVisible()
  expect(card.getByRole('button', { name: 'Clear filters' })).toBeVisible()
  expect(figures.querySelector('.ov3-zero-context')).toHaveTextContent(
    /^Period · 2014 · Airline · British Airways · Time of day · Night$/,
  )
  expect(container.querySelector('.ov3-hero-panel')).toBeNull()
  expect(card.queryByText(/—/)).toBeNull()
  expect(container.querySelector('[data-section]')).toBeNull()
  expect(container.querySelector('[data-surface]')).toBeNull()
  expect(screen.queryByText(/in your journal/)).toBeNull()
})

it('announces a filter change once, from the page region', async () => {
  viewport(false)
  const { container, status } = open('announce-owner', {
    airlines: ['BA'],
    period: { years: [2014] },
    domestic: ['domestic'],
    haul: ['short'],
  })
  expect(status.textContent).toBe('')
  press('Remove last filter')
  expect(status).toHaveTextContent(/^Nothing matches$/)
  const spoken = status.firstElementChild
  press('Remove last filter')
  expect(status).toHaveTextContent(/^Nothing matches$/)
  expect(status.firstElementChild).not.toBe(spoken)
  press('Remove last filter')
  expect(status).toHaveTextContent(/^Showing 4 flights$/)
  await waitFor(() => expect(container.querySelector('.ov3-card-hero')).not.toBeNull(), {
    timeout: 3000,
  })
  expect([...document.querySelectorAll('[aria-live]')].filter((node) => node.textContent)).toEqual([
    status,
  ])
  expect(screen.getByText(/^69 flights in your journal since /)).toBeVisible()
})

it.each<[string, OverviewFilter, RegExp]>([
  ['the flights half', { airlines: ['BA'], period: { years: [2014] } }, /^Showing 4 flights$/],
  [
    'the ground half',
    { period: { from: '2024-05-01', to: '2024-05-02' }, airlines: ['BA'] },
    /^Showing 1 ground trip$/,
  ],
])('announces only %s when the other is zero in All', (_, filter, sentence) => {
  viewport(false)
  const { status } = open('announce-half-owner', filter, { journal: withGround })
  press('Remove last filter')
  expect(status).toHaveTextContent(sentence)
})

it('announces only the half that is not zero in Russian', () => {
  viewport(false)
  const { status } = open(
    'announce-half-ru-owner',
    { period: { from: '2024-05-01', to: '2024-05-02' }, airlines: ['BA'] },
    { journal: withGround, locale: 'ru' },
  )
  press('Убрать последний фильтр')
  expect(status).toHaveTextContent(/^Показана 1 поездка по земле$/)
})

it.each([
  ['Remove last filter', { airlines: ['BA'], period: { years: [2014] } }],
  ['Clear filters', { airlines: ['BA'], period: { years: [2014] } }],
])('moves focus to the Filter button when %s ends a zero result', (button, filter) => {
  viewport(false)
  const { figures } = open('zero-focus-owner', filter)
  const action = within(figures).getByRole('button', { name: button })
  action.focus()
  fireEvent.click(action)
  expect(figures.querySelector('.ov3-zero')).toBeNull()
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Filter' }))
})

it('keeps focus on the zero card while the result stays empty', () => {
  viewport(false)
  const { figures } = open('zero-stay-owner', {
    airlines: ['BA'],
    period: { years: [2014] },
    departureBands: ['night'],
  })
  const action = within(figures).getByRole('button', { name: 'Remove last filter' })
  action.focus()
  fireEvent.click(action)
  expect(figures.querySelector('.ov3-zero')).not.toBeNull()
  expect(document.activeElement).toBe(action)
})

it('announces a scope change with the scope sentence alone', () => {
  viewport(false)
  const { status } = open(
    'announce-scope-owner',
    { scope: 'flights', period: { years: [2025] } },
    { journal: withGround },
  )
  fireEvent.click(screen.getByRole('radio', { name: 'All' }))
  expect(status).toHaveTextContent(/^Showing all travel$/)
  press('Clear period')
  expect(status).toHaveTextContent(/^Showing 69 flights, 1 ground trip$/)
  fireEvent.click(screen.getByRole('radio', { name: 'Ground' }))
  expect(status).toHaveTextContent(/^Showing ground trips; flight sections are hidden$/)
})

it('announces what the zero card says, then the ground count, in the ground scope', () => {
  viewport(false)
  const { status } = open(
    'announce-ground-owner',
    { scope: 'ground', period: { years: [2014] }, airlines: ['BA', 'TK'] },
    { journal: withGround },
  )
  press('Remove last filter')
  expect(status).toHaveTextContent(/^Flight filters leave out ground trips$/)
  press('Remove last filter')
  expect(status).toHaveTextContent(/^No ground trips match these filters$/)
  press('Remove last filter')
  expect(status).toHaveTextContent(/^Showing 1 ground trip$/)
})

it.each<[string, OverviewFilter, string, RegExp]>([
  [
    'one',
    { period: { years: [2014] }, airlines: ['BA'] },
    'Убрать последний фильтр',
    /^Показан 1 перелёт$/,
  ],
  [
    'few',
    { airlines: ['BA'], period: { years: [2014] } },
    'Убрать последний фильтр',
    /^Показано 4 перелёта$/,
  ],
  ['many', { period: { years: [2014] } }, 'Сбросить период', /^Показано 69 перелётов$/],
])('announces the scoped count in the Russian %s form', (_, filter, button, sentence) => {
  viewport(false)
  const { status } = open('announce-ru-owner', filter, { locale: 'ru' })
  press(button)
  expect(status).toHaveTextContent(sentence)
})

it('keeps the Rankings narrator on the view that is showing', async () => {
  viewport(false)
  const { container } = open('rankings-narrator-owner', {})
  const rankings = await waitFor(() => {
    const card = container.querySelector<HTMLElement>('[data-section="rankings"]')
    expect(card?.querySelector('.narrator')).toBeTruthy()
    return card!
  })
  expect(rankings.querySelector('.narrator')).not.toHaveTextContent(/airport/i)
  fireEvent.click(
    await within(rankings).findByRole('radio', { name: 'Airports' }, { timeout: 3000 }),
  )
  expect(rankings.querySelector('.narrator')).not.toHaveTextContent(/airline/i)
})

it('names the phone sheet by section and position and marks its filter chip as a dialog opener', async () => {
  viewport(true)
  open('sheet-owner', {})
  fireEvent.click(await screen.findByRole('button', { name: 'Rankings' }))
  const sheet = await screen.findByRole('dialog', { name: /^Rankings, \d+ of \d+$/ })
  const chip = within(sheet).getByRole('button', { name: 'All flights' })
  expect(chip).toHaveAttribute('aria-haspopup', 'dialog')
  expect(chip).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(chip)
  const filters = await screen.findByRole('dialog', { name: 'Filters' })
  expect(chip).toHaveAttribute('aria-expanded', 'true')
  fireEvent.keyDown(filters, { key: 'Escape' })
  await waitFor(() => expect(chip).toHaveAttribute('aria-expanded', 'false'))
})

it('marks an applied filter chip in the phone sheet as a dialog opener', async () => {
  viewport(true)
  open('sheet-chip-owner', { airlines: ['TK'] })
  fireEvent.click(await screen.findByRole('button', { name: 'Rankings' }))
  const sheet = await screen.findByRole('dialog', { name: /^Rankings, \d+ of \d+$/ })
  const chip = within(sheet).getByRole('button', { name: 'Airline · Turkish Airlines' })
  expect(chip).toHaveAttribute('aria-haspopup', 'dialog')
  expect(chip).toHaveAttribute('aria-expanded', 'false')
})

it('writes the phone tiles in Russian with a capital month and no borrowed heading', async () => {
  viewport(true)
  const { container } = open('tiles-ru-owner', {}, { locale: 'ru' })
  const tile = (id: string) =>
    waitFor(() => {
      const node = container.querySelector<HTMLElement>(`[data-section="${id}"]`)
      expect(node).not.toBeNull()
      return node!
    })
  const rankings = await tile('rankings')
  expect(await within(rankings).findByText(/Чаще всего/, {}, { timeout: 3000 })).toBeVisible()
  expect(rankings).not.toHaveTextContent('Главная')
  const rhythm = await tile('rhythm')
  await waitFor(
    () => expect(rhythm.querySelector('.ov3-cookie-value')).toHaveTextContent(/^[А-ЯЁ]/),
    { timeout: 3000 },
  )
})
