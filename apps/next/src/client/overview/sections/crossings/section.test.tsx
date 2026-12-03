// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import { Section } from './section'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))

const payload = fixture as OverviewPayload
const add = vi.fn(),
  clear = vi.fn(),
  setPeriod = vi.fn()
const admit = (filter: OverviewFilter = {}) => {
  context.current = {
    scope: computeOverview(payload, filter),
    all: computeOverview(payload, {}),
    filter,
    locale: 'en',
    actions: { add, clear, setPeriod },
    isCurrent: () => true,
  } as unknown as typeof context.current
}
const hero = (view: { container: HTMLElement }) =>
  view.container.querySelector('.ov3-card-value-text')
const unit = (view: { container: HTMLElement }) => view.container.querySelector('.ov3-card-unit')
const row = (name: RegExp) => screen.getByRole('button', { name })
const caption = (view: { container: HTMLElement }) =>
  view.container.querySelector('.ov3-card-caption')
const ticks = (view: { container: HTMLElement }) =>
  Array.from(view.container.querySelectorAll('.stage-tick')).map((el) => el.textContent)
const openDetails = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Time zones, equator, Arctic Circle' }))
const thisYear = new Date().getFullYear()

beforeEach(() => {
  add.mockClear()
  clear.mockClear()
  setPeriod.mockClear()
  admit()
})
afterEach(cleanup)

it('a pick moves the hero and the lit piece and does not filter', () => {
  const view = render(<Section span="full" />)
  expect(hero(view)).toHaveTextContent('4')
  expect(unit(view)).toHaveTextContent('of 7 continents')
  expect(view.container.querySelector('.ov3-card-caption')).toHaveTextContent(
    'Europe most · Oceania since 2023',
  )
  expect(screen.queryByRole('button', { name: /^Only/ })).toBeNull()
  const host = view.container.querySelector('.iso-puzzle-host')
  expect(host).not.toHaveAttribute('data-pick')
  fireEvent.click(row(/^Asia, 36\u00a0flights/))
  expect(hero(view)).toHaveTextContent('36')
  expect(unit(view)).toHaveTextContent('flights')
  expect(view.container.querySelector('.ov3-card-caption')).toHaveTextContent(
    'Asia · first reached in 2014',
  )
  expect(host).toHaveAttribute('data-pick')
  const lit = (id: string) =>
    view.container
      .querySelector<SVGGElement>(`[data-part="lit-${id}"]`)
      ?.style.getPropertyValue('--lit')
  expect(lit('asia')).toBe('1')
  expect(lit('europe')).toBe('0')
  expect(add).not.toHaveBeenCalled()
  expect(clear).not.toHaveBeenCalled()
  expect(setPeriod).not.toHaveBeenCalled()
})

it('picking a continent never flown reads 0 flights and outlines its socket', () => {
  const view = render(<Section span="full" />)
  expect(screen.queryByRole('button', { name: /^Africa, 0\u00a0flights/ })).toBeNull()
  expect(screen.getByText('No flights: 3')).toBeInTheDocument()
  const next = screen.getByRole('button', { name: 'Show next continent' })
  for (let step = 0; step < 4; step++) fireEvent.click(next)
  expect(row(/^Africa, 0\u00a0flights/)).toHaveAttribute('aria-current', 'true')
  expect(hero(view)).toHaveTextContent('0')
  expect(unit(view)).toHaveTextContent('flights')
  expect(view.container.querySelector('.ov3-card-caption')).toHaveTextContent('Africa · not flown')
  const ring = view.container.querySelector<SVGGElement>('[data-part="lit-africa"]')
  expect(ring?.style.getPropertyValue('--lit')).toBe('1')
  expect(ring?.style.getPropertyValue('--lift-y')).toBe('')
})

it('the figure button steps through the continents and Firsts re-sorts by year', () => {
  const view = render(<Section span="full" />)
  fireEvent.click(screen.getByRole('button', { name: 'Show next continent' }))
  expect(hero(view)).toHaveTextContent('36')
  fireEvent.click(screen.getByRole('radio', { name: 'Firsts' }))
  const names = Array.from(view.container.querySelectorAll('.stage-name')).map(
    (el) => el.textContent,
  )
  expect(names).toEqual(['Asia', 'Europe', 'North America', 'Oceania'])
  expect(view.container.querySelector('[data-kc-key="asia"] .stage-value')).toHaveTextContent(
    '2014',
  )
})

it('shows the empty state when the filter leaves too few placed flights', () => {
  admit({ period: { years: [2014] } })
  render(<Section span="full" />)
  expect(screen.getByText('Too few flights to place')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(clear).toHaveBeenCalled()
})

it('clock shift by year: gap and scope-hidden years keep decorative ghosts without selectable zero-flight actions', () => {
  const all = computeOverview(payload, {})
  if (all.crossings.status !== 'ready') throw new Error('Board must satisfy Crossings minimum')
  const year = all.crossings.value.shiftByYear.toSorted((a, b) => b.flights - a.flights)[0].year
  admit({ period: { years: [year] } })
  render(<Section span="full" />)
  openDetails()
  fireEvent.click(screen.getByRole('button', { name: 'Clock shift by year' }))
  const chart = screen.getByRole('group', { name: 'Clock change per year · hours' })
  const marks = Array.from(chart.querySelectorAll('[data-kc-key]'))
  expect(marks).toHaveLength(1)
  expect(marks[0]).toHaveAttribute('data-kc-key', String(year))
  expect(chart).toHaveTextContent('2015')
  expect(chart).toHaveTextContent('–')
  fireEvent.click(marks[0])
  expect(setPeriod).toHaveBeenCalledExactlyOnceWith({ years: [year] })
})

it('keeps the same row pitch in the sheet when Flights and Firsts swap, inside the sheet plot', () => {
  admit()
  render(<Section span="sheet" />)
  const pitch = () =>
    Array.from(document.querySelectorAll('.stage-hit'), (hit) => hit.getAttribute('height'))
  const flights = pitch()
  fireEvent.click(screen.getByRole('radio', { name: 'Firsts' }))
  expect(pitch()).toEqual(flights)
  expect(Number(flights[0])).toBeGreaterThan(24)
  const chart = screen.getByRole('group', { name: 'First reached' })
  expect(parseFloat(chart.style.height) + 24).toBeLessThanOrEqual(176)
})

it('reserves no more room for the clock shift chart than the chart itself takes', () => {
  admit()
  render(<Section span="full" />)
  openDetails()
  fireEvent.click(screen.getByRole('button', { name: 'Clock shift by year' }))
  const chart = screen.getByRole('group', { name: 'Clock change per year · hours' })
  const floor = (chart.closest('.kc')?.parentElement as HTMLElement).style.minHeight
  expect(parseFloat(floor)).toBeLessThanOrEqual(parseFloat(chart.style.height))
})

it('keeps a flown continent with an unknown first year distinct from an unflown continent', () => {
  const continents = context.current.scope!.continents
  if (continents.status !== 'ready') throw new Error('Board must satisfy Continents minimum')
  continents.value.rows = continents.value.rows.map((item) =>
    item.id === 'asia' ? { ...item, firstYear: null } : item,
  )
  const view = render(<Section span="full" />)
  fireEvent.click(screen.getByRole('radio', { name: 'Firsts' }))
  const asia = row(/^Asia, first flight undated$/)
  expect(view.container.querySelector('[data-kc-key="asia"] .stage-value')).toHaveTextContent('—')
  fireEvent.click(asia)
  expect(hero(view)).toHaveTextContent('36')
  expect(view.container.querySelector('.ov3-card-caption')).toHaveTextContent(
    'Asia · first flight undated',
  )
})

it('Firsts draws a labelled year axis and starts each bar at its first year', () => {
  const view = render(<Section span="full" />)
  expect(ticks(view)).toEqual([])
  expect(view.container.querySelector('.kc-svg desc')).toBeNull()
  fireEvent.click(screen.getByRole('radio', { name: 'Firsts' }))
  expect(ticks(view)).toEqual(['2014', String(thisYear)])
  expect(view.container.querySelector('.kc-svg desc')).toHaveTextContent(String(thisYear))
  const offset = (id: string) =>
    Number(
      /translateX\(([\d.]+)px\)/.exec(
        view.container.querySelector<SVGGElement>(`[data-kc-key="${id}"] .stage-bar`)!.style
          .transform,
      )?.[1],
    )
  expect(offset('asia')).toBe(0)
  expect(offset('oceania')).toBeGreaterThan(offset('asia'))
  fireEvent.click(screen.getByRole('radio', { name: 'Flights' }))
  expect(ticks(view)).toEqual([])
  expect(offset('oceania')).toBe(0)
})

it('one first year gives one tick', () => {
  const continents = context.current.scope!.continents
  if (continents.status !== 'ready') throw new Error('Board must satisfy Continents minimum')
  continents.value.rows = continents.value.rows.map((item) =>
    item.flights > 0 ? { ...item, firstYear: thisYear } : item,
  )
  const view = render(<Section span="full" />)
  fireEvent.click(screen.getByRole('radio', { name: 'Firsts' }))
  expect(ticks(view)).toEqual([String(thisYear)])
})

it('Firsts without a dated first year keeps the stubs and draws no axis', () => {
  const continents = context.current.scope!.continents
  if (continents.status !== 'ready') throw new Error('Board must satisfy Continents minimum')
  continents.value.rows = continents.value.rows.map((item) => ({ ...item, firstYear: null }))
  const view = render(<Section span="full" />)
  fireEvent.click(screen.getByRole('radio', { name: 'Firsts' }))
  expect(ticks(view)).toEqual([])
  expect(view.container.querySelector('[data-kc-key="asia"] .stage-value')).toHaveTextContent('—')
})

it('picking the picked continent again, or Escape inside the card, returns to the headline', () => {
  const view = render(<Section span="full" />)
  const asia = row(/^Asia, 36\u00a0flights/)
  fireEvent.click(asia)
  expect(unit(view)).toHaveTextContent('flights')
  fireEvent.click(asia)
  expect(unit(view)).toHaveTextContent('of 7 continents')
  expect(caption(view)).toHaveTextContent('Europe most · Oceania since 2023')
  fireEvent.click(asia)
  expect(caption(view)).toHaveTextContent('Asia · first reached in 2014')
  fireEvent.keyDown(asia, { key: 'Escape' })
  expect(unit(view)).toHaveTextContent('of 7 continents')
  expect(caption(view)).toHaveTextContent('Europe most · Oceania since 2023')
})

it('previews a row only where the tooltip adds to it: never in Flights, always in Firsts', () => {
  render(<Section span="full" />)
  fireEvent.focus(row(/^Asia, 36\u00a0flights/))
  expect(screen.queryByRole('tooltip')).toBeNull()
  fireEvent.click(screen.getByRole('radio', { name: 'Firsts' }))
  fireEvent.focus(row(/^Asia, 2014$/))
  expect(screen.getByRole('tooltip', { name: 'Asia, 2014' })).toBeInTheDocument()
})

it('names the time-zone counter in plain words and keeps a crossing route in one piece', () => {
  const crossings = context.current.scope!.crossings
  if (crossings.status !== 'ready') throw new Error('Board must satisfy Crossings minimum')
  const last = crossings.value.lastEquator
  if (!last) throw new Error('Board must cross the equator')
  const view = render(<Section span="full" />)
  openDetails()
  expect(screen.getByText('Time zones at your airports')).toBeInTheDocument()
  expect(screen.queryByText(/UTC offsets/)).toBeNull()
  const equator = Array.from(view.container.querySelectorAll('.ov3-card-columns dt')).find((dt) =>
    dt.textContent?.startsWith('Equator crossings'),
  )
  expect(equator?.textContent).toBe(
    `Equator crossings · last ${last.origin}\u00a0→\u00a0${last.destination}`,
  )
})
