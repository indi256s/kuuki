import type { GroundPlaceSnapshot } from './groundTravel'

export interface RailPartialDate {
  month: number
  day: number
}
export const monthDay = (partial: RailPartialDate): string =>
  `${String(partial.month).padStart(2, '0')}-${String(partial.day).padStart(2, '0')}`
export type RailTicketDate = string | RailPartialDate | null

export const RAIL_CANDIDATE_FIELDS = [
  'fromStation',
  'toStation',
  'fromCity',
  'toCity',
  'departureDate',
  'arrivalDate',
  'departureTime',
  'arrivalTime',
  'trainNumber',
  'operator',
] as const
export type RailCandidateField = (typeof RAIL_CANDIDATE_FIELDS)[number]

export interface RailTicketCandidate {
  fromStation: string | null
  toStation: string | null
  fromCity: string | null
  toCity: string | null
  departureDate: RailTicketDate
  arrivalDate: RailTicketDate
  departureTime: string | null
  arrivalTime: string | null
  trainNumber: string | null
  operator: string | null
  uncertain: RailCandidateField[]
  cancelled: boolean | null
  otherPassenger: boolean | null
  fromPlace: GroundPlaceSnapshot | null
  toPlace: GroundPlaceSnapshot | null
}

export type RailOcrWarning = { code: 'ROWS_DROPPED'; count: number }

export interface RailOcrResult {
  candidates: RailTicketCandidate[]
  warnings: RailOcrWarning[]
}

export type RailFileMime = 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp'
