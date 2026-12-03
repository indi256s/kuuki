// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import { aggregateRows } from '@kuuki/shared/overview/aggregate'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import board from '../../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import { gridWidth } from './grids'
import { Section } from './section'
import { Tile } from './tile'

const stage = () => within(document.querySelector('.ov3-card-chart') as HTMLElement)
const top = () => within(document.querySelector('.ov3-card-top') as HTMLElement)

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))
vi.mock('../../store/open-flight', () => ({ useOpenFlight: () => vi.fn() }))
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
const add = vi.fn(),
  clear = vi.fn()
function admit(payload: OverviewPayload, ownerKey = 'owner-a', filter: OverviewFilter = {}) {
  const setPeriod = vi.fn()
  add.mockClear()
  clear.mockClear()
  context.current = {
    payload,
    scope: computeOverview(payload, filter),
    all: computeOverview(payload, {}),
    filter,
    aggregate: payload.mode === 'aggregate',
    ownerKey,
    locale: 'en',
    actions: { setPeriod, add, clear },
    isCurrent: () => true,
  } as unknown as typeof context.current
  return setPeriod
}
const russian = () => {
  context.current = { ...context.current, locale: 'ru' }
}
const open = (name: string) => {
  const details = screen.getByRole('button', { name: 'Peaks, gaps and daily activity' })
  if (details.getAttribute('aria-expanded') === 'false') fireEvent.click(details)
  fireEvent.click(screen.getByRole('button', { name }))
}
const hero = (view: { container: HTMLElement }) =>
  view.container.querySelector('.ov3-card-value-text')
const caption = (view: { container: HTMLElement }) =>
  view.container.querySelector('.ov3-card-caption')
const chartCaption = (view: { container: HTMLElement }) =>
  view.container.querySelector('.ov3-card-chart-caption-text')
const legend = () => document.querySelector('.ov3-heat-legend') as HTMLElement
const scale = (name = 'Scale') => screen.getByRole('combobox', { name })
const journal = () => structuredClone(board) as OverviewPayload
function marches() {
  const payload = structuredClone(fixture) as OverviewPayload
  const march = payload.rows[2]
  payload.rows.push(
    { ...march, id: 11, date: '2021-03-10' },
    { ...march, id: 12, date: '2022-03-15' },
  )
  return payload
}
function pair() {
  const payload = structuredClone(fixture) as OverviewPayload
  const march = payload.rows[2]
  payload.rows.push(
    { ...march, id: 11, date: '2020-03-20' },
    { ...march, id: 12, date: '2021-04-02' },
    { ...march, id: 13, date: '2021-04-20' },
  )
  return payload
}

it('daily activity uses actual weighted leap-day evidence, applies an exact day, and withholds legacy monthly detail', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const payload = structuredClone(fixture) as OverviewPayload
  const source = payload.rows[1]
  payload.rows = [
    { ...source, id: 1, date: '2024-02-29', weight: 2 },
    { ...source, id: 2, date: '2024-02-29', weight: 3 },
    { ...source, id: 3, date: '2024-03-01', state: 'awaiting', weight: 7 },
  ]
  const compact = {
    ...payload,
    mode: 'aggregate' as const,
    aggregateResolution: 'day' as const,
    rows: aggregateRows(payload.rows, 'day'),
  }
  const setPeriod = admit(compact)
  const view = render(<Section span="full" />)
  open('Daily activity')
  const calendar = screen.getByRole('group', { name: 'Completed flights by day · 2024' })
  const leap = calendar.querySelector('[data-kc-key="2024-02-29"]')!
  expect(leap).toHaveAttribute('aria-label', expect.stringContaining('5'))
  expect(calendar.querySelectorAll('[data-kc-key]')).toHaveLength(366)
  expect(calendar.querySelector('[data-kc-key="2024-03-01"]')).toHaveAttribute(
    'aria-label',
    expect.stringContaining('0'),
  )
  fireEvent.click(leap)
  expect(setPeriod).toHaveBeenLastCalledWith({ from: '2024-02-29', to: '2024-02-29' })
  admit({ ...payload, mode: 'aggregate', rows: aggregateRows(payload.rows) })
  view.rerender(<Section span="full" />)
  expect(screen.queryByRole('group', { name: /Completed flights by day/ })).toBeNull()
  expect(screen.getByText('Monthly data only.')).toBeInTheDocument()
})

it('lets the Daily activity disclosure be the only heading over its calendar', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(journal())
  render(<Section span="full" />)
  open('Daily activity')
  const panel = screen
    .getByRole('group', { name: /^Completed flights by day/ })
    .closest('.ov3-rhythm-group') as HTMLElement
  expect(within(panel).queryAllByRole('heading')).toHaveLength(0)
  expect(
    Array.from(panel.querySelectorAll('.ov3-card-chart-caption-text'), (node) => node.textContent),
  ).toEqual(['Completed flights by day', 'Completed flights per day'])
})

it('names the daily scale and the monthly scale in both languages, and tells a known zero from a day with no data', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const payload = structuredClone(fixture) as OverviewPayload
  payload.rows[0].date = '2020-01-10'
  admit(payload)
  const view = render(<Section span="full" />)
  open('Daily activity')
  open('Year by month')
  expect(screen.getByText('Completed flights per day')).toBeInTheDocument()
  for (const label of ['0', '1', '2', '3', '4+'])
    expect(screen.getAllByText(label).length).toBeGreaterThan(0)
  expect(screen.getByText('No data (before the journal or after today)')).toBeInTheDocument()
  expect(scale()).toHaveDisplayValue('Flights per month')
  expect(screen.queryByText(/≤\d+%/)).toBeNull()
  const calendar = screen.getByRole('group', { name: /^Completed flights by day/ })
  const days = [...calendar.querySelectorAll('[data-kc-key]')]
  const before = days[0].getAttribute('aria-label')!
  expect(before).toContain('no data')
  expect(days.some((day) => /· 0$/.test(day.getAttribute('aria-label')!))).toBe(true)
  russian()
  view.rerender(<Section span="full" />)
  expect(screen.getByText('Завершённых перелётов в день')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Год по месяцам' }))
  expect(scale('Шкала')).toHaveDisplayValue('Перелётов в месяц')
  expect(
    within(scale('Шкала'))
      .getAllByRole('option')
      .map((option) => option.textContent),
  ).toEqual(['Перелётов в месяц', 'Расстояние за месяц, км', 'Часов в месяц'])
}, 15_000)

it('never reads a missing monthly measurement as zero: unmeasured and future months say no data, empty months stay 0', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const payload = structuredClone(fixture) as OverviewPayload
  payload.generatedAt = '2020-06-15T00:00:00.000Z'
  payload.rows[0].distanceKm = null
  payload.rows[2].date = '2020-02-20'
  admit(payload)
  render(<Section span="full" />)
  open('Year by month')
  const grid = screen.getByRole('group', { name: 'Year by month' })
  const label = (key: string) =>
    grid.querySelector(`[data-kc-key="${key}"]`)?.getAttribute('aria-label')
  expect(label('2020-03')).toBe('March 2020 · 0\u00a0flights')
  expect(grid.querySelector('[data-kc-key="2020-03"] text')).toBeNull()
  expect(grid.querySelector('[data-kc-key="2020-02"] text')).toHaveTextContent('2')
  expect(within(legend()).getByText('1')).toBeInTheDocument()
  expect(within(legend()).getByText('2')).toBeInTheDocument()
  fireEvent.change(scale(), { target: { value: 'distanceKm' } })
  expect(label('2020-01')).toBe('January 2020 · No data')
  expect(label('2020-03')).toBe('March 2020 · 0 km')
  expect(label('2020-02')).toMatch(/^February 2020 · 13.766 km$/)
  expect(legend()).toHaveTextContent(/≤[\d,]+/)
  expect(legend()).not.toHaveTextContent('%')
  const table = [...document.querySelectorAll('table')].find(
    (candidate) => candidate.caption?.textContent === 'Year by month',
  )!
  const row = (key: string) =>
    [...table.querySelectorAll('tr')].find((tr) => tr.cells[0]?.textContent === key)!
  expect(row('January 2020')).toHaveTextContent('No data')
  expect(row('March 2020')).toHaveTextContent(/0$/)
  expect(row('December 2020')).toHaveTextContent('No data')
  expect(screen.getAllByText('No data').length).toBeGreaterThan(0)
})

it('a pick on the chart moves the hero and the stamper and does not filter', () => {
  const setPeriod = admit(marches())
  const view = render(<Section span="full" />)
  fireEvent.click(stage().getByRole('radio', { name: 'Seasonality' }))
  expect(hero(view)).toHaveTextContent('March')
  expect(caption(view)).toHaveTextContent(/^Busiest month · all years · longest gap 11 months$/)
  expect(top().queryByRole('button', { name: /^Only/ })).toBeNull()
  fireEvent.click(stage().getByRole('button', { name: /^May ·/ }))
  expect(hero(view)).toHaveTextContent('May')
  expect(caption(view)).toHaveTextContent(/^2nd busiest month · 8% of your flights$/)
  expect(view.container.querySelector('.iso-stamper-host')).toHaveAttribute('data-stamp', 'set')
  expect(add).not.toHaveBeenCalled()
  expect(setPeriod).not.toHaveBeenCalled()
})

it('names the filtered base of a share, and keeps "of your flights" without a filter', () => {
  admit(marches(), 'owner-a', { period: { years: [2020, 2021, 2022] } })
  const view = render(<Section span="full" />)
  fireEvent.click(stage().getByRole('radio', { name: 'Seasonality' }))
  fireEvent.click(stage().getByRole('button', { name: /^May ·/ }))
  expect(caption(view)).toHaveTextContent(/^2nd busiest month · 8% of flights in this selection$/)
  fireEvent.click(stage().getByRole('radio', { name: 'Years' }))
  expect(caption(view)).toHaveTextContent(/^Busiest year · 83% of flights in this selection$/)
  admit(marches())
  russian()
  view.rerender(<Section span="full" />)
  expect(caption(view)).toHaveTextContent(/^Самый активный год · 83% ваших перелётов$/)
})

it('"Only …" adds the month in Calendar and sets the year in Over time, and hides once applied', () => {
  const setPeriod = admit(marches())
  const view = render(<Section span="full" />)
  fireEvent.click(stage().getByRole('radio', { name: 'Seasonality' }))
  fireEvent.click(stage().getByRole('button', { name: /^May ·/ }))
  fireEvent.click(top().getByRole('button', { name: 'Only May' }))
  expect(add).toHaveBeenCalledWith('months', 5)
  fireEvent.click(stage().getByRole('radio', { name: 'Years' }))
  expect(hero(view)).toHaveTextContent('2020')
  fireEvent.click(stage().getByRole('button', { name: /^2021 ·/ }))
  expect(hero(view)).toHaveTextContent('2021')
  fireEvent.click(top().getByRole('button', { name: 'Only 2021' }))
  expect(setPeriod).toHaveBeenCalledWith({ years: [2021] })
  admit(marches(), 'owner-a', { period: { years: [2021] } })
  view.rerender(<Section span="full" />)
  expect(top().queryByRole('button', { name: /^Only/ })).toBeNull()
})

it('shows the empty state when the filter leaves too few months, and clears the filter', () => {
  admit(marches(), 'owner-a', { months: [1] })
  render(<Section span="full" />)
  expect(screen.getByText('Too few months for a rhythm')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(clear).toHaveBeenCalled()
})

it('History selects a dated month for the hero and stamper and filters only through the explicit action', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const setPeriod = admit(marches())
  const view = render(<Section span="full" />)
  expect(stage().getByRole('radio', { name: 'History' })).toHaveAttribute('aria-checked', 'true')
  expect(hero(view)).toHaveTextContent('March 2022')
  fireEvent.click(stage().getByRole('button', { name: /^March 2021 · \d+\u00a0flights?$/ }))
  expect(hero(view)).toHaveTextContent('March 2021')
  expect(stage().getByRole('button', { name: /^March 2021 · \d+\u00a0flights?$/ })).toHaveAttribute(
    'aria-current',
    'true',
  )
  expect(view.container.querySelector('.iso-stamper-host')).toHaveAttribute('data-stamp', 'set')
  expect(setPeriod).not.toHaveBeenCalled()
  fireEvent.click(top().getByRole('button', { name: 'Only March 2021' }))
  expect(setPeriod).toHaveBeenCalledWith({ from: '2021-03', to: '2021-03' })
  const table = screen.getByRole('table', { name: 'Year by month' })
  expect(table.closest('[hidden]')).toBeNull()
  expect(screen.queryByRole('button', { name: 'Year by month' })).toBeNull()
})

it('History headlines the record month of every scoped year, says when it is outside the years shown, and Escape returns to it', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(journal())
  const view = render(<Section span="full" />)
  expect(hero(view)).toHaveTextContent('September 2019')
  expect(view.container.querySelector('.ov3-card-unit')).toHaveTextContent('4 flights')
  expect(caption(view)).toHaveTextContent(/^Record month · outside the years shown$/)
  expect(chartCaption(view)).toHaveTextContent(/^Year by month · 2021–2026$/)
  expect(within(legend()).getByText('4')).toBeInTheDocument()
  const july = () => stage().getByRole('button', { name: 'July 2026 · 2\u00a0flights' })
  fireEvent.click(july())
  expect(hero(view)).toHaveTextContent('July 2026')
  expect(caption(view)).toHaveTextContent(/^\d+% of shown flights$/)
  fireEvent.keyDown(july(), { key: 'Escape' })
  expect(hero(view)).toHaveTextContent('September 2019')
  fireEvent.click(stage().getByRole('button', { name: 'Show all years, 2014–2020' }))
  expect(caption(view)).toHaveTextContent(/^Record month$/)
  expect(chartCaption(view)).toHaveTextContent(/^Year by month · 2014–2026$/)
  expect(stage().getByRole('button', { name: 'September 2019 · 4\u00a0flights' })).toHaveAttribute(
    'aria-current',
    'true',
  )
})

it('names the other month of a tied record, counts several, and does the same for months of the year and years', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(pair())
  const view = render(<Section span="full" />)
  expect(hero(view)).toHaveTextContent('April 2021')
  expect(caption(view)).toHaveTextContent(/^Record month · tied with March 2020$/)
  russian()
  view.rerender(<Section span="full" />)
  expect(caption(view)).toHaveTextContent(/^Рекордный месяц · март 2020 — столько же$/)
  cleanup()
  const seasons = structuredClone(fixture) as OverviewPayload
  seasons.rows.push(
    { ...seasons.rows[2], id: 11, date: '2021-03-10' },
    { ...seasons.rows[2], id: 12, date: '2021-04-02' },
  )
  admit(seasons)
  const months = render(<Section span="full" />)
  fireEvent.click(stage().getByRole('radio', { name: 'Seasonality' }))
  expect(hero(months)).toHaveTextContent('March')
  expect(caption(months)).toHaveTextContent(/^Busiest month · all years · tied with April$/)
  russian()
  months.rerender(<Section span="full" />)
  expect(caption(months)).toHaveTextContent(
    /^Самый активный месяц · все годы · апрель — столько же$/,
  )
  cleanup()
  admit(marches())
  const many = render(<Section span="full" />)
  expect(caption(many)).toHaveTextContent(/^Record month · tied with 11 other months$/)
  cleanup()
  const even = structuredClone(fixture) as OverviewPayload
  even.rows.push(...even.rows.map((row) => ({ ...row, id: row.id + 100, date: '2021-05-05' })))
  admit(even)
  const years = render(<Section span="full" />)
  fireEvent.click(stage().getByRole('radio', { name: 'Years' }))
  expect(hero(years)).toHaveTextContent('2021')
  expect(caption(years)).toHaveTextContent(/^Busiest year · tied with 2020$/)
})

it('under a filter the History record says "in this selection" and the legend keeps the whole-journal scale', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(journal(), 'owner-a', { airlines: ['TK'] })
  const view = render(<Section span="full" />)
  expect(view.container.querySelector('.ov3-card-unit')).toHaveTextContent('2 flights')
  expect(caption(view)).toHaveTextContent(/^Record month in this selection · /)
  expect(within(legend()).getByText('4')).toBeInTheDocument()
  expect(view.container.querySelector('.ov3-rhythm-key')).not.toHaveTextContent(/record month/i)
  expect(scale('Scale · whole journal')).toHaveDisplayValue('Flights per month')
  russian()
  view.rerender(<Section span="full" />)
  expect(scale('Шкала · весь журнал')).toBeInTheDocument()
  admit(journal(), 'owner-a', { period: { years: [2024, 2025, 2026] } })
  view.rerender(<Section span="full" />)
  expect(scale('Scale · whole journal')).toBeInTheDocument()
  admit(journal(), 'owner-a', { scope: 'flights' })
  view.rerender(<Section span="full" />)
  expect(scale()).toBeInTheDocument()
})

it('History has one segmented control, and the scale select in the legend switches the heat metric', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(journal())
  const view = render(<Section span="full" />)
  const groups = stage().getAllByRole('radiogroup')
  expect(groups).toHaveLength(1)
  expect(groups[0]).toHaveAccessibleName('Rhythm view')
  expect(caption(view)).not.toHaveTextContent('by flights')
  fireEvent.change(scale(), { target: { value: 'distanceKm' } })
  expect(caption(view)).toHaveTextContent(/^Record month · by flights · outside the years shown$/)
  fireEvent.change(scale(), { target: { value: 'durationMinutes' } })
  expect(scale()).toHaveDisplayValue('Hours per month')
  expect(stage().getByRole('button', { name: /^July 2026 · / })).toHaveAttribute(
    'aria-label',
    expect.stringMatching(/ h$/),
  )
  expect(legend()).toHaveTextContent(/≤\d/)
  expect(legend()).not.toHaveTextContent('%')
})

it('offers the older years through the shared button, which toggles both ways', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(journal())
  render(<Section span="full" />)
  const more = stage().getByRole('button', { name: 'Show all years, 2014–2020' })
  expect(more).toHaveAttribute('type', 'button')
  expect(more).toHaveAttribute('data-variant', 'secondary')
  fireEvent.click(more)
  fireEvent.click(stage().getByRole('button', { name: 'Show latest 6 years' }))
  expect(stage().getByRole('button', { name: 'Show all years, 2014–2020' })).toBeInTheDocument()
})

it('reserves no more room for a lazy chart than the chart itself takes', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(journal())
  render(<Section span="full" />)
  const fits = (chart: HTMLElement) => {
    const floor = (chart.closest('.kc')?.parentElement as HTMLElement).style.minHeight
    expect(parseFloat(floor)).toBeLessThanOrEqual(parseFloat(chart.style.height))
  }
  open('Daily activity')
  fits(stage().getByRole('group', { name: 'Year by month' }))
  fits(screen.getByRole('group', { name: /^Completed flights by day · / }))
})

it('opens daily activity on the latest year inside the selection and keeps a pick until the filter changes', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(journal())
  const view = render(<Section span="full" />)
  open('Daily activity')
  const year = () => screen.getByRole('combobox', { name: 'Calendar year' })
  expect(year()).toHaveDisplayValue('2026')
  admit(journal(), 'owner-a', { period: { years: [2025] } })
  view.rerender(<Section span="full" />)
  expect(year()).toHaveDisplayValue('2025')
  expect(screen.getByRole('group', { name: 'Completed flights by day · 2025' })).toBeInTheDocument()
  fireEvent.change(year(), { target: { value: '2019' } })
  expect(year()).toHaveDisplayValue('2019')
  view.rerender(<Section span="full" />)
  expect(year()).toHaveDisplayValue('2019')
  admit(journal(), 'owner-a', { period: { from: '2022-03', to: '2023-06' } })
  view.rerender(<Section span="full" />)
  expect(year()).toHaveDisplayValue('2023')
  admit(journal())
  view.rerender(<Section span="full" />)
  expect(year()).toHaveDisplayValue('2026')
})

it('fits the year-by-month grid inside a 320px phone sheet and widens it up to the month cap', () => {
  expect(gridWidth(288)).toBe(288)
  expect(gridWidth(358)).toBe(358)
  expect(gridWidth(2000)).toBe(40 + 12 * 76)
})

it('keeps a 40px year gutter before the first month of the year-by-month grid', () => {
  admit(journal())
  render(<Section span="full" />)
  const grid = screen.getByRole('group', { name: 'Year by month' })
  const january = grid.querySelector('[data-kc-key="2026-01"] rect')
  expect(Number(january?.getAttribute('x'))).toBe(40)
})

it('names a one-month longest gap once in the Details column', () => {
  admit(journal(), 'owner-a', { period: { years: [2025] } })
  const view = render(<Section span="full" />)
  fireEvent.click(screen.getByRole('button', { name: 'Peaks, gaps and daily activity' }))
  expect(screen.getByText(/^Longest gap · /)).toHaveTextContent(/^Longest gap · April 2025$/)
  admit(journal())
  view.rerender(<Section span="full" />)
  expect(screen.getByText(/^Longest gap · /)).toHaveTextContent(
    /^Longest gap · April 2014 – July 2017$/,
  )
})

it('groups thousands in the column label of a year with 1,000 flights or more', () => {
  const payload = journal()
  payload.rows[0].weight = 1200
  admit(payload)
  render(<Section span="full" />)
  fireEvent.click(stage().getByRole('radio', { name: 'Years' }))
  expect(stage().getByText('1,200')).toBeInTheDocument()
})

it('writes the busiest month as a title in the Russian Details column', () => {
  admit(marches())
  russian()
  render(<Section span="full" />)
  fireEvent.click(screen.getByRole('button', { name: 'Пики, перерывы и активность по дням' }))
  expect(document.querySelector('.ov3-card-columns dd')).toHaveTextContent(/^Март$/)
})

it('the tile says "all years" only when the scope spans more than one year', () => {
  admit(marches())
  const view = render(<Tile span="half" />)
  expect(view.container.querySelector('.ov3-cookie-label')).toHaveTextContent(
    /^Busiest month · all years · 3 flights$/,
  )
  russian()
  view.rerender(<Tile span="half" />)
  expect(view.container.querySelector('.ov3-cookie-value')).toHaveTextContent(/^Март$/)
  expect(view.container.querySelector('.ov3-cookie-label')).toHaveTextContent(
    /^Самый активный месяц · все годы · 3 перелёта$/,
  )
  admit(structuredClone(fixture) as OverviewPayload)
  view.rerender(<Tile span="half" />)
  expect(view.container.querySelector('.ov3-cookie-label')).toHaveTextContent(
    /^Busiest month · 1 flight$/,
  )
})
