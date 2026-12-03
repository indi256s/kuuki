import type { OverviewScope } from '@kuuki/shared/overview/figures'
import type { OverviewFilter } from '@kuuki/shared/overview/model'
import {
  formatDateOnly,
  formatMonthYear,
  formatNumber,
  monthName,
  noBreak,
  type Locale,
} from '../../../lib/format'
import { fill, t } from '../copy'
import { CORPUS } from './corpus'
import {
  TRIGGERS,
  type HeroRecord,
  type NarratorSlot,
  type RankingsView,
  type Trigger,
} from './triggers'

export function canonicalFilter(filter: OverviewFilter): string {
  const canonical = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(canonical).sort()
    if (value !== null && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value)
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
          .map(([key, child]) => [key, canonical(child)]),
      )
    }
    return value
  }
  return JSON.stringify(canonical(filter))
}

export function fnv1a32(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619)
  return hash >>> 0
}

function lineOf(
  trigger: Trigger,
  params: Record<string, string | number>,
  scope: OverviewScope,
  seed: string,
  locale: Locale,
  turn = 0,
): string {
  const variant = (fnv1a32(`${seed}|${trigger.slot}|${canonicalFilter(scope.filter)}`) + turn) % 3
  const words = trigger.words ?? {}
  const formatted = Object.fromEntries(
    Object.entries(params).map(([key, value]) => [
      key,
      WORD_FORMATTERS[words[key]]?.(locale, value) ??
        (typeof value === 'number' ? formatNumber(locale, value) : value),
    ]),
  )
  const numeric = (key: string) => {
    const value = params[key]
    return (
      !words[key] &&
      (typeof value === 'number' || (typeof value === 'string' && /^\d[\d:]*$/.test(value)))
    )
  }
  const template = t(CORPUS[trigger.id][variant], locale)
    .replace(/\{(\w+)\}%? (?:из|of) \{(\w+)\}/g, (match, a: string, b: string) =>
      numeric(a) && numeric(b) ? noBreak(match) : match,
    )
    .replace(
      /\{(\w+)\}[%°]? (?:\p{L}{1,2}\. (?=\p{L}{1,2}\.))*(?=\p{L})/gu,
      (match, key: string) => (numeric(key) ? noBreak(match) : match),
    )
  const line = fill(template, formatted)
  return line.charAt(0).toLocaleUpperCase(locale) + line.slice(1)
}

const WORD_FORMATTERS: Record<string, (locale: Locale, value: string | number) => string> = {
  month: (locale, value) => monthName(locale, Number(value)),
  yearMonth: (locale, value) => noBreak(formatMonthYear(locale, String(value))),
  day: (locale, value) => noBreak(formatDateOnly(locale, String(value))),
}

const byPriority = (a: Trigger, b: Trigger) => b.priority - a.priority

export function pickLine(
  slot: NarratorSlot,
  scope: OverviewScope,
  all: OverviewScope,
  seed: string,
  locale: Locale,
  view?: RankingsView,
): string | null {
  if (scope.figures.scope === 'ground') return null
  for (const trigger of TRIGGERS.filter(
    (trigger) => trigger.slot === slot && (!view || !trigger.view || trigger.view === view),
  ).sort(byPriority)) {
    const params = trigger.when(scope, all)
    if (params !== null) return lineOf(trigger, params, scope, seed, locale)
  }
  return null
}

export function recordLine(
  record: HeroRecord,
  scope: OverviewScope,
  all: OverviewScope,
  seed: string,
  locale: Locale,
  turn: number,
): string | null {
  if (scope.figures.scope === 'ground') return null
  for (const slot of ['hero', 'heroSmall'] as const)
    for (const trigger of TRIGGERS.filter(
      (trigger) => trigger.slot === slot && trigger.record === record,
    ).sort(byPriority)) {
      const params = trigger.when(scope, all)
      if (params !== null) return lineOf(trigger, params, scope, seed, locale, turn)
    }
  return null
}
