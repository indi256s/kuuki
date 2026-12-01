import { expect, it } from 'vitest'
import { MAP_BOX, prepareLand, routeMap } from './route-map-geometry'

const land = prepareLand({
  features: [
    {
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-10, 35],
            [50, 35],
            [50, 60],
            [-10, 60],
            [-10, 35],
          ],
        ],
      },
    },
    {
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [0, 0],
            ['x', 1],
            [1, 1],
            [0, 0],
          ],
        ],
      },
    },
    { geometry: null },
  ],
})

it('skips malformed outlines and keeps every drawn coordinate finite inside the card', () => {
  expect(land).toHaveLength(1)
  const routes = [
    [
      { lat: 51.47, lon: -0.45 },
      { lat: 41.67, lon: 44.95 },
    ],
    [
      { lat: 42.4, lon: 18.72 },
      { lat: 44.82, lon: 20.31 },
    ],
    [
      { lat: 35.55, lon: 139.78 },
      { lat: 33.94, lon: -118.41 },
    ],
    [
      { lat: 90, lon: 0 },
      { lat: -90, lon: 0 },
    ],
    [
      { lat: 78.25, lon: 15.47 },
      { lat: -54.84, lon: -68.3 },
    ],
  ]
  for (const [from, to] of routes) {
    const map = routeMap(land, from, to)!
    for (const [x, y] of [map.from, map.to]) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(MAP_BOX.width)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(MAP_BOX.height)
    }
    expect(map.from).not.toEqual(map.to)
    expect(map.land).not.toMatch(/NaN|Infinity/)
  }
  expect(routeMap(land, routes[0][0], routes[0][1])!.land).toMatch(/^M[\d. -]+L/)
})

it('draws no map for a flight that returns to its own airport', () => {
  const place = { lat: 51.47, lon: -0.45 }
  expect(routeMap(land, place, { ...place })).toBeNull()
})

it('marks the antimeridian cut of a split country so it is not drawn as a border', () => {
  const split = prepareLand({
    features: [
      {
        geometry: {
          type: 'MultiPolygon',
          coordinates: [
            [
              [
                [170, 60],
                [180, 60],
                [180, 70],
                [170, 70],
                [170, 60],
              ],
            ],
            [
              [
                [-180, 60],
                [-170, 60],
                [-170, 70],
                [-180, 70],
                [-180, 60],
              ],
            ],
          ],
        },
      },
    ],
  })
  const map = routeMap(split, { lat: 64.7, lon: 177.7 }, { lat: 64.4, lon: -173.2 })!
  expect(map.seams.match(/M/g)).toHaveLength(2)
  expect(routeMap(land, { lat: 51.47, lon: -0.45 }, { lat: 41.67, lon: 44.95 })!.seams).toBe('')
})
