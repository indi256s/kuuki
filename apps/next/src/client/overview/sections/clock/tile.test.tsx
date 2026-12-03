// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/n10.json'
import { Tile } from './tile'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))
afterEach(cleanup)

function admit(locale: 'en' | 'ru', untimed = 0) {
  const payload = structuredClone(fixture) as OverviewPayload
  const minutes: (number | null)[] = [365, 370, 375, 378, 380, 1385]
  payload.rows = [...minutes, ...Array<null>(untimed).fill(null)].map((depMinute, i) => ({
    ...payload.rows[0],
    id: i + 1,
    weight: 1,
    state: 'logged',
    origin: 'IST',
    destination: 'CDG',
    date: '2025-01-03',
    depMinute,
    arrMinute: null,
  }))
  context.current = {
    scope: computeOverview(payload, {}),
    locale,
  } as unknown as typeof context.current
}

it('shows the busiest hour with its departures, as the chapter does, and no earliest departure', () => {
  admit('en')
  const view = render(<Tile span="full" />)
  expect(view.container.querySelector('.ov3-cookie-value')).toHaveTextContent(/^06:00$/)
  expect(view.container.querySelector('.ov3-cookie-label')).toHaveTextContent(/^Busiest hour$/)
  expect(view.container.querySelector('.ov3-cookie-detail')).toHaveTextContent(/^5 departures$/)
  expect(view.container).not.toHaveTextContent(/Earliest|→/)
  expect(view.container.querySelector('.ov3-sample')).toBeNull()
})

it('keeps the coverage note and the Russian plural', () => {
  admit('ru', 2)
  const view = render(<Tile span="half" />)
  expect(view.container.querySelector('.ov3-cookie-label')).toHaveTextContent(/^Самый частый час$/)
  expect(view.container.querySelector('.ov3-cookie-detail')).toHaveTextContent(/^5 вылетов$/)
  expect(view.container.querySelector('.ov3-sample')).toHaveTextContent(
    'По 6 из 8 перелётов с временем вылета',
  )
})
