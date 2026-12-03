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

it('binds the dash to the words before it, so a line never starts with it', () => {
  const payload = fixture as OverviewPayload
  context.current = {
    payload,
    scope: computeOverview(payload, {}),
    locale: 'ru',
  } as unknown as typeof context.current
  const { container } = render(<Tile span="full" />)
  expect(container.querySelector('.ov3-cookie-detail')?.textContent).toBe(
    'Чаще всего\u00a0— Европа',
  )
})
