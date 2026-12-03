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

const tile = (locale: 'en' | 'ru', span: 'half' | 'full' = 'half') => {
  const payload = fixture as OverviewPayload
  context.current = {
    payload,
    scope: computeOverview(payload, {}),
    locale,
  } as unknown as typeof context.current
  const { container } = render(<Tile span={span} />)
  return (part: string) => container.querySelector(`.ov3-cookie-${part}`)?.textContent
}

it('ends a line with the dot, never starts one with it, in the label and the gap', () => {
  const part = tile('ru', 'full')
  expect(part('label')).toBe('Самый активный месяц\u00a0· все годы\u00a0· 11\u00a0перелётов')
  expect(part('detail')).toMatch(/^Самый длинный перерыв\u00a0· \d+\u00a0мес\.$/)
})

it('keeps the same parts in English', () => {
  const part = tile('en')
  expect(part('label')).toBe('Busiest month\u00a0· all years\u00a0· 11\u00a0flights')
  expect(part('detail')).toMatch(/^Longest gap\u00a0· \d+\u00a0mo$/)
})
