// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState, type ComponentProps } from 'react'
import { createPortal } from 'react-dom'
import { expect, it, onTestFinished, vi } from 'vitest'
import { ChapterCard } from './chapter-card'
import { ChapterContext } from './chapter-context'
import userEvent from '@testing-library/user-event'

vi.mock('../store/overview-context', () => ({ useOverview: () => ({ locale: 'en' }) }))

type Props = ComponentProps<typeof ChapterCard>
const card = (span: 'full' | 'sheet', props: Partial<Props> = {}) => (
  <ChapterContext.Provider value={{ span, active: true }}>
    <ChapterCard
      state="ready"
      figure={null}
      hero={{ value: '4', caption: 'Air France' }}
      chart={{
        caption: 'Top airlines',
        plot: <button type="button">Air France, 4 flights</button>,
      }}
      {...props}
    />
  </ChapterContext.Provider>
)

function Harness() {
  const [applied, setApplied] = useState(false)
  return (
    <ChapterCard
      state="ready"
      figure={null}
      figureButton={{ label: 'Show next airline', onPress: () => {} }}
      hero={{
        value: '4',
        caption: 'Air France',
        only: applied ? null : { label: 'Only Air France', onPress: () => setApplied(true) },
      }}
      chart={{
        caption: 'Top airlines',
        plot: <button data-picked="">Air France, 4 flights</button>,
      }}
    />
  )
}

it('hands focus to the picked mark, not the figure button before it, when applying "Only …" removes its own button', async () => {
  render(<Harness />)
  const only = screen.getByRole('button', { name: 'Only Air France' })
  only.focus()
  fireEvent.click(only)
  expect(screen.queryByRole('button', { name: 'Only Air France' })).toBeNull()
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Air France, 4 flights' })).toHaveFocus(),
  )
})

it.each(['full', 'sheet'] as const)(
  'keeps %s details collapsed until keyboard activation, while chart data stays accessible',
  async (span) => {
    const user = userEvent.setup()
    render(
      <ChapterContext.Provider value={{ span, active: true }}>
        <ChapterCard
          state="ready"
          figure={null}
          hero={{ value: '4', caption: 'Air France' }}
          chart={{
            caption: 'Top airlines',
            plot: <button type="button">Air France, 4 flights</button>,
            table: {
              caption: 'Airline flights',
              columns: [{ key: 'name', label: 'Airline' }],
              rows: [{ name: 'Air France' }],
            },
          }}
          details={{
            heading: 'Travel patterns',
            extra: <button type="button">Inspect schedule</button>,
          }}
        />
      </ChapterContext.Provider>,
    )
    const toggle = screen.getByRole('button', { name: 'Travel patterns' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Inspect schedule' })).toBeNull()
    expect(screen.getByRole('table', { name: 'Airline flights' })).toBeInTheDocument()
    toggle.focus()
    await user.keyboard('{Enter}')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.tab()
    expect(screen.getByRole('button', { name: 'Inspect schedule' })).toHaveFocus()
    await user.tab({ shift: true })
    await user.keyboard(' ')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Inspect schedule' })).toBeNull()
  },
)

it('drops the chart band on desktop when a ready chapter has nothing to plot, and keeps it in the sheet', () => {
  const bare = { chart: { caption: 'Longest routes', plot: null } }
  const { container, rerender } = render(card('full', bare))
  expect(container.querySelector('.ov3-card-chart')).toBeNull()
  rerender(
    card('full', { chart: { ...bare.chart, toggle: <button type="button">Flights</button> } }),
  )
  expect(container.querySelector('.ov3-card-chart')).not.toBeNull()
  rerender(card('full', { ...bare, state: 'loading' }))
  expect(container.querySelector('.ov3-card-chart')).not.toBeNull()
  cleanup()
  const sheet = render(card('sheet', bare))
  expect(sheet.container.querySelector('.ov3-card-chart')).not.toBeNull()
})

it('sets a text headline as plain text that can end in an ellipsis, and rolls a number', () => {
  const { container, rerender } = render(
    card('sheet', {
      hero: { value: 'KLM Royal Dutch Airlines', caption: '24 flights', text: true },
    }),
  )
  const value = container.querySelector('.ov3-card-value')!
  expect(value).toHaveAttribute('data-text')
  expect(value.querySelector('.ov3-card-value-text')).toHaveTextContent('KLM Royal Dutch Airlines')
  expect(value.querySelector('.ui-slot-text')).toBeNull()
  rerender(card('sheet', { hero: { value: '24', caption: 'Turkish Airlines' } }))
  expect(container.querySelector('.ov3-card-value')).not.toHaveAttribute('data-text')
  expect(container.querySelector('.ov3-card-value .ui-slot-text')).not.toBeNull()
})

it('announces a pick from its own status node and stays silent when a filter changes the headline', () => {
  const { container, rerender } = render(card('full', { rollValue: false }))
  expect(container.querySelector('.ov3-card-hero')).not.toHaveAttribute('aria-live')
  const status = screen.getByRole('status')
  expect(container.querySelectorAll('[aria-live]')).toHaveLength(1)
  expect(status).toBeEmptyDOMElement()
  rerender(card('full', { rollValue: false, hero: { value: '9', caption: 'Qatar Airways' } }))
  expect(status).toBeEmptyDOMElement()
  rerender(
    card('full', {
      rollValue: true,
      hero: { value: '8,207', unit: 'km', caption: '2nd longest · DOH ↔ NRT' },
    }),
  )
  expect(status).toHaveTextContent('8,207 km. 2nd longest · DOH ↔ NRT')
  rerender(card('full', { rollValue: false, hero: { value: '9', caption: 'Qatar Airways' } }))
  expect(status).toBeEmptyDOMElement()
})

it('keeps the status node through loading and empty states, so it exists before the first pick', () => {
  const { container, rerender } = render(card('sheet', { state: 'loading', rollValue: true }))
  const status = container.querySelector('[role="status"]')
  expect(status).toBeEmptyDOMElement()
  rerender(card('sheet', { state: 'empty', rollValue: true }))
  expect(container.querySelector('[role="status"]')).toBe(status)
  expect(status).toBeEmptyDOMElement()
})

it('returns to the headline on Escape inside the card, and leaves a claimed or portalled Escape alone', () => {
  const onClear = vi.fn()
  render(
    card('full', {
      onClear,
      chart: {
        caption: 'Top airlines',
        plot: (
          <>
            <button type="button">Air France, 4 flights</button>
            <button type="button" onKeyDown={(event) => event.preventDefault()}>
              Open tooltip
            </button>
            {createPortal(<button type="button">Menu item</button>, document.body)}
          </>
        ),
      },
    }),
  )
  fireEvent.keyDown(screen.getByRole('button', { name: 'Open tooltip' }), { key: 'Escape' })
  fireEvent.keyDown(screen.getByRole('button', { name: 'Menu item' }), { key: 'Escape' })
  fireEvent.keyDown(screen.getByRole('button', { name: 'Air France, 4 flights' }), { key: 'Enter' })
  expect(onClear).not.toHaveBeenCalled()
  fireEvent.keyDown(screen.getByRole('button', { name: 'Air France, 4 flights' }), {
    key: 'Escape',
  })
  expect(onClear).toHaveBeenCalledOnce()
})

function Picked() {
  const [picked, setPicked] = useState(true)
  return (
    <ChapterCard
      state="ready"
      figure={null}
      figureButton={{ label: 'Show next airline', onPress: () => {} }}
      hero={{
        value: picked ? '12' : '24',
        caption: picked ? 'Qatar Airways' : 'Turkish Airlines',
        only: picked ? { label: 'Only Qatar Airways', onPress: () => {} } : null,
      }}
      rollValue
      onClear={() => setPicked(false)}
      chart={{
        caption: 'Top airlines',
        plot: <button data-picked="">Turkish Airlines, 24 flights</button>,
      }}
    />
  )
}

it('hands focus to the headline mark when Escape on "Only …" returns to the headline and removes that button', async () => {
  render(<Picked />)
  const only = screen.getByRole('button', { name: 'Only Qatar Airways' })
  only.focus()
  fireEvent.keyDown(only, { key: 'Escape' })
  expect(screen.queryByRole('button', { name: 'Only Qatar Airways' })).toBeNull()
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Turkish Airlines, 24 flights' })).toHaveFocus(),
  )
})

type Line = {
  line: number
  text: number
  box?: number
  unit?: number
  gap?: number
  mark: number
  below?: boolean
  flex?: boolean
  words?: Record<string, number>
  units?: Record<string, number>
  size?: number
  sizes?: Record<string, number>
  margin?: number
  tall?: number
}

function measure(line: Line) {
  const range = Object.getOwnPropertyDescriptor(Range.prototype, 'getBoundingClientRect')
  onTestFinished(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    if (range) Object.defineProperty(Range.prototype, 'getBoundingClientRect', range)
    else Reflect.deleteProperty(Range.prototype, 'getBoundingClientRect')
  })
  const rect = (left: number, width: number, height = 0) =>
    ({ left, right: left + width, width, top: 0, bottom: height, height }) as DOMRect
  const box = (node: Element) => {
    const name = node.classList
    if (name.contains('ov3-card-hero') || name.contains('ov3-card-value')) return rect(0, line.line)
    if (name.contains('ov3-card-value-text')) return rect(0, line.box ?? line.text)
    if (name.contains('ov3-card-unit'))
      return rect(1000, line.units?.[node.textContent ?? ''] ?? line.unit ?? 0)
    if (name.contains('ov3-card-only')) return rect(0, line.mark, line.tall)
    if (!node.closest('.ov3-card-value-text')) return rect(0, 0)
    return rect(0, node.className ? line.text : (line.words?.[node.textContent ?? ''] ?? 0))
  }
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return box(this)
  })
  Object.defineProperty(Range.prototype, 'getBoundingClientRect', {
    configurable: true,
    value(this: Range) {
      return this.startContainer.parentElement?.closest('.ov3-card-unit')
        ? rect(1000, line.unit ?? 0)
        : rect(0, line.text)
    },
  })
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('ov3-card-unit') && line.below ? 44 : 0
  })
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('ov3-card-value-text') ? 44 : 0
  })
  const computed = window.getComputedStyle.bind(window)
  const style = (node: Element) =>
    node.classList.contains('ov3-card-value')
      ? { display: line.flex === false ? 'block' : 'flex', columnGap: `${line.gap ?? 0}px` }
      : node.classList.contains('ov3-card-value-text')
        ? {
            fontSize: `${line.sizes?.[node.closest<HTMLElement>('.ov3-card-hero')?.style.getPropertyValue('--word-em') ?? ''] ?? line.size ?? 40}px`,
            marginInlineEnd: `${line.margin ?? 0}px`,
          }
        : node.classList.contains('ov3-card-hero')
          ? { columnGap: '8px' }
          : null
  vi.spyOn(window, 'getComputedStyle').mockImplementation(
    (node, pseudo) => (style(node) as CSSStyleDeclaration | null) ?? computed(node, pseudo),
  )
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
}

const only = { label: 'Only DOH ↔ NRT', onPress: () => {} }
const hero = (container: HTMLElement) => container.querySelector<HTMLElement>('.ov3-card-hero')!
const slot = (container: HTMLElement) => ({
  room: hero(container).style.getPropertyValue('--only-room'),
  mark: hero(container).style.getPropertyValue('--only-w'),
  below: hero(container).hasAttribute('data-unit-below'),
  row: hero(container).hasAttribute('data-mark-row'),
})

it('measures the room the value line leaves beside "Only …" and the mark\'s own width, again for each new value', () => {
  const line = { line: 288, text: 110, unit: 30, gap: 4, mark: 120 }
  measure(line)
  const { container, rerender } = render(
    card('sheet', { hero: { value: '8,207', unit: 'km', caption: 'DOH ↔ NRT', only } }),
  )
  expect(slot(container)).toEqual({ room: '144px', mark: '120px', below: false, row: false })
  line.text = 150
  rerender(card('sheet', { hero: { value: '13,054', unit: 'km', caption: 'DXB ↔ LAX', only } }))
  expect(slot(container).room).toBe('104px')
  rerender(card('sheet', { hero: { value: '14,535', unit: 'km', caption: 'DOH ↔ AKL' } }))
  expect(slot(container)).toEqual({ room: '', mark: '', below: false, row: false })
})

it('moves a unit that does not fit beside the yielded mark to its own line, and then gives the mark the room beside the value alone', () => {
  const line = { line: 288, text: 131, unit: 126, gap: 4, mark: 138, below: true }
  measure(line)
  const picked = { value: '1,204', unit: 'flights in 2019', caption: 'All years', only }
  const { container, rerender } = render(card('sheet', { hero: picked }))
  expect(slot(container)).toEqual({ room: '157px', mark: '138px', below: true, row: false })
  Object.assign(line, { text: 98, below: false })
  rerender(card('sheet', { hero: { ...picked, value: '312' } }))
  expect(slot(container)).toEqual({ room: '60px', mark: '138px', below: false, row: false })
  line.below = true
  rerender(card('sheet', { hero: { ...picked, value: '87' } }))
  expect(slot(container).below).toBe(true)
  rerender(card('sheet', { hero: { ...picked, only: null } }))
  expect(slot(container)).toEqual({ room: '', mark: '', below: false, row: false })
})

it('moves the mark below a number that cannot fit beside its floor, instead of cutting the number', () => {
  const line: Line = { line: 331, text: 238, box: 211, unit: 63, gap: 6, mark: 112 }
  measure(line)
  const picked = { value: '8,207', unit: 'km', caption: 'DOH ↔ NRT', only }
  const { container, rerender } = render(card('full', { hero: picked }))
  expect(slot(container)).toEqual({ room: '331px', mark: '112px', below: false, row: true })
  Object.assign(line, { text: 180, box: undefined, mark: 120 })
  rerender(card('full', { hero: { ...picked, value: '5,408' } }))
  expect(slot(container)).toEqual({ room: '82px', mark: '120px', below: false, row: false })
})

it('gives a picked word in the sheet the whole first line, with its unit at the start of the line below and the mark at its end', () => {
  const line: Line = { line: 288, text: 192, unit: 80, mark: 145 }
  measure(line)
  const picked = { value: 'September', unit: '7 flights', caption: '2nd busiest month', only }
  const { container, rerender } = render(card('sheet', { hero: picked, rollValue: true }))
  expect(hero(container)).toHaveAttribute('data-split')
  expect(container.querySelector('.ov3-card-value')).toHaveAttribute('data-word')
  expect(slot(container)).toEqual({ room: '208px', mark: '145px', below: false, row: false })
  rerender(card('sheet', { hero: { ...picked, only: null }, rollValue: true }))
  expect(hero(container)).toHaveAttribute('data-split')
  rerender(card('sheet', { hero: { ...picked, only: null }, rollValue: false }))
  expect(hero(container)).not.toHaveAttribute('data-split')
  rerender(card('sheet', { hero: { ...picked, value: '8,207', unit: 'km' }, rollValue: true }))
  expect(hero(container)).not.toHaveAttribute('data-split')
  expect(container.querySelector('.ov3-card-value')).not.toHaveAttribute('data-word')
  rerender(card('full', { hero: picked, rollValue: true }))
  expect(hero(container)).not.toHaveAttribute('data-split')
})

it('moves the sheet mark to a line of its own when the unit leaves it less than its floor, and holds that line for every later pick until the reading is reset', () => {
  const line: Line = { line: 288, text: 192, unit: 150, mark: 140, tall: 32 }
  measure(line)
  const picked = { value: 'Сентябрь', unit: '379 перелётов', caption: '2-й месяц', only }
  const { container, rerender } = render(card('sheet', { hero: picked, rollValue: true }))
  expect(slot(container)).toEqual({ room: '288px', mark: '140px', below: false, row: true })
  line.unit = 100
  const november = { ...picked, value: 'Ноябрь', unit: '4 перелёта' }
  rerender(card('sheet', { hero: november, rollValue: true }))
  expect(slot(container).row).toBe(true)
  const headline = { ...picked, value: 'Июль', unit: '11 перелётов', only: null }
  rerender(card('sheet', { hero: headline, rollValue: true }))
  expect(slot(container).row).toBe(true)
  expect(hero(container).style.getPropertyValue('--mark-block')).toBe('32px')
  rerender(card('sheet', { hero: headline, rollValue: false }))
  expect(slot(container).row).toBe(false)
  rerender(card('sheet', { hero: november, rollValue: true }))
  expect(slot(container)).toEqual({ room: '188px', mark: '140px', below: false, row: false })
})

it('decides the sheet mark line once for the reading from the widest unit its picks can show, whichever pick comes first', () => {
  const line: Line = {
    line: 288,
    text: 192,
    unit: 100,
    mark: 140,
    tall: 32,
    units: { '4 перелёта': 100, '11 перелётов': 150, '5 перелётов': 140 },
  }
  measure(line)
  const units = ['4 перелёта', '11 перелётов', '5 перелётов', '4 перелёта']
  const november = { value: 'Ноябрь', unit: '4 перелёта', caption: '9-й месяц', only, units }
  const { container, rerender } = render(card('sheet', { hero: november, rollValue: true }))
  expect(slot(container)).toEqual({ room: '288px', mark: '140px', below: false, row: true })
  const headline = { ...november, value: 'Июль', unit: '11 перелётов', only: null }
  rerender(card('sheet', { hero: headline, rollValue: true }))
  expect(slot(container).row).toBe(true)
  expect(hero(container).style.getPropertyValue('--mark-block')).toBe('32px')
  rerender(card('sheet', { hero: headline, rollValue: false }))
  expect(slot(container).row).toBe(false)
  rerender(card('sheet', { hero: headline, rollValue: true }))
  expect(slot(container).row).toBe(true)
  expect(hero(container).style.getPropertyValue('--mark-block')).toBe('32px')
  rerender(card('sheet', { hero: { ...november, units: ['4 перелёта'] }, rollValue: true }))
  expect(slot(container)).toEqual({ room: '188px', mark: '140px', below: false, row: false })
})

it('yields the content-layout mark only to the first word, and moves it below a first word that cannot fit beside its floor', () => {
  const line: Line = {
    line: 634,
    text: 360,
    mark: 136,
    flex: false,
    words: { December: 230, '2025': 120, February: 300, flydubai: 200 },
  }
  measure(line)
  const content = { caption: 'Flights by month', plot: null, layout: 'content' as const }
  const picked = { value: 'December 2025', unit: '5 flights', caption: 'All years', only }
  const { container, rerender } = render(card('full', { hero: picked, chart: content }))
  expect(slot(container)).toEqual({ room: '404px', mark: '136px', below: false, row: false })
  Object.assign(line, { line: 331, mark: 112 })
  rerender(card('full', { hero: { ...picked, value: 'February 2026' }, chart: content }))
  expect(slot(container)).toEqual({ room: '331px', mark: '112px', below: false, row: true })
  Object.assign(line, { margin: 6, mark: 117 })
  rerender(card('full', { hero: { ...picked, value: 'flydubai' }, chart: content }))
  expect(slot(container)).toEqual({ room: '125px', mark: '117px', below: false, row: false })
})

it('measures the content-layout first word at the size its value steps to, so the mark never drops below it for a frame', () => {
  const line: Line = {
    line: 400,
    text: 360,
    mark: 112,
    flex: false,
    size: 96,
    sizes: { '3.13': 80 },
    words: { May: 150, '2026': 160, February: 300 },
  }
  measure(line)
  const content = { caption: 'Flights by month', plot: null, layout: 'content' as const }
  const picked = { value: 'May 2026', unit: '5 flights', caption: 'All years', only }
  const { container, rerender } = render(card('full', { hero: picked, chart: content }))
  expect(slot(container)).toEqual({ room: '250px', mark: '112px', below: false, row: false })
  rerender(card('full', { hero: { ...picked, value: 'February 2026' }, chart: content }))
  expect(hero(container).style.getPropertyValue('--word-em')).toBe('3.13')
  expect(slot(container)).toEqual({ room: '150px', mark: '112px', below: false, row: false })
})

it('tells the value how many of its own ems its longest word needs, so a headline steps down to fit the box', () => {
  measure({
    line: 331,
    text: 650,
    mark: 0,
    flex: false,
    size: 96,
    words: { September: 450, '2019': 200 },
  })
  const { container, rerender } = render(
    card('full', {
      hero: { value: 'September 2019', unit: '4 flights', caption: 'Record month' },
      chart: { caption: 'Flights by month', plot: null, layout: 'content' },
    }),
  )
  expect(hero(container).style.getPropertyValue('--word-em')).toBe('4.69')
  rerender(card('sheet', { hero: { value: '14,535', unit: 'km', caption: 'AKL ↔ DOH' } }))
  expect(hero(container).style.getPropertyValue('--word-em')).toBe('6.78')
})
