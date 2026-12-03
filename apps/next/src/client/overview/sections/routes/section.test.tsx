// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import { routeArrow } from '@kuuki/shared/overview/filter'
import type { OverviewFilter, OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import { Section } from './section'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))

const board = fixture as OverviewPayload
const heavy: OverviewPayload = {
  ...board,
  rows: board.rows.map((row) =>
    row.origin === 'DOH' && row.destination === 'AKL' && row.distanceKm !== null
      ? { ...row, weight: 1516, distanceKm: row.distanceKm * 1516 }
      : row,
  ),
}

function setup(
  filter: OverviewFilter = {},
  payload: OverviewPayload = board,
  locale: 'en' | 'ru' = 'en',
) {
  const scope = computeOverview(payload, filter),
    actions = { add: vi.fn(), clear: vi.fn(), setPeriod: vi.fn() }
  context.current = {
    scope,
    all: computeOverview(payload, {}),
    filter,
    payload,
    locale,
    isCurrent: () => true,
    actions,
  } as unknown as typeof context.current
  return { scope, actions }
}
const row = (key: string) =>
  screen.getByRole('button', { name: new RegExp(`^${routeArrow(key)},`) })
const only = (key: string) => screen.getByRole('button', { name: `Only ${routeArrow(key)}` })
const headline = (container: HTMLElement) => ({
  value: container.querySelector('.ov3-card-value .ui-slot-text-value')?.textContent,
  unit: container.querySelector('.ov3-card-unit')?.textContent,
})

it('a pick changes the hero to that route and does not filter', () => {
  const { scope, actions } = setup()
  if (scope.routes.status !== 'ready') throw new Error('Board must satisfy Routes minimum')
  const [first, second, third] = scope.rankings.routes
  const { container } = render(<Section span="full" />)
  const hero = container.querySelector('.ov3-card-value')!
  expect(hero).toHaveTextContent(String(scope.routes.value.distinct))
  expect(hero).toHaveTextContent('routes')
  expect(screen.queryByRole('button', { name: /^Only / })).toBeNull()
  expect(container.querySelector('.ov3-passes')).not.toHaveAttribute('data-deal')
  fireEvent.click(row(second.key))
  expect(hero).toHaveTextContent(String(second.count))
  expect(container.querySelector('.ov3-passes')).toHaveAttribute('data-deal', '1')
  expect(hero).toHaveTextContent(/flights?$/)
  expect(actions.add).not.toHaveBeenCalled()
  expect(actions.setPeriod).not.toHaveBeenCalled()
  const pass = container.querySelector('.ov3-passes')!
  fireEvent.click(row(third.key))
  expect(pass).toHaveAttribute('data-deal', '1')
  fireEvent(pass, new Event('webkitAnimationEnd', { bubbles: true }))
  fireEvent.click(row(first.key))
  expect(pass).toHaveAttribute('data-deal', '2')
})

it('"Only …" adds the picked route to the routes facet', () => {
  const { scope, actions } = setup()
  const [, second] = scope.rankings.routes
  render(<Section span="full" />)
  fireEvent.click(row(second.key))
  fireEvent.click(only(second.key))
  expect(actions.add).toHaveBeenCalledExactlyOnceWith('routes', second.key)
})

it('picking the picked row again returns to the headline', () => {
  const { scope } = setup()
  if (scope.routes.status !== 'ready') throw new Error('Board must satisfy Routes minimum')
  const [first, second] = scope.rankings.routes
  const { container } = render(<Section span="full" />)
  const summary = { value: String(scope.routes.value.distinct), unit: 'routes' }
  expect(headline(container)).toEqual(summary)
  fireEvent.click(row(second.key))
  expect(headline(container)).toEqual({ value: String(second.count), unit: 'flights' })
  expect(row(second.key)).toHaveAttribute('aria-current', 'true')
  expect(only(second.key)).toBeInTheDocument()
  fireEvent.click(row(second.key))
  expect(headline(container)).toEqual(summary)
  expect(row(first.key)).toHaveAttribute('aria-current', 'true')
  expect(row(second.key)).not.toHaveAttribute('aria-current')
  expect(screen.queryByRole('button', { name: /^Only / })).toBeNull()
})

it('a row that already prints its route and count shows no preview, and still opens its actions', () => {
  const { scope } = setup()
  const [, second] = scope.rankings.routes
  render(<Section span="full" />)
  fireEvent.focus(row(second.key))
  expect(screen.queryByRole('tooltip')).toBeNull()
  fireEvent.contextMenu(row(second.key))
  expect(screen.getByRole('dialog')).toHaveTextContent('Add filter')
})

it('Escape on a picked row returns to the headline in one press', () => {
  const { scope } = setup()
  if (scope.routes.status !== 'ready') throw new Error('Board must satisfy Routes minimum')
  const [first, second] = scope.rankings.routes
  const { container } = render(<Section span="full" />)
  fireEvent.click(row(second.key))
  fireEvent.focus(row(second.key))
  fireEvent.keyDown(row(second.key), { key: 'Escape' })
  expect(headline(container)).toEqual({
    value: String(scope.routes.value.distinct),
    unit: 'routes',
  })
  expect(row(first.key)).toHaveAttribute('aria-current', 'true')
  expect(screen.queryByRole('button', { name: /^Only / })).toBeNull()
})

it('Escape on "Only …" returns to the headline and hands focus to the top row', async () => {
  const { scope } = setup()
  const [first, second] = scope.rankings.routes
  render(<Section span="full" />)
  fireEvent.click(row(second.key))
  only(second.key).focus()
  fireEvent.keyDown(only(second.key), { key: 'Escape' })
  expect(screen.queryByRole('button', { name: /^Only / })).toBeNull()
  await waitFor(() => expect(row(first.key)).toHaveFocus())
})

it('groups a count of a thousand or more the way the hero caption does', () => {
  setup({}, heavy)
  const english = render(<Section span="full" />)
  expect(english.container.querySelector('.stage-value')?.textContent).toBe('1,516')
  expect(english.container.querySelector('.ov3-card-caption')).toHaveTextContent('×1,516')
  english.unmount()
  setup({}, heavy, 'ru')
  const { container } = render(<Section span="full" />)
  expect(container.querySelector('.stage-value')?.textContent).toMatch(/^1\s516$/)
  expect(container.querySelector('.ov3-card-caption')?.textContent).toMatch(/×1\s516$/)
})

it('groups the per-year labels in Details the same way', () => {
  const labels = (container: HTMLElement, details: string, years: string) => {
    fireEvent.click(screen.getByRole('button', { name: details }))
    fireEvent.click(screen.getByRole('button', { name: years }))
    return Array.from(
      container.querySelectorAll('.ov3-routes-years svg text'),
      (text) => text.textContent ?? '',
    )
  }
  setup({}, heavy)
  const english = render(<Section span="full" />)
  const en = labels(
    english.container,
    'Profile, home share, new routes',
    'Flights and new routes per year',
  )
  expect(en).toContain('1,524')
  expect(en).not.toContain('1524')
  english.unmount()
  setup({}, heavy, 'ru')
  const { container } = render(<Section span="full" />)
  const ru = labels(
    container,
    'Профиль, доля дома, новые маршруты',
    'Перелёты и новые маршруты по годам',
  )
  expect(ru.some((label) => /^1\s524$/.test(label))).toBe(true)
  expect(ru).not.toContain('1524')
})

it('fits the per-year bands to their column, and scrolls only when the labels would touch', () => {
  const column = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(655)
  const years = (payload: OverviewPayload) => {
    setup({}, payload)
    const view = render(<Section span="full" />)
    fireEvent.click(screen.getByRole('button', { name: 'Profile, home share, new routes' }))
    fireEvent.click(screen.getByRole('button', { name: 'Flights and new routes per year' }))
    const chart = screen.getByRole('group', { name: 'Flights and new routes per year' })
    const values = chart.querySelector('[data-kc-key]')!.querySelectorAll('text')
    expect(values).toHaveLength(2)
    const [flown, opened] = Array.from(values, (text) => Number(text.getAttribute('x')))
    const result = {
      width: parseFloat(chart.style.width),
      scrolls: chart.closest('.kc')!.hasAttribute('data-scroll'),
      pair: opened - flown,
    }
    view.unmount()
    return result
  }
  const twoDigits = years(board)
  expect(twoDigits.width).toBe(655)
  expect(twoDigits.scrolls).toBe(false)
  const thousands = years(heavy)
  expect(thousands.scrolls).toBe(true)
  expect(thousands.pair).toBeGreaterThanOrEqual('1,524'.length * 7.28)
  column.mockRestore()
})

it('keeps a route and its count in one piece wherever the text can wrap', () => {
  setup({}, heavy)
  const { container } = render(<Section span="full" />)
  expect(container.querySelector('.ov3-card-caption')?.textContent).toContain(
    'AKL ↔ DOH\u00a0×1,516',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Profile, home share, new routes' }))
  expect(container.querySelector('.ov3-card-coverage')?.textContent).toBe(
    'Commuter — AKL\u00a0↔\u00a0DOH on repeat',
  )
})

it('names its Details for what opens', () => {
  setup()
  const english = render(<Section span="full" />)
  fireEvent.click(screen.getByRole('button', { name: 'Profile, home share, new routes' }))
  expect(screen.getByText('Profile')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Flights and new routes per year' })).toHaveAttribute(
    'aria-expanded',
    'false',
  )
  english.unmount()
  setup({}, board, 'ru')
  render(<Section span="full" />)
  expect(
    screen.getByRole('button', { name: 'Профиль, доля дома, новые маршруты' }),
  ).toBeInTheDocument()
})

it('under a filter that leaves too few flights it shows the empty state, and the action clears the filter', () => {
  const all = computeOverview(board, {})
  const rare = all.rankings.routes.at(-1)!.key
  const { actions } = setup({ routes: [rare] })
  render(<Section span="full" />)
  expect(screen.getByText('Too few flights for routes')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(actions.clear).toHaveBeenCalledOnce()
})
