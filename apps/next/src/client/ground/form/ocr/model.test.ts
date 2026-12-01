import { describe, expect, it } from 'vitest'
import type { RailTicketCandidate } from '@kuuki/shared/railTicketOcr'
import { blankState, emptyLeg, isBlankLeg, validateState } from '../model'
import {
  legFromCandidate,
  mergeLegsChronologically,
  newRow,
  precheckFile,
  prepareCandidates,
  resolvePartialYear,
  retryRow,
  settleRow,
  startRow,
  statusForFailure,
  stopRows,
  undoAddedLegs,
} from './model'

const place = (name: string, countryCode = 'GB') => ({
  source: 'geonames' as const,
  id: name,
  name,
  nameRu: null,
  nameEn: name,
  countryCode,
  region: null,
  lat: 51.5,
  lon: -0.12,
  timezone: 'Europe/London',
  catalogVersion: 'v1',
})

const candidate = (patch: Partial<RailTicketCandidate> = {}): RailTicketCandidate => ({
  fromStation: 'Berlin Hbf',
  toStation: 'Praha hl.n.',
  fromCity: null,
  toCity: null,
  departureDate: '2026-03-12',
  arrivalDate: null,
  departureTime: '08:30',
  arrivalTime: null,
  trainNumber: 'EC 171',
  operator: null,
  uncertain: [],
  cancelled: null,
  otherPassenger: null,
  fromPlace: null,
  toPlace: null,
  ...patch,
})
const file = (name: string, type: string, size = 100) => ({ name, type, size })

describe('precheckFile', () => {
  it('admits the four supported types and falls back to the extension when the type is empty', () => {
    for (const type of ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
      expect(precheckFile(file('t', type))).toBeNull()
    expect(precheckFile(file('ticket.WEBP', ''))).toBeNull()
  })
  it('refuses other types and files over 10 MiB without asking the server', () => {
    expect(precheckFile(file('t.heic', 'image/heic'))).toBe('unsupported')
    expect(precheckFile(file('t.gif', ''))).toBe('unsupported')
    expect(precheckFile(file('t.pdf', 'application/pdf', 10 * 1024 * 1024 + 1))).toBe('too-large')
    expect(precheckFile(file('t.pdf', 'application/pdf', 10 * 1024 * 1024))).toBeNull()
  })
  it('starts a refused file as a refused row, never as waiting', () => {
    expect(newRow(new File(['x'], 'a.gif', { type: 'image/gif' })).status).toBe('unsupported')
  })
})

describe('statusForFailure', () => {
  it('tells the failures apart', () => {
    expect(statusForFailure({ status: 429 })).toBe('rate-limited')
    expect(statusForFailure({ status: 413 })).toBe('too-large')
    expect(statusForFailure({ status: 415 })).toBe('unsupported')
    expect(statusForFailure({ status: 422, code: 'NO_TRAINS_FOUND' })).toBe('none')
    expect(statusForFailure({ status: 422, code: 'UNREADABLE_FILE' })).toBe('failed')
    expect(statusForFailure(new Error('network'))).toBe('failed')
  })
})

describe('row states', () => {
  const waiting = () => [newRow(new File(['x'], 'a.pdf', { type: 'application/pdf' }))]

  it('applies an answer only to the attempt that is still reading', () => {
    const [row] = waiting()
    const reading = startRow([row!], row!.id)!
    const stopped = stopRows(reading)
    expect(stopped[0]!.status).toBe('stopped')
    const late = settleRow(stopped, row!.id, 1, 'done')
    expect(late[0]!.status).toBe('stopped')
  })

  it('ignores the answer to an older attempt after a retry', () => {
    const [row] = waiting()
    const failed = settleRow(startRow([row!], row!.id)!, row!.id, 1, 'failed')
    const again = startRow(retryRow(failed, row!.id), row!.id)!
    expect(settleRow(again, row!.id, 1, 'failed')[0]!.status).toBe('reading')
    expect(settleRow(again, row!.id, 3, 'done')[0]!.status).toBe('done')
  })

  it('keeps rows that already finished when stopping', () => {
    const [row] = waiting()
    const done = settleRow(startRow([row!], row!.id)!, row!.id, 1, 'done')
    expect(stopRows(done)[0]!.status).toBe('done')
  })
})

describe('legFromCandidate and partial dates', () => {
  it('leaves a partial date empty on the leg until a valid four-digit year is typed', () => {
    const leg = legFromCandidate(candidate({ departureDate: { month: 3, day: 12 } }))
    expect(leg.departureDate).toBe('')
    expect(leg.departurePartial).toEqual({ month: 3, day: 12 })
    expect(resolvePartialYear({ month: 3, day: 12 }, '26')).toBe('')
    expect(resolvePartialYear({ month: 2, day: 30 }, '2026')).toBe('')
    expect(resolvePartialYear({ month: 3, day: 12 }, '2026')).toBe('2026-03-12')
  })

  it('uses resolved catalog places directly and falls back to city or station hints when unmatched', () => {
    const london = place('London')
    const matched = legFromCandidate(
      candidate({
        fromStation: 'London Paddington',
        toStation: 'Oxford',
        fromCity: 'London',
        toCity: 'Oxford',
        fromPlace: london,
        toPlace: null,
      }),
    )
    expect(matched.from).toBe(london)
    expect(matched.fromCity).toBeUndefined()
    expect(matched.to).toBeNull()
    expect(matched.toCity).toBe('Oxford')

    const stationOnly = legFromCandidate(
      candidate({ fromStation: 'York', fromCity: null, fromPlace: null }),
    )
    expect(stationOnly.fromCity).toBe('York')
  })
})

describe('prepareCandidates', () => {
  it('skips cancelled, other-passenger and duplicate candidates while allowing same-day different times', () => {
    const existing = [
      legFromCandidate(
        candidate({
          fromStation: 'London Paddington',
          toStation: 'Oxford',
          departureDate: '2026-11-21',
          departureTime: '09:22',
          trainNumber: null,
        }),
      ),
    ]
    const prepared = prepareCandidates(existing, [
      candidate({
        fromStation: 'London Paddington',
        toStation: 'Oxford',
        departureDate: '2026-11-21',
        departureTime: '09:22',
        trainNumber: null,
      }),
      candidate({
        fromStation: 'London Paddington',
        toStation: 'Oxford',
        departureDate: '2026-11-21',
        departureTime: '17:39',
        trainNumber: null,
      }),
      candidate({ trainNumber: 'EC 9', cancelled: true }),
      candidate({ trainNumber: 'EC 10', otherPassenger: true }),
    ])
    expect(prepared.accepted).toHaveLength(1)
    expect(prepared.accepted[0]!.departureTime).toBe('17:39')
    expect(prepared.skippedRepeats).toBe(1)
    expect(prepared.skippedCancelled).toBe(1)
    expect(prepared.skippedOtherPassenger).toBe(1)
  })

  it('keeps distinct partial-date days separate and matches identical train+date even when one omits time', () => {
    const prepared = prepareCandidates(
      [],
      [
        candidate({
          trainNumber: 'GWR 1',
          departureDate: { month: 11, day: 23 },
          departureTime: '09:22',
        }),
        candidate({
          trainNumber: 'GWR 1',
          departureDate: { month: 11, day: 24 },
          departureTime: '09:22',
        }),
        candidate({
          trainNumber: 'EC 171',
          departureDate: '2026-03-12',
          departureTime: '08:30',
        }),
        candidate({
          trainNumber: 'EC 171',
          departureDate: '2026-03-12',
          departureTime: null,
        }),
      ],
    )
    expect(prepared.accepted).toHaveLength(3)
    expect(prepared.skippedRepeats).toBe(1)
  })
})

describe('mergeLegsChronologically and undoAddedLegs', () => {
  it('replaces all blank starter legs, sorts chronologically, and restores every blank leg on Undo', () => {
    const starterA = emptyLeg()
    const starterB = emptyLeg()
    expect(isBlankLeg(starterA)).toBe(true)

    const late = legFromCandidate(
      candidate({ trainNumber: 'L4', departureDate: '2026-11-24', departureTime: '11:15' }),
    )
    const first = mergeLegsChronologically([starterA, starterB], [late])!
    expect(first.replacedBlanks).toEqual([starterA, starterB])
    expect(first.legs.map((leg) => leg.trainNumber)).toEqual(['L4'])

    const middle = [
      legFromCandidate(
        candidate({ trainNumber: 'L2', departureDate: '2026-11-23', departureTime: '09:45' }),
      ),
      legFromCandidate(
        candidate({ trainNumber: 'L3', departureDate: '2026-11-23', departureTime: '11:19' }),
      ),
    ]
    const second = mergeLegsChronologically(first.legs, middle)!
    expect(second.replacedBlanks).toEqual([])

    const earliest = legFromCandidate(
      candidate({ trainNumber: 'L1', departureDate: '2026-11-21', departureTime: '09:22' }),
    )
    const undated = legFromCandidate(
      candidate({ trainNumber: 'U1', departureDate: null, departureTime: null }),
    )
    const third = mergeLegsChronologically(second.legs, [undated, earliest])!
    expect(third.legs.map((leg) => leg.trainNumber)).toEqual(['L1', 'L2', 'L3', 'L4', 'U1'])

    const undone = undoAddedLegs(
      third.legs,
      new Set(third.legs.map((leg) => leg.id)),
      first.replacedBlanks,
    )
    expect(undone).toEqual([starterA, starterB])
  })

  it('refuses a merge that would pass 100 legs instead of truncating', () => {
    const full = Array.from({ length: 100 }, () => ({ ...emptyLeg(), trainNumber: 'X' }))
    expect(mergeLegsChronologically(full, [legFromCandidate(candidate())])).toBeNull()
  })

  it('requires resolving a printed partial date before saving the form', () => {
    const state = blankState('rail')
    state.legs = [
      legFromCandidate(
        candidate({
          fromPlace: place('London'),
          toPlace: place('Oxford'),
          departureDate: { month: 11, day: 23 },
        }),
      ),
    ]
    expect(validateState(state)).toEqual({
      [`leg:${state.legs[0]!.id}:departureDate`]: 'year-required',
    })
  })
})
