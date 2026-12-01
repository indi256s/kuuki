import { GROUND_LIMITS, isIsoDate, placeKey } from '@kuuki/shared/groundTravel'
import { IMPORT_MAX_FILE_BYTES } from '@kuuki/shared/constants'
import type { RailPartialDate, RailTicketCandidate } from '@kuuki/shared/railTicketOcr'
import { emptyLeg, isBlankLeg, newId, type LegDraft } from '../model'

export const OCR_MAX_FILES = 10
export const OCR_CONCURRENCY = 2
export const OCR_ACCEPT =
  'application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp'

const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
}
const SUPPORTED = new Set(Object.values(MIME_BY_EXTENSION))

export function precheckFile(file: {
  name: string
  type: string
  size: number
}): 'unsupported' | 'too-large' | null {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  const type = file.type.toLowerCase()
  const supported = type ? SUPPORTED.has(type) : extension in MIME_BY_EXTENSION
  if (!supported) return 'unsupported'
  return file.size > IMPORT_MAX_FILE_BYTES ? 'too-large' : null
}

export function resolvePartialYear(partial: RailPartialDate, yearText: string): string {
  const year = yearText.trim()
  if (!/^\d{4}$/.test(year)) return ''
  const iso = `${year}-${String(partial.month).padStart(2, '0')}-${String(partial.day).padStart(2, '0')}`
  return isIsoDate(iso) ? iso : ''
}

export function legFromCandidate(candidate: RailTicketCandidate): LegDraft {
  const departureDate = typeof candidate.departureDate === 'string' ? candidate.departureDate : ''
  const departurePartial =
    candidate.departureDate && typeof candidate.departureDate !== 'string'
      ? candidate.departureDate
      : undefined
  const arrivalDate = typeof candidate.arrivalDate === 'string' ? candidate.arrivalDate : ''
  const arrivalPartial =
    candidate.arrivalDate && typeof candidate.arrivalDate !== 'string'
      ? candidate.arrivalDate
      : undefined
  return {
    ...emptyLeg(),
    from: candidate.fromPlace,
    to: candidate.toPlace,
    fromCity: candidate.fromPlace
      ? undefined
      : (candidate.fromCity ?? candidate.fromStation ?? undefined),
    toCity: candidate.toPlace ? undefined : (candidate.toCity ?? candidate.toStation ?? undefined),
    fromStation: candidate.fromStation ?? '',
    toStation: candidate.toStation ?? '',
    trainNumber: candidate.trainNumber ?? '',
    operator: candidate.operator ?? '',
    departureDate,
    departurePartial,
    arrivalDate,
    arrivalPartial,
    departureTime: candidate.departureTime ?? '',
    arrivalTime: candidate.arrivalTime ?? '',
    uncertain: candidate.uncertain.length > 0 ? [...candidate.uncertain] : undefined,
  }
}

const norm = (value: string | undefined | null) => (value ?? '').trim().toLocaleLowerCase()

function endpointKey(place: LegDraft['from'], station: string, city: string | undefined): string {
  return norm(station) || (place ? placeKey(place) : '') || norm(city)
}

function dateKey(value: string, partial: RailPartialDate | undefined): string {
  const iso = norm(value)
  if (iso) return iso
  if (partial)
    return `--${String(partial.month).padStart(2, '0')}-${String(partial.day).padStart(2, '0')}`
  return ''
}

export function repeatKey(leg: LegDraft): string | null {
  const from = endpointKey(leg.from, leg.fromStation, leg.fromCity)
  const to = endpointKey(leg.to, leg.toStation, leg.toCity)
  if (!from || !to) return null
  const date = dateKey(leg.departureDate, leg.departurePartial)
  const time = norm(leg.departureTime)
  const train = norm(leg.trainNumber)
  if (!date && !time && !train) return null
  if (date && train) return `train|${from}|${to}|${date}|${train}`
  return `slot|${from}|${to}|${date}|${time}|${train}`
}

export interface PreparedCandidates {
  accepted: LegDraft[]
  skippedRepeats: number
  skippedCancelled: number
  skippedOtherPassenger: number
}

export function prepareCandidates(
  existingLegs: readonly LegDraft[],
  candidates: readonly RailTicketCandidate[],
): PreparedCandidates {
  const seen = new Set<string>()
  for (const leg of existingLegs) {
    if (isBlankLeg(leg)) continue
    const key = repeatKey(leg)
    if (key) seen.add(key)
  }
  const accepted: LegDraft[] = []
  let skippedRepeats = 0
  let skippedCancelled = 0
  let skippedOtherPassenger = 0
  for (const candidate of candidates) {
    if (candidate.cancelled === true) {
      skippedCancelled += 1
      continue
    }
    if (candidate.otherPassenger === true) {
      skippedOtherPassenger += 1
      continue
    }
    const leg = legFromCandidate(candidate)
    const key = repeatKey(leg)
    if (key && seen.has(key)) {
      skippedRepeats += 1
      continue
    }
    if (key) seen.add(key)
    accepted.push(leg)
  }
  return { accepted, skippedRepeats, skippedCancelled, skippedOtherPassenger }
}

function compareLegOrder(a: LegDraft, b: LegDraft): number {
  if (a.departureDate !== b.departureDate) return a.departureDate < b.departureDate ? -1 : 1
  if (a.departureTime && b.departureTime && a.departureTime !== b.departureTime)
    return a.departureTime < b.departureTime ? -1 : 1
  return 0
}

export interface MergeResult {
  legs: LegDraft[]
  replacedBlanks: LegDraft[]
}

export function mergeLegsChronologically(
  existing: readonly LegDraft[],
  incoming: readonly LegDraft[],
): MergeResult | null {
  if (incoming.length === 0) return { legs: [...existing], replacedBlanks: [] }
  const allBlank = existing.length > 0 && existing.every(isBlankLeg)
  const base = allBlank ? [] : [...existing]
  const replacedBlanks = allBlank ? [...existing] : []
  if (base.length + incoming.length > GROUND_LIMITS.children) return null

  const dated = incoming.filter((leg) => isIsoDate(leg.departureDate)).sort(compareLegOrder)
  const undated = incoming.filter((leg) => !isIsoDate(leg.departureDate))
  const result = [...base]

  for (const leg of dated) {
    const index = result.findIndex(
      (item) => isIsoDate(item.departureDate) && compareLegOrder(leg, item) < 0,
    )
    if (index === -1) result.push(leg)
    else result.splice(index, 0, leg)
  }
  for (const leg of undated) result.push(leg)
  return { legs: result, replacedBlanks }
}

export function undoAddedLegs(
  current: readonly LegDraft[],
  addedIds: ReadonlySet<string>,
  replacedBlanks: readonly LegDraft[],
): LegDraft[] {
  const remaining = current.filter((leg) => !addedIds.has(leg.id))
  if (remaining.length > 0) return remaining
  return replacedBlanks.length > 0 ? [...replacedBlanks] : [emptyLeg()]
}

export type RowStatus =
  | 'waiting'
  | 'reading'
  | 'done'
  | 'none'
  | 'too-large'
  | 'unsupported'
  | 'route-full'
  | 'failed'
  | 'rate-limited'
  | 'stopped'

export interface OcrRow {
  id: string
  file: File | null
  fileName: string
  status: RowStatus
  attempt: number
}

export const isSettled = (status: RowStatus): boolean =>
  status !== 'waiting' && status !== 'reading'
export const isProblemStatus = (status: RowStatus): boolean =>
  isSettled(status) && status !== 'done'
export const isRefused = (status: RowStatus): boolean =>
  status === 'too-large' || status === 'unsupported'
export const canRetry = (status: RowStatus): boolean =>
  status === 'failed' || status === 'rate-limited' || status === 'stopped'

export function newRow(file: File): OcrRow {
  const refused = precheckFile(file)
  return {
    id: newId(),
    file,
    fileName: file.name,
    status: refused ?? 'waiting',
    attempt: 0,
  }
}

export function statusForFailure(error: unknown): RowStatus {
  const failure = error as { status?: unknown; code?: unknown } | null
  const status = typeof failure?.status === 'number' ? failure.status : 0
  const code = typeof failure?.code === 'string' ? failure.code : ''
  if (status === 429) return 'rate-limited'
  if (status === 413 || code === 'PAYLOAD_TOO_LARGE') return 'too-large'
  if (status === 415 || code === 'UNSUPPORTED_FILE_TYPE') return 'unsupported'
  if (code === 'NO_TRAINS_FOUND') return 'none'
  return 'failed'
}

export const stopRows = (rows: readonly OcrRow[]): OcrRow[] =>
  rows.map((row) =>
    row.status === 'waiting' || row.status === 'reading'
      ? { ...row, status: 'stopped', attempt: row.attempt + 1 }
      : row,
  )

export function startRow(rows: readonly OcrRow[], id: string): OcrRow[] | null {
  const row = rows.find((item) => item.id === id)
  if (!row || row.status !== 'waiting') return null
  return rows.map((item) =>
    item.id === id ? { ...item, status: 'reading', attempt: item.attempt + 1 } : item,
  )
}

export function settleRow(
  rows: readonly OcrRow[],
  id: string,
  attempt: number,
  status: RowStatus,
): OcrRow[] {
  return rows.map((row) =>
    row.id === id && row.status === 'reading' && row.attempt === attempt ? { ...row, status } : row,
  )
}

export const retryRow = (rows: readonly OcrRow[], id: string): OcrRow[] =>
  rows.map((row) =>
    row.id === id && canRetry(row.status)
      ? { ...row, status: 'waiting', attempt: row.attempt + 1 }
      : row,
  )

export async function fileToBase64(file: Blob): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer())
  let binary = ''
  for (let start = 0; start < bytes.length; start += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000))
  return btoa(binary)
}
