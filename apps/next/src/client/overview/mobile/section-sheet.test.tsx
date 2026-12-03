// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, onTestFinished, vi } from 'vitest'
import type { SectionId } from '@kuuki/shared/overview/prefs'
import { SectionSheet } from './section-sheet'

type Facet = { facet: string; label: string; removeLabel: string; remove: () => void }
const store = vi.hoisted(() => ({ locale: 'en' as 'en' | 'ru', facets: [] as Facet[] }))
vi.mock('../store/overview-context', () => ({
  useOverview: () => ({ locale: store.locale, scope: null, isCurrent: () => true }),
}))
vi.mock('../sections/registry', async () => {
  const { ChapterCard } = await import('../layout/chapter-card')
  const { useReading } = await import('../layout/use-reading')
  function Months() {
    const r = useReading(['august', 'september'], 'august')
    return (
      <ChapterCard
        state="ready"
        figure={null}
        figureButton={{ label: 'Show next month', onPress: r.next }}
        hero={{ value: r.reading === 'september' ? 'September' : 'August', caption: '7 flights' }}
        rollValue={r.picked}
        onClear={r.clear}
        chart={{
          caption: 'Flights by month',
          plot: (
            <button type="button" onClick={() => r.pick('september')}>
              September · 7 flights
            </button>
          ),
        }}
      />
    )
  }
  return {
    SECTIONS: {
      rankings: { title: { en: 'Rankings', ru: 'Рейтинги' }, Section: () => null },
      routes: { title: { en: 'Routes', ru: 'Маршруты' }, Section: () => null },
      rhythm: { title: { en: 'Rhythm', ru: 'Ритм' }, Section: Months },
    },
  }
})
vi.mock('../narrator/narrator', () => ({ Narrator: () => null }))
vi.mock('../filters/use-applied-facets', () => ({ useAppliedFacets: () => store.facets }))
vi.mock('../filters/filter-panel', () => ({
  FilterPanel: ({ onClose }: { onClose: () => void }) => (
    <button type="button" onClick={onClose}>
      Close filters
    </button>
  ),
}))

afterEach(() => {
  store.locale = 'en'
  store.facets = []
})

const order = ['rankings', 'routes'] as SectionId[]
const open = (openId: SectionId) =>
  render(
    <SectionSheet
      openId={openId}
      order={order}
      onNavigate={() => {}}
      onClose={() => {}}
      onMove={() => {}}
      onHide={() => {}}
      onCloseAutoFocus={() => {}}
    />,
  )

it('names the chapter dialog and its heading with the position set off by a comma', () => {
  open('routes')
  expect(screen.getByRole('dialog', { name: 'Routes, 2 of 2' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Routes, 2 of 2' })).toBeInTheDocument()
  cleanup()
  store.locale = 'ru'
  open('rankings')
  expect(screen.getByRole('dialog', { name: 'Рейтинги, 1 из 2' })).toBeInTheDocument()
})

it('leaves the first Escape to a picked card, which returns to its headline, and closes on the next', () => {
  const onClose = vi.fn()
  render(
    <SectionSheet
      openId={'rhythm' as SectionId}
      order={['rhythm'] as SectionId[]}
      onNavigate={() => {}}
      onClose={onClose}
      onMove={() => {}}
      onHide={() => {}}
      onCloseAutoFocus={() => {}}
    />,
  )
  const card = () => document.querySelector<HTMLElement>('.ov3-card')!
  const value = () => card().querySelector('.ov3-card-value-text')?.textContent ?? ''
  expect(card()).not.toHaveAttribute('data-picked')
  fireEvent.click(screen.getByRole('button', { name: 'September · 7 flights' }))
  expect(value()).toContain('September')
  expect(card()).toHaveAttribute('data-picked')
  const figure = screen.getByRole('button', { name: 'Show next month' })
  figure.focus()
  fireEvent.keyDown(figure, { key: 'Escape' })
  expect(onClose).not.toHaveBeenCalled()
  expect(screen.getByRole('dialog', { name: 'Rhythm, 1 of 1' })).toBeInTheDocument()
  expect(value()).toContain('August')
  expect(value()).not.toContain('September')
  expect(card()).not.toHaveAttribute('data-picked')
  fireEvent.keyDown(figure, { key: 'Escape' })
  expect(onClose).toHaveBeenCalledTimes(1)
})

it('moves the title to a row of its own under the actions when the widest chapter word cannot fit beside them, on every chapter alike', () => {
  onTestFinished(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  const words: Record<string, number> = { Rankings: 185, Routes: 140, Рейтинги: 193, Маршруты: 231 }
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const width = this.classList.contains('ov3-sheet-heading')
      ? 188
      : this.classList.contains('ov3-sheet-name')
        ? (words[this.textContent ?? ''] ?? 0)
        : 0
    return { width, height: 0, top: 0, left: 0, right: width, bottom: 0 } as DOMRect
  })
  const header = () => document.querySelector('.ui-panel-header')!
  open('routes')
  expect(header()).not.toHaveAttribute('data-title-row')
  expect(screen.getByRole('heading', { name: 'Routes, 2 of 2' })).toBeInTheDocument()
  cleanup()
  store.locale = 'ru'
  open('rankings')
  expect(header()).toHaveAttribute('data-title-row')
  cleanup()
  words.Маршруты = 150
  open('rankings')
  expect(header()).toHaveAttribute('data-title-row')
  cleanup()
  words.Рейтинги = 180
  open('routes')
  expect(header()).not.toHaveAttribute('data-title-row')
})

it('tells assistive technology that "All flights" opens a dialog and whether it is open', () => {
  open('rankings')
  const all = screen.getByRole('button', { name: 'All flights' })
  expect(all).toHaveAttribute('aria-haspopup', 'dialog')
  expect(all).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(all)
  expect(all).toHaveAttribute('aria-expanded', 'true')
  fireEvent.click(screen.getByRole('button', { name: 'Close filters' }))
  expect(all).toHaveAttribute('aria-expanded', 'false')
})

it('marks only the chip whose filter panel is open as expanded', () => {
  store.facets = [
    {
      facet: 'airlines',
      label: 'Airline · Turkish Airlines',
      removeLabel: 'Remove airline',
      remove() {},
    },
    { facet: 'period', label: '2025', removeLabel: 'Remove period', remove() {} },
  ]
  open('rankings')
  const airline = screen.getByRole('button', { name: 'Airline · Turkish Airlines' })
  const period = screen.getByRole('button', { name: '2025' })
  for (const chip of [airline, period]) {
    expect(chip).toHaveAttribute('aria-haspopup', 'dialog')
    expect(chip).toHaveAttribute('aria-expanded', 'false')
  }
  fireEvent.click(period)
  expect(period).toHaveAttribute('aria-expanded', 'true')
  expect(airline).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(screen.getByRole('button', { name: 'Close filters' }))
  expect(period).toHaveAttribute('aria-expanded', 'false')
})
