// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import fixture from '../../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import single from '../../../../../../../packages/shared/src/overview/__fixtures__/n1.json'
import { Tile } from './tile'

const context = vi.hoisted(() => ({
  current: {} as ReturnType<typeof import('../../store/overview-context').useOverview>,
}))
vi.mock('../../store/overview-context', () => ({ useOverview: () => context.current }))

const tile = (locale: 'en' | 'ru', payload = fixture as OverviewPayload) => {
  context.current = {
    payload,
    scope: computeOverview(payload, {}),
    locale,
  } as unknown as typeof context.current
  const { container } = render(<Tile span="half" />)
  return (part: string) => container.querySelector(`.ov3-cookie-${part}`)
}

it('leads with the airline name and keeps the count in the label', () => {
  const part = tile('en')
  expect(part('value')).toHaveTextContent(/^Turkish Airlines$/)
  expect(part('half')).toHaveTextContent(/^Most flown · 24 flights$/)
  expect(part('full')).toHaveTextContent(/^Most flown airline$/)
  expect(part('detail')).toHaveTextContent(/^24 flights$/)
})

it('reads «Чаще всего» in Russian, with the plural of the count', () => {
  const part = tile('ru')
  expect(part('half')).toHaveTextContent(/^Чаще всего · 24 перелёта$/)
  expect(part('half')?.textContent).toBe('Чаще всего\u00a0· 24\u00a0перелёта')
  expect(part('full')).toHaveTextContent(/^Самая частая авиакомпания$/)
  expect(part('text')).not.toHaveTextContent('Главная')
})

it('shows a dash and the plain label when no flight names an airline', () => {
  const one = single as OverviewPayload
  const part = tile('en', { ...one, rows: [{ ...one.rows[0], airline: null }] })
  expect(part('value')).toHaveTextContent(/^—$/)
  expect(part('half')).toHaveTextContent(/^Most flown airline$/)
  expect(part('detail')).toBeNull()
})
