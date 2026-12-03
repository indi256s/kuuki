// @vitest-environment jsdom
import { act, render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import { createUIBus } from '../store/ui-bus'
import { Narrator } from './narrator'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../store/overview-context').useOverview>,
}))
vi.mock('../store/overview-context', () => ({ useOverview: () => context.current }))

const scope = computeOverview(fixture as OverviewPayload, {})

it('follows the Rankings view on the bus and leaves the other slots alone', () => {
  const bus = createUIBus()
  context.current = {
    scope,
    all: scope,
    ownerKey: 'owner',
    locale: 'en',
    bus,
  } as unknown as typeof context.current
  const { container } = render(
    <>
      <Narrator slot="rankings" />
      <Narrator slot="routes" />
    </>,
  )
  const lines = () =>
    [...container.querySelectorAll('.narrator')].map((line) => line.textContent ?? '')
  const [airlines, routes] = lines()
  expect(airlines).toMatch(/^(Airlines|Carriers) /)
  expect(routes).not.toBe('')
  act(() => bus.setRankingsView('airports'))
  expect(lines()).toEqual([expect.stringMatching(/airport/), routes])
  act(() => bus.setRankingsView('airlines'))
  expect(lines()).toEqual([airlines, routes])
})
