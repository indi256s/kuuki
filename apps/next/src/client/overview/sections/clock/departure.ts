import type { OverviewScope } from '@kuuki/shared/overview/figures'
import type { CountForms } from '../../../../lib/format'

const pad = (value: number) => String(value).padStart(2, '0')
export const hhmm = (minute: number) => `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`

export const departureForms: CountForms = {
  en: { one: '{count} departure', other: '{count} departures' },
  ru: {
    one: '{count} вылет',
    few: '{count} вылета',
    many: '{count} вылетов',
    other: '{count} вылета',
  },
}

export function departures(scope: OverviewScope) {
  const records = scope.records.status === 'ready' ? scope.records.value : null
  const earliest = scope.clock.status === 'ready' ? scope.clock.value.earliestDeparture : null,
    peak = scope.clock.status === 'ready' ? scope.clock.value.peakHour : null
  return {
    earliest,
    latest: records?.latestDeparture ?? null,
    peak,
    time: peak ? hhmm(peak.hour * 60) : earliest ? hhmm(earliest.depMinute) : null,
  }
}
