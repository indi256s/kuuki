// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import single from '../../../../../../../packages/shared/src/overview/__fixtures__/n1.json'
import { ChapterContext, SHEET_ACTIVE } from '../../layout/chapter-context'
import { flights } from './display'
import { Section } from './section'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))

const payload = fixture as OverviewPayload
const one = single as OverviewPayload
const setRankingsView = vi.fn()
beforeEach(() => setRankingsView.mockClear())
afterEach(() => vi.restoreAllMocks())
const admit = (
  filter: OverviewFilter = {},
  source: OverviewPayload = payload,
  locale: 'en' | 'ru' = 'en',
) => {
  const actions = { add: vi.fn(), clear: vi.fn() }
  context.current = {
    payload: source,
    scope: computeOverview(source, filter),
    all: computeOverview(source, {}),
    filter,
    locale,
    ownerKey: 'owner',
    actions,
    isCurrent: () => true,
    bus: { setRankingsView },
  } as unknown as typeof context.current
  return actions
}
const row = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${name}[ ,]`) }))
const view = (name: string) => fireEvent.click(screen.getByRole('radio', { name }))
const shown = (filter?: OverviewFilter, source?: OverviewPayload, locale?: 'en' | 'ru') => {
  const actions = admit(filter, source, locale)
  const { container, unmount } = render(<Section span="full" />)
  return {
    actions,
    container,
    unmount,
    value: () => container.querySelector('.ov3-card-value-text'),
    caption: () => container.querySelector('.ov3-card-caption'),
    second: () => fireEvent.click(container.querySelectorAll('[data-kc-key]')[1]),
  }
}
const year = { period: { years: [2025] } }

it('a pick moves the hero and the sign to that airline and does not filter', () => {
  const { actions, container, value, caption } = shown()
  const sign = () => container.querySelector('[data-part="sign"] text')
  expect(value()).toHaveTextContent('Turkish Airlines')
  expect(sign()).toHaveTextContent('TK')
  expect(screen.queryByRole('button', { name: /^Only/ })).toBeNull()
  row('Qatar Airways')
  expect(value()).toHaveTextContent('Qatar Airways')
  expect(sign()).toHaveTextContent('QR')
  expect(caption()).toHaveTextContent(/^2nd airline · 12 flights · 17% of your flights$/)
  expect(actions.add).not.toHaveBeenCalled()
})

it('the headline is the name as plain text, with the count and the share in the caption', () => {
  const { container, value, caption, unmount } = shown()
  expect(caption()).toHaveTextContent(/^24 flights · 35% of your flights$/)
  expect(container.querySelector('.ov3-card-unit')).toBeNull()
  view('Airports')
  expect(value()).toHaveTextContent(/^IST( · |$)/)
  expect(caption()).toHaveTextContent(/^\d+ airport visits · /)
  unmount()
  const sheet = render(
    <ChapterContext.Provider value={SHEET_ACTIVE}>
      <Section span="sheet" />
    </ChapterContext.Provider>,
  )
  const headline = sheet.container.querySelector('.ov3-card-value')
  expect(headline).toHaveAttribute('data-text')
  expect(headline).toHaveTextContent(/^Turkish Airlines$/)
  expect(headline?.querySelector('.ui-slot-text')).toBeNull()
})

it('offers Airlines and Airports only', () => {
  shown()
  const group = screen.getByRole('radiogroup', { name: 'Rank by' })
  expect(
    within(group)
      .getAllByRole('radio')
      .map((radio) => radio.textContent),
  ).toEqual(['Airlines', 'Airports'])
  expect(screen.queryByRole('radio', { name: 'Routes' })).toBeNull()
})

it('"Only …" adds the picked row to the facet of the shown view', () => {
  const { actions } = shown()
  row('Qatar Airways')
  fireEvent.click(screen.getByRole('button', { name: 'Only QR' }))
  expect(actions.add).toHaveBeenLastCalledWith('airlines', 'QR')
  view('Airports')
  row('TBS')
  fireEvent.click(screen.getByRole('button', { name: 'Only TBS' }))
  expect(actions.add).toHaveBeenLastCalledWith('airports', 'TBS')
})

it('the sign relights only after a pick, never on first render or when the view changes', () => {
  const { container } = shown()
  const relit = () => container.querySelector('.iso-gate-relight')
  expect(relit()).toBeNull()
  row('Qatar Airways')
  expect(relit()?.querySelector('[data-part="sign"]')).not.toBeNull()
  view('Airports')
  view('Airlines')
  expect(container.querySelector('[data-part="sign"] text')).toHaveTextContent('TK')
  expect(relit()).toBeNull()
})

it('Escape inside the card returns a picked row to the leader', () => {
  const { value } = shown()
  row('Qatar Airways')
  expect(value()).toHaveTextContent('Qatar Airways')
  fireEvent.keyDown(screen.getByRole('button', { name: 'Only QR' }), { key: 'Escape' })
  expect(value()).toHaveTextContent('Turkish Airlines')
  expect(screen.queryByRole('button', { name: /^Only/ })).toBeNull()
})

it('publishes the view on screen and hands Airlines back when it leaves', () => {
  const { unmount } = shown()
  expect(setRankingsView).toHaveBeenLastCalledWith('airlines')
  view('Airports')
  expect(setRankingsView).toHaveBeenLastCalledWith('airports')
  expect(setRankingsView).toHaveBeenCalledTimes(2)
  unmount()
  expect(setRankingsView).toHaveBeenLastCalledWith('airlines')
})

it('supported airports show a prepared preview and separate entry while other airports keep the cycling figure', () => {
  const { container } = shown()
  view('Airports')
  const belt = () => container.querySelector('.iso-carousel')
  expect(belt()).not.toBeNull()
  expect(belt()).toHaveTextContent('IST')
  row('TBS')
  expect(belt()).toBeNull()
  expect(container.querySelector('.ov3-airport-preview img')).toHaveAttribute(
    'src',
    expect.stringMatching(/\/airport-models\/[a-f0-9]{64}\/preview-desktop-light\.svg$/),
  )
  expect(screen.getByRole('link', { name: 'Open airport' })).toHaveAttribute(
    'href',
    expect.stringContaining('/airports/TBS?scope='),
  )
  expect(container.querySelector('.ov3-card-value-text')).toHaveTextContent('TBS · Tbilisi')
})

it('a filter that leaves nothing to rank says so and offers to clear it', () => {
  const { actions } = shown({ airlines: ['ZZ'] })
  expect(screen.getByRole('heading', { name: 'Nothing left to rank' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(actions.clear).toHaveBeenCalled()
})

it('compares the current leaders with exact counts and category units, without inventing a runner', () => {
  admit()
  const { rerender } = render(<Section span="full" />)
  expect(screen.getByText('Turkish Airlines leads Qatar Airways by 12 flights.')).toBeVisible()
  view('Airports')
  expect(screen.getByText(/leads TBS.*by 6 airport visits\./)).toBeVisible()
  expect(screen.getByRole('columnheader', { name: 'Airport visits' })).toBeInTheDocument()
  admit({ airlines: ['TK'] })
  rerender(<Section span="full" />)
  view('Airlines')
  expect(screen.queryByText(/leads .* by /)).toBeNull()
})

it('a share names the selection once a filter narrows it', () => {
  const filtered = shown(year)
  expect(filtered.value()).toHaveTextContent('Turkish Airlines')
  expect(filtered.caption()).toHaveTextContent(/^4 flights · 33% of flights in this selection$/)
  filtered.second()
  expect(filtered.caption()).toHaveTextContent(
    /^2nd airline · 2 flights · 17% of flights in this selection$/,
  )
  view('Airports')
  filtered.second()
  expect(filtered.caption()).toHaveTextContent(/ of visits in this selection$/)
  filtered.unmount()
  const russian = shown(year, payload, 'ru')
  expect(russian.caption()).toHaveTextContent(/^4 перелёта · 33% перелётов в выборке$/)
  russian.unmount()
  const whole = shown()
  view('Airports')
  whole.second()
  expect(whole.caption()).toHaveTextContent(/ of all visits$/)
})

it('a sole airline says so instead of a 100% share', () => {
  const first = shown({}, one)
  expect(first.value()).toHaveTextContent('Turkish Airlines')
  expect(first.caption()).toHaveTextContent(/^1 flight · your only airline$/)
  view('Airports')
  expect(first.caption()).toHaveTextContent(/^1 airport visit · tied with /)
  expect(first.caption()).not.toHaveTextContent(/only/)
  first.unmount()
  expect(shown({}, one, 'ru').caption()).toHaveTextContent(
    /^1 перелёт · единственная авиакомпания$/,
  )
})

it('a filter down to one airline names the selection, never 100% of your flights', () => {
  const english = shown({ airlines: ['QR'] })
  expect(english.value()).toHaveTextContent('Qatar Airways')
  expect(english.caption()).toHaveTextContent(/^12 flights · the only airline in this selection$/)
  english.unmount()
  expect(shown({ airlines: ['QR'] }, payload, 'ru').caption()).toHaveTextContent(
    /^12 перелётов · единственная авиакомпания в выборке$/,
  )
})

it('one airline beside a flight with no airline keeps its share', () => {
  const mixed = {
    ...one,
    rows: [...one.rows, { ...one.rows[0], id: 2, airline: null }],
  } as OverviewPayload
  expect(shown({}, mixed).caption()).toHaveTextContent(/^1 flight · 50% of your flights$/)
})

it('the desktop ring and legend repeat the airline code; the sheet shows neither', () => {
  const desktop = shown()
  const turkish = [...desktop.container.querySelectorAll('.ov3-airline-legend li')].find((item) =>
    item.textContent?.includes('Turkish Airlines'),
  )
  expect(turkish?.querySelector('.ov3-airline-legend-code')).toHaveTextContent(/^TK$/)
  expect(
    [...desktop.container.querySelectorAll('.dot-ring-code')].map((code) => code.textContent),
  ).toContain('TK')
  desktop.unmount()
  const sheet = render(<Section span="sheet" />)
  expect(sheet.container.querySelector('.ov3-airline-legend')).toHaveTextContent('Turkish Airlines')
  expect(sheet.container.querySelector('.ov3-airline-legend-code, .dot-ring-code')).toBeNull()
})

it('an airline with no catalog name is not printed twice in the legend', () => {
  const unnamed = { ...one, rows: [{ ...one.rows[0], airline: 'ZQ' }] } as OverviewPayload
  const { container } = shown({}, unnamed)
  expect(container.querySelector('.ov3-airline-legend-name')).toHaveTextContent(/^ZQ$/)
  expect(container.querySelector('.ov3-airline-legend-code')).toBeNull()
})

it('an airport row on the card previews only when its name runs past two lines', () => {
  shown()
  view('Airports')
  const tbs = screen.getByRole('button', { name: /^TBS[ ,]/ })
  fireEvent.focus(tbs)
  expect(screen.queryByRole('tooltip')).toBeNull()
  fireEvent.blur(tbs)
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(60)
  fireEvent.focus(tbs)
  expect(screen.getByRole('tooltip')).toHaveTextContent('TBS')
})

it('an airport row in the sheet previews only when its name is cut off', () => {
  admit()
  render(<Section span="sheet" />)
  view('Airports')
  const tbs = screen.getByRole('button', { name: /^TBS[ ,]/ })
  fireEvent.focus(tbs)
  expect(screen.queryByRole('tooltip')).toBeNull()
  fireEvent.blur(tbs)
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(220)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(160)
  fireEvent.focus(tbs)
  expect(screen.getByRole('tooltip')).toHaveTextContent('TBS')
})

it('ends the Rank by year chart at its year axis, so its legend follows the axis', () => {
  shown()
  fireEvent.click(screen.getByRole('button', { name: 'By distance, time of day and year' }))
  fireEvent.click(screen.getByRole('button', { name: 'Rank by year' }))
  const chart = screen.getByRole('group', { name: 'Rank by year' })
  const axis = [...chart.querySelectorAll('text')].filter((text) =>
    /^\d{4}$/.test(text.textContent ?? ''),
  )
  expect(axis.length).toBeGreaterThan(1)
  const lowest = Math.max(...axis.map((text) => Number(text.getAttribute('y'))))
  expect(parseFloat(chart.style.height) - lowest).toBeLessThanOrEqual(8)
})

it('starts the Rank by year chart at rank 1, keeping its hit area inside the chart', () => {
  shown()
  fireEvent.click(screen.getByRole('button', { name: 'By distance, time of day and year' }))
  fireEvent.click(screen.getByRole('button', { name: 'Rank by year' }))
  const chart = screen.getByRole('group', { name: 'Rank by year' })
  const leaders = Array.from(chart.querySelectorAll('[data-kc-key]')).filter((mark) =>
    /· #1 ·/.test(mark.getAttribute('aria-label') ?? ''),
  )
  expect(leaders.length).toBeGreaterThan(0)
  for (const mark of leaders) {
    const [, y] = /translate\([\d.]+,([\d.]+)\)/.exec(
      mark.querySelector('path')!.getAttribute('transform')!,
    )!
    expect(Number(y)).toBeLessThanOrEqual(12)
    expect(Number(mark.querySelector('rect')!.getAttribute('y'))).toBe(0)
  }
})

it('names the airline comparison once, by its disclosure', () => {
  shown(year)
  fireEvent.click(screen.getByRole('button', { name: 'By distance, time of day and year' }))
  fireEvent.click(screen.getByRole('button', { name: /^Airlines · previous and selected period/ }))
  expect(
    screen.getByRole('group', { name: /^Airlines · previous and selected period/ }),
  ).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: /^Airlines · previous/ })).toBeNull()
})

it('binds a flight count to its noun in both languages, so a line never ends on the number', () => {
  expect(flights('en', 1)).toBe('1\u00a0flight')
  expect(flights('en', 24)).toBe('24\u00a0flights')
  expect(flights('en', 1516)).toBe('1,516\u00a0flights')
  expect(flights('ru', 21)).toBe('21\u00a0перелёт')
  expect(flights('ru', 24)).toBe('24\u00a0перелёта')
  expect(flights('ru', 25)).toBe('25\u00a0перелётов')
  expect(flights('ru', 1234)).toMatch(/^1\s234\u00a0перелёта$/)
})

it('keeps the dot scale’s numbers with their nouns', () => {
  const many: OverviewPayload = {
    ...payload,
    rows: Array.from({ length: 12 }, (_, copy) =>
      payload.rows.map((row) => ({ ...row, id: row.id + copy * 100_000 })),
    ).flat(),
  }
  for (const [locale, scale] of [
    ['en', /1\u00a0dot = \d+\u00a0flights$/],
    ['ru', /1\u00a0точка = \d+\u00a0перел[её]т(а|ов)?$/],
  ] as const) {
    const { container, unmount } = shown({}, many, locale)
    expect(container.querySelector('.ov3-card-chart-caption-text')?.textContent).toMatch(scale)
    unmount()
  }
})

it('reserves no more room for a Details chart than the chart itself takes', () => {
  shown(year)
  fireEvent.click(screen.getByRole('button', { name: 'By distance, time of day and year' }))
  fireEvent.click(screen.getByRole('button', { name: 'Rank by year' }))
  fireEvent.click(screen.getByRole('button', { name: /^Airlines · previous and selected period/ }))
  for (const name of ['Rank by year', /^Airlines · previous and selected period/]) {
    const chart = screen.getByRole('group', { name })
    const floor = (chart.closest('.kc')?.parentElement as HTMLElement).style.minHeight
    expect(parseFloat(floor)).toBeLessThanOrEqual(parseFloat(chart.style.height))
  }
})
