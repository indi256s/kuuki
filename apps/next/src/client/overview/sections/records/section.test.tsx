// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import { Section } from './section'

const context = vi.hoisted(() => ({
  openFlight: vi.fn(),
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))
vi.mock('../../store/open-flight', () => ({ useOpenFlight: () => context.openFlight }))

const payload = fixture as OverviewPayload
const admit = (filter: OverviewFilter = {}, locale: 'en' | 'ru' = 'en') => {
  const actions = { add: vi.fn(), clear: vi.fn(), setPeriod: vi.fn() }
  context.current = {
    payload,
    scope: computeOverview(payload, filter),
    all: computeOverview(payload, {}),
    filter,
    locale,
    aggregate: false,
    ownerKey: 'owner',
    actions,
    bus: { setFocusRoute: vi.fn() },
    isCurrent: () => true,
  } as unknown as typeof context.current
  return actions
}
const row = (route: string) => screen.getByRole('button', { name: new RegExp(`^${route},`) })
const pick = (route: string) => fireEvent.click(row(route))
const caption = (container: HTMLElement) => container.querySelector('.ov3-card-caption')!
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
const unbound = (root: Element) => {
  const lines = ['']
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) lines[lines.length - 1] += node.nodeValue
    if (!(node instanceof Element) || node.matches('svg, .sr-only')) return
    const block = BLOCKS.has(node.tagName)
    if (block) lines.push('')
    node.childNodes.forEach(walk)
    if (block) lines.push('')
  }
  walk(root)
  return lines.filter((line) => /\d [\p{L}]/u.test(line))
}

afterEach(() => vi.useRealTimers())

it('a pick moves the hero to that route and does not filter', () => {
  const actions = admit()
  const { container } = render(<Section span="full" />)
  const value = () => container.querySelector('.ov3-card-value-text')
  expect(value()).toHaveTextContent('14,535')
  expect(screen.queryByRole('button', { name: /^Only/ })).toBeNull()
  pick('DOH ↔ NRT')
  expect(value()).toHaveTextContent('8,207')
  expect(caption(container)).toHaveTextContent('2nd longest · DOH ↔ NRT · 3 flights')
  expect(actions.add).not.toHaveBeenCalled()
})

it('"Only …" filters by the undirected route of the picked record', () => {
  const actions = admit()
  render(<Section span="full" />)
  pick('DOH ↔ NRT')
  fireEvent.click(screen.getByRole('button', { name: 'Only DOH ↔ NRT' }))
  expect(actions.add).toHaveBeenCalledWith('routes', 'DOH-NRT')
})

it('lists a pair flown both ways once, so a fifth route moves up', () => {
  admit()
  render(<Section span="full" />)
  const rows = within(screen.getByRole('group', { name: 'Longest routes · km' })).getAllByRole(
    'button',
  )
  expect(rows).toHaveLength(5)
  expect(screen.queryByRole('button', { name: /^NRT/ })).toBeNull()
  expect(rows[4]).toHaveAccessibleName(/^DOH ↔ MLE, 3,236 km/)
})

it('the headline keeps the direction of the longest flight itself', () => {
  admit()
  const board = render(<Section span="full" />)
  expect(caption(board.container)).toHaveTextContent(
    'Longest flight · DOH → AKL · 36% of the equator',
  )
  board.unmount()
  admit({ routes: ['DOH-NRT'] })
  const { container } = render(<Section span="full" />)
  expect(caption(container)).toHaveTextContent('Longest flight · NRT → DOH · 20% of the equator')
})

it('never lets a hero caption break between a code and its arrow', () => {
  admit()
  const { container } = render(<Section span="full" />)
  expect(caption(container).textContent).toContain('DOH\u00a0→\u00a0AKL')
  pick('DOH ↔ NRT')
  expect(caption(container).textContent).toContain('DOH\u00a0↔\u00a0NRT')
})

it.each(['en', 'ru'] as const)(
  'never lets a %s record route break between its codes, only after the arrow, and sizes the lead route by its length',
  (locale) => {
    admit({}, locale)
    const { container } = render(<Section span="full" />)
    const routes = [...container.querySelectorAll<HTMLElement>('.ov3-record-route')]
    expect(routes.map((route) => route.textContent)).toEqual(['TBS\u00a0→ KUT', 'DOH\u00a0→ AKL'])
    const lead = container.querySelector<HTMLElement>('.ov3-record-lead .ov3-record-route')!
    expect(lead.style.getPropertyValue('--route-ch')).toBe('9')
  },
)

it('a focused row still previews its flight count, which the row does not print', () => {
  admit()
  render(<Section span="full" />)
  fireEvent.focus(row('DOH ↔ NRT'))
  expect(screen.getByRole('tooltip')).toHaveTextContent('DOH ↔ NRT, 8,207 km, 3 flights')
})

it('Escape closes a row preview first and returns to the longest flight second', () => {
  admit()
  const { container } = render(<Section span="full" />)
  pick('DOH ↔ NRT')
  fireEvent.focus(row('DOH ↔ NRT'))
  expect(screen.getByRole('tooltip')).toBeInTheDocument()
  fireEvent.keyDown(row('DOH ↔ NRT'), { key: 'Escape' })
  expect(screen.queryByRole('tooltip')).toBeNull()
  expect(caption(container)).toHaveTextContent('2nd longest · DOH ↔ NRT')
  fireEvent.keyDown(row('DOH ↔ NRT'), { key: 'Escape' })
  expect(caption(container)).toHaveTextContent('Longest flight · DOH → AKL')
  expect(screen.queryByRole('button', { name: /^Only/ })).toBeNull()
  expect(row('AKL ↔ DOH')).toHaveAttribute('aria-current', 'true')
})

it('re-pins the map on a pick: the old pins sink, the route swaps, the new pins rise', () => {
  vi.useFakeTimers()
  admit()
  const { container } = render(<Section span="full" />)
  const codes = () =>
    Array.from(container.querySelectorAll('.iso-map-pick [data-part="pin"] text')).map(
      (text) => text.textContent,
    )
  const host = () => container.querySelector('.iso-map-host')
  expect(codes()).toEqual(['DOH', 'AKL'])
  expect(host()).not.toHaveAttribute('data-pins')
  pick('DOH ↔ NRT')
  expect(host()).toHaveAttribute('data-pins', 'down')
  expect(codes()).toEqual(['DOH', 'AKL'])
  pick('JFK ↔ LHR')
  act(() => void vi.advanceTimersByTime(120))
  expect(codes()).toEqual(['JFK', 'LHR'])
  expect(host()).not.toHaveAttribute('data-pins')
})

it('below the gate under a filter, the card says so and offers to clear it', () => {
  const actions = admit({ airlines: ['ZZ'] })
  render(<Section span="full" />)
  expect(screen.getByRole('heading', { name: 'Records' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(actions.clear).toHaveBeenCalled()
})

it('keeps sparse filtered facts with lifetime evidence and opens the witness explicitly', () => {
  const actions = admit({ routes: ['KUT-TBS'] })
  context.openFlight.mockClear()
  const { container } = render(<Section span="full" />)
  expect(screen.getAllByText('Shortest flight').length).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('button', { name: 'Shortest flight and busiest year' }))
  expect(screen.getByText('No distance range in this selection.')).toBeInTheDocument()
  expect(container.querySelector('.ov3-record-months')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'About this flight' }))
  expect(screen.getAllByText(/Whole journal: 187–14,535 km/).length).toBeGreaterThan(0)
  expect(actions.add).not.toHaveBeenCalled()
  const shortest = container.querySelector(
    '.ov3-record-small-grid .ov3-record-inset',
  ) as HTMLElement
  fireEvent.click(within(shortest).getByRole('button', { name: 'Open flight ↗' }))
  expect(context.openFlight).toHaveBeenCalledWith(17)
  expect(actions.add).not.toHaveBeenCalled()
})

it.each([
  ['en', false],
  ['ru', false],
  ['en', true],
  ['ru', true],
] as const)(
  'binds every %s count, measure and date to its noun or unit, so no line ends on a bare number (filtered: %s)',
  (locale, filtered) => {
    admit(filtered ? { routes: ['KUT-TBS'] } : {}, locale)
    const { container } = render(<Section span="full" />)
    fireEvent.click(container.querySelector('.ov3-card-details .ui-disclosure-trigger')!)
    for (const trigger of container.querySelectorAll(
      '.ui-disclosure-trigger[aria-expanded="false"]',
    ))
      fireEvent.click(trigger)
    expect(unbound(container)).toEqual([])
    expect(container.textContent).toMatch(/\d\u00a0(km|км)/)
  },
)

it('retains year and duration evidence when no selected flight has known distance', () => {
  admit()
  const unknownDistance = {
    ...payload,
    rows: payload.rows.map((row) => ({ ...row, distanceKm: null })),
  }
  context.current = {
    ...context.current,
    payload: unknownDistance,
    scope: computeOverview(unknownDistance, {}),
  }
  render(<Section span="full" />)
  expect(screen.getByText('Distance unknown')).toBeInTheDocument()
  expect(screen.getAllByText('Busiest year').length).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('button', { name: 'Shortest flight and busiest year' }))
  fireEvent.click(screen.getByRole('button', { name: 'Time in the air' }))
  expect(screen.getByText('Longest time in the air')).toBeInTheDocument()
  expect(screen.getByText('Shortest time in the air')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull()
  const insets = ['Longest time in the air', 'Shortest time in the air'].map((label) =>
    screen.getByText(label).closest('.ov3-record-inset'),
  )
  expect(insets[0]?.parentElement).toBe(insets[1]?.parentElement)
  expect(insets[0]?.parentElement).toHaveClass('ov3-record-small-grid')
  for (const inset of insets)
    expect(inset?.querySelector('.ov3-record-route')?.textContent).toMatch(
      /^[A-Z]{3}\u00a0→ [A-Z]{3}$/,
    )
})

it('names each record disclosure for what it opens', () => {
  admit()
  const scope = computeOverview(payload, {})
  if (scope.records.status !== 'ready' || !scope.records.value.busiestYear)
    throw new Error('Board must have a busiest year')
  render(<Section span="full" />)
  fireEvent.click(screen.getByRole('button', { name: 'Shortest flight and busiest year' }))
  for (const name of [
    'About this flight',
    `About ${scope.records.value.busiestYear.year}`,
    'About the longest flight',
  ])
    expect(screen.getByRole('button', { name })).toHaveAttribute('aria-expanded', 'false')
})

it('capitalises a Russian month that stands alone or opens a sentence, not one inside a phrase', () => {
  admit({}, 'ru')
  const { container } = render(<Section span="full" />)
  fireEvent.click(screen.getByRole('button', { name: 'Короткий перелёт, активный год' }))
  const ends = container.querySelectorAll('.ov3-record-months + .ov3-record-range-labels span')
  expect(Array.from(ends, (end) => end.textContent)).toEqual(['Январь', 'Декабрь'])
  expect(screen.getByText('Пик: сентябрь, 4 перелёта')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'О 2019\u00a0годе' }))
  expect(screen.getByText(/^Сентябрь:/).textContent).toBe(
    'Сентябрь: 4\u00a0из\u00a014\u00a0перелётов за 2019\u00a0год.',
  )
  expect(
    within(screen.getByRole('table', { name: 'Перелёты по месяцам' })).getByRole('cell', {
      name: 'Сентябрь',
    }),
  ).toBeInTheDocument()
})
