import { formatCount, type CountForms, type Locale } from '../../../../lib/format'
import type { RowStatus } from './model'

type Pair = { en: string; ru: string }
const p = (en: string, ru: string): Pair => ({ en, ru })

export const addedLegs: CountForms = {
  en: { one: 'Added {count} leg', other: 'Added {count} legs' },
  ru: {
    one: 'Добавлен {count} участок',
    few: 'Добавлено {count} участка',
    many: 'Добавлено {count} участков',
    other: 'Добавлено {count} участка',
  },
}

const repeatsSkipped: CountForms = {
  en: { one: '{count} duplicate skipped', other: '{count} duplicates skipped' },
  ru: {
    one: '{count} повтор пропущен',
    few: '{count} повтора пропущено',
    many: '{count} повторов пропущено',
    other: '{count} повтора пропущено',
  },
}

const cancelledSkipped: CountForms = {
  en: { one: '{count} cancelled skipped', other: '{count} cancelled skipped' },
  ru: {
    one: '{count} отменённый пропущен',
    few: '{count} отменённых пропущено',
    many: '{count} отменённых пропущено',
    other: '{count} отменённых пропущено',
  },
}

const otherPassengerSkipped: CountForms = {
  en: { one: '{count} other passenger skipped', other: '{count} other passengers skipped' },
  ru: {
    one: '{count} другой пассажир пропущен',
    few: '{count} других пассажира пропущено',
    many: '{count} других пассажиров пропущено',
    other: '{count} других пассажира пропущено',
  },
}

export const T = {
  heading: p('Fill from tickets', 'Заполнить по билетам'),
  title: p('Drop or choose tickets', 'Выберите билеты или перетащите сюда'),
  hint: p(
    'PDF, JPEG, PNG, WebP · up to 10 files, not stored',
    'PDF, JPEG, PNG, WebP · до 10 файлов, не сохраняются',
  ),
  problems: p('Tickets that need attention', 'Билеты с ошибками'),
  remove: p('Remove', 'Убрать'),
  retry: p('Retry', 'Повторить'),
  stop: p('Stop', 'Остановить'),
  undo: p('Undo', 'Отменить'),
  cutOff: p('First 10 files taken.', 'Взяты первые 10 файлов.'),
  readingOne: p('Reading ticket…', 'Читаем билет…'),
} as const

export function readingProgress(locale: Locale, current: number, total: number): string {
  if (total <= 1) return T.readingOne[locale]
  return locale === 'ru' ? `Читаем ${current} из ${total}…` : `Reading ${current} of ${total}…`
}

export function batchSummaryText(
  locale: Locale,
  counts: {
    added: number
    repeats: number
    cancelled: number
    otherPassenger: number
  },
): string {
  const parts: string[] = []
  if (counts.added > 0) parts.push(formatCount(locale, counts.added, addedLegs))
  if (counts.repeats > 0) parts.push(formatCount(locale, counts.repeats, repeatsSkipped))
  if (counts.cancelled > 0) parts.push(formatCount(locale, counts.cancelled, cancelledSkipped))
  if (counts.otherPassenger > 0)
    parts.push(formatCount(locale, counts.otherPassenger, otherPassengerSkipped))
  return parts.join(' · ')
}

const status: Record<RowStatus, Pair> = {
  waiting: p('Waiting', 'Ожидает'),
  reading: p('Reading…', 'Читаем…'),
  done: p('Done', 'Готово'),
  none: p('No trains found', 'Поездов не найдено'),
  'too-large': p('Too large (max 10 MB)', 'Слишком большой (до 10 МБ)'),
  unsupported: p('Unsupported type', 'Тип не поддерживается'),
  'route-full': p('The route would pass 100 legs', 'В маршруте стало бы больше 100 участков'),
  failed: p('Could not read file', 'Не удалось прочитать'),
  'rate-limited': p('Rate limited, try later', 'Лимит запросов, попробуйте позже'),
  stopped: p('Stopped', 'Остановлено'),
}

export const statusText = (locale: 'en' | 'ru', key: RowStatus): string => status[key][locale]
