// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Locale } from '../../../lib/format'
import { HiddenFooter } from './hidden-footer'

const store = vi.hoisted(() => ({ locale: 'en' as 'en' | 'ru' }))
vi.mock('../store/overview-context', () => ({ useOverview: () => store }))
vi.mock('../sections/registry', () => ({
  SECTIONS: {
    rankings: { title: { en: 'Rankings', ru: 'Рейтинги' } },
    routes: { title: { en: 'Routes', ru: 'Маршруты' } },
  },
}))

afterEach(() => {
  store.locale = 'en'
})

const ending = (locale: Locale, flights: number, since: string | null) => {
  store.locale = locale
  const { container } = render(
    <HiddenFooter hidden={[]} onShow={() => {}} flights={flights} since={since} />,
  )
  const text = container.querySelector('.ov3-ending')?.textContent?.replace(/\s/g, ' ')
  cleanup()
  return text
}

it('ends the page with the journal extent: the lifetime count and the first date', () => {
  expect(ending('en', 27, '2019-03-14')).toBe('27 flights in your journal since March 14, 2019')
  expect(ending('ru', 27, '2019-03-14')).toBe('27 перелётов в вашем журнале с 14 марта 2019 г.')
})

it('counts one, a few and thousands of flights in both languages', () => {
  expect(ending('en', 1, '2019-03-14')).toBe('1 flight in your journal since March 14, 2019')
  expect(ending('ru', 1, '2019-03-14')).toBe('1 перелёт в вашем журнале с 14 марта 2019 г.')
  expect(ending('ru', 2, '2019-03-14')).toBe('2 перелёта в вашем журнале с 14 марта 2019 г.')
  expect(ending('en', 5000, '2019-03-14')).toBe(
    '5,000 flights in your journal since March 14, 2019',
  )
  expect(ending('ru', 5000, '2019-03-14')).toBe(
    '5 000 перелётов в вашем журнале с 14 марта 2019 г.',
  )
})

it('writes the Russian preposition as «со» before the second day of a month', () => {
  expect(ending('ru', 27, '2019-03-02')).toBe('27 перелётов в вашем журнале со 2 марта 2019 г.')
  expect(ending('ru', 27, '2019-03-12')).toBe('27 перелётов в вашем журнале с 12 марта 2019 г.')
  expect(ending('en', 27, '2019-03-02')).toBe('27 flights in your journal since March 2, 2019')
})

it.each<[Locale, string]>([
  ['en', 'since March 14, 2019'],
  ['ru', 'с 14 марта 2019 г.'],
])('keeps the %s date clause on one line', (locale, clause) => {
  store.locale = locale
  const { container } = render(
    <HiddenFooter hidden={[]} onShow={() => {}} flights={27} since="2019-03-14" />,
  )
  const words = container.querySelector('.ov3-ending')!.textContent!.split(' ')
  expect(words.at(-1)!.replace(/\s/g, ' ')).toBe(clause)
})

it('drops the date when the journal holds months only', () => {
  expect(ending('en', 5000, null)).toBe('5,000 flights in your journal')
  expect(ending('ru', 5000, null)).toBe('5 000 перелётов в вашем журнале')
})

it('has no ending without a flight count', () => {
  const { container } = render(<HiddenFooter hidden={[]} onShow={() => {}} />)
  expect(container.querySelector('.ov3-ending')).toBeNull()
  cleanup()
  expect(ending('en', 0, null)).toBeUndefined()
})

it('keeps the hidden sections control after the ending', () => {
  const { container } = render(
    <HiddenFooter
      hidden={['rankings', 'routes']}
      onShow={() => {}}
      flights={27}
      since="2019-03-14"
    />,
  )
  const footer = container.querySelector('footer')!
  expect(footer.firstElementChild).toHaveClass('ov3-ending')
  expect(footer).toHaveTextContent(/2 hidden sections ·\s*Show$/)
  expect(screen.getByRole('button', { name: 'Show' })).toBeInTheDocument()
})
