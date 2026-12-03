// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import fixture from '../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import { DEFAULT_PREFS, type OverviewPrefs } from '@kuuki/shared/overview/prefs'
import type { Locale } from '../../../lib/format'
import { OverviewProvider, useOverview } from '../store/overview-context'
import type { FilterFacet } from './chip-label'
import { FilterPanel } from './filter-panel'

function ActiveFilter() {
  const { filter } = useOverview()
  return <output aria-label="Active filters">{JSON.stringify(filter)}</output>
}
const anchors: HTMLElement[] = []
function openPanel({
  facet,
  filter = {},
  locale = 'en',
}: { facet?: FilterFacet; filter?: OverviewPrefs['filter']; locale?: Locale } = {}) {
  const anchor = document.createElement('button')
  document.body.appendChild(anchor)
  anchors.push(anchor)
  return render(
    <OverviewProvider
      payload={fixture as OverviewPayload}
      prefs={{ ...structuredClone(DEFAULT_PREFS), filter }}
      ownerKey="owner"
      locale={locale}
      saver={async (prefs) => prefs}
      live={false}
    >
      <ActiveFilter />
      <FilterPanel anchor={anchor} initialFacet={facet} onClose={() => {}} />
    </OverviewProvider>,
  )
}
const phone = () =>
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === '(max-width: 700px)',
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })),
  )
afterEach(() => {
  cleanup()
  anchors.splice(0).forEach((anchor) => anchor.remove())
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it.each([{ isComposing: true }, { keyCode: 229 }])(
  'leaves filter navigation and selection to IME until deliberate Enter (%j)',
  (composition) => {
    const anchor = document.createElement('button')
    document.body.appendChild(anchor)
    try {
      render(
        <OverviewProvider
          payload={fixture as OverviewPayload}
          prefs={structuredClone(DEFAULT_PREFS)}
          ownerKey="owner"
          locale="en"
          saver={async (prefs) => prefs}
          live={false}
        >
          <FilterPanel anchor={anchor} onClose={() => {}} />
        </OverviewProvider>,
      )
      const input = screen.getByRole('combobox')
      const active = input.getAttribute('aria-activedescendant')!
      const option = document.getElementById(active)!
      expect(option).toHaveAttribute('aria-selected', 'false')
      for (const key of ['ArrowDown', 'ArrowUp', 'Enter']) {
        fireEvent.keyDown(input, { key, ...composition })
        expect(input).toHaveAttribute('aria-activedescendant', active)
        expect(option).toHaveAttribute('aria-selected', 'false')
      }
      fireEvent.keyDown(input, { key: 'Enter' })
      expect(option).toHaveAttribute('aria-selected', 'true')
    } finally {
      cleanup()
      anchor.remove()
    }
  },
)

it('keeps incomplete and reversed range drafts local, then applies and saves valid exact days once', async () => {
  const saver = vi.fn(async (prefs: OverviewPrefs) => prefs)
  const prefs: OverviewPrefs = {
    ...structuredClone(DEFAULT_PREFS),
    filter: { period: { years: [2025] }, airlines: ['TK'] },
  }
  const anchor = document.createElement('button')
  document.body.appendChild(anchor)
  try {
    render(
      <OverviewProvider
        payload={fixture as OverviewPayload}
        prefs={prefs}
        ownerKey="owner"
        locale="en"
        saver={saver}
        live={false}
      >
        <ActiveFilter />
        <FilterPanel anchor={anchor} initialFacet="period" onClose={() => {}} />
      </OverviewProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Custom range' }))
    const from = await screen.findByLabelText('From date'),
      to = screen.getByLabelText('To date')
    vi.useFakeTimers()
    fireEvent.change(from, { target: { value: '2024-03-01' } })
    fireEvent.click(screen.getByRole('button', { name: 'Apply range' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter both dates in chronological order.')
    await act(() => vi.advanceTimersByTimeAsync(800))
    expect(screen.getByLabelText('Active filters')).toHaveTextContent(JSON.stringify(prefs.filter))
    expect(saver).not.toHaveBeenCalled()
    fireEvent.change(to, { target: { value: '2024-02-29' } })
    fireEvent.click(screen.getByRole('button', { name: 'Apply range' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Enter both dates in chronological order.')
    await act(() => vi.advanceTimersByTimeAsync(800))
    expect(screen.getByLabelText('Active filters')).toHaveTextContent(JSON.stringify(prefs.filter))
    expect(saver).not.toHaveBeenCalled()
    fireEvent.change(to, { target: { value: '2024-03-02' } })
    expect(screen.queryByRole('alert')).toBeNull()
    expect(saver).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Apply range' }))
    const filter = { period: { from: '2024-03-01', to: '2024-03-02' }, airlines: ['TK'] }
    expect(screen.getByLabelText('Active filters')).toHaveTextContent(JSON.stringify(filter))
    await act(() => vi.advanceTimersByTimeAsync(800))
    expect(saver).toHaveBeenCalledTimes(1)
    expect(saver.mock.calls[0][0].filter).toEqual(filter)
    await act(() => vi.advanceTimersByTimeAsync(1600))
    expect(saver).toHaveBeenCalledTimes(1)
  } finally {
    cleanup()
    anchor.remove()
  }
})

it('opens for the period under its own title with focus on All time', async () => {
  openPanel({ facet: 'period' })
  const dialog = await screen.findByRole('dialog', { name: 'Period' })
  const allTime = within(dialog).getByRole('button', { name: 'All time' })
  expect(allTime).toHaveFocus()
  expect(allTime).toHaveAttribute('aria-current', 'true')
  expect(within(dialog).getByRole('combobox')).not.toHaveFocus()
  expect(within(dialog).queryByRole('checkbox', { name: 'All time' })).toBeNull()
})

it('clears the period from All time, which is current only while no period applies', async () => {
  openPanel({ facet: 'period', filter: { period: { years: [2020] } } })
  const dialog = await screen.findByRole('dialog', { name: 'Period' })
  const allTime = within(dialog).getByRole('button', { name: 'All time' })
  expect(allTime).not.toHaveAttribute('aria-current')
  expect(within(dialog).getByRole('checkbox', { name: /^2020/ })).toBeChecked()
  fireEvent.click(allTime)
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{}')
  expect(allTime).toHaveAttribute('aria-current', 'true')
  for (const year of within(dialog).getAllByRole('checkbox')) expect(year).not.toBeChecked()
  fireEvent.click(within(dialog).getByRole('checkbox', { name: /^2020/ }))
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{"period":{"years":[2020]}}')
  expect(allTime).not.toHaveAttribute('aria-current')
})

it('counts an empty year list as All time', async () => {
  openPanel({ facet: 'period', filter: { period: { years: [] } } })
  const dialog = await screen.findByRole('dialog', { name: 'Period' })
  expect(within(dialog).getByRole('button', { name: 'All time' })).toHaveAttribute(
    'aria-current',
    'true',
  )
})

it('leaves All time not current under a custom range and keeps the range open', async () => {
  openPanel({ facet: 'period', filter: { period: { from: '2020-01-01', to: '2020-03-31' } } })
  const dialog = await screen.findByRole('dialog', { name: 'Period' })
  expect(within(dialog).getByRole('button', { name: 'All time' })).not.toHaveAttribute(
    'aria-current',
  )
  expect(within(dialog).getByRole('button', { name: 'Custom range' })).toHaveAttribute(
    'aria-expanded',
    'true',
  )
  expect(await within(dialog).findByLabelText('From date')).toBeTruthy()
})

it('lands on All time when Clear range removes a saved range and its picker', async () => {
  const user = userEvent.setup()
  openPanel({ facet: 'period', filter: { period: { from: '2020-01-01', to: '2020-03-31' } } })
  const dialog = await screen.findByRole('dialog', { name: 'Period' })
  await user.click(await within(dialog).findByRole('button', { name: 'Clear range' }))
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{}')
  expect(within(dialog).queryByRole('button', { name: 'Clear range' })).toBeNull()
  expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'All time' }))
})

it('keeps focus on Clear range while the picker the visitor opened stays', async () => {
  const user = userEvent.setup()
  openPanel({ facet: 'period', filter: { period: { from: '2020-01-01', to: '2020-03-31' } } })
  const dialog = await screen.findByRole('dialog', { name: 'Period' })
  await user.click(within(dialog).getByRole('button', { name: 'Custom range' }))
  const clear = await within(dialog).findByRole('button', { name: 'Clear range' })
  await user.click(clear)
  expect(screen.getByLabelText('Active filters')).toHaveTextContent('{}')
  expect(document.activeElement).toBe(clear)
})

it('opens from Filter as Filters with the search focused', async () => {
  openPanel()
  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  expect(within(dialog).getByRole('combobox')).toHaveFocus()
})

it('starts a single facet on its first option', async () => {
  openPanel({ facet: 'airlines', filter: { airlines: ['TK'] } })
  const dialog = await screen.findByRole('dialog', { name: 'Airline' })
  expect(within(dialog).getAllByRole('checkbox')[0]).toHaveFocus()
})

it.each([undefined, 'period'] as const)(
  'keeps focus out of the search field on phones (%s)',
  async (facet) => {
    phone()
    openPanel({ facet })
    const dialog = await screen.findByRole('dialog', { name: facet ? 'Period' : 'Filters' })
    expect(dialog).toContainElement(document.activeElement as HTMLElement)
    expect(within(dialog).getByRole('combobox')).not.toHaveFocus()
  },
)

it('keeps focus in the panel through All filters, a facet row and the way back', async () => {
  const user = userEvent.setup()
  openPanel()
  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  const button = (name: string) => within(dialog).getByRole('button', { name })
  await user.click(button('All filters'))
  expect(button('Country')).toHaveFocus()
  await user.click(button('Airline'))
  expect(within(dialog).getAllByRole('checkbox')[0]).toHaveFocus()
  await user.click(button('All filters'))
  expect(button('Airline')).toHaveFocus()
  act(() => button('Family').focus())
  await user.keyboard('{Enter}')
  expect(within(dialog).getAllByRole('checkbox')[0]).toHaveFocus()
  act(() => button('All filters').focus())
  await user.keyboard('{Enter}')
  expect(button('Family')).toHaveFocus()
  await user.click(button('Period'))
  expect(button('All time')).toHaveFocus()
  await user.click(button('All filters'))
  expect(button('Period')).toHaveFocus()
})

it('returns from a search to the row of the facet the panel was opened for', async () => {
  const user = userEvent.setup()
  openPanel({ facet: 'airlines' })
  const dialog = await screen.findByRole('dialog', { name: 'Airline' })
  await user.type(within(dialog).getByRole('combobox'), 'a')
  await user.click(within(dialog).getByRole('button', { name: 'All filters' }))
  expect(within(dialog).getByRole('button', { name: 'Airline' })).toHaveFocus()
})

it('lands on the first row when the facet that was left has no row of its own', async () => {
  const user = userEvent.setup()
  openPanel({ facet: 'arrHours' })
  const dialog = await screen.findByRole('dialog', { name: 'Arrival hour' })
  expect(within(dialog).queryAllByRole('checkbox')).toHaveLength(0)
  await user.click(within(dialog).getByRole('button', { name: 'All filters' }))
  expect(within(dialog).queryByRole('button', { name: 'Arrival hour' })).toBeNull()
  expect(within(dialog).getByRole('button', { name: 'Country' })).toHaveFocus()
})

it('moves focus the same way in the phone sheet and never into the search field', async () => {
  phone()
  const user = userEvent.setup()
  openPanel()
  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  const button = (name: string) => within(dialog).getByRole('button', { name })
  await user.click(button('All filters'))
  expect(button('Country')).toHaveFocus()
  await user.click(button('Period'))
  expect(button('All time')).toHaveFocus()
  await user.click(button('All filters'))
  expect(button('Period')).toHaveFocus()
  expect(within(dialog).getByRole('combobox')).not.toHaveFocus()
})

it.each(['popover', 'phone sheet'])(
  'opens a facet chosen low in the list at the top of the %s',
  async (panel) => {
    const onPhone = panel === 'phone sheet'
    if (onPhone) phone()
    const user = userEvent.setup()
    openPanel()
    const dialog = await screen.findByRole('dialog', { name: 'Filters' })
    const scroller = onPhone ? dialog.querySelector<HTMLElement>('.ui-panel-body')! : dialog
    await user.click(within(dialog).getByRole('button', { name: 'All filters' }))
    scroller.scrollTop = 240
    await user.click(within(dialog).getByRole('button', { name: 'Airline' }))
    expect(scroller.scrollTop).toBe(0)
    expect(within(dialog).getAllByRole('checkbox')[0]).toHaveFocus()
  },
)

it('draws the chosen mark of a search result as the check icon', async () => {
  openPanel()
  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  const option = within(dialog).getAllByRole('option')[0]
  expect(option.querySelector('.ov-filter-check svg')).toBeNull()
  fireEvent.click(option)
  expect(option).toHaveAttribute('aria-selected', 'true')
  expect(option.querySelector('.ov-filter-check svg')).not.toBeNull()
  expect(option).not.toHaveTextContent('✓')
})

it('titles the period panel and All time in Russian', async () => {
  openPanel({ facet: 'period', locale: 'ru' })
  const dialog = await screen.findByRole('dialog', { name: 'Период' })
  expect(within(dialog).getByRole('button', { name: 'Всё время' })).toBeTruthy()
})

it('groups the facets under All filters and leaves out facets with no values', async () => {
  openPanel()
  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  fireEvent.click(within(dialog).getByRole('button', { name: 'All filters' }))
  const names = (group: HTMLElement) =>
    within(group)
      .getAllByRole('button')
      .map((button) => button.textContent)
  expect(
    within(dialog)
      .getAllByRole('group')
      .map((group) => within(group).getByRole('heading').textContent),
  ).toEqual(['Where', 'Who', 'Aircraft', 'When'])
  expect(names(within(dialog).getByRole('group', { name: 'Where' }))).toEqual([
    'Country',
    'Region',
    'Airport',
    'Route',
    'Domestic / international',
    'Haul',
  ])
  expect(names(within(dialog).getByRole('group', { name: 'Who' }))).toEqual(['Airline', 'Alliance'])
  expect(names(within(dialog).getByRole('group', { name: 'Aircraft' }))).toEqual([
    'Aircraft type',
    'Family',
    'Manufacturer',
    'Body type',
  ])
  expect(names(within(dialog).getByRole('group', { name: 'When' }))).toEqual([
    'Period',
    'Month',
    'Time of day',
    'Departure hour',
  ])
  fireEvent.click(within(dialog).getByRole('button', { name: 'Time of day' }))
  expect(await screen.findByRole('dialog', { name: 'Time of day' })).toBeTruthy()
})

it('names the facet groups in Russian', async () => {
  openPanel({ locale: 'ru' })
  const dialog = await screen.findByRole('dialog', { name: 'Фильтры' })
  fireEvent.click(within(dialog).getByRole('button', { name: 'Все фильтры' }))
  expect(
    within(dialog)
      .getAllByRole('group')
      .map((group) => within(group).getByRole('heading').textContent),
  ).toEqual(['Где', 'С кем', 'Самолёт', 'Когда'])
  expect(
    within(within(dialog).getByRole('group', { name: 'Когда' })).getByRole('button', {
      name: 'Время суток',
    }),
  ).toBeTruthy()
})

it('lists only the period for a journal with no flights', async () => {
  const anchor = document.createElement('button')
  document.body.appendChild(anchor)
  anchors.push(anchor)
  render(
    <OverviewProvider
      payload={{ ...fixture, rows: [] } as unknown as OverviewPayload}
      prefs={structuredClone(DEFAULT_PREFS)}
      ownerKey="owner"
      locale="en"
      saver={async (prefs) => prefs}
      live={false}
    >
      <FilterPanel anchor={anchor} onClose={() => {}} />
    </OverviewProvider>,
  )
  const dialog = await screen.findByRole('dialog', { name: 'Filters' })
  fireEvent.click(within(dialog).getByRole('button', { name: 'All filters' }))
  const groups = within(dialog).getAllByRole('group')
  expect(groups).toHaveLength(1)
  expect(
    within(groups[0])
      .getAllByRole('button')
      .map((button) => button.textContent),
  ).toEqual(['Period'])
  expect(within(groups[0]).getByRole('button', { name: 'Period' })).toHaveFocus()
})
