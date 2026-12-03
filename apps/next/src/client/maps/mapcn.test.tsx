// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Map } from './mapcn'

const state = vi.hoisted(() => ({ canvases: [] as HTMLCanvasElement[] }))
vi.mock('maplibre-gl', () => ({
  setWorkerUrl: () => {},
  Map: class {
    canvas = document.createElement('canvas')
    touchZoomRotate = { disableRotation: () => {} }
    constructor(options: { container: HTMLElement }) {
      this.canvas.setAttribute('role', 'region')
      this.canvas.setAttribute('aria-label', 'Map')
      options.container.appendChild(this.canvas)
      state.canvases.push(this.canvas)
    }
    getCanvas() {
      return this.canvas
    }
    loaded() {
      return true
    }
    on() {}
    off() {}
    remove() {}
    setPaintProperty() {}
  },
}))

beforeEach(() => {
  state.canvases.length = 0
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(((type: string) =>
    type === 'webgl2' ? { getExtension: () => null } : null) as never)
})
afterEach(() => vi.restoreAllMocks())

it('keeps the canvas out of the tab order and the host hidden unless a keyboard label is given', () => {
  const view = render(
    <Map onError={vi.fn()}>
      <span />
    </Map>,
  )
  const [canvas] = state.canvases
  expect(canvas.tabIndex).toBe(-1)
  expect(canvas).toHaveAttribute('role', 'region')
  expect(canvas).toHaveAttribute('aria-label', 'Map')
  expect(view.container.querySelector('.route-map-canvas')).toHaveAttribute('aria-hidden', 'true')
})

it('makes the canvas a named tab stop for a keyboard label and gives it back when the label goes', () => {
  const onError = vi.fn()
  const view = render(
    <Map onError={onError} className="globe" keyboard={{ label: 'Globe', describedBy: 'x' }}>
      <span />
    </Map>,
  )
  const [canvas] = state.canvases
  const host = view.container.querySelector('.globe')
  expect(canvas.tabIndex).toBe(0)
  expect(canvas).toHaveAttribute('role', 'application')
  expect(canvas).toHaveAttribute('aria-label', 'Globe')
  expect(canvas).toHaveAttribute('aria-describedby', 'x')
  expect(host).not.toHaveAttribute('aria-hidden')

  view.rerender(
    <Map onError={onError} className="globe" keyboard={{ label: 'Глобус', describedBy: 'x' }}>
      <span />
    </Map>,
  )
  expect(state.canvases).toHaveLength(1)
  expect(canvas.tabIndex).toBe(0)
  expect(canvas).toHaveAttribute('role', 'application')
  expect(canvas).toHaveAttribute('aria-label', 'Глобус')

  view.rerender(
    <Map onError={onError} className="globe">
      <span />
    </Map>,
  )
  expect(state.canvases).toHaveLength(1)
  expect(canvas.tabIndex).toBe(-1)
  expect(canvas).toHaveAttribute('role', 'region')
  expect(canvas).toHaveAttribute('aria-label', 'Map')
  expect(canvas).not.toHaveAttribute('aria-describedby')
  expect(host).toHaveAttribute('aria-hidden', 'true')
  expect(onError).not.toHaveBeenCalled()
})
