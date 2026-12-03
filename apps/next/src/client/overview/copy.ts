import { noBreak, type CountForms, type Locale } from '../../lib/format'

type Pair = { en: string; ru: string }
const p = (en: string, ru: string): Pair => ({ en, ru })
export const t = (pair: Pair, locale: Locale) => pair[locale]

const flights: CountForms = {
  en: { one: '{count} flight', other: '{count} flights' },
  ru: {
    one: '{count} перелёт',
    few: '{count} перелёта',
    many: '{count} перелётов',
    other: '{count} перелёта',
  },
}
const flightsOf: CountForms = {
  en: { one: '{count} flight', other: '{count} flights' },
  ru: {
    one: '{count} перелёта',
    few: '{count} перелётов',
    many: '{count} перелётов',
    other: '{count} перелётов',
  },
}
const makersOf: CountForms = {
  en: { one: '{count} maker', other: '{count} makers' },
  ru: {
    one: '{count} производителя',
    few: '{count} производителей',
    many: '{count} производителей',
    other: '{count} производителей',
  },
}
const routes: CountForms = {
  en: { one: '{count} route', other: '{count} routes' },
  ru: {
    one: '{count} маршрут',
    few: '{count} маршрута',
    many: '{count} маршрутов',
    other: '{count} маршрута',
  },
}
const airports: CountForms = {
  en: { one: '{count} airport', other: '{count} airports' },
  ru: {
    one: '{count} аэропорт',
    few: '{count} аэропорта',
    many: '{count} аэропортов',
    other: '{count} аэропорта',
  },
}
const countries: CountForms = {
  en: { one: '{count} country or territory', other: '{count} countries and territories' },
  ru: {
    one: '{count} страна или территория',
    few: '{count} страны и территории',
    many: '{count} стран и территорий',
    other: '{count} страны и территории',
  },
}
const visits: CountForms = {
  en: { one: '{count} visit', other: '{count} visits' },
  ru: {
    one: '{count} посещение',
    few: '{count} посещения',
    many: '{count} посещений',
    other: '{count} посещения',
  },
}
const inDays: CountForms = {
  en: { one: 'In {count} day', other: 'In {count} days' },
  ru: {
    one: 'Через {count} день',
    few: 'Через {count} дня',
    many: 'Через {count} дней',
    other: 'Через {count} дня',
  },
}
const noAircraft: CountForms = {
  en: {
    one: `${noBreak('{count} flight')} has no aircraft listed`,
    other: `${noBreak('{count} flights')} have no aircraft listed`,
  },
  ru: {
    one: `${noBreak('У {count} рейса')} не указан самолёт`,
    few: `${noBreak('У {count} рейсов')} не указан самолёт`,
    many: `${noBreak('У {count} рейсов')} не указан самолёт`,
    other: `${noBreak('У {count} рейсов')} не указан самолёт`,
  },
}
const showNext: CountForms = {
  en: { one: 'Show the next {count} flight', other: 'Show the next {count} flights' },
  ru: {
    one: 'Показать следующий {count} перелёт',
    few: 'Показать следующие {count} перелёта',
    many: 'Показать следующие {count} перелётов',
    other: 'Показать следующие {count} перелёта',
  },
}
const aircraftSaved: CountForms = {
  en: { one: '{count} aircraft saved.', other: '{count} aircraft saved.' },
  ru: {
    one: 'Сохранён {count} самолёт.',
    few: 'Сохранено {count} самолёта.',
    many: 'Сохранено {count} самолётов.',
    other: 'Сохранено {count} самолёта.',
  },
}
const shownFlights: CountForms = {
  en: { one: 'Showing {count} flight', other: 'Showing {count} flights' },
  ru: {
    one: 'Показан {count} перелёт',
    few: 'Показано {count} перелёта',
    many: 'Показано {count} перелётов',
    other: 'Показано {count} перелёта',
  },
}
const shownGround: CountForms = {
  en: { one: 'Showing {count} ground trip', other: 'Showing {count} ground trips' },
  ru: {
    one: 'Показана {count} поездка по земле',
    few: 'Показано {count} поездки по земле',
    many: 'Показано {count} поездок по земле',
    other: 'Показано {count} поездки по земле',
  },
}
const groundTrips: CountForms = {
  en: { one: '{count} ground trip', other: '{count} ground trips' },
  ru: {
    one: '{count} поездка по земле',
    few: '{count} поездки по земле',
    many: '{count} поездок по земле',
    other: '{count} поездки по земле',
  },
}

export const forms = {
  flights,
  flightsOf,
  makersOf,
  routes,
  airports,
  countries,
  visits,
  inDays,
  noAircraft,
  showNext,
  aircraftSaved,
  shownFlights,
  shownGround,
  groundTrips,
}

export const S = {
  eyebrow: p('Your journeys', 'Ваши путешествия'),
  period: p('Period', 'Период'),
  all: p('All time', 'Всё время'),
  periodFiltered: p('Filtered by period', 'Фильтр по периоду'),
  periodClear: p('Clear', 'Сбросить'),
  periodClearName: p('Clear period', 'Сбросить период'),
  clearAll: p('Clear all', 'Сбросить всё'),
  clearFilters: p('Clear filters', 'Сбросить фильтры'),
  loading: p('Loading overview…', 'Загружаем обзор…'),

  retry: p('Try again', 'Повторить'),
  countriesUpdating: p('Country figures are updating.', 'Данные о странах обновляются.'),

  today: p('Today', 'Сегодня'),
  tomorrow: p('Tomorrow', 'Завтра'),

  figures: p('Totals for the period', 'Итоги за период'),
  flights: p('Flights', 'Перелёты'),
  countries: p('Countries and territories', 'Страны и территории'),

  map: p('Places by air', 'Места по воздуху'),
  globeLoading: p('Loading globe…', 'Загружаем глобус…'),
  globeUnavailable: p('Globe unavailable.', 'Глобус недоступен.'),
  legend: p('Visits per country', 'Посещений на страну'),
  legendAll: p('Flights and trips per country', 'Перелётов и поездок на страну'),
  legendFlights: p('Flights per country', 'Перелётов на страну'),
  legendGround: p('Trips per country', 'Поездок на страну'),
  scopeLabel: p('Travel scope', 'Вид поездок'),
  scopeAll: p('All', 'Всё'),
  scopeFlights: p('Flights', 'Перелёты'),
  scopeGround: p('Ground', 'По земле'),
  aviationFacetNote: p(
    'Flight filters leave out ground trips',
    'Наземные поездки не подходят под фильтры перелётов',
  ),
  groundZero: p(
    'No ground trips match these filters',
    'Под эти фильтры не подходит ни одна поездка по земле',
  ),
  zeroTitle: p('Nothing matches', 'Ничего не нашлось'),
  scopeShownAll: p('Showing all travel', 'Показаны все поездки'),
  scopeShownFlights: p('Showing flights', 'Показаны перелёты'),
  scopeShownGround: p(
    'Showing ground trips; flight sections are hidden',
    'Показаны поездки по земле, разделы о перелётах скрыты',
  ),
  flightsOnly: p('Below: flights only', 'Ниже — только перелёты'),
  groundChapters: p(
    'Sections cover flights only, so Ground has none.',
    'Разделы рассказывают только о перелётах, поэтому в режиме «По земле» их нет.',
  ),
  showAllTravel: p('Show all travel', 'Показать все поездки'),
  inJournal: p('in your journal', 'в вашем журнале'),
  since: p('since {date}', 'с {date}'),
  sinceSecond: p('since {date}', 'со {date}'),
  noCountries: p('No countries yet.', 'Пока нет стран.'),

  newCountries: p('New countries in {year}', 'Новые страны за {year}'),

  reviewReload: p('Review the refreshed list', 'Проверить обновлённый список'),
  reviewWorking: p(
    'Search or save in progress. Please wait.',
    'Идёт поиск или сохранение. Подождите.',
  ),
  reviewDiscard: p(
    'Unsaved suggestions will be lost.',
    'Несохранённые предложения будут потеряны.',
  ),
  reviewDiscardContinue: p('Discard and continue', 'Отбросить и продолжить'),
  reviewKeep: p('Keep reviewing', 'Продолжить проверку'),
  reviewAircraft: p('Review aircraft', 'Проверить самолёты'),
  reviewTitle: p('Missing aircraft', 'Указать самолёты'),
  reviewDescription: p(
    'Suggestions are saved only after you confirm them.',
    'Предложения сохраняются только после вашего подтверждения.',
  ),
  reviewLoading: p('Loading flights…', 'Загружаем перелёты…'),
  reviewFailed: p('The flights could not be loaded.', 'Не удалось загрузить перелёты.'),
  reviewRange: p(
    'Flights {from}–{to} of {total} without an aircraft.',
    'Перелёты {from}–{to} из {total} без указанного самолёта.',
  ),
  reviewMoreFailed: p(
    'The next flights could not be loaded.',
    'Не удалось загрузить следующие перелёты.',
  ),
  reviewRefreshFailed: p(
    'Saved, but the list could not be refreshed.',
    'Сохранено, но список не удалось обновить.',
  ),
  reviewEnd: p(
    'There are no older flights after these. Newer ones still have no aircraft.',
    'Более старых перелётов нет. У более новых по-прежнему не указан самолёт.',
  ),
  reviewStartOver: p('Back to the newest', 'К самым новым'),
  reviewNone: p(
    'Every flight in this period has an aircraft.',
    'У всех перелётов за этот период указан самолёт.',
  ),
  close: p('Close', 'Закрыть'),

  emptyTitle: p('First flight', 'Первый перелёт'),
  import: p('Import flights', 'Импортировать перелёты'),
  add: p('Add manually', 'Добавить вручную'),
} as const

export const legendFor = (hasGround: boolean, scope: 'all' | 'flights' | 'ground') =>
  !hasGround
    ? S.legend
    : scope === 'ground'
      ? S.legendGround
      : scope === 'flights'
        ? S.legendFlights
        : S.legendAll

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`))
