import { expect, it } from 'vitest'
import {
  buildTimeline,
  createReplaySchedule,
  fitYearTicks,
  monthAt,
  monthCandidates,
  monthEndMs,
  PLANE_MS,
  replayVisits,
  type TimelineItem,
} from './replay'

it('finds a time in each month that lights every flight through that month and launches none', () => {
  const durationMs = 12000
  const timeline = buildTimeline(
    [
      {
        key: 'first',
        flightId: 1,
        origin: 'AAA',
        destination: 'BBB',
        date: '2024-04-01',
        weight: 1,
      },
      {
        key: 'last',
        flightId: 2,
        origin: 'BBB',
        destination: 'CCC',
        date: '2024-04-30',
        weight: 1,
      },
      { key: 'mid', flightId: 3, origin: 'CCC', destination: 'AAA', date: '2024-06-15', weight: 1 },
      {
        key: 'month',
        flightId: null,
        origin: 'AAA',
        destination: 'CCC',
        date: '2024-07',
        weight: 2,
      },
    ],
    durationMs,
  )
  const candidates = monthCandidates(timeline, durationMs)
  expect(candidates.map((item) => item.month)).toEqual(['2024-04', '2024-05', '2024-06', '2024-07'])
  const lit = candidates.map((candidate, index) => {
    const time = monthEndMs(timeline, candidates, index, durationMs)
    expect(time).toBeGreaterThanOrEqual(0)
    expect(time).toBeLessThan(durationMs)
    expect(monthAt(timeline, time, durationMs)).toBe(candidate.month)
    const schedule = createReplaySchedule(timeline, durationMs)
    schedule.seek(time)
    const frame = schedule.advance(time)
    expect(frame.planes).toEqual([])
    return [...frame.arcs]
  })
  expect(lit).toEqual([
    ['first', 'last'],
    ['first', 'last'],
    ['first', 'last', 'mid'],
    ['first', 'last', 'mid', 'month'],
  ])
})

it('fills a country as its flights are revealed, from its ground share up to its total', () => {
  const airports = {
    LHR: { country: 'GB' },
    MAN: { country: 'GB' },
    CDG: { country: 'FR' },
    JFK: { country: 'US' },
    XXX: { country: null },
  }
  const item = (
    key: string,
    origin: string,
    destination: string,
    weight: number,
  ): TimelineItem => ({
    key,
    flightId: null,
    origin,
    destination,
    date: '2024-01',
    month: '2024-01',
    weight,
    startMs: 0,
  })
  const timeline = [
    item('one', 'LHR', 'CDG', 1),
    item('two', 'CDG', 'LHR', 2),
    item('home', 'LHR', 'MAN', 1),
    item('away', 'LHR', 'JFK', 1),
    item('lost', 'XXX', 'YYY', 4),
  ]
  const countries = [
    { code: 'GB', visits: 5 },
    { code: 'FR', visits: 5 },
    { code: 'DE', visits: 2 },
  ]
  const at = (...keys: string[]) => [...replayVisits(countries, timeline, new Set(keys), airports)]
  expect(at()).toEqual([
    ['GB', 0],
    ['FR', 2],
    ['DE', 2],
  ])
  expect(at('one', 'home')).toEqual([
    ['GB', 2],
    ['FR', 3],
    ['DE', 2],
  ])
  expect(at('one', 'two', 'home', 'away', 'lost')).toEqual([
    ['GB', 5],
    ['FR', 5],
    ['DE', 2],
  ])
  const suppressed = [{ code: 'GB', visits: 1 }]
  expect([...replayVisits(suppressed, timeline, new Set(), airports)]).toEqual([['GB', 0]])
  expect([...replayVisits(suppressed, timeline, new Set(['one', 'two']), airports)]).toEqual([
    ['GB', 1],
  ])
})

it('skips idle playback gaps and loop boundaries only after planes finish, while seeking keeps calendar time', () => {
  const timeline: TimelineItem[] = [
    {
      key: 'first',
      flightId: 1,
      origin: 'AAA',
      destination: 'BBB',
      date: '2019-01-01',
      month: '2019-01',
      weight: 1,
      startMs: 1000,
    },
    {
      key: 'last',
      flightId: 2,
      origin: 'BBB',
      destination: 'CCC',
      date: '2025-01-01',
      month: '2025-01',
      weight: 1,
      startMs: 20000,
    },
  ]
  const schedule = createReplaySchedule(timeline, 30000)
  const first = schedule.advance(0, true)
  expect(first.absoluteMs).toBe(1000)
  expect(first.planes.map((plane) => plane.item.key)).toEqual(['first'])
  const flying = schedule.advance(1000 + PLANE_MS - 1, true)
  expect(flying.absoluteMs).toBe(4999)
  expect(flying.planes).toHaveLength(1)
  const next = schedule.advance(1000 + PLANE_MS, true)
  expect(next.absoluteMs).toBe(20000)
  expect(next.planes.map((plane) => plane.item.key)).toEqual(['last'])
  expect([...next.arcs]).toEqual(['first', 'last'])
  const loop = schedule.advance(20000 + PLANE_MS, true)
  expect(loop.absoluteMs).toBe(31000)
  expect(loop.planes.map((plane) => plane.item.key)).toEqual(['first'])
  expect([...loop.arcs]).toEqual(['first'])
  schedule.seek(15000)
  const sought = schedule.advance(15000)
  expect(sought.absoluteMs).toBe(15000)
  expect(sought.planes).toHaveLength(0)
  expect(monthAt(timeline, sought.timeMs, 30000)).toBe('2022-01')
  expect(schedule.advance(15001, true).absoluteMs).toBe(20000)
})

it('keeps year labels from overlapping on the replay scrubber', () => {
  const months = 100
  const ticks = [{ year: '2017', at: 0 }].concat(
    Array.from({ length: 9 }, (_, index) => ({
      year: String(2018 + index),
      at: (2 + index * 12) / (months - 1),
    })),
  )
  const label = 30,
    gap = 12
  for (const width of [0, 120, 284, 600]) {
    const kept = fitYearTicks(ticks, width, label, gap)
    expect(kept[0]!.year).toBe('2017')
    const spans = kept.map((tick, index) => {
      const x = tick.at * width
      return index === 0
        ? [x, x + label]
        : index === kept.length - 1
          ? [x - label, x]
          : [x - label / 2, x + label / 2]
    })
    for (let index = 1; index < spans.length; index++)
      expect(spans[index]![0]! - spans[index - 1]![1]!).toBeGreaterThanOrEqual(
        width ? gap : -Infinity,
      )
  }
  expect(fitYearTicks(ticks, 284, label, gap).map((tick) => tick.year)).toEqual([
    '2017',
    '2020',
    '2022',
    '2024',
    '2026',
  ])
})
