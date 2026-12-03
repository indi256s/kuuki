export type HeatBucket = 0 | 1 | 2 | 3 | 4
export const HEAT_MISSING = 'missing' as const

export function heatBucket(value: number, max: number): HeatBucket | typeof HEAT_MISSING {
  if (!Number.isFinite(value) || value < 0) return HEAT_MISSING
  if (value === 0) return 0
  if (!Number.isFinite(max) || max <= 0) return HEAT_MISSING
  return Math.min(4, Math.ceil((4 * value) / max)) as 1 | 2 | 3 | 4
}
export type MonthlyLevel =
  | { level: 1 | 2 | 3 | 4; from: number; to: number }
  | { level: 1 | 2 | 3 | 4; upTo: number }

export function monthlyLevels(
  metric: 'flights' | 'distanceKm' | 'durationMinutes',
  max: number,
): MonthlyLevel[] {
  if (!Number.isFinite(max) || max <= 0) return []
  return ([1, 2, 3, 4] as const).flatMap((level): MonthlyLevel[] => {
    if (metric !== 'flights') return [{ level, upTo: (level * max) / 4 }]
    const from = Math.floor(((level - 1) * max) / 4) + 1,
      to = Math.floor((level * max) / 4)
    return from > to ? [] : [{ level, from, to }]
  })
}
export function measuredMonths(
  rows: ReadonlyArray<{ date: string; distanceKm: number | null; durationMinutes: number | null }>,
  metric: 'distanceKm' | 'durationMinutes',
): Set<string> {
  const months = new Set<string>()
  for (const row of rows) {
    const value = row[metric]
    if (value !== null && Number.isFinite(value) && value >= 0) months.add(row.date.slice(0, 7))
  }
  return months
}
export function monthStart(key: string): Date {
  return new Date(`${key.slice(0, 7)}-01T00:00:00Z`)
}
export function monthKey(date: Date): string {
  return date.toISOString().slice(0, 7)
}
export function openingYear(
  journalYears: readonly number[],
  selectionYears: readonly number[],
  picked: number | null,
): number {
  if (picked !== null && journalYears.includes(picked)) return picked
  return selectionYears.find((year) => journalYears.includes(year)) ?? journalYears[0]
}
