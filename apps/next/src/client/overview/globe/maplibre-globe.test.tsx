// @vitest-environment jsdom
import type { ReactNode } from 'react'
import { act, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Map as LibreMap } from 'maplibre-gl'
import type { GlobeData } from '@kuuki/shared/overview/globe'
import { Map as MapCanvas, useMap } from '../../maps/mapcn'
import { createUIBus } from '../store/ui-bus'
import { buildTimeline, createReplaySchedule } from './replay'
import { MaplibreGlobe, type MaplibreGlobeProps } from './maplibre-globe'
import * as atlas from './atlas'

vi.mock('../../maps/mapcn', () => ({
  Map: vi.fn(({ children }: { children: ReactNode }) => children),
  useMap: vi.fn(() => ({ map: null, ready: false, themeRevision: 0 })),
}))
vi.mock('../../maps/resolve-color', () => ({ resolveColor: (value: string) => `c(${value})` }))
vi.mock('./gestures', () => ({ attachGlobeGestures: vi.fn() }))
vi.mock('../../maps/flightcn', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../maps/flightcn')>()),
  FlightPlane: ({ from, to }: { from: [number, number]; to: [number, number] }) => (
    <span data-testid="plane">{`${from.join(',')} → ${to.join(',')}`}</span>
  ),
}))
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.mocked(useMap).mockReturnValue({ map: null, ready: false, themeRevision: 0 })
})

function makeProps(): MaplibreGlobeProps {
  const all: GlobeData = {
    routes: [{ key: 'CDG-LHR', a: 'CDG', b: 'LHR', count: 12 }],
    ghosts: [{ id: 2, origin: 'LHR', destination: 'CDG', date: '2027-01-01' }],
    airports: [
      { iata: 'LHR', count: 12 },
      { iata: 'CDG', count: 12 },
    ],
    countries: [],
    ghostCountries: [],
    ghostRoutes: [],
    ground: [],
    centroid: null,
  }
  return {
    globe: all,
    all,
    airports: {
      LHR: { lat: 51.47, lon: -0.454, country: 'GB', city: 'London', name: 'Heathrow' },
      CDG: { lat: 49.01, lon: 2.55, country: 'FR', city: 'Paris', name: 'Charles de Gaulle' },
    },
    filter: {},
    travelScope: 'all',
    locale: 'en',
    fullscreen: false,
    active: false,
    reduced: true,
    bus: createUIBus(),
    isCurrent: () => true,
    onScope: vi.fn(),
    routeDistances: new Map(),
    timeline: [],
    still: false,
    replay: {
      ...createReplaySchedule([], 12000).advance(0),
      seek: vi.fn(),
      getFrame: () => createReplaySchedule([], 12000).advance(0),
      subscribe: () => () => {},
    },
    onReady: vi.fn(),
    onError: vi.fn(),
  }
}

it('keeps the whole globe inside the viewport on mount, resize and fullscreen, and leaves the camera alone on filtering', () => {
  const container = { clientWidth: 358, clientHeight: 358 }
  const fieldOfView = 36.86989764584402
  let latitude = 45
  let zoom = 0
  let resize: (() => void) | undefined
  const move = (camera: { center?: [number, number]; zoom: number }) => {
    latitude = camera.center?.[1] ?? latitude
    zoom = camera.zoom
  }
  const map = {
    getContainer: () => container,
    getVerticalFieldOfView: () => fieldOfView,
    getCenter: () => ({ lat: latitude }),
    setMaxZoom: vi.fn(),
    setMinZoom: vi.fn(),
    jumpTo: move,
    flyTo: move,
    on: (_event: string, handler: () => void) => {
      resize = handler
    },
    off: vi.fn(),
  }
  vi.mocked(useMap).mockReturnValue({
    map: map as unknown as LibreMap,
    ready: true,
    themeRevision: 0,
  })
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise(() => {})),
  )
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const props = { ...makeProps(), active: true }
  const { rerender, unmount } = render(<MaplibreGlobe {...props} />)
  const expectContained = () => {
    const radius = (512 * 2 ** zoom) / (2 * Math.PI * Math.cos((latitude * Math.PI) / 180))
    const distance = container.clientHeight / (2 * Math.tan((fieldOfView * Math.PI) / 360))
    const apparentRadius = (distance * radius) / Math.sqrt((distance + radius) ** 2 - radius ** 2)
    expect(apparentRadius).toBeCloseTo(
      Math.min(container.clientWidth, container.clientHeight) / 2 - 16,
      8,
    )
  }
  expectContained()
  rerender(
    <MaplibreGlobe
      {...props}
      filter={{ countries: ['GB'] }}
      globe={{ ...props.globe, centroid: { lat: 70, lon: 0 } }}
      reduced={false}
    />,
  )
  expect(latitude).toBe(20)
  expectContained()
  container.clientWidth = 960
  container.clientHeight = 520
  act(() => resize?.())
  expectContained()
  container.clientWidth = 390
  container.clientHeight = 844
  rerender(<MaplibreGlobe {...props} fullscreen />)
  act(() => resize?.())
  expectContained()
  unmount()
})

it('keeps idle routes free of aircraft and follows only the focused route, including reduced motion', async () => {
  vi.mocked(useMap).mockReturnValue({ map: null, ready: true, themeRevision: 0 })
  vi.spyOn(atlas, 'isLand').mockReturnValue(true)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ type: 'FeatureCollection', features: [] }),
    })),
  )
  const props = { ...makeProps(), active: true }
  props.globe.routes.push({ key: 'CDG-JFK', a: 'CDG', b: 'JFK', count: 1 })
  props.airports.JFK = { lat: 40.64, lon: -73.78, country: 'US', city: 'New York', name: 'JFK' }
  let rerender!: ReturnType<typeof render>['rerender']
  await act(async () => {
    ;({ rerender } = render(<MaplibreGlobe {...props} />))
  })
  expect(screen.queryAllByTestId('plane')).toHaveLength(0)
  act(() => props.bus.setFocusRoute('CDG-LHR'))
  expect(screen.getAllByTestId('plane')).toHaveLength(1)
  expect(screen.getByTestId('plane')).toHaveTextContent('2.55,49.01 → -0.454,51.47')
  act(() => props.bus.setFocusRoute('CDG-JFK'))
  expect(screen.getAllByTestId('plane')).toHaveLength(1)
  expect(screen.getByTestId('plane')).toHaveTextContent('2.55,49.01 → -73.78,40.64')
  rerender(<MaplibreGlobe {...props} reduced={false} />)
  expect(screen.getAllByTestId('plane')).toHaveLength(1)
  act(() => props.bus.setFocusRoute(null))
  expect(screen.queryAllByTestId('plane')).toHaveLength(0)
})

it('releases a removed route selection so the current focused route keeps its aircraft', async () => {
  const listeners = new Map<string, (event: { point: { x: number; y: number } }) => void>()
  const map = {
    addSource() {},
    setFontFaces() {},
    addLayer() {},
    getSource: () => ({ setData() {} }),
    getLayer: () => true,
    getStyle: () => ({ layers: [] }),
    hasImage: () => false,
    setPaintProperty() {},
    removeLayer() {},
    removeSource() {},
    loaded: () => true,
    once() {},
    on: (event: string, listener: (event: { point: { x: number; y: number } }) => void) =>
      listeners.set(event, listener),
    off: (event: string) => listeners.delete(event),
    getContainer: () => ({ clientWidth: 358, clientHeight: 358 }),
    getVerticalFieldOfView: () => 36.86989764584402,
    getCenter: () => ({ lat: 0 }),
    setMaxZoom() {},
    setMinZoom() {},
    jumpTo() {},
    queryRenderedFeatures: () => [{ properties: { key: 'CDG-LHR' } }],
  }
  vi.mocked(useMap).mockReturnValue({
    map: map as unknown as LibreMap,
    ready: true,
    themeRevision: 0,
  })
  vi.spyOn(atlas, 'isLand').mockReturnValue(true)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ type: 'FeatureCollection', features: [] }),
    })),
  )
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const props = { ...makeProps(), active: true }
  const remaining = { key: 'CDG-JFK', a: 'CDG', b: 'JFK', count: 1 }
  props.globe.routes.push(remaining)
  props.airports.JFK = { lat: 40.64, lon: -73.78, country: 'US', city: 'New York', name: 'JFK' }
  let rerender!: ReturnType<typeof render>['rerender']
  await act(async () => {
    ;({ rerender } = render(<MaplibreGlobe {...props} />))
  })
  act(() => listeners.get('click')?.({ point: { x: 50, y: 50 } }))
  expect(screen.getByRole('dialog', { name: 'CDG ↔ LHR' })).toBeInTheDocument()
  expect(screen.getByTestId('plane')).toHaveTextContent('2.55,49.01 → -0.454,51.47')
  act(() => props.bus.setFocusRoute('CDG-JFK'))
  rerender(<MaplibreGlobe {...props} globe={{ ...props.globe, routes: [remaining] }} />)
  expect(screen.queryByRole('dialog', { name: 'CDG ↔ LHR' })).not.toBeInTheDocument()
  expect(screen.getByTestId('plane')).toHaveTextContent('2.55,49.01 → -73.78,40.64')
})

it('draws ground between the ghosts and the flights, keeps it out of clicks, and drops flight context under ground', async () => {
  const listeners = new Map<string, (event: { point: { x: number; y: number } }) => void>()
  const added: Array<{ id: string; beforeId?: string; paint?: Record<string, unknown> }> = []
  const data = new Map<string, GeoJSON.FeatureCollection>()
  const query = vi.fn((..._args: unknown[]) => [])
  const map = {
    addSource: vi.fn(),
    setFontFaces() {},
    addLayer: (layer: { id: string }) => added.push(layer),
    getSource: (id: string) => ({
      setData: (value: GeoJSON.FeatureCollection) => data.set(id, value),
    }),
    getLayer: () => true,
    getStyle: () => ({ layers: [] }),
    hasImage: () => false,
    setPaintProperty() {},
    removeLayer() {},
    removeSource() {},
    once() {},
    on: (event: string, listener: (event: { point: { x: number; y: number } }) => void) =>
      listeners.set(event, listener),
    off: (event: string) => listeners.delete(event),
    getContainer: () => ({ clientWidth: 358, clientHeight: 358 }),
    getVerticalFieldOfView: () => 36.86989764584402,
    getCenter: () => ({ lat: 0 }),
    getMaxZoom: () => 8,
    setMaxZoom() {},
    setMinZoom() {},
    jumpTo() {},
    fitBounds: vi.fn(),
    queryRenderedFeatures: query,
  }
  vi.mocked(useMap).mockReturnValue({
    map: map as unknown as LibreMap,
    ready: true,
    themeRevision: 0,
  })
  vi.spyOn(atlas, 'isLand').mockReturnValue(true)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => ({ type: 'FeatureCollection', features: [] }),
    })),
  )
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const base = makeProps()
  const ground: GlobeData['ground'] = [
    {
      id: 'a',
      mode: 'rail',
      planned: false,
      runs: [
        [
          [2.35, 48.85],
          [4.35, 50.85],
        ],
      ],
    },
    {
      id: 'b',
      mode: 'road',
      planned: true,
      runs: [
        [
          [4.35, 50.85],
          [6.96, 50.94],
        ],
      ],
    },
  ]
  const props: MaplibreGlobeProps = {
    ...base,
    active: true,
    travelScope: 'ground',
    globe: { ...base.globe, routes: [], airports: [], ghosts: [], ground },
  }
  await act(async () => {
    render(<MaplibreGlobe {...props} />)
  })
  const order = added.map((layer) => layer.id)
  const before = (a: string, b: string) => expect(order.indexOf(a)).toBeLessThan(order.indexOf(b))
  before('globe-ghost-countries', 'globe-ground-casing')
  before('globe-ground-casing', 'globe-ground-line')
  before('globe-ground-line', 'globe-ground-rail-ties')
  before('globe-ground-rail-ties', 'globe-ground-road-dots')
  before('globe-ground-road-dots', 'globe-route-casing')
  before('globe-route-lines', 'globe-upcoming')
  before('globe-upcoming', 'globe-airport-dots')
  before('globe-microstate-dots', 'globe-ground-city-squares')
  before('globe-ground-city-squares', 'globe-airport-labels')
  const planned = ['case', ['get', 'planned'], 0.35, 1]
  expect(added.find((l) => l.id === 'globe-ground-line')?.paint?.['line-opacity']).toEqual(planned)
  expect(added.find((l) => l.id === 'globe-ground-city-squares')?.paint?.['icon-opacity']).toEqual(
    planned,
  )
  expect(data.get('globe-routes')?.features).toEqual([])
  expect(data.get('globe-ground')?.features).toHaveLength(2)
  const cities = data.get('globe-ground-cities')?.features ?? []
  expect(cities).toHaveLength(3)
  expect(cities.find((c) => c.properties?.planned === false)).toBeDefined()
  expect(cities.filter((c) => c.properties?.planned === true).map((c) => c.geometry)).toHaveLength(
    1,
  )
  expect(map.fitBounds).toHaveBeenCalledWith(
    [
      [expect.closeTo(2.35), 48.85],
      [expect.closeTo(6.96), 50.94],
    ],
    expect.objectContaining({ maxZoom: 8, duration: 0 }),
  )
  act(() => listeners.get('click')?.({ point: { x: 50, y: 50 } }))
  expect(query.mock.calls[0]?.[1]).toEqual({ layers: ['globe-route-lines'] })
})

function fakeMap() {
  const container = { clientWidth: 358, clientHeight: 358 }
  const camera = { lat: 0, lng: 0 }
  const handlers = new Map<string, (event?: unknown) => void>()
  const once = new Map<string, (event?: unknown) => void>()
  const layers: Array<{
    id: string
    type?: string
    source?: string
    paint?: Record<string, unknown>
  }> = []
  const paint: Array<[string, string, unknown]> = []
  const state = new Map<string, Record<string, unknown>>()
  const map = {
    setFontFaces() {},
    addSource: vi.fn(),
    addLayer: (layer: (typeof layers)[number]) => layers.push(layer),
    getSource: () => ({ setData() {} }),
    getLayer: (id: string) => layers.some((layer) => layer.id === id),
    getStyle: () => ({ layers: [] }),
    hasImage: () => false,
    setPaintProperty: (layer: string, property: string, value: unknown) =>
      paint.push([layer, property, value]),
    removeLayer: vi.fn(),
    removeSource: vi.fn(),
    getFeatureState: ({ id }: { id: string }) => state.get(id) ?? {},
    setFeatureState: vi.fn(({ id }: { id: string }, value: Record<string, unknown>) => {
      state.set(id, value)
    }),
    on: (event: string, handler: (event?: unknown) => void) => handlers.set(event, handler),
    once: vi.fn((event: string, handler: (event?: unknown) => void) => once.set(event, handler)),
    off: vi.fn(),
    getContainer: () => container,
    getVerticalFieldOfView: () => 36.86989764584402,
    getCenter: () => camera,
    getZoom: () => 1,
    getMinZoom: () => 0,
    getMaxZoom: () => 8,
    setMaxZoom: vi.fn(),
    setMinZoom: vi.fn(),
    jumpTo: vi.fn((_camera: { center?: [number, number]; zoom: number }) => {}),
    flyTo: vi.fn((_camera: { center?: [number, number]; zoom: number }) => {}),
    fitBounds: vi.fn(),
    queryRenderedFeatures: () => [],
  }
  vi.mocked(useMap).mockReturnValue({
    map: map as unknown as LibreMap,
    ready: true,
    themeRevision: 0,
  })
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  const lastPaint = (layer: string, property: string) =>
    paint.findLast((entry) => entry[0] === layer && entry[1] === property)?.[2]
  return { map, camera, handlers, once, layers, lastPaint }
}
const pendingAtlas = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise(() => {})),
  )
const loadedAtlas = (codes: string[]) => {
  vi.spyOn(atlas, 'isLand').mockReturnValue(true)
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => ({
        type: 'FeatureCollection',
        features: codes.map((id) => ({
          type: 'Feature',
          id,
          properties: { id },
          geometry: { type: 'Polygon', coordinates: [] },
        })),
      }),
    })),
  )
}
const framedProps = (): MaplibreGlobeProps => {
  const base = makeProps()
  return {
    ...base,
    active: true,
    reduced: false,
    globe: { ...base.globe, centroid: { lat: 50, lon: 10 } },
  }
}

it('frames a new map with a jump, so no flight can be cut short while the canvas is still hidden', () => {
  const { map } = fakeMap()
  pendingAtlas()
  render(<MaplibreGlobe {...framedProps()} />)
  expect(map.flyTo).not.toHaveBeenCalled()
  expect(map.jumpTo.mock.lastCall?.[0].center).toEqual([10, 50])
  expect(map.once).not.toHaveBeenCalled()
})

it('lands on the framing target when a resize interrupts the flight back from Fullscreen, and keeps the centre once that flight has ended', () => {
  const reactivated = () => {
    const fake = fakeMap()
    pendingAtlas()
    const props = framedProps()
    const view = render(<MaplibreGlobe {...props} />)
    view.rerender(<MaplibreGlobe {...props} active={false} />)
    view.rerender(<MaplibreGlobe {...props} />)
    expect(fake.map.flyTo).toHaveBeenCalledTimes(1)
    expect(fake.map.flyTo.mock.lastCall?.[0].center).toEqual([10, 50])
    return { ...fake, view }
  }

  const interrupted = reactivated()
  act(() => interrupted.handlers.get('resize')?.())
  expect(interrupted.map.jumpTo.mock.lastCall?.[0].center).toEqual([10, 50])
  interrupted.camera.lat = 30
  act(() => interrupted.handlers.get('resize')?.())
  expect(interrupted.map.jumpTo.mock.lastCall?.[0]).not.toHaveProperty('center')
  interrupted.view.unmount()

  const settled = reactivated()
  settled.once.get('moveend')?.()
  settled.camera.lat = 30
  act(() => settled.handlers.get('resize')?.())
  expect(settled.map.jumpTo.mock.lastCall?.[0]).not.toHaveProperty('center')
  settled.view.unmount()

  const clamped = reactivated()
  clamped.map.setMinZoom.mockImplementation(() => clamped.once.get('moveend')?.())
  act(() => clamped.handlers.get('resize')?.())
  expect(clamped.map.jumpTo.mock.lastCall?.[0].center).toEqual([10, 50])
})

it('turns a globe with nothing to centre on to the longitude of the browser time zone', () => {
  const { map } = fakeMap()
  pendingAtlas()
  vi.spyOn(Date.prototype, 'getTimezoneOffset').mockReturnValue(-180)
  render(<MaplibreGlobe {...makeProps()} active />)
  expect(map.jumpTo.mock.lastCall?.[0].center).toEqual([45, 20])
})

it('names the canvas for the keyboard and describes its keys in the page language', () => {
  vi.mocked(MapCanvas).mockClear()
  const view = render(<MaplibreGlobe {...makeProps()} />)
  const english = vi.mocked(MapCanvas).mock.lastCall?.[0].keyboard
  expect(english?.label).toBe('Globe')
  const keys = document.getElementById(english?.describedBy ?? '')
  expect(keys).toHaveClass('sr-only')
  expect(keys).toHaveTextContent('Arrow keys turn the globe. Plus and minus zoom in and out.')
  view.rerender(<MaplibreGlobe {...makeProps()} locale="ru" />)
  const russian = vi.mocked(MapCanvas).mock.lastCall?.[0].keyboard
  expect(russian?.label).toBe('Глобус')
  expect(russian?.describedBy).toBe(english?.describedBy)
  expect(keys).toHaveTextContent('Стрелки поворачивают глобус. Плюс и минус меняют масштаб.')
})

it('outlines countries and microstate dots in the three weak visit buckets with the heat contour', async () => {
  const { map, layers, lastPaint } = fakeMap()
  loadedAtlas(['GB'])
  vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: (name: string) => name }))
  let view!: ReturnType<typeof render>
  await act(async () => {
    view = render(<MaplibreGlobe {...makeProps()} active />)
  })
  const order = layers.map((layer) => layer.id)
  const contour = layers.find((layer) => layer.id === 'globe-visit-contour')
  expect(order.indexOf('globe-ghost-countries')).toBeLessThan(order.indexOf('globe-visit-contour'))
  expect(order.indexOf('globe-visit-contour')).toBeLessThan(order.indexOf('globe-ground-casing'))
  expect(contour).toMatchObject({ type: 'line', source: 'globe-countries' })
  expect(contour?.paint).toEqual({
    'line-width': 1,
    'line-opacity': [
      'case',
      [
        'all',
        ['>=', ['to-number', ['feature-state', 'bucket'], 0], 1],
        ['<=', ['to-number', ['feature-state', 'bucket'], 0], 3],
      ],
      1,
      0,
    ],
  })
  expect(lastPaint('globe-visit-contour', 'line-color')).toBe('c(--heat-contour)')
  const dots = layers.find((layer) => layer.id === 'globe-microstate-dots')
  expect(dots?.paint?.['circle-stroke-width']).toEqual([
    'case',
    ['all', ['>=', ['get', 'bucket'], 1], ['<=', ['get', 'bucket'], 3]],
    1,
    0,
  ])
  expect(dots?.paint?.['circle-stroke-opacity']).toEqual(['get', 'opacity'])
  expect(lastPaint('globe-microstate-dots', 'circle-stroke-color')).toBe('c(--heat-contour)')
  view.unmount()
  expect(map.removeLayer).toHaveBeenCalledWith('globe-visit-contour')
})

const replayed = () => {
  const base = makeProps()
  const timeline = buildTimeline(
    [{ key: 'k', flightId: 1, origin: 'CDG', destination: 'LHR', date: '2024-01-01', weight: 12 }],
    12000,
  )
  const countries = [
    { code: 'FR', visits: 12 },
    { code: 'GB', visits: 12 },
  ]
  const props: MaplibreGlobeProps = {
    ...base,
    active: true,
    reduced: false,
    timeline,
    globe: { ...base.globe, countries },
  }
  const reveal = (...keys: string[]) => ({ ...base.replay, arcs: new Set(keys) })
  return { props, reveal }
}

it('lights routes by the replay clock under reduced motion too, and lights every route while still', async () => {
  const { lastPaint } = fakeMap()
  loadedAtlas([])
  const { props, reveal } = replayed()
  let view!: ReturnType<typeof render>
  await act(async () => {
    view = render(<MaplibreGlobe {...props} reduced replay={reveal('k')} />)
  })
  const opacity = () => lastPaint('globe-route-lines', 'line-opacity') as unknown[]
  expect(opacity()[3]).toEqual(['in', ['get', 'key'], ['literal', ['CDG-LHR']]])
  view.rerender(<MaplibreGlobe {...props} reduced replay={reveal()} />)
  expect(opacity()[3]).toEqual(['in', ['get', 'key'], ['literal', []]])
  view.rerender(<MaplibreGlobe {...props} reduced replay={reveal()} still />)
  expect(opacity()[3]).toBe(true)
})

it('fills a country as the replay reveals its flights and writes only the states that change', async () => {
  const { map } = fakeMap()
  loadedAtlas(['GB', 'DE'])
  const { props, reveal } = replayed()
  let view!: ReturnType<typeof render>
  await act(async () => {
    view = render(<MaplibreGlobe {...props} />)
  })
  const country = { source: 'globe-countries', id: 'GB' }
  expect(map.setFeatureState).toHaveBeenCalledWith(country, { bucket: 0, ghost: false })
  expect(map.setFeatureState).toHaveBeenCalledTimes(2)

  const revealed = { ...props, replay: reveal('k') }
  view.rerender(<MaplibreGlobe {...revealed} />)
  expect(map.setFeatureState).toHaveBeenCalledTimes(3)
  expect(map.setFeatureState).toHaveBeenLastCalledWith(country, { bucket: 4, ghost: false })

  view.rerender(<MaplibreGlobe {...revealed} />)
  view.rerender(<MaplibreGlobe {...props} replay={reveal('k')} />)
  expect(map.setFeatureState).toHaveBeenCalledTimes(3)

  view.rerender(<MaplibreGlobe {...props} replay={reveal()} />)
  expect(map.setFeatureState).toHaveBeenLastCalledWith(country, { bucket: 0, ghost: false })
  view.rerender(<MaplibreGlobe {...props} replay={reveal()} still />)
  expect(map.setFeatureState).toHaveBeenLastCalledWith(country, { bucket: 4, ghost: false })
})
