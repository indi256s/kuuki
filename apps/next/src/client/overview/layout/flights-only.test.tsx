// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { FlightsOnly } from './flights-only'

type Scope = 'all' | 'flights' | 'ground'
const store = vi.hoisted(() => ({
  locale: 'en' as 'en' | 'ru',
  payload: { ground: [{}] as unknown[] } as { ground: unknown[] } | null,
  scope: { figures: { scope: 'ground' } } as { figures: { scope: string } } | null,
}))
vi.mock('../store/overview-context', () => ({ useOverview: () => store }))

const show = (scope: Scope | null, ground = 1, locale: 'en' | 'ru' = 'en') => {
  store.locale = locale
  store.payload = { ground: Array.from({ length: ground }, () => ({})) }
  store.scope = scope ? { figures: { scope } } : null
}

it('says in Ground why no sections follow and offers the way back to all travel', () => {
  show('ground')
  const onShowAll = vi.fn()
  const { container } = render(<FlightsOnly onShowAll={onShowAll} />)
  expect(container.querySelector('.ov3-flights-only')).toHaveAttribute('data-scope', 'ground')
  expect(screen.getByText('Sections cover flights only, so Ground has none.')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Show all travel' }))
  expect(onShowAll).toHaveBeenCalledOnce()
})

it('says the same in Russian, with the formal scope name', () => {
  show('ground', 1, 'ru')
  render(<FlightsOnly onShowAll={() => {}} />)
  expect(
    screen.getByText(
      'Разделы рассказывают только о перелётах, поэтому в режиме «По земле» их нет.',
    ),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Показать все поездки' })).toBeInTheDocument()
})

it('offers no button it cannot act on', () => {
  show('ground')
  render(<FlightsOnly />)
  expect(screen.getByText('Sections cover flights only, so Ground has none.')).toBeInTheDocument()
  expect(screen.queryByRole('button')).toBeNull()
})

it('keeps the caption above the sections under All with ground data, and nothing otherwise', () => {
  show('all')
  const { container, rerender } = render(<FlightsOnly />)
  expect(screen.getByText('Below: flights only')).toBeInTheDocument()
  expect(container.querySelector('.ov3-flights-only')).not.toHaveAttribute('data-scope')
  show('all', 0)
  rerender(<FlightsOnly />)
  expect(container).toBeEmptyDOMElement()
  show('flights')
  rerender(<FlightsOnly />)
  expect(container).toBeEmptyDOMElement()
  show(null)
  rerender(<FlightsOnly />)
  expect(container).toBeEmptyDOMElement()
})
