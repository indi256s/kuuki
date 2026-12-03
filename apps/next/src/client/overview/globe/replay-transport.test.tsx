// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ReplayTransport } from './replay-transport'
import { buildTimeline, monthCandidates, monthEndMs } from './replay'
const timeline = buildTimeline(
  [
    { key: '1', flightId: 1, origin: 'AAA', destination: 'BBB', date: '2019-01-01', weight: 1 },
    { key: '2', flightId: 2, origin: 'AAA', destination: 'BBB', date: '2020-03-01', weight: 1 },
  ],
  12000,
)
const months = monthCandidates(timeline, 12000)
const endOf = (index: number) => monthEndMs(timeline, months, index, 12000)
const props = {
  timeline,
  durationMs: 12000,
  timeMs: 0,
  paused: false,
  setPaused: vi.fn(),
  onOpen: vi.fn(),
  seek: vi.fn(),
  started: true,
  reduced: false,
  locale: 'en' as const,
}

it('previews month starts, commits release and cancels to the actual drag origin with Escape focus return', () => {
  const seek = vi.fn()
  render(<ReplayTransport {...props} timeMs={123} getFrame={() => ({ timeMs: 456 })} seek={seek} />)
  fireEvent.click(screen.getByRole('button', { name: 'JAN 2019' }))
  const range = screen.getByRole('slider', { name: 'Replay month' })
  expect(range).toHaveAttribute('aria-valuetext', 'January 2019')
  fireEvent.pointerDown(range)
  fireEvent.change(range, { target: { value: '1' } })
  expect(seek).toHaveBeenLastCalledWith((31 / 456) * 12000, 'preview')
  fireEvent.pointerUp(range)
  expect(seek).toHaveBeenLastCalledWith((31 / 456) * 12000, 'commit')
  fireEvent.pointerDown(range)
  fireEvent.change(range, { target: { value: '2' } })
  fireEvent.keyDown(range, { key: 'Escape' })
  expect(seek).toHaveBeenLastCalledWith(456, 'cancel')
  expect(screen.getByRole('button', { name: 'JAN 2019' })).toHaveFocus()
})

it('updates the month label and the slider value text across clock ticks, locale changes and replacement timelines', () => {
  const view = render(<ReplayTransport {...props} />)
  expect(screen.getByRole('button', { name: 'JAN 2019' })).toBeVisible()
  view.rerender(<ReplayTransport {...props} timeMs={11999} />)
  expect(screen.getByRole('button', { name: 'MAR 2020' })).toBeVisible()
  expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'March 2020')
  view.rerender(<ReplayTransport {...props} timeMs={11999} locale="ru" />)
  expect(screen.getByRole('button', { name: 'МАРТ 2020 Г.' })).toBeVisible()
  expect(screen.getByRole('slider')).toHaveAttribute('aria-valuetext', 'март 2020 г.')
  const next = buildTimeline(
    [{ key: '3', flightId: 3, origin: 'AAA', destination: 'BBB', date: '2026-06-01', weight: 1 }],
    12000,
  )
  view.rerender(<ReplayTransport {...props} timeline={next} />)
  expect(screen.getByRole('button', { name: 'JUN 2026' })).toBeVisible()
})

it('marks the month button as the opener of the scrubber', () => {
  render(<ReplayTransport {...props} />)
  const month = screen.getByRole('button', { name: 'JAN 2019' })
  expect(month.querySelector('svg')).not.toBeNull()
  expect(month).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(month)
  expect(month).toHaveAttribute('aria-expanded', 'true')
  fireEvent.click(month)
  expect(month).toHaveAttribute('aria-expanded', 'false')
})

it('opens as one labelled Play button and hands focus to Pause once replay starts', () => {
  const setPaused = vi.fn()
  const view = render(
    <ReplayTransport {...props} started={false} paused setPaused={setPaused} seek={vi.fn()} />,
  )
  expect(screen.queryByRole('slider')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Replay routes month by month' }))
  expect(setPaused).toHaveBeenCalledWith(false)
  view.rerender(<ReplayTransport {...props} paused={false} setPaused={setPaused} seek={vi.fn()} />)
  expect(screen.getByRole('button', { name: 'Pause replay' })).toHaveFocus()
})

it('offers one Month by month button under reduced motion and opens the scrubber on the last month', () => {
  const setPaused = vi.fn(),
    onOpen = vi.fn(),
    seek = vi.fn()
  const still = { ...props, reduced: true, started: false, paused: true, setPaused, onOpen, seek }
  const view = render(<ReplayTransport {...still} />)
  const buttons = screen.getAllByRole('button')
  expect(buttons).toHaveLength(1)
  expect(buttons[0]).toHaveAccessibleName('Show routes month by month')
  expect(buttons[0]).toHaveTextContent('Month by month')
  expect(buttons[0].querySelector('svg')).toBeNull()
  expect(screen.queryByRole('slider')).toBeNull()
  expect(seek).not.toHaveBeenCalled()

  fireEvent.click(buttons[0])
  expect(onOpen).toHaveBeenCalledTimes(1)
  expect(seek).toHaveBeenCalledTimes(1)
  expect(seek).toHaveBeenLastCalledWith(endOf(months.length - 1), 'commit')
  expect(endOf(months.length - 1)).toBeLessThan(12000)

  view.rerender(<ReplayTransport {...still} started timeMs={endOf(months.length - 1)} />)
  const range = screen.getByRole('slider', { name: 'Month' })
  expect(range).toHaveFocus()
  expect(range).toHaveValue(String(months.length - 1))
  expect(screen.getByRole('button', { name: 'MAR 2020' })).toHaveAttribute('aria-expanded', 'true')
  expect(setPaused).not.toHaveBeenCalled()
})

it('names the reduced-motion button and slider in Russian', () => {
  const view = render(<ReplayTransport {...props} reduced started={false} locale="ru" />)
  const button = screen.getByRole('button', { name: 'Показать маршруты по месяцам' })
  expect(button).toHaveTextContent('По месяцам')
  view.rerender(<ReplayTransport {...props} reduced locale="ru" />)
  expect(screen.getByRole('slider', { name: 'Месяц' })).toBeInTheDocument()
})

it('scrubs month ends under reduced motion with no play control and no seek of its own on mount', () => {
  const setPaused = vi.fn(),
    seek = vi.fn()
  const last = months.length - 1
  render(
    <ReplayTransport {...props} reduced timeMs={endOf(last)} setPaused={setPaused} seek={seek} />,
  )
  expect(seek).not.toHaveBeenCalled()
  expect(screen.getAllByRole('button')).toHaveLength(1)
  expect(screen.getByRole('button', { name: 'MAR 2020' })).toBeVisible()
  expect(screen.queryByRole('button', { name: /replay/i })).toBeNull()
  const range = screen.getByRole('slider', { name: 'Month' })
  expect(range).toHaveValue(String(last))

  fireEvent.keyDown(range, { key: 'ArrowLeft' })
  expect(seek).toHaveBeenLastCalledWith(endOf(last - 1), 'commit')
  expect(endOf(last - 1)).toBeGreaterThan(months[last - 1].startMs)
  expect(endOf(last - 1)).toBeLessThan(months[last].startMs)

  fireEvent.pointerDown(range)
  fireEvent.change(range, { target: { value: '0' } })
  expect(seek).toHaveBeenLastCalledWith(endOf(0), 'preview')
  fireEvent.pointerUp(range)
  expect(seek).toHaveBeenLastCalledWith(endOf(0), 'commit')
  expect(setPaused).not.toHaveBeenCalled()
})

it('renders no transport under reduced motion when every flight is in one month', () => {
  const single = buildTimeline(
    [
      { key: '1', flightId: 1, origin: 'AAA', destination: 'BBB', date: '2026-06-01', weight: 1 },
      { key: '2', flightId: 2, origin: 'BBB', destination: 'AAA', date: '2026-06-20', weight: 1 },
    ],
    12000,
  )
  const view = render(<ReplayTransport {...props} timeline={single} reduced started={false} />)
  expect(view.container).toBeEmptyDOMElement()
  view.rerender(<ReplayTransport {...props} timeline={single} reduced />)
  expect(view.container).toBeEmptyDOMElement()
  view.rerender(<ReplayTransport {...props} timeline={single} started={false} />)
  expect(screen.getByRole('button', { name: 'Replay routes month by month' })).toBeVisible()
})
