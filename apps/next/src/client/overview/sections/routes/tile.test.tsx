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

it('keeps the top route and its count in one piece', () => {
  const payload = fixture as OverviewPayload
  const scope = computeOverview(payload, {})
  if (scope.routes.status !== 'ready' || !scope.routes.value.top)
    throw new Error('Board must have a repeated route')
  const { key, count } = scope.routes.value.top
  context.current = { payload, scope, locale: 'en' } as unknown as typeof context.current
  const { container } = render(<Tile span="half" />)
  expect(container.querySelector('.ov3-cookie-detail')?.textContent).toBe(
    `${key.replace('-', '\u00a0↔\u00a0')}\u00a0×${count}`,
  )
})
