import { expect, it } from 'vitest'
import { computeOverview } from '@kuuki/shared/overview/compute'
import type { OverviewPayload } from '@kuuki/shared/overview/model'
import type { Gate, OverviewScope } from '@kuuki/shared/overview/figures'
import fixture from '../../../../../../packages/shared/src/overview/__fixtures__/board.json'
import dateLineFixture from '../../../../../../packages/shared/src/overview/__fixtures__/dateLine.json'
import { formatNumber } from '../../../lib/format'
import { fill } from '../copy'
import { CORPUS } from './corpus'
import { pickLine } from './pick'
import { TRIGGERS, type RankingsView } from './triggers'

const payload = fixture as OverviewPayload
const scope = computeOverview(payload, {})

it('keeps a corpus triple for every trigger and only the removed slots are gone', () => {
  for (const trigger of TRIGGERS) expect(CORPUS[trigger.id], trigger.id).toHaveLength(3)
  const slots = new Set<string>(TRIGGERS.map((trigger) => trigger.slot))
  for (const gone of ['manufacturers', 'fleet', 'timeline'])
    expect(slots.has(gone), gone).toBe(false)
  for (const kept of ['routes', 'aircraft', 'rhythm']) expect(slots.has(kept), kept).toBe(true)
})

it('fires routes lines from the routes figures', () => {
  if (scope.routes.status !== 'ready') throw new Error('Board must satisfy Routes minimum')
  const data = scope.routes.value
  const expected = TRIGGERS.filter(
    (trigger) => trigger.slot === 'routes' && trigger.when(scope, scope) !== null,
  )
  expect(expected.length).toBeGreaterThan(0)
  const en = pickLine('routes', scope, scope, 'owner', 'en'),
    ru = pickLine('routes', scope, scope, 'owner', 'ru')
  expect(en).toBeTruthy()
  expect(ru).toMatch(/[а-я]/i)
  expect(en).not.toMatch(/\{\w+\}/)
  expect(ru).not.toMatch(/\{\w+\}/)
  if (data.top) expect(expected.map((trigger) => trigger.id)).toContain('routes:top-repeat')
})

it('keeps aircraft lines on the merged slot', () => {
  expect(pickLine('aircraft', scope, scope, 'owner', 'en')).toBeTruthy()
})

it('describes clock refunds without calling eastbound date-line flights westbound', () => {
  const payload = dateLineFixture as OverviewPayload
  const candidate = computeOverview(
    { ...payload, rows: payload.rows.filter((row) => row.origin === 'NRT') },
    {},
  )
  const crossings = ready(candidate.crossings)
  expect(crossings.eastboundShare).toBe(1)
  expect(crossings.backHours).toBeGreaterThan(2 * crossings.forwardHours)
  expect(params('crossings:mostly-backwards', candidate, candidate)).toEqual({
    back: crossings.backHours,
  })
  for (const locale of ['en', 'ru'] as const) {
    expect(pickLine('crossings', candidate, candidate, 'owner', locale)).not.toMatch(/west|запад/i)
    for (const variant of CORPUS['crossings:mostly-backwards'])
      expect(variant[locale]).not.toMatch(/west|запад/i)
  }
})

function ready<T>(gate: Gate<T>): T {
  if (gate.status !== 'ready') throw new Error('Board must satisfy the section minimum')
  return gate.value
}

function params(id: string, candidate: OverviewScope, all = scope) {
  const trigger = TRIGGERS.find((trigger) => trigger.id === id)
  if (!trigger) throw new Error(`Missing trigger: ${id}`)
  return trigger.when(candidate, all)
}

it('does not infer empty summers from a view that excludes a flight year', () => {
  const archive: OverviewPayload = {
    ...payload,
    rows: ['2020-01-01', '2021-07-01', '2022-01-01'].map((date, index) => ({
      ...payload.rows[0],
      id: index + 1,
      date,
    })),
  }
  const all = computeOverview(archive, {})
  const filtered = computeOverview(archive, { period: { years: [2020, 2022] } })
  expect(
    ready(filtered.rhythm)
      .cells.filter((cell) => cell.month === 7)
      .every((cell) => cell.flights === 0),
  ).toBe(true)
  expect(params('rhythm:july-and-august-empty', filtered, all)).toBeNull()
  const withoutSummer = computeOverview(
    { ...archive, rows: [archive.rows[0], archive.rows[2]] },
    {},
  )
  expect(params('rhythm:july-and-august-empty', withoutSummer, withoutSummer)).toEqual({
    from: '2020',
    to: '2022',
  })
})

it('lets majority coverage gaps win and treats exactly half as a boundary', () => {
  const candidate = structuredClone(scope)
  const fleet = ready(candidate.fleet),
    clock = ready(candidate.clock)
  fleet.total = clock.total = 11
  fleet.typed = clock.withDepartureTime = 5
  fleet.untyped = 6
  for (const [slot, id] of [
    ['aircraft', 'aircraft:sample'],
    ['clock', 'clock:sample'],
  ] as const) {
    expect(params(id, candidate)).toEqual({})
    expect(
      CORPUS[id].some((line) => line.en === pickLine(slot, candidate, scope, 'owner', 'en')),
    ).toBe(true)
  }
  fleet.total = clock.total = 10
  fleet.untyped = 5
  expect(params('aircraft:sample', candidate)).toBeNull()
  expect(params('clock:sample', candidate)).toBeNull()
})

it('requires unique arrival and pooled-month peaks, with enough evidence', () => {
  const candidate = structuredClone(scope)
  const clock = ready(candidate.clock),
    rhythm = ready(candidate.rhythm)
  clock.withArrivalTime = 5
  clock.arrPeakHour = { hour: 10, flights: 2 }
  clock.arrByHour = [
    { key: '10', hour: 10, flights: 2 },
    { key: '11', hour: 11, flights: 2 },
  ]
  expect(params('clock:arrival-peak', candidate)).toBeNull()
  clock.arrByHour[1].flights = 1
  expect(params('clock:arrival-peak', candidate)).toEqual({ hour: '10:00' })
  clock.withArrivalTime = 4
  expect(params('clock:arrival-peak', candidate)).toBeNull()
  rhythm.busiestMonthOfYear = { month: 1, flights: 2 }
  rhythm.cells = rhythm.cells.map((cell) => ({ ...cell, flights: 0 }))
  const jan = rhythm.cells.find((cell) => cell.month === 1)!
  const feb = rhythm.cells.find((cell) => cell.month === 2)!
  jan.flights = feb.flights = 2
  expect(params('rhythm:pooled-month', candidate)).toBeNull()
  feb.flights = 1
  expect(params('rhythm:pooled-month', candidate)).toEqual({ month: 1, count: 2 })
  jan.flights = 1
  rhythm.busiestMonthOfYear.flights = 1
  expect(params('rhythm:pooled-month', candidate)).toBeNull()
})

it('does not search past a latest year with only one flight', () => {
  const candidate = structuredClone(scope)
  const routes = ready(candidate.routes)
  for (const [id, newRoutes] of [
    ['routes:all-new-year', 2],
    ['routes:nothing-new-year', 0],
  ] as const) {
    routes.byYear = [{ key: '2024', year: 2024, flights: 2, newRoutes }]
    expect(params(id, candidate)).toEqual({ year: '2024', flights: 2 })
    routes.byYear.push({ key: '2025', year: 2025, flights: 1, newRoutes: 1 })
    expect(params(id, candidate)).toBeNull()
  }
})

it('includes missing airlines in the two-carrier denominator and skips single-airline leadership', () => {
  const candidate = structuredClone(scope)
  candidate.figures.flights = 10
  candidate.rankings.airlines = [
    { key: 'EK', count: 5 },
    { key: 'TK', count: 3 },
  ]
  expect(params('rankings:two-airline-split', candidate)).toEqual({ percent: 80 })
  candidate.figures.flights = 11
  expect(params('rankings:two-airline-split', candidate)).toBeNull()
  candidate.rankings.airlines = [{ key: 'EK', count: 5 }]
  candidate.rankings.leaders.airlines = {
    top: candidate.rankings.airlines,
    total: 5,
    topShare: 1,
    top5Share: 1,
  }
  expect(params('rankings:airline-leader', candidate)).toBeNull()
})

it('does not call a shortlisted annual airline a new leader when omitted counts could tie it', () => {
  const candidate = structuredClone(scope),
    all = structuredClone(scope)
  candidate.figures.byYear = [{ key: '2025', year: 2025, flights: 5 }]
  all.rankings.airlines = [
    { key: 'EK', count: 10 },
    { key: 'TK', count: 5 },
  ]
  candidate.rankings.rankByYear.airlines = [
    { key: 'TK:2025', entity: 'TK', year: 2025, rank: 1, count: 3 },
  ]
  expect(params('rankings:new-airline-leader', candidate, all)).toEqual({ year: '2025' })
  candidate.rankings.rankByYear.airlines[0].count = 2
  expect(params('rankings:new-airline-leader', candidate, all)).toBeNull()
  candidate.rankings.rankByYear.airlines[0].count = 3
  candidate.rankings.rankByYear.airlines.push({
    key: 'EK:2025',
    entity: 'EK',
    year: 2025,
    rank: 1,
    count: 3,
  })
  expect(params('rankings:new-airline-leader', candidate, all)).toBeNull()
})

it('keeps the Rankings line on the view on screen', () => {
  const filled = (id: string, key: string, value: number) =>
    CORPUS[id].map((line) => fill(line.en, { [key]: formatNumber('en', value) }))
  const line = (candidate: OverviewScope, view?: RankingsView) =>
    pickLine('rankings', candidate, candidate, 'owner', 'en', view)
  expect(filled('rankings:airline-spread', 'airlines', scope.rankings.airlines.length)).toContain(
    line(scope, 'airlines'),
  )
  expect(line(scope)).toBe(line(scope, 'airports'))
  expect(line(scope)).not.toBe(line(scope, 'airlines'))
  const candidate = structuredClone(scope)
  candidate.rankings.airlines = [{ key: 'EK', count: 5 }]
  candidate.rankings.rankByYear.airlines = []
  const generic = filled('rankings', 'flights', candidate.figures.flights)
  expect(generic).toContain(line(candidate, 'airlines'))
  expect(line(candidate, 'airports')).toMatch(/airport|Tbilisi/)
  expect(line(candidate)).toBe(line(candidate, 'airports'))
})

it('tags every Rankings trigger above the fallback with its view, and no other trigger', () => {
  for (const trigger of TRIGGERS)
    expect(trigger.view !== undefined, trigger.id).toBe(
      trigger.slot === 'rankings' && trigger.priority > 0,
    )
})

it('calls the airlines spread with three or more airlines and no majority', () => {
  const candidate = structuredClone(scope)
  const admit = (counts: number[]) => {
    candidate.rankings.airlines = counts.map((count, index) => ({
      key: ['EK', 'TK', 'QR'][index],
      count,
    }))
    candidate.rankings.leaders.airlines = {
      top: candidate.rankings.airlines,
      total: counts.reduce((sum, count) => sum + count, 0),
      topShare: 0,
      top5Share: 1,
    }
    return params('rankings:airline-spread', candidate)
  }
  expect(admit([5, 5])).toBeNull()
  expect(admit([6, 3, 2])).toBeNull()
  expect(admit([5, 3, 2])).toEqual({ airlines: 3 })
})

it('writes route pairs with their arrow in one piece', () => {
  expect(params('routes:top-repeat', scope)).toEqual({
    route: 'IST\u00a0↔\u00a0TBS',
    count: 11,
  })
  const saved = TRIGGERS.splice(
    0,
    TRIGGERS.length,
    ...TRIGGERS.filter((trigger) => trigger.id === 'records:longest-distance'),
  )
  try {
    for (const locale of ['en', 'ru'] as const)
      expect(pickLine('records', scope, scope, 'owner', locale)).toContain('DOH\u00a0→\u00a0AKL')
  } finally {
    TRIGGERS.splice(0, TRIGGERS.length, ...saved)
  }
})

it('keeps signed clock jumps absolute and departure times ungrouped at their thresholds', () => {
  const candidate = structuredClone(scope)
  const records = ready(candidate.records)
  const ref = { flightId: null, origin: 'TBS', destination: 'AKL', value: -300 }
  records.biggestClockJump = ref
  expect(params('records:biggest-clock-jump', candidate)).toEqual({ hours: 5 })
  records.biggestClockJump = { ...ref, value: -299 }
  expect(params('records:biggest-clock-jump', candidate)).toBeNull()
  records.latestDeparture = { ...ref, date: '2025-01-01', depMinute: 1320 }
  expect(params('records:latest-departure', candidate)).toEqual({ time: '22:00' })
  records.latestDeparture.depMinute = 1319
  expect(params('records:latest-departure', candidate)).toBeNull()
})

it.each([0, 1])(
  'suppresses geographic absence claims with coordinate coverage %s',
  (locatedFlights) => {
    const candidate = structuredClone(scope)
    const data = ready(candidate.crossings)
    data.equator = data.dateLine = 0
    data.locatedFlights = locatedFlights
    expect(params('crossings:no-equator', candidate)).toBeNull()
    expect(params('crossings:no-date-line', candidate)).toBeNull()
    data.locatedFlights = candidate.figures.flights
    expect(params('crossings:no-equator', candidate)).toEqual({})
    expect(params('crossings:no-date-line', candidate)).toEqual({ count: 0 })
  },
)

it('writes rhythm months as words, never as ISO keys or month numbers', () => {
  const candidate = structuredClone(scope)
  const rhythm = ready(candidate.rhythm)
  rhythm.longestGap = { months: 8, from: '2020-10', to: '2021-05' }
  for (const cell of rhythm.cells) cell.flights = cell.month === 5 ? 3 : 0
  rhythm.busiestMonthOfYear = {
    month: 5,
    flights: rhythm.cells.filter((c) => c.month === 5).length * 3,
  }
  const only = (id: string) => TRIGGERS.filter((trigger) => trigger.id === id)
  for (const id of ['rhythm:gap', 'rhythm:pooled-month']) {
    const saved = TRIGGERS.splice(0, TRIGGERS.length, ...only(id))
    try {
      for (const locale of ['en', 'ru'] as const) {
        const line = pickLine('rhythm', candidate, candidate, 'owner', locale)!
        expect(line, id).not.toMatch(/\d{4}-\d{2}|month number|номер/)
        expect(line, id).toMatch(
          id === 'rhythm:gap'
            ? locale === 'en'
              ? /October\u00a02020/
              : /октябрь\u00a02020\u00a0г\./
            : /May|май/,
        )
      }
    } finally {
      TRIGGERS.splice(0, TRIGGERS.length, ...saved)
    }
  }
})

it('names a one-month gap once, never as a range from that month to itself', () => {
  const candidate = structuredClone(scope)
  const rhythm = ready(candidate.rhythm)
  rhythm.longestGap = { months: 1, from: '2025-04', to: '2025-04' }
  expect(params('rhythm:gap', candidate)).toBeNull()
  expect(params('rhythm:gap-month', candidate)).toEqual({ month: '2025-04' })
  const saved = TRIGGERS.splice(
    0,
    TRIGGERS.length,
    ...TRIGGERS.filter((trigger) => trigger.id.startsWith('rhythm:gap')),
  )
  try {
    const seen = { en: new Set<string>(), ru: new Set<string>() }
    for (let seed = 0; seed < 40; seed++)
      for (const locale of ['en', 'ru'] as const) {
        const line = pickLine('rhythm', candidate, candidate, String(seed), locale)!
        expect(line).toMatch(locale === 'en' ? /April\u00a02025/ : /[Аа]прель\u00a02025\u00a0г\./)
        expect(line).not.toMatch(/April\s2025 to|апрель\s2025\sг\. —\s*апрель/)
        expect(line).not.toMatch(/\.\./)
        expect(line.charAt(0)).toBe(line.charAt(0).toLocaleUpperCase(locale))
        seen[locale].add(line)
      }
    expect(seen.en).toContain(
      'April\u00a02025 went flightless. The passport was back at work the month after.',
    )
    expect(seen.ru).toContain(
      'Апрель\u00a02025\u00a0г. — без перелётов. В следующем месяце паспорт вернулся к работе.',
    )
    expect([seen.en.size, seen.ru.size]).toEqual([3, 3])
  } finally {
    TRIGGERS.splice(0, TRIGGERS.length, ...saved)
  }
  rhythm.longestGap = { months: 2, from: '2025-04', to: '2025-05' }
  expect(params('rhythm:gap-month', candidate)).toBeNull()
  expect(params('rhythm:gap', candidate)).toEqual({ months: 2, from: '2025-04', to: '2025-05' })
})

const fired = (locale: 'en' | 'ru') => {
  const saved = TRIGGERS.slice()
  const lines = new Map<string, Set<string>>()
  try {
    for (const trigger of saved) {
      if (trigger.when(scope, scope) === null) continue
      TRIGGERS.splice(0, TRIGGERS.length, trigger)
      const seen = new Set<string>()
      for (let seed = 0; seed < 40; seed++) {
        const line = pickLine(trigger.slot, scope, scope, String(seed), locale, trigger.view)
        if (line) seen.add(line)
      }
      lines.set(trigger.id, seen)
    }
  } finally {
    TRIGGERS.splice(0, TRIGGERS.length, ...saved)
  }
  return lines
}

it.each([
  ['en', 'records:auckland-duration', '16.1\u00a0h'],
  ['ru', 'records:auckland-duration', '16,1\u00a0ч'],
  ['en', 'records:longest-distance', '14,535\u00a0km'],
  ['ru', 'records:longest-distance', '14\u00a0535\u00a0км'],
  ['en', 'manufacturers:unknown', '5\u00a0of\u00a069'],
  ['ru', 'manufacturers:unknown', '5\u00a0из\u00a069'],
  ['en', 'rhythm:pooled-month', '11\u00a0flights'],
  ['en', 'records:southernmost', '37°\u00a0'],
  ['ru', 'records:southernmost', '37°\u00a0ю.\u00a0ш.'],
] as const)('binds the %s %s number to its unit when the line is filled', (locale, id, bound) => {
  const seen = fired(locale).get(id)
  expect(seen?.size).toBe(3)
  for (const line of seen ?? []) expect(line).toContain(bound)
})

it.each(['en', 'ru'] as const)(
  'leaves no %s number on a line apart from the word after it',
  (locale) => {
    const lines = fired(locale)
    for (const trigger of TRIGGERS) {
      const values = trigger.when(scope, scope)
      if (values === null) continue
      for (const [key, value] of Object.entries(values)) {
        if (trigger.words?.[key] || !/^\d[\d:.]*$/.test(String(value))) continue
        const text = typeof value === 'number' ? formatNumber(locale, value) : value
        const loose = new RegExp(`(?<![\\p{L}\\d])${text.replaceAll('.', '\\.')}[%°]? \\p{L}`, 'u')
        for (const line of lines.get(trigger.id) ?? [])
          expect(line, `${trigger.id} {${key}}`).not.toMatch(loose)
      }
    }
  },
)
