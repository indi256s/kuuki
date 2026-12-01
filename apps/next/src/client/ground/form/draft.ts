import {
  isUuid,
  parsePlaceSnapshot,
  type GroundCommand,
  type GroundMode,
  type GroundStatus,
} from '@kuuki/shared/groundTravel'
import {
  RAIL_CANDIDATE_FIELDS,
  type RailCandidateField,
  type RailPartialDate,
} from '@kuuki/shared/railTicketOcr'
import type { FormState, LegDraft, PointDraft } from './model'

export const DRAFT_VERSION = 1

export type DraftKind = `new-${GroundMode}` | `edit-${string}`

export interface Draft {
  v: typeof DRAFT_VERSION
  journeyId: string
  baseVersion: number | null
  savedStatus?: GroundStatus
  state: FormState
  pending: GroundCommand | null
}

export type DraftRead = { status: 'none' } | { status: 'ok'; draft: Draft } | { status: 'invalid' }

export const draftStorageKey = (ownerId: string, kind: DraftKind): string =>
  `kuuki:capture:${ownerId}:ground:v${DRAFT_VERSION}:${kind}`

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown): string => (typeof value === 'string' ? value : '')

function place(value: unknown) {
  return value === null || value === undefined ? null : parsePlaceSnapshot(value)
}

const VALID_UNCERTAIN = new Set<string>(RAIL_CANDIDATE_FIELDS)

function parsePartialDate(value: unknown): RailPartialDate | undefined {
  if (!isRecord(value)) return undefined
  const { month, day } = value
  if (
    typeof month === 'number' &&
    Number.isInteger(month) &&
    month >= 1 &&
    month <= 12 &&
    typeof day === 'number' &&
    Number.isInteger(day) &&
    day >= 1 &&
    day <= 31
  )
    return { month, day }
  return undefined
}

function parseUncertain(value: unknown): RailCandidateField[] | undefined {
  if (!Array.isArray(value)) return undefined
  const fields = value.filter(
    (field): field is RailCandidateField => typeof field === 'string' && VALID_UNCERTAIN.has(field),
  )
  return fields.length > 0 ? fields : undefined
}

function leg(value: unknown): LegDraft | null {
  if (!isRecord(value) || !isUuid(value.id)) return null
  return {
    id: value.id,
    from: place(value.from),
    to: place(value.to),
    fromStation: text(value.fromStation),
    toStation: text(value.toStation),
    trainNumber: text(value.trainNumber),
    operator: text(value.operator),
    departureDate: text(value.departureDate),
    departureTime: text(value.departureTime),
    arrivalDate: text(value.arrivalDate),
    arrivalTime: text(value.arrivalTime),
    durationManual: text(value.durationManual),
    fromCity: text(value.fromCity) || undefined,
    toCity: text(value.toCity) || undefined,
    uncertain: parseUncertain(value.uncertain),
    departurePartial: parsePartialDate(value.departurePartial),
    arrivalPartial: parsePartialDate(value.arrivalPartial),
  }
}

function point(value: unknown): PointDraft | null {
  if (!isRecord(value) || !isUuid(value.id)) return null
  return {
    id: value.id,
    place: place(value.place),
    arrivalDate: text(value.arrivalDate),
    departureDate: text(value.departureDate),
    nights: text(value.nights),
    note: text(value.note),
  }
}

function rows<T>(value: unknown, parse: (row: unknown) => T | null): T[] | null {
  if (!Array.isArray(value)) return null
  const parsed = value.map(parse)
  return parsed.every((row) => row !== null) ? (parsed as T[]) : null
}

const PENDING_ACTIONS = ['create', 'update', 'complete'] as const
const version = (value: unknown): value is number =>
  Number.isSafeInteger(value) && (value as number) >= 1

function parsePending(value: unknown, mode: GroundMode, journeyId: string): GroundCommand | null {
  if (!isRecord(value)) return null
  const { action } = value
  if (!(PENDING_ACTIONS as readonly unknown[]).includes(action)) return null
  if (typeof value.operationKey !== 'string' || value.operationKey === '') return null
  if (value.journeyId !== journeyId) return null
  if (action === 'create') {
    if (value.status !== 'planned' && value.status !== 'completed') return null
  } else if (!version(value.expectedVersion)) return null
  if (value.countries !== undefined) {
    if (!Array.isArray(value.countries) || !value.countries.every((c) => typeof c === 'string'))
      return null
  } else if (action === 'complete' || (action === 'create' && value.status === 'completed')) {
    return null
  }
  const journey = value.journey
  if (!isRecord(journey) || journey.mode !== mode) return null
  if (mode === 'rail') {
    if (!Array.isArray(journey.legs)) return null
    const routed = journey.legs.every(
      (item) => isRecord(item) && parsePlaceSnapshot(item.from) && parsePlaceSnapshot(item.to),
    )
    if (!routed) return null
  } else {
    if (!Array.isArray(journey.points)) return null
    if (!journey.points.every((item) => isRecord(item) && parsePlaceSnapshot(item.place)))
      return null
  }
  return value as unknown as GroundCommand
}

export function parseDraft(raw: unknown, mode: GroundMode): Draft | null {
  if (!isRecord(raw) || raw.v !== DRAFT_VERSION || !isUuid(raw.journeyId)) return null
  const state = raw.state
  if (!isRecord(state) || state.mode !== mode) return null
  if (state.status !== 'planned' && state.status !== 'completed') return null
  const legs = rows(state.legs, leg)
  const points = rows(state.points, point)
  if (!legs || !points) return null
  if (mode === 'rail' ? points.length > 0 : legs.length > 0) return null
  const countries = Array.isArray(state.countries)
    ? state.countries.filter(
        (code): code is string => typeof code === 'string' && /^[A-Z]{2}$/.test(code),
      )
    : null
  if (!countries) return null
  const baseVersion =
    Number.isSafeInteger(raw.baseVersion) && (raw.baseVersion as number) >= 1
      ? (raw.baseVersion as number)
      : null
  const pending = parsePending(raw.pending, mode, raw.journeyId)
  return {
    v: DRAFT_VERSION,
    journeyId: raw.journeyId,
    baseVersion,
    savedStatus:
      raw.savedStatus === 'planned' ||
      raw.savedStatus === 'completed' ||
      raw.savedStatus === 'cancelled'
        ? raw.savedStatus
        : undefined,
    pending,
    state: {
      mode,
      status: state.status,
      title: text(state.title),
      note: text(state.note),
      startDate: text(state.startDate),
      endDate: text(state.endDate),
      legs,
      points,
      countries: [...new Set(countries)],
      noCountries: state.noCountries === true && countries.length === 0,
    },
  }
}

export function readDraft(ownerId: string, kind: DraftKind, mode: GroundMode): DraftRead {
  try {
    const stored = localStorage.getItem(draftStorageKey(ownerId, kind))
    if (stored === null) return { status: 'none' }
    const draft = parseDraft(JSON.parse(stored), mode)
    return draft ? { status: 'ok', draft } : { status: 'invalid' }
  } catch {
    return { status: 'invalid' }
  }
}

export function writeDraft(ownerId: string, kind: DraftKind, draft: Draft): boolean {
  try {
    localStorage.setItem(draftStorageKey(ownerId, kind), JSON.stringify(draft))
    return true
  } catch {
    return false
  }
}

export function removeDraft(ownerId: string, kind: DraftKind): void {
  try {
    localStorage.removeItem(draftStorageKey(ownerId, kind))
  } catch {}
}

export function createDraftWriter(
  ownerId: string,
  kind: DraftKind,
  onResult: (stored: boolean) => void,
  delayMs = 400,
) {
  let timer: ReturnType<typeof setTimeout> | undefined
  let queued: Draft | null = null
  let reset = false
  const flush = () => {
    clearTimeout(timer)
    timer = undefined
    if (!queued || reset) return
    const draft = queued
    queued = null
    onResult(writeDraft(ownerId, kind, draft))
  }
  const cancel = () => {
    clearTimeout(timer)
    timer = undefined
    queued = null
  }
  return {
    schedule(draft: Draft) {
      if (reset) return
      queued = draft
      clearTimeout(timer)
      timer = setTimeout(flush, delayMs)
    },
    flush,
    cancel,
    watchIdentityReset() {
      const onReset = () => {
        reset = true
        cancel()
      }
      window.addEventListener('kuuki:identity-reset', onReset)
      return () => window.removeEventListener('kuuki:identity-reset', onReset)
    },
  }
}
