// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { laneSpan, useLanes } from './use-lanes'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

function Flow({ ids }: { ids: string[] }) {
  const ref = useLanes(ids.join(','))
  return (
    <div ref={ref} data-testid="flow">
      {ids.map((id) => (
        <section key={id} data-id={id} />
      ))}
    </div>
  )
}

function frames() {
  const queue = new Map<number, FrameRequestCallback>()
  let next = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    queue.set(++next, callback)
    return next
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => queue.delete(id))
  return {
    get pending() {
      return queue.size
    },
    flush() {
      const due = [...queue.values()]
      queue.clear()
      act(() => due.forEach((callback) => callback(0)))
    },
  }
}

it('spans each card by its height plus the 16px gap in 4px rows and re-measures when a card resizes', () => {
  const frame = frames()
  const callbacks: ResizeObserverCallback[] = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: ResizeObserverCallback) {
        callbacks.push(cb)
      }
      observe() {}
      disconnect() {}
    },
  )
  const heights: Record<string, number> = { a: 100, b: 41 }
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return heights[this.dataset.id ?? ''] ?? 0
  })
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1400)
  const { getByTestId, container } = render(<Flow ids={['a', 'b']} />)
  const card = (id: string) => container.querySelector<HTMLElement>(`[data-id=${id}]`)!
  expect(getByTestId('flow').dataset.lanes).toBe('2')
  expect(card('a').style.getPropertyValue('--ov-span')).toBe('29')
  expect(card('b').style.getPropertyValue('--ov-span')).toBe('15')
  const resize = (target: HTMLElement, blockSize?: number) =>
    act(() =>
      callbacks[0](
        [
          {
            target,
            borderBoxSize: blockSize === undefined ? undefined : [{ blockSize, inlineSize: 0 }],
          } as unknown as ResizeObserverEntry,
        ],
        {} as ResizeObserver,
      ),
    )
  resize(card('b'), 120)
  resize(card('b'), 200)
  expect(card('b').style.getPropertyValue('--ov-span')).toBe('15')
  expect(frame.pending).toBe(1)
  frame.flush()
  expect(card('b').style.getPropertyValue('--ov-span')).toBe(String(laneSpan(200)))
  const write = vi.spyOn(card('b').style, 'setProperty')
  resize(card('b'), 199)
  frame.flush()
  expect(laneSpan(199)).toBe(laneSpan(200))
  expect(write).not.toHaveBeenCalled()
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1359)
  resize(getByTestId('flow'))
  expect(getByTestId('flow').dataset.lanes).toBe('2')
  frame.flush()
  expect(getByTestId('flow').dataset.lanes).toBe('1')
})

it('drops a pending frame when the flow unmounts', () => {
  const frame = frames()
  const callbacks: ResizeObserverCallback[] = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(cb: ResizeObserverCallback) {
        callbacks.push(cb)
      }
      observe() {}
      disconnect() {}
    },
  )
  const { unmount, getByTestId } = render(<Flow ids={['a']} />)
  act(() =>
    callbacks[0](
      [{ target: getByTestId('flow') } as unknown as ResizeObserverEntry],
      {} as ResizeObserver,
    ),
  )
  expect(frame.pending).toBe(1)
  unmount()
  expect(frame.pending).toBe(0)
})

it('flows in two lanes from a 1360px container, so a 1440px screen has them with a classic scrollbar', () => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1360)
  const { getByTestId } = render(<Flow ids={['a', 'b']} />)
  expect(getByTestId('flow').dataset.lanes).toBe('2')
})
