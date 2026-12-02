'use client'

import { useReducedMotion } from 'motion/react'
import {
  Suspense,
  use,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react'
import { formatDuration, type Locale } from '../../lib/format'
import {
  landPath,
  railOffset,
  skyStory,
  type Sky,
  type SkyLight,
  type SkyRoute,
  type SkyStory,
  type SkyView,
  type SunSide,
} from './flight-sky'
import { INTRO_MS, mountScrub } from './flight-sky-scrub'
import { loadLand } from './route-map'
import './flight-sky.css'

const copy = {
  en: {
    slider: 'Moment of the flight',
    north: 'N',
    sun: {
      day: {
        ahead: 'Sun ahead',
        behind: 'Sun behind',
        right: 'Sun on the right',
        left: 'Sun on the left',
      },
      low: {
        ahead: 'Low sun ahead',
        behind: 'Low sun behind',
        right: 'Low sun on the right',
        left: 'Low sun on the left',
      },
    },
    twilight: 'Twilight',
    night: 'Night',
    event: { sunset: 'Sunset', sunrise: 'Sunrise' },
    beforeArrival: (event: string, span: string) => `${event} · ${span} before arrival`,
    elapsed: (event: string, span: string) => `${event} · ${span} in`,
    value: (span: string) => `${span} in`,
    side: { left: ' on your left', right: ' on your right' },
    story: {
      sunset: (side: string, before: string) =>
        `The sun clocked out${side}, ${before} before you did.`,
      sunrise: (side: string, after: string) =>
        `The sun reported for duty ${after} after departure${side && `,${side}`}.`,
      night: (side: string, dark: string, before: string) =>
        `${dark} without the sun. It turned up again${side} with ${before} to go.`,
      day: 'Sunrise and sunset from the same seat. A full shift.',
      lit: 'Daylight the whole way. The window shade had work to do.',
      dark: 'Dark the whole way. Nothing to see, officially.',
    },
  },
  ru: {
    slider: 'Момент полёта',
    north: 'С',
    sun: {
      day: {
        ahead: 'Солнце впереди',
        behind: 'Солнце позади',
        right: 'Солнце справа',
        left: 'Солнце слева',
      },
      low: {
        ahead: 'Низкое солнце впереди',
        behind: 'Низкое солнце позади',
        right: 'Низкое солнце справа',
        left: 'Низкое солнце слева',
      },
    },
    twilight: 'Сумерки',
    night: 'Ночь',
    event: { sunset: 'Закат', sunrise: 'Рассвет' },
    beforeArrival: (event: string, span: string) => `${event} · за ${span} до прилёта`,
    elapsed: (event: string, span: string) => `${event} · ${span} в пути`,
    value: (span: string) => `${span} в пути`,
    side: { left: ' по левому борту', right: ' по правому борту' },
    story: {
      sunset: (side: string, before: string) =>
        `Солнце закончило смену${side} за ${before} до прилёта.`,
      sunrise: (side: string, after: string) =>
        `Солнце вышло на смену через ${after} после вылета${side && `,${side}`}.`,
      night: (side: string, dark: string, before: string) =>
        `Без солнца: ${dark}. Оно вернулось${side} за ${before} до прилёта.`,
      day: 'Рассвет и закат с одного места. Полная смена.',
      lit: 'Светло от вылета до прилёта. Шторке иллюминатора нашлась работа.',
      dark: 'Темно от вылета до прилёта. Осмотр окрестностей не проводился.',
    },
  },
} as const

const AIRLINER =
  'M12 2c1.25 0 2 1.2 2 2.5V9l7.6 5a.9.9 0 0 1 .4.75V17l-8-2.75v3.25l3.25 2.3V22L12 20.75 6.75 22v-2.2L10 17.5v-3.25L2 17v-2.25c0-.3.15-.58.4-.75L10 9V4.5c0-1.3.75-2.5 2-2.5Z'
const NIGHT_BANDS = 5
const NIGHT_SPILL = 16
const MIN_RAIL = 120
const CLOSE_SCALE = 900
const TICK_EDGE = 9
const PLANE_EDGE = 20
const NOTE_REACH = 20
const SPAN_SHIFT = 26
const ARRIVING_SOON = 90
const DEGREES = 180 / Math.PI

const flown = new Set<number>()

type Rail = {
  width: number
  height: number
  x: number
  from: number
  to: number
  gap: readonly [number, number]
  span: number
}

function measure(node: HTMLElement): Rail | null {
  const host = node.parentElement
  if (!host) return null
  const dots = host.querySelectorAll<HTMLElement>(':scope > .jd-dot')
  const places = host.querySelectorAll<HTMLElement>(':scope > .jd-where')
  const span = host.querySelector<HTMLElement>(':scope > .jd-span')
  if (dots.length !== 2 || places.length !== 2) return null
  const left = node.offsetLeft
  const top = node.offsetTop
  const middle = (dot: HTMLElement) => dot.offsetTop + dot.offsetHeight / 2 - top
  const from = middle(dots[0])
  const to = middle(dots[1])
  if (to - from < MIN_RAIL || !node.offsetWidth) return null
  return {
    width: node.offsetWidth,
    height: node.offsetHeight,
    x: dots[0].offsetLeft + dots[0].offsetWidth / 2 - left,
    from,
    to,
    gap: [places[0].offsetTop + places[0].offsetHeight - top, places[1].offsetTop - top],
    span: span ? span.offsetTop + span.offsetHeight / 2 - top : (from + to) / 2,
  }
}

function useRail(root: RefObject<HTMLDivElement | null>) {
  const [rail, setRail] = useState<Rail | null>(null)
  useLayoutEffect(() => {
    const node = root.current
    const host = node?.parentElement
    if (!node || !host) return
    const update = () => {
      const next = measure(node)
      setRail((before) => (JSON.stringify(before) === JSON.stringify(next) ? before : next))
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(host)
    for (const cell of host.children) if (cell !== node) observer.observe(cell)
    return () => observer.disconnect()
  }, [root])
  return rail
}

function clockIn(timeZone: string | null) {
  if (!timeZone) return null
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
  } catch {
    return null
  }
}

function spanPlace(centre: number, notes: readonly number[]) {
  const clear = (y: number) => notes.every((note) => Math.abs(note - y) >= NOTE_REACH)
  if (clear(centre)) return undefined
  if (clear(centre - SPAN_SHIFT)) return 'up'
  return clear(centre + SPAN_SHIFT) ? 'down' : 'hide'
}

function Land({ clip, route, view }: { clip: string; route: SkyRoute; view: SkyView }) {
  const rings = use(loadLand(view.scale > CLOSE_SCALE ? 'close' : 'world'))
  const paths = useMemo(() => landPath(rings, route, view), [rings, route, view])
  if (!paths.land) return null
  return (
    <g clipPath={`url(#${clip})`}>
      <path className="jd-sky-land" d={paths.land} />
      {paths.seams && <path className="jd-sky-seam" d={paths.seams} />}
    </g>
  )
}

type Props = {
  sky: Sky
  flightId: number
  locale: Locale
  fromCode: string
  toCode: string
  fromZone: string | null
  toZone: string | null
}

export function FlightSky({ sky, flightId, locale, fromCode, toCode, fromZone, toZone }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const rail = useRail(root)
  const reduced = useReducedMotion() ?? false
  const clip = `jd-sky-${useId().replace(/\W/g, '')}`
  const t = copy[locale]
  const { route, span } = sky
  const view = useMemo<SkyView | null>(
    () =>
      rail && {
        x: rail.x,
        y: (rail.from + rail.to) / 2,
        scale: (rail.to - rail.from) / route.chord,
        width: rail.width,
        height: rail.height,
      },
    [rail, route],
  )

  useLayoutEffect(() => {
    const node = root.current
    if (!node || !rail || !view || !span) return
    const ends = [
      { clock: clockIn(fromZone), code: fromCode },
      { clock: clockIn(toZone), code: toCode },
    ]
    const intro = !reduced && !flown.has(flightId)
    const began = performance.now()
    const unmount = mountScrub(node, {
      route,
      view,
      departMs: span.departMs,
      arriveMs: span.arriveMs,
      reduced,
      intro,
      lane: [rail.gap[0] + 23, rail.gap[1] - 27],
      describe: (light: SkyLight, side: SunSide) =>
        light === 'twilight' || light === 'night' ? t[light] : t.sun[light][side],
      clocks: (utcMs) =>
        ends
          .flatMap((end) => (end.clock ? [`${end.clock.format(utcMs)} ${end.code}`] : []))
          .join(' · '),
      valueText: (minutes, state, clocks) =>
        [t.value(formatDuration(locale, minutes)), state, clocks].filter(Boolean).join('. '),
    })
    return () => {
      unmount()
      if (intro && performance.now() - began >= INTRO_MS) flown.add(flightId)
    }
  }, [rail, view, route, span, reduced, flightId, locale, t, fromCode, toCode, fromZone, toZone])

  const minutes = span ? (span.arriveMs - span.departMs) / 60000 : 0
  const marks =
    rail && view && span
      ? span.events.map((event) => ({
          ...event,
          y: view.y + view.scale * railOffset(route, event.t),
        }))
      : []
  const ticks = rail ? marks.filter((mark) => mark.y - rail.from > TICK_EDGE) : []
  const notes = rail
    ? marks.map((mark) => ({
        ...mark,
        y: Math.max(rail.gap[0] + 14, Math.min(rail.gap[1] - 12, mark.y)),
      }))
    : []
  const drawn = rail && view

  return (
    <div
      className="jd-sky"
      ref={root}
      data-drawn={drawn ? '' : undefined}
      data-span={
        rail
          ? spanPlace(
              rail.span,
              notes.map((note) => note.y),
            )
          : undefined
      }
    >
      {drawn && (
        <>
          <div className="jd-sky-ground" aria-hidden="true">
            <svg
              className="jd-sky-map"
              width={rail.width}
              height={rail.height}
              viewBox={`0 0 ${rail.width} ${rail.height}`}
              focusable="false"
            >
              <clipPath id={clip}>
                <circle cx={view.x} cy={view.y} r={view.scale} />
              </clipPath>
              <circle className="jd-sky-globe" cx={view.x} cy={view.y} r={view.scale} />
              <Suspense fallback={null}>
                <Land clip={clip} route={route} view={view} />
              </Suspense>
            </svg>
            {span && (
              <div
                className="jd-sky-shade"
                style={{ clipPath: `circle(${view.scale}px at ${view.x}px ${view.y}px)` }}
              >
                <svg
                  className="jd-sky-nights"
                  viewBox={`${-NIGHT_SPILL} ${-NIGHT_SPILL} ${rail.width + 2 * NIGHT_SPILL} ${rail.height + 2 * NIGHT_SPILL}`}
                  focusable="false"
                >
                  {Array.from({ length: NIGHT_BANDS }, (_, band) => (
                    <path key={band} className="jd-sky-night" />
                  ))}
                </svg>
              </div>
            )}
          </div>
          <svg
            className="jd-sky-flight"
            width={rail.width}
            height={rail.height}
            viewBox={`0 0 ${rail.width} ${rail.height}`}
          >
            <g
              className="jd-sky-north"
              aria-hidden="true"
              transform={`translate(${rail.width - 34} ${rail.gap[0] + 22})`}
            >
              <path
                d="M0 -11L4.5 3L0 0.5L-4.5 3Z"
                transform={`rotate(${(route.turn * DEGREES).toFixed(1)})`}
              />
              <text y={24}>{t.north}</text>
            </g>
            <line
              className="jd-sky-ahead"
              x1={rail.x}
              x2={rail.x}
              y1={rail.from}
              y2={rail.to}
              data-static={span ? undefined : ''}
            />
            {span && (
              <line className="jd-sky-done" x1={rail.x} x2={rail.x} y1={rail.from} y2={rail.to} />
            )}
            {ticks.map((tick) => (
              <line
                key={tick.t}
                className="jd-sky-tick"
                x1={rail.x - 5}
                x2={rail.x + 5}
                y1={tick.y}
                y2={tick.y}
                data-under={rail.to - tick.y > PLANE_EDGE ? undefined : ''}
              />
            ))}
            <g className="jd-sky-notes">
              {notes.map((note) => {
                const left = (1 - note.t) * minutes
                const label = t.event[note.kind]
                return (
                  <text key={note.t} x={rail.x + 22} y={note.y + 4}>
                    {left < ARRIVING_SOON
                      ? t.beforeArrival(label, formatDuration(locale, left))
                      : t.elapsed(label, formatDuration(locale, note.t * minutes))}
                  </text>
                )
              })}
            </g>
            <circle className="jd-sky-from" cx={rail.x} cy={rail.from} r={4.5} />
            <circle className="jd-sky-to" cx={rail.x} cy={rail.to} r={5} />
            {span && (
              <>
                <g className="jd-sky-live" aria-hidden="true">
                  <text className="jd-sky-word" y={-3} />
                  <text className="jd-sky-clocks" y={15} />
                </g>
                <rect
                  className="jd-sky-hit"
                  x={rail.x - 30}
                  y={rail.from - 30}
                  width={60}
                  height={rail.to - rail.from + 60}
                />
                <g
                  className="jd-sky-plane"
                  role="slider"
                  tabIndex={0}
                  aria-label={t.slider}
                  aria-orientation="vertical"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(minutes)}
                  aria-valuenow={Math.round(minutes)}
                  transform={`translate(${rail.x} ${rail.to})`}
                >
                  <circle className="jd-sky-ring" r={19} />
                  <circle className="jd-sky-sun" r={4} opacity={0} />
                  <g className="jd-sky-body">
                    <circle className="jd-sky-disc" r={14.5} />
                    <path
                      className="jd-sky-glyph"
                      d={AIRLINER}
                      transform="rotate(180) scale(.78) translate(-12 -12)"
                    />
                  </g>
                  <circle className="jd-sky-grip" r={22} />
                </g>
              </>
            )}
          </svg>
        </>
      )}
    </div>
  )
}

function line(locale: Locale, story: SkyStory) {
  const t = copy[locale]
  const side = 'side' in story && story.side ? t.side[story.side] : ''
  const span = (minutes: number) => formatDuration(locale, minutes)
  if (story.kind === 'sunset') return t.story.sunset(side, span(story.before))
  if (story.kind === 'sunrise') return t.story.sunrise(side, span(story.after))
  if (story.kind === 'night') return t.story.night(side, span(story.dark), span(story.before))
  return t.story[story.kind]
}

export function SkyLine({ sky, locale }: { sky: Sky; locale: Locale }) {
  const story = useMemo(() => (sky.span ? skyStory(sky.route, sky.span) : null), [sky])
  return story && <p className="jd-sky-line">{line(locale, story)}</p>
}
