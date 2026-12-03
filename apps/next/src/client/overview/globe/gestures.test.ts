// @vitest-environment jsdom
import type { Map as LibreMap } from 'maplibre-gl'
import { afterEach, expect, it, vi } from 'vitest'
import { attachGlobeGestures, gestureAxis } from './gestures'

function fakeMap() {
  const canvas = document.createElement('canvas')
  const container = document.createElement('div')
  const host = document.createElement('div')
  container.appendChild(canvas)
  host.appendChild(container)
  document.body.appendChild(host)
  const handler = () => ({
    enable: vi.fn(),
    disable: vi.fn(),
    disableRotation: vi.fn(),
  })
  const center = { lng: 30, lat: 40 }
  const map = {
    cooperativeGestures: handler(),
    scrollZoom: handler(),
    dragRotate: handler(),
    touchPitch: handler(),
    keyboard: handler(),
    touchZoomRotate: handler(),
    dragPan: handler(),
    getZoom: () => 1,
    getCenter: () => center,
    getCanvas: () => canvas,
    jumpTo: vi.fn(),
    panBy: vi.fn(),
  }
  return { map, canvas, container, host, center }
}
const attach = (fake: ReturnType<typeof fakeMap>, mode: { fullscreen: boolean; coarse: boolean }) =>
  attachGlobeGestures(fake.map as unknown as LibreMap, fake.host, mode.fullscreen, mode.coarse)
const pointer = (
  target: EventTarget,
  type: string,
  init: { pointerId?: number; pointerType?: string; clientX?: number; clientY?: number } = {},
) => {
  const event = new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    pointerType: 'touch',
    ...init,
  })
  target.dispatchEvent(event)
  return event
}
const modes = [
  { fullscreen: false, coarse: false },
  { fullscreen: true, coarse: false },
  { fullscreen: false, coarse: true },
  { fullscreen: true, coarse: true },
]

afterEach(() => document.body.replaceChildren())

it('decides the axis of a drag only past the threshold', () => {
  expect(gestureAxis(4, 3)).toBeNull()
  expect(gestureAxis(12, 3)).toBe('x')
  expect(gestureAxis(3, 12)).toBe('y')
})

it('leaves vertical swipes on the touch card to the page and spins longitude on horizontal ones', () => {
  const fake = fakeMap()
  attach(fake, { fullscreen: false, coarse: true })
  expect(fake.map.dragPan.disable).toHaveBeenCalled()
  expect(fake.map.dragPan.enable).not.toHaveBeenCalled()
  expect(fake.map.touchZoomRotate.enable).toHaveBeenCalled()

  pointer(fake.canvas, 'pointerdown', { clientX: 100, clientY: 100 })
  const vertical = pointer(fake.canvas, 'pointermove', { clientX: 102, clientY: 140 })
  pointer(fake.canvas, 'pointermove', { clientX: 140, clientY: 150 })
  expect(fake.map.jumpTo).not.toHaveBeenCalled()
  expect(vertical.defaultPrevented).toBe(false)
  pointer(window, 'pointerup')

  pointer(fake.canvas, 'pointerdown', { clientX: 100, clientY: 100 })
  const horizontal = pointer(fake.canvas, 'pointermove', { clientX: 140, clientY: 102 })
  expect(horizontal.defaultPrevented).toBe(true)
  expect(fake.map.jumpTo).toHaveBeenCalledTimes(1)
  const [camera, data] = fake.map.jumpTo.mock.calls[0]
  expect(camera.center[0]).toBeLessThan(fake.center.lng)
  expect(camera.center[1]).toBe(fake.center.lat)
  expect(data).toEqual({ originalEvent: horizontal })

  pointer(fake.canvas, 'pointerdown', { pointerId: 2, clientX: 200, clientY: 100 })
  pointer(fake.canvas, 'pointermove', { clientX: 180, clientY: 102 })
  expect(fake.map.jumpTo).toHaveBeenCalledTimes(1)
})

it('ignores a mouse on the touch card', () => {
  const fake = fakeMap()
  attach(fake, { fullscreen: false, coarse: true })
  pointer(fake.canvas, 'pointerdown', { pointerType: 'mouse', clientX: 100, clientY: 100 })
  pointer(fake.canvas, 'pointermove', { pointerType: 'mouse', clientX: 160, clientY: 100 })
  expect(fake.map.jumpTo).not.toHaveBeenCalled()
})

it('keeps the free drag for a fine pointer and for Fullscreen on touch', () => {
  for (const mode of modes.filter((mode) => mode.fullscreen || !mode.coarse)) {
    const fake = fakeMap()
    const listen = vi.spyOn(fake.host, 'addEventListener')
    attach(fake, mode)
    expect(fake.map.dragPan.enable).toHaveBeenCalled()
    expect(fake.map.dragPan.disable).not.toHaveBeenCalled()
    expect(listen).not.toHaveBeenCalled()
    pointer(fake.canvas, 'pointerdown', { clientX: 100, clientY: 100 })
    pointer(fake.canvas, 'pointermove', { clientX: 160, clientY: 100 })
    expect(fake.map.jumpTo).not.toHaveBeenCalled()
  }
})

it('asks for two fingers or a modifier only on the fine-pointer card', () => {
  for (const mode of modes) {
    const fake = fakeMap()
    attach(fake, mode)
    const cooperative = !mode.coarse && !mode.fullscreen
    expect(fake.map.cooperativeGestures.enable).toHaveBeenCalledTimes(cooperative ? 1 : 0)
    expect(fake.map.cooperativeGestures.disable).toHaveBeenCalledTimes(cooperative ? 0 : 1)
  }
})

it('pans with plain arrow keys in every mode and keeps the map from panning a second time', () => {
  for (const mode of modes) {
    const fake = fakeMap()
    const bubbled = vi.fn()
    fake.container.addEventListener('keydown', bubbled)
    attach(fake, mode)
    for (const [key, offset] of [
      ['ArrowRight', [100, 0]],
      ['ArrowLeft', [-100, 0]],
      ['ArrowUp', [0, -100]],
      ['ArrowDown', [0, 100]],
    ] as const) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      fake.canvas.dispatchEvent(event)
      expect(fake.map.panBy).toHaveBeenLastCalledWith(
        offset,
        { duration: 300 },
        { originalEvent: event },
      )
      expect(event.defaultPrevented).toBe(true)
    }
    expect(fake.map.panBy).toHaveBeenCalledTimes(4)
    expect(bubbled).not.toHaveBeenCalled()
  }
})

it('leaves modified arrows and every other key to the map and the browser', () => {
  const fake = fakeMap()
  const bubbled = vi.fn()
  fake.container.addEventListener('keydown', bubbled)
  attach(fake, { fullscreen: false, coarse: false })
  const inits: KeyboardEventInit[] = [
    { key: 'ArrowRight', shiftKey: true },
    { key: 'ArrowLeft', ctrlKey: true },
    { key: 'ArrowUp', altKey: true },
    { key: 'ArrowDown', metaKey: true },
    { key: '=' },
    { key: 'Tab' },
    { key: 'constructor' },
  ]
  for (const init of inits) {
    const event = new KeyboardEvent('keydown', { ...init, bubbles: true, cancelable: true })
    fake.canvas.dispatchEvent(event)
    expect(event.defaultPrevented).toBe(false)
  }
  expect(fake.map.panBy).not.toHaveBeenCalled()
  expect(bubbled).toHaveBeenCalledTimes(inits.length)
})

it('removes every listener on cleanup', () => {
  for (const mode of modes) {
    const fake = fakeMap()
    const detach = attach(fake, mode)
    detach()
    fake.canvas.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
    )
    pointer(fake.canvas, 'pointerdown', { clientX: 100, clientY: 100 })
    pointer(fake.canvas, 'pointermove', { clientX: 160, clientY: 100 })
    expect(fake.map.panBy).not.toHaveBeenCalled()
    expect(fake.map.jumpTo).not.toHaveBeenCalled()
  }
})
