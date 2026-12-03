// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MAKER_SLOTS } from '@kuuki/data/aircraft-makers'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import { Section } from './section'
import { Tile } from './tile'

const stage = () => within(document.querySelector('.ov3-card-chart') as HTMLElement)
const top = () => within(document.querySelector('.ov3-card-top') as HTMLElement)

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))

const payload = fixture as OverviewPayload
const add = vi.fn(),
  clear = vi.fn()
const admit = (filter: OverviewFilter = {}, source: OverviewPayload = payload) => {
  context.current = {
    payload: source,
    scope: computeOverview(source, filter),
    all: computeOverview(source, {}),
    filter,
    locale: 'en',
    aggregate: false,
    ownerKey: 'owner',
    actions: { add, clear },
    isCurrent: () => true,
  } as unknown as typeof context.current
}
const russian = () => {
  context.current = { ...context.current, locale: 'ru' }
}
const openDetails = (name = 'Distance, time and all types') =>
  fireEvent.click(screen.getByRole('button', { name }))
const coverage = () => document.querySelector('.ov3-card-coverage')
const BLOCKS = new Set([
  'DIV',
  'P',
  'DL',
  'DT',
  'DD',
  'TABLE',
  'CAPTION',
  'TR',
  'TD',
  'TH',
  'BUTTON',
])
const chartCaption = () => document.querySelector('.ov3-card-chart-caption-text')
const hero = (view: { container: HTMLElement }) => ({
  value: view.container.querySelector('.ov3-card-value-text'),
  unit: view.container.querySelector('.ov3-card-unit'),
  caption: view.container.querySelector('.ov3-card-caption'),
})
const row = (name: string) => stage().getByRole('button', { name: new RegExp(`^${name},`) })

beforeEach(() => {
  add.mockClear()
  clear.mockClear()
  admit()
})
afterEach(cleanup)

it("a pick moves the hero and lights that maker's hangar, and does not filter", () => {
  const view = render(<Section span="full" />)
  expect(hero(view).value).toHaveTextContent('55%')
  expect(hero(view).unit).toHaveTextContent('Airbus')
  const unknown = within(screen.getAllByRole('table')[0]).getByRole('row', { name: 'Unknown 5 7%' })
  expect(unknown).toBeInTheDocument()
  expect(top().queryByRole('button', { name: /^Only/ })).toBeNull()
  const opacity = (key: string, part: 'lit' | 'unlit') =>
    (view.container.querySelector(`[data-part="shed-${key}-${part}"]`) as SVGElement).style.opacity
  expect(opacity('airbus', 'lit')).toContain('var(--lit-airbus, 1)')
  fireEvent.click(row('Boeing'))
  expect(hero(view).value).toHaveTextContent('30%')
  expect(hero(view).unit).toHaveTextContent('Boeing')
  expect(opacity('boeing', 'lit')).toContain('var(--lit-boeing, 1)')
  expect(opacity('airbus', 'lit')).toContain('var(--lit-airbus, 0)')
  expect(add).not.toHaveBeenCalled()
})

it('"Only …" applies the makers facet in Makers and the aircraft facet in Fleet', () => {
  render(<Section span="full" />)
  fireEvent.click(row('Boeing'))
  fireEvent.click(top().getByRole('button', { name: 'Only Boeing' }))
  expect(add).toHaveBeenLastCalledWith('makers', 'boeing')
  fireEvent.click(stage().getByRole('radio', { name: 'Fleet' }))
  fireEvent.click(row('B738'))
  fireEvent.click(top().getByRole('button', { name: 'Only B738' }))
  expect(add).toHaveBeenLastCalledWith('aircraft', 'B738')
})

it('Fleet shows five types and changes the airplane to the picked type', () => {
  const view = render(<Section span="full" />)
  fireEvent.click(stage().getByRole('radio', { name: 'Fleet' }))
  expect(stage().getAllByRole('button', { name: /, \d+\u00a0flights$/ })).toHaveLength(5)
  expect(hero(view).unit).toHaveTextContent('× A320')
  const airplane = () => view.container.querySelector('.ov3-card-figure svg')?.innerHTML
  const first = airplane()
  fireEvent.click(row('B738'))
  expect(hero(view).value).toHaveTextContent('16')
  expect(airplane()).not.toBe(first)
  expect(view.container.querySelector('.iso-hangars')).toBeNull()
})

it('shows time in the air for the picked maker and type, including estimated durations', () => {
  render(<Section span="full" />)
  openDetails()
  const time = () => document.querySelector('.ov3-card-columns')?.textContent ?? ''
  fireEvent.click(row('Embraer'))
  expect(time()).toContain('5\u00a0h 55\u00a0min')
  fireEvent.click(stage().getByRole('radio', { name: 'Fleet' }))
  expect(time()).toContain('68\u00a0h 59\u00a0min')
})

it('hides "Only …" once the picked value is applied', () => {
  admit({ makers: ['boeing'] })
  render(<Section span="full" />)
  fireEvent.click(row('Boeing'))
  expect(top().queryByRole('button', { name: 'Only Boeing' })).toBeNull()
})

it('below the gate under a filter, the card says so and offers to clear it', () => {
  admit({ airlines: ['ZZ'] })
  render(<Section span="full" />)
  expect(screen.getByText('Too few flights with aircraft')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(clear).toHaveBeenCalled()
})

it('the tile shows the headline share and maker', () => {
  render(<Tile />)
  expect(screen.getByText('55% Airbus')).toBeInTheDocument()
})

it('the tile names the base of its share and how many flights have an unknown maker', () => {
  const view = render(<Tile />)
  expect(screen.getByText('Share of all 69 flights, 5 with an unknown maker')).toBeInTheDocument()
  expect(screen.queryByText(/^Based on/)).toBeNull()
  russian()
  view.rerender(<Tile />)
  expect(
    screen.getByText('Доля от всех 69 перелётов, из них 5 с неизвестным производителем'),
  ).toBeInTheDocument()
})

it('the tile says "in this selection" once a filter narrows the base', () => {
  admit({ period: { years: [2025] } })
  const view = render(<Tile />)
  expect(
    screen.getByText('Share of all 12 flights in this selection, 1 with an unknown maker'),
  ).toBeInTheDocument()
  russian()
  view.rerender(<Tile />)
  expect(
    screen.getByText('Доля от всех 12 перелётов в выборке, из них 1 с неизвестным производителем'),
  ).toBeInTheDocument()
})

it('the tile carries no base line when every maker is known', () => {
  const typed = structuredClone(payload)
  typed.rows = typed.rows.map((item) =>
    item.aircraft === null ? { ...item, aircraft: 'A320' } : item,
  )
  admit({}, typed)
  const view = render(<Tile />)
  expect(screen.getByText(/% Airbus$/)).toBeInTheDocument()
  expect(view.container.querySelector('.ov3-sample')).toBeNull()
})

it('Details state the base of the shares on screen: every flight for Makers, typed flights for Fleet', () => {
  render(<Section span="full" />)
  openDetails()
  expect(coverage()).toHaveTextContent('Share of all 69 flights, 5 with an unknown maker')
  fireEvent.click(stage().getByRole('radio', { name: 'Fleet' }))
  expect(coverage()).toHaveTextContent('Based on 64 of 69 flights with an aircraft')
})

it('names the Details by what opens', () => {
  const view = render(<Section span="full" />)
  expect(screen.getByRole('button', { name: 'Distance, time and all types' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  russian()
  view.rerender(<Section span="full" />)
  expect(screen.getByRole('button', { name: 'Расстояние, время и все типы' })).toBeInTheDocument()
})

it('a share caption and the Makers chart title name the filtered base', () => {
  const view = render(<Section span="full" />)
  expect(chartCaption()).toHaveTextContent(/^All flights by maker$/)
  fireEvent.click(row('Unknown'))
  expect(hero(view).caption).toHaveTextContent(/^7% of all flights have an unknown maker$/)
  cleanup()

  admit({ period: { years: [2025] } })
  const scoped = render(<Section span="full" />)
  expect(chartCaption()).toHaveTextContent(/^All flights in this selection by maker$/)
  fireEvent.click(row('Unknown'))
  expect(hero(scoped).caption).toHaveTextContent(
    /^8% of all flights in this selection have an unknown maker$/,
  )
  russian()
  scoped.rerender(<Section span="full" />)
  expect(chartCaption()).toHaveTextContent(/^Все перелёты в выборке по производителям$/)
  expect(hero(scoped).caption).toHaveTextContent(
    /^8% всех перелётов в выборке с неизвестным производителем$/,
  )
})

it('the Makers headline names the most-flown type, and a pick drops it', () => {
  const view = render(<Section span="full" />)
  expect(hero(view).caption).toHaveTextContent(/^Most-flown type: A320 ×\d+ · Boeing 30%, /)
  expect(hero(view).caption?.textContent).toContain('Boeing\u00a030%')
  fireEvent.click(row('Boeing'))
  expect(hero(view).caption).not.toHaveTextContent('Most-flown type')
  fireEvent.click(row('Boeing'))
  russian()
  view.rerender(<Section span="full" />)
  expect(hero(view).caption).toHaveTextContent(/^Самый частый тип: A320 ×\d+ · Boeing 30%, /)
})

it('no top type, no prefix', () => {
  const scope = context.current.scope!
  if (scope.fleet.status !== 'ready') throw new Error('Fixture fleet must be ready')
  scope.fleet.value.topTypes = []
  const view = render(<Section span="full" />)
  expect(hero(view).caption).toHaveTextContent(/^Boeing 30%, /)
})

it('the Makers waffle says what one cell stands for', () => {
  const view = render(<Section span="full" />)
  const note = () => ({
    spoken: view.container.querySelector('.ov3-card-chart .kc-svg desc')?.textContent,
    shown: view.container.querySelector('.arc-waffle-note')?.textContent,
  })
  const en = '1 cell ≈ 1% of flights · exact counts in legend'
  expect(note()).toEqual({ spoken: en, shown: en })
  russian()
  view.rerender(<Section span="full" />)
  const ru = '1 ячейка ≈ 1% перелётов · точные числа в легенде'
  expect(note()).toEqual({ spoken: ru, shown: ru })
})

it('picking the picked maker again, or Escape inside the card, returns to the headline', () => {
  const view = render(<Section span="full" />)
  fireEvent.click(row('Boeing'))
  expect(hero(view).unit).toHaveTextContent('Boeing')
  fireEvent.click(row('Boeing'))
  expect(hero(view).unit).toHaveTextContent('Airbus')
  fireEvent.click(row('Boeing'))
  expect(top().getByRole('button', { name: 'Only Boeing' })).toBeInTheDocument()
  fireEvent.keyDown(row('Boeing'), { key: 'Escape' })
  expect(hero(view).unit).toHaveTextContent('Airbus')
  expect(top().queryByRole('button', { name: /^Only/ })).toBeNull()
})

it('a row that already prints its name and count opens no preview', () => {
  render(<Section span="full" />)
  fireEvent.click(stage().getByRole('radio', { name: 'Fleet' }))
  fireEvent.focus(row('B738'))
  expect(screen.queryByRole('tooltip')).toBeNull()
  fireEvent.contextMenu(row('B738'))
  expect(screen.getByRole('dialog', { name: /^B738, / })).toBeInTheDocument()
})

it('keeps a sub-cell maker selectable with its exact count and the all-flight share', () => {
  const scope = context.current.scope!
  if (scope.makers.status !== 'ready') throw new Error('Fixture makers must be ready')
  scope.makers.value.rows = scope.makers.value.rows.map((row) => ({
    ...row,
    flights: row.key === 'airbus' ? 10000 : row.key === 'unknown' ? 1 : 0,
  }))
  render(<Section span="full" />)
  const unknown = row('Unknown')
  expect(unknown).toHaveAccessibleName('Unknown, <1% · 1\u00a0flight')
  fireEvent.click(unknown)
  expect(top().getByRole('button', { name: 'Only Unknown' })).toBeInTheDocument()
  expect(add).not.toHaveBeenCalled()
  expect(
    within(screen.getAllByRole('table')[0]).getByRole('row', { name: 'Unknown 1 <1%' }),
  ).toBeInTheDocument()
})

it('fits every maker in the sheet stage with rows that fill the plot and keeps their hit bands inside it', () => {
  render(<Section span="sheet" />)
  const marks = stage().getAllByRole('button', { name: /, .* · \d+\u00a0flights?$/ })
  expect(marks).toHaveLength(5)
  for (const mark of marks) expect(mark.querySelector('.stage-hit')).toHaveAttribute('height', '30')
  expect(marks[0].closest('svg')).toHaveStyle({ height: '150px' })
  expect(document.querySelector('.ov3-aircraft-sheet-rows')).toBeNull()
  expect(marks.every((mark) => !mark.querySelector('.stage-reach'))).toBe(true)
})

it('scrolls the sheet stage only when 24px maker rows cannot fit the plot', () => {
  const scope = context.current.scope!
  if (scope.makers.status !== 'ready') throw new Error('Fixture makers must be ready')
  scope.makers.value.rows = MAKER_SLOTS.map((key) => ({ key, flights: 10, km: 0, minutes: 0 }))
  const view = render(<Section span="sheet" />)
  const marks = stage().getAllByRole('button', { name: /, .* · 10\u00a0flights$/ })
  expect(marks).toHaveLength(MAKER_SLOTS.length)
  for (const mark of marks) expect(mark.querySelector('.stage-hit')).toHaveAttribute('height', '24')
  expect(marks[0].closest('.ov3-aircraft-sheet-rows')).not.toBeNull()
  fireEvent.click(row('Unknown'))
  expect(hero(view).unit).toHaveTextContent('unknown')
  expect(add).not.toHaveBeenCalled()
})

it.each(['en', 'ru'] as const)(
  'binds every %s count and measure to its noun or unit, in both views and on a picked row',
  (locale) => {
    if (locale === 'ru') russian()
    const view = render(<Section span="full" />)
    const unbound = () => {
      const lines = ['']
      const walk = (node: Node) => {
        if (node.nodeType === Node.TEXT_NODE) lines[lines.length - 1] += node.nodeValue
        if (!(node instanceof Element) || node.matches('svg, .sr-only')) return
        const block = BLOCKS.has(node.tagName)
        if (block) lines.push('')
        node.childNodes.forEach(walk)
        if (block) lines.push('')
      }
      walk(view.container)
      return lines.filter((line) => /\d [\p{L}]/u.test(line))
    }
    const bound = /\d\u00a0(flights?|перелёт)/
    openDetails(locale === 'en' ? 'Distance, time and all types' : 'Расстояние, время и все типы')
    for (const trigger of view.container.querySelectorAll(
      '.ui-disclosure-trigger[aria-expanded="false"]',
    ))
      fireEvent.click(trigger)
    expect(unbound()).toEqual([])
    expect(coverage()?.textContent).toMatch(bound)
    fireEvent.click(stage().getAllByRole('button')[1])
    expect(unbound()).toEqual([])
    expect(hero(view).caption?.textContent).toMatch(bound)
    fireEvent.click(screen.getByRole('radio', { name: locale === 'en' ? 'Fleet' : 'Парк' }))
    expect(unbound()).toEqual([])
    expect(coverage()?.textContent).toMatch(bound)
    fireEvent.click(stage().getAllByRole('button')[1])
    expect(unbound()).toEqual([])
  },
)
