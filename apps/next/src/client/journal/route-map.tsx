'use client'

import type { LatLon } from '@kuuki/shared/geo'
import { use, useMemo, type CSSProperties } from 'react'
import {
  MAP_BOX,
  MAP_FADE,
  MAP_FOCUS,
  prepareLand,
  routeMap,
  type Land,
} from './route-map-geometry'

const fade = {
  '--jr-map-fade-from': `${MAP_FADE.from * 100}%`,
  '--jr-map-fade-to': `${MAP_FADE.to * 100}%`,
} as CSSProperties

let land: Promise<Land> | undefined

const loadLand = () =>
  (land ??= fetch('/maps/countries-110m-2.0.2-r2.geojson', { cache: 'force-cache' })
    .then((response): Promise<unknown> => (response.ok ? response.json() : Promise.reject()))
    .then(prepareLand)
    .catch(() => {
      window.addEventListener('online', () => (land = undefined), { once: true })
      return []
    }))

export function RouteMap({ from, to }: { from: LatLon; to: LatLon }) {
  const rings = use(loadLand())
  const map = useMemo(() => (rings.length ? routeMap(rings, from, to) : null), [rings, from, to])
  if (!map) return null
  return (
    <svg
      viewBox={`0 0 ${MAP_BOX.width} ${MAP_BOX.height}`}
      preserveAspectRatio="xMaxYMid meet"
      style={fade}
      aria-hidden="true"
      focusable="false"
    >
      <circle className="jr-map-globe" cx={MAP_FOCUS.x} cy={MAP_FOCUS.y} r={map.radius} />
      <path className="jr-map-land" d={map.land} />
      {map.seams && <path className="jr-map-seam" d={map.seams} />}
      <line
        className="jr-map-route"
        x1={map.from[0]}
        y1={map.from[1]}
        x2={map.to[0]}
        y2={map.to[1]}
      />
      <circle className="jr-map-from" cx={map.from[0]} cy={map.from[1]} r={3} />
      <circle className="jr-map-to" cx={map.to[0]} cy={map.to[1]} r={3.5} />
    </svg>
  )
}
