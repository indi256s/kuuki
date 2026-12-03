// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import { dayToEpoch } from '@kuuki/shared/overview/range'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import { TimelineContent } from './section'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))
vi.mock('../../store/open-flight', () => ({ useOpenFlight: () => vi.fn() }))
afterEach(() => vi.unstubAllGlobals())
function admit(payload: OverviewPayload, ownerKey = 'owner-a') {
  const setPeriod = vi.fn()
  context.current = {
    payload,
    scope: computeOverview(payload, {}),
    all: computeOverview(payload, {}),
    filter: {},
    aggregate: payload.mode === 'aggregate',
    ownerKey,
    locale: 'en',
    actions: { setPeriod },
    isCurrent: () => true,
  } as unknown as typeof context.current
  return setPeriod
}

it('brush stages a UTC day range until release and discards the draft when its owner changes', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const payload = structuredClone(fixture) as OverviewPayload
  const firstWrite = admit(payload)
  const view = render(<TimelineContent span="full" />)
  const start = screen.getByRole('slider', { name: 'Range start' })
  const day = '2020-02-29'
  fireEvent.change(start, { target: { value: dayToEpoch(day) } })
  expect(start).toHaveAttribute('aria-valuetext', 'Feb 29, 2020')
  expect(firstWrite).not.toHaveBeenCalled()
  fireEvent.pointerUp(start)
  expect(firstWrite).toHaveBeenCalledTimes(1)
  expect(firstWrite.mock.calls[0][0].from).toBe(day)
  fireEvent.blur(start)
  expect(firstWrite).toHaveBeenCalledTimes(1)
  fireEvent.change(start, { target: { value: dayToEpoch('2020-03-01') } })
  const secondWrite = admit(payload, 'owner-b')
  view.rerender(<TimelineContent span="full" />)
  const replacement = screen.getByRole('slider', { name: 'Range start' })
  expect(replacement).not.toBe(start)
  expect(replacement).toHaveAttribute('aria-valuetext', 'Jan 1, 2020')
  fireEvent.pointerUp(replacement)
  expect(secondWrite).not.toHaveBeenCalled()
})

it('restoring the full brush span clears the period so later flights can count', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  const payload = structuredClone(fixture) as OverviewPayload
  payload.generatedAt = '2020-10-31T00:00:00.000Z'
  const setPeriod = admit(payload)
  const filter = { period: { from: '2020-01-01', to: '2020-09-30' } }
  context.current.filter = filter
  context.current.scope = computeOverview(payload, filter)
  render(<TimelineContent span="full" />)

  const end = screen.getByRole('slider', { name: 'Range end' })
  fireEvent.change(end, { target: { value: dayToEpoch('2020-10-31') } })
  fireEvent.pointerUp(end)

  expect(setPeriod).toHaveBeenCalledExactlyOnceWith(null)
})

it('reserves no more room for the cumulative chart than the chart itself takes', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(structuredClone(fixture) as OverviewPayload)
  render(<TimelineContent span="full" />)
  const chart = screen.getByRole('group', { name: /^Cumulative / })
  const floor = (chart.closest('.kc')?.parentElement as HTMLElement).style.minHeight
  expect(parseFloat(floor)).toBeLessThanOrEqual(parseFloat(chart.style.height))
})

it('switches the cumulative metric with the dense control every other chapter uses', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(structuredClone(fixture) as OverviewPayload)
  render(<TimelineContent span="full" />)
  expect(screen.getByRole('radiogroup', { name: 'Cumulative metric' })).toHaveAttribute(
    'data-dense',
    'true',
  )
})

it('puts the cumulative metric switch at the end of its caption row', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(structuredClone(fixture) as OverviewPayload)
  render(<TimelineContent span="full" />)
  const row = screen.getByRole('radiogroup', { name: 'Cumulative metric' }).parentElement!
  expect(row).toHaveClass('ov3-card-chart-header')
  expect(row.firstElementChild).toHaveTextContent(/^Cumulative distance · km$/)
  expect(row.lastElementChild).toHaveAttribute('role', 'radiogroup')
  fireEvent.click(screen.getByRole('radio', { name: 'Flights' }))
  expect(row.firstElementChild).toHaveTextContent(/^Cumulative flights$/)
})

it('names the unit in the cumulative caption only when it adds one, in Russian too', () => {
  vi.stubGlobal('IntersectionObserver', undefined)
  admit(structuredClone(fixture) as OverviewPayload)
  context.current = { ...context.current, locale: 'ru' }
  render(<TimelineContent span="full" />)
  const caption = () => document.querySelector('.ov3-card-chart-caption-text')
  expect(caption()).toHaveTextContent(/^Накопленное расстояние · км$/)
  expect(screen.getByRole('columnheader', { name: 'Расстояние, км' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('radio', { name: 'Перелёты' }))
  expect(caption()).toHaveTextContent(/^Накопленные перелёты$/)
  expect(screen.getByRole('columnheader', { name: 'Перелёты' })).toBeInTheDocument()
})
