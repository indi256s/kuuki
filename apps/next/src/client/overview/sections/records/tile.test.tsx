// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import { Tile } from './tile'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))

it('lets the half tile wrap after the dot that ends the label, never before it or inside the route', () => {
  const payload = fixture as OverviewPayload
  context.current = {
    payload,
    scope: computeOverview(payload, {}),
    locale: 'ru',
  } as unknown as typeof context.current
  const { container } = render(<Tile span="half" />)
  expect(container.querySelector('.ov3-cookie-half')?.textContent).toBe(
    'Самый длинный\u00a0· DOH\u00a0→\u00a0AKL',
  )
  expect(container.querySelector('.ov3-cookie-detail')?.textContent).toMatch(
    /^DOH\u00a0→\u00a0AKL\u00a0· \S/,
  )
})
