// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { StageColumns } from './stage-columns'
import { cutName, StageRows } from './stage-rows'
import { stageSpan, stageTicks } from './stage-scale'

const rows = [
  { key: 'a', flights: 8 },
  { key: 'b', flights: 4 },
  { key: 'c', flights: 0 },
]
const points = rows.map((datum) => ({
  key: datum.key,
  datum,
  label: `${datum.key}, ${datum.flights}`,
}))
const shared = {
  points,
  value: (point: (typeof points)[number]) => point.datum.flights,
  ariaLabel: 'Flights',
  inView: true,
  selectedKey: 'b',
  appliedKeys: ['a'],
}
const WIDTH = 600,
  BAR_X = 172,
  GAP = 8
const priced = (texts: string[]) =>
  texts.map((text, index) => ({
    key: `row${index}`,
    datum: { text, amount: texts.length - index },
    label: text,
  }))
const trackEnd = (container: HTMLElement) =>
  Number(
    /A[\d.]+ [\d.]+ 0 0 1 ([\d.]+) /.exec(
      container.querySelector('.stage-bar path')!.getAttribute('d')!,
    )![1],
  )
const placed = (bar: Element) => {
  const [, shift, scale] = /translateX\(([\d.]+)px\) scaleX\(([\d.]+)\)/.exec(
    (bar as SVGGElement).style.transform,
  )!
  return { shift: Number(shift), scale: Number(scale) }
}
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.documentElement.style.fontSize = ''
})

it.each(['columns', 'rows'])(
  '%s distinguish the current reading from applied filters and let a known zero be picked',
  (kind) => {
    const pick = vi.fn()
    render(
      kind === 'columns' ? (
        <StageColumns {...shared} span="sheet" ticks={[]} onPick={pick} />
      ) : (
        <StageRows {...shared} span="sheet" onPick={pick} />
      ),
    )
    const a = screen.getByRole('button', { name: 'a, 8' }),
      b = screen.getByRole('button', { name: 'b, 4' }),
      zero = screen.getByRole('button', { name: 'c, 0' })
    expect(b).toHaveAttribute('aria-current', 'true')
    expect(b).toHaveAttribute('aria-pressed', 'false')
    expect(a).toHaveAttribute('aria-pressed', 'true')
    expect(a).not.toHaveAttribute('aria-current')
    fireEvent.click(zero)
    expect(pick).toHaveBeenCalledExactlyOnceWith(points[2])
    if (kind === 'rows') expect(within(zero).getByText('—')).toBeInTheDocument()
  },
)

it('columns expose every applied column, including a zero, independently of the current reading', () => {
  render(<StageColumns {...shared} span="sheet" appliedKeys={['a', 'c']} ticks={[]} />)
  expect(screen.getByRole('button', { name: 'a, 8' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'c, 0' })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByRole('button', { name: 'b, 4' })).toHaveAttribute('aria-current', 'true')
})

it('rows with a category fill never render the peak overlay, even when picked', () => {
  const { container, rerender } = render(<StageRows {...shared} span="sheet" />)
  expect(container.querySelectorAll('.stage-peak').length).toBeGreaterThan(0)
  rerender(<StageRows {...shared} span="sheet" fill={() => 'var(--cat-maker-airbus)'} />)
  expect(container.querySelector('.stage-peak')).toBeNull()
  expect(container.querySelector('[data-picked] > .stage-bar[data-fill]')).not.toBeNull()
})

it('labels the tallest column of each mirrored half, even when the halves peak at different heights', () => {
  const hours = [
    { key: 'a', up: 10, down: 1 },
    { key: 'b', up: 2, down: 6 },
    { key: 'c', up: 3, down: 2 },
  ].map((datum) => ({ key: datum.key, datum, label: datum.key }))
  const { container } = render(
    <StageColumns
      points={hours}
      value={(point) => point.datum.up}
      below={(point) => point.datum.down}
      format={(point) => String(point.datum.up)}
      formatBelow={(point) => String(point.datum.down)}
      ariaLabel="Hours"
      inView
      selectedKey="c"
      span="full"
      ticks={[]}
      tallest
    />,
  )
  const tallest = Array.from(container.querySelectorAll('.stage-tallest')).map(
    (node) => node.textContent,
  )
  expect(tallest.sort()).toEqual(['10', '6'])
})

it('columns shrink to fit a narrower band and scroll only once a bar would drop below 4px', () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(288)
  const columns = (count: number) => {
    const ticks = vi.fn(() => [])
    const view = render(
      <StageColumns
        points={Array.from({ length: count }, (_, index) => ({
          key: `c${index}`,
          datum: { flights: index + 1 },
          label: `c${index}`,
        }))}
        value={(point) => point.datum.flights}
        span="sheet"
        ariaLabel="Hours"
        inView
        ticks={ticks}
      />,
    )
    const chart = screen.getByRole('group', { name: 'Hours' })
    const result = {
      width: parseFloat(chart.style.width),
      scrolls: chart.closest('.kc')!.hasAttribute('data-scroll'),
      pitch: (ticks.mock.lastCall as unknown as [number])[0],
    }
    view.unmount()
    return result
  }
  const hours = columns(24)
  expect(hours.width).toBe(288)
  expect(hours.scrolls).toBe(false)
  expect(hours.pitch).toBeCloseTo((13 * 288) / (23 * 13 + 9), 5)
  const many = columns(80)
  expect(many.scrolls).toBe(true)
  expect(many.width).toBeCloseTo(((79 * 13 + 9) * 4) / 9, 5)
})

it('the row label column grows with the reader’s text size, up to 45% of the chart', () => {
  const root = document.documentElement.style
  const labelColumn = () => {
    const view = render(<StageRows {...shared} span="full" />)
    const width = view.container.querySelector('foreignObject')!.getAttribute('width')
    view.unmount()
    return Number(width)
  }
  expect(labelColumn()).toBe(160)
  root.fontSize = '20px'
  expect(labelColumn()).toBe(200)
  root.fontSize = '32px'
  expect(labelColumn()).toBe(WIDTH * 0.45)
})

it.each([
  ['full', '11,001', 54.5],
  ['full', '111,098', 64.7],
  ['sheet', '111,098', 56.1],
] as const)(
  'the %s value column grows for %s so the longest bar keeps its gap',
  (span, text, measured) => {
    const { container } = render(
      <StageRows
        points={priced([text, '27'])}
        value={(point) => point.datum.amount}
        format={(point) => point.datum.text}
        span={span}
        ariaLabel="Longest"
        inView
      />,
    )
    expect(trackEnd(container)).toBeLessThanOrEqual(WIDTH - Math.ceil(measured) - GAP)
  },
)

it('sheet rows fill the plot like desktop rows, between 24px and 36px each', () => {
  const props = {
    value: (point: ReturnType<typeof priced>[number]) => point.datum.amount,
    span: 'sheet' as const,
    ariaLabel: 'Flights',
    inView: true,
  }
  const height = (count: number) => {
    const view = render(
      <StageRows {...props} points={priced(Array.from({ length: count }, String))} />,
    )
    const value = parseFloat(screen.getByRole('group', { name: 'Flights' }).style.height)
    view.unmount()
    return value
  }
  expect([3, 4, 5, 6, 8].map(height)).toEqual([108, 144, 150, 150, 192])
})

it('coarse hit bands stay inside the chart, so no row reaches the control above or below it', () => {
  const seven = priced(Array.from({ length: 7 }, String))
  const props = {
    points: seven,
    value: (point: (typeof seven)[number]) => point.datum.amount,
    span: 'sheet' as const,
    ariaLabel: 'Flights',
    inView: true,
  }
  const { container, rerender } = render(<StageRows {...props} />)
  const svg = container.querySelector('svg')!
  const bands = () =>
    [...container.querySelectorAll('.stage-hit, .stage-reach')].map((band) => {
      const top = Number(band.getAttribute('y'))
      return { top, bottom: top + Number(band.getAttribute('height')) }
    })
  const inside = () =>
    bands().every(({ top, bottom }) => top >= 0 && bottom <= parseFloat(svg.style.height))
  expect(container.querySelector('.stage-hit')).toHaveAttribute('height', '24')
  expect(svg.style.height).toBe('168px')
  expect(container.querySelector('.stage-reach')).toBeNull()
  expect(inside()).toBe(true)

  rerender(<StageRows {...props} start={() => 0} domain={7} axis={[{ at: 7, text: '2026' }]} />)
  const reach = [...container.querySelectorAll('.stage-reach')]
  expect(svg.style.height).toBe('188px')
  expect(reach).toHaveLength(1)
  expect(reach[0]).toHaveAttribute('y', '168')
  expect(reach[0]).toHaveAttribute('height', '10')
  expect(reach[0].closest('[data-kc-key]')).toHaveAttribute('data-kc-key', 'row6')
  expect(inside()).toBe(true)
})

it('short values keep the 48px value column and an explicit width still wins', () => {
  const props = {
    points: priced(['1,516', '27']),
    value: (point: ReturnType<typeof priced>[number]) => point.datum.amount,
    format: (point: ReturnType<typeof priced>[number]) => point.datum.text,
    span: 'full' as const,
    ariaLabel: 'Flights',
    inView: true,
  }
  const { container, rerender } = render(<StageRows {...props} />)
  expect(trackEnd(container)).toBe(WIDTH - 48 - GAP)
  rerender(<StageRows {...props} points={priced(['11,001', '27'])} valueWidth={104} />)
  expect(trackEnd(container)).toBe(WIDTH - 104 - GAP)
})

it('a timeline bar starts at its own position and never leaves the track', () => {
  expect(stageSpan(0, 13, 13, 260)).toEqual({ offset: 0, width: 260 })
  expect(stageSpan(12, 1, 13, 260)).toEqual({ offset: 240, width: 20 })
  const late = stageSpan(99, 1, 100, 260)
  expect(late.width).toBe(5)
  expect(late.offset + late.width).toBeLessThanOrEqual(260)
  expect(stageSpan(6, 0, 13, 260)).toEqual({ offset: 0, width: 4 })
  expect(stageSpan(0, 3, 13, 2).offset).toBe(0)
})

it('axis ticks sit at the track ends when they fit, centre on a narrow track and never overlap', () => {
  const ends = [
    { at: 13, text: '2026' },
    { at: 0, text: '2014' },
  ]
  const read = (room: number) =>
    stageTicks(ends, 13, room).map((tick) => [tick.text, tick.x, tick.anchor])
  expect(read(372)).toEqual([
    ['2014', 0, 'start'],
    ['2026', 372, 'end'],
  ])
  expect(read(48)).toEqual([
    ['2014', 0, 'middle'],
    ['2026', 48, 'middle'],
  ])
  expect(read(20)).toEqual([['2014', 0, 'middle']])
  for (const room of [372, 48, 20]) {
    const ticks = stageTicks(ends, 13, room)
    expect(ticks.every((tick, index) => !index || tick.from > ticks[index - 1].to)).toBe(true)
  }
})

it('rows become a timeline with a labelled axis only when given a start, a domain and ticks', () => {
  const firsts = [
    { key: 'asia', first: 2014 },
    { key: 'europe', first: 2020 },
    { key: 'oceania', first: null },
  ].map((datum) => ({ key: datum.key, datum, label: datum.key }))
  const base = {
    points: firsts,
    value: (point: (typeof firsts)[number]) =>
      point.datum.first === null ? 0 : 2026 - point.datum.first + 1,
    span: 'sheet' as const,
    ariaLabel: 'Firsts',
    inView: true,
  }
  const { container, rerender } = render(<StageRows {...base} />)
  const bars = () => [...container.querySelectorAll('.stage-bar')].map(placed)
  const ticks = () => [...container.querySelectorAll('.stage-tick')]
  const svg = container.querySelector('svg')!
  expect(container.querySelector('.stage-tick, .stage-axis')).toBeNull()
  expect(bars().map((bar) => bar.shift)).toEqual([0, 0, 0])
  expect(svg.style.height).toBe('108px')

  const timeline = {
    start: (point: (typeof firsts)[number]) => (point.datum.first ?? 2020) - 2014,
    domain: 13,
  }
  rerender(
    <StageRows
      {...base}
      {...timeline}
      axis={[
        { at: 0, text: '2014' },
        { at: 13, text: '2026' },
      ]}
    />,
  )
  const room = trackEnd(container) - BAR_X
  expect(ticks().map((tick) => tick.textContent)).toEqual(['2014', '2026'])
  expect(ticks().map((tick) => tick.getAttribute('text-anchor'))).toEqual(['start', 'end'])
  expect(ticks().map((tick) => Number(tick.getAttribute('x')))).toEqual([BAR_X, BAR_X + room])
  expect(container.querySelector('.stage-axis')).not.toBeNull()
  expect(svg.style.height).toBe('128px')
  const [asia, europe, oceania] = bars()
  expect(asia).toEqual({ shift: 0, scale: 1 })
  expect(europe.shift).toBeCloseTo((room * 6) / 13, 2)
  expect(europe.shift + europe.scale * room).toBeCloseTo(room, 0)
  expect(oceania.shift).toBe(0)

  rerender(<StageRows {...base} {...timeline} axis={[{ at: 13, text: '2026' }]} />)
  expect(ticks().map((tick) => tick.getAttribute('text-anchor'))).toEqual(['end'])
  rerender(<StageRows {...base} {...timeline} axis={[{ at: 6, text: '2020' }]} />)
  expect(ticks().map((tick) => tick.getAttribute('text-anchor'))).toEqual(['middle'])
})

it('rows preview on focus by default; with cutName only a cut-off name gets a preview', () => {
  const { unmount } = render(<StageRows {...shared} span="sheet" />)
  fireEvent.focus(screen.getByRole('button', { name: 'a, 8' }))
  expect(screen.getByRole('tooltip', { name: 'a, 8' })).toBeInTheDocument()
  unmount()

  render(<StageRows {...shared} span="sheet" preview={cutName} />)
  const row = screen.getByRole('button', { name: 'a, 8' })
  fireEvent.focus(row)
  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  fireEvent.blur(row)
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(220)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(160)
  fireEvent.focus(row)
  expect(screen.getByRole('tooltip', { name: 'a, 8' })).toBeInTheDocument()
})

it('rows open their tooltip under the bar, clear of the label column', () => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const left = this.matches('.stage-bar') ? BAR_X : 0
    return {
      x: left,
      y: 0,
      left,
      top: 0,
      right: left + 40,
      bottom: 24,
      width: 40,
      height: 24,
      toJSON() {},
    }
  })
  render(<StageRows {...shared} span="sheet" />)
  fireEvent.focus(screen.getByRole('button', { name: 'b, 4' }))
  const tooltip = screen.getByRole('tooltip')
  expect(tooltip.style.left).toBe(`${BAR_X}px`)
  expect(tooltip.style.top).toBe('32px')
})
