'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Plus } from '@keyline-icons/react'
import { GROUND_LIMITS, placeLabel, railLegDuration } from '@kuuki/shared/groundTravel'
import type { RailCandidateField, RailPartialDate } from '@kuuki/shared/railTicketOcr'
import { formatDateOnly, type Locale } from '../../../lib/format'
import { Button } from '../../ui/button'
import { Field } from '../../ui/field'
import { knownDuration } from '../format'
import { DateField, errorText, TimeField } from './fields'
import {
  clearUncertain,
  emptyLeg,
  legNeedsYear,
  legPreview,
  parseWholeNumber,
  type FormErrors,
  type LegDraft,
} from './model'
import { resolvePartialYear } from './ocr/model'
import { moved, OrderedRows, RowDetails, RowFields } from './ordered-rows'
import { countryNamer } from '../../passport/model'
import { PlacePicker } from './place-picker'

export interface RailOcrSlotApi {
  legs: readonly LegDraft[]
  updateLegs: (updater: (current: readonly LegDraft[]) => LegDraft[]) => void
  disabled: boolean
}

const DETAILS_UNCERTAIN: readonly RailCandidateField[] = [
  'departureTime',
  'arrivalTime',
  'fromStation',
  'toStation',
  'trainNumber',
  'operator',
]

const COPY = {
  check: { en: 'Check this', ru: 'Проверьте' },
  notice: { en: 'Check', ru: 'Проверьте' },
  noYear: { en: 'The ticket has no year.', ru: 'На билете нет года.' },
} as const

export function RailEditor({
  ownerId,
  legs,
  onChange,
  onUpdate,
  locale,
  errors,
  disabled,
  ocrSlot,
}: {
  ownerId: string
  legs: LegDraft[]
  onChange: (legs: LegDraft[]) => void
  onUpdate: (updater: (current: readonly LegDraft[]) => LegDraft[]) => void
  locale: Locale
  errors: FormErrors
  disabled: boolean
  ocrSlot?: (api: RailOcrSlotApi) => ReactNode
}) {
  const ru = locale === 'ru'
  const root = useRef<HTMLDivElement>(null)
  const added = useRef<string | null>(null)
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set())
  const name = (place: LegDraft['from']) => (place ? placeLabel(place, locale) : '?')
  const update = (id: string, patch: Partial<LegDraft>, ...cleared: RailCandidateField[]) =>
    onUpdate((current) =>
      current.map((leg) =>
        leg.id === id
          ? {
              ...leg,
              ...patch,
              ...(cleared.length > 0 && { uncertain: clearUncertain(leg.uncertain, ...cleared) }),
            }
          : leg,
      ),
    )

  useEffect(() => {
    const id = added.current
    if (!id) return
    added.current = null
    const inputs = root.current?.querySelectorAll<HTMLInputElement>(
      `[data-row-id="${id}"] input[role="combobox"]`,
    )
    const empty = inputs && [...inputs].find((input) => input.value === '')
    ;(empty ?? inputs?.[0])?.focus()
  })

  const addLeg = () => {
    const leg = emptyLeg(legs.at(-1)?.to ?? null)
    added.current = leg.id
    setFresh((ids) => new Set(ids).add(leg.id))
    onUpdate((current) => [...current, leg])
  }
  const full = legs.length >= GROUND_LIMITS.children

  return (
    <div ref={root} className="gt-editor">
      {ocrSlot?.({
        legs,
        disabled,
        updateLegs: onUpdate,
      })}
      <OrderedRows
        items={legs}
        ownerId={ownerId}
        locale={locale}
        label={ru ? 'Участки маршрута' : 'Route legs'}
        title={(leg, index) => `${ru ? 'Участок' : 'Leg'} ${index + 1}`}
        name={(leg, index) =>
          ru
            ? `Участок ${index + 1}, ${name(leg.from)} — ${name(leg.to)}`
            : `leg ${index + 1}, ${name(leg.from)} to ${name(leg.to)}`
        }
        onMove={(from, to) => onUpdate((current) => moved(current, from, to))}
        onRemove={(id) => onUpdate((current) => current.filter((leg) => leg.id !== id))}
        onRestore={onChange}
        removeDisabledReason={
          legs.length <= 1
            ? ru
              ? 'Нужен хотя бы один участок.'
              : 'A train journey needs at least one leg.'
            : undefined
        }
        disabled={disabled}
      >
        {(leg) => (
          <LegFields
            leg={leg}
            locale={locale}
            errors={errors}
            disabled={disabled}
            fresh={fresh.has(leg.id)}
            onChange={(patch, ...cleared) => update(leg.id, patch, ...cleared)}
          />
        )}
      </OrderedRows>
      <Button
        icon={<Plus size={18} />}
        disabled={disabled || full}
        disabledReason={
          full
            ? ru
              ? 'Достигнут предел в 100 участков.'
              : 'The limit of 100 legs is reached.'
            : undefined
        }
        onClick={addLeg}
      >
        {ru ? 'Добавить участок' : 'Add a leg'}
      </Button>
    </div>
  )
}

function LegFields({
  leg,
  locale,
  errors,
  disabled,
  fresh,
  onChange,
}: {
  leg: LegDraft
  locale: Locale
  errors: FormErrors
  disabled: boolean
  fresh: boolean
  onChange: (patch: Partial<LegDraft>, ...cleared: RailCandidateField[]) => void
}) {
  const ru = locale === 'ru'
  const error = (field: string) => errorText(errors[`leg:${leg.id}:${field}`], locale)
  const [find, setFind] = useState<{ side: 'from' | 'to'; nonce: number } | null>(null)
  const pending = {
    from: !leg.from && leg.fromCity ? leg.fromCity : null,
    to: !leg.to && leg.toCity ? leg.toCity : null,
  }
  const prefill = (side: 'from' | 'to') =>
    find?.side === side && pending[side] ? { text: pending[side], nonce: find.nonce } : undefined
  const check = (...fields: RailCandidateField[]) =>
    fields.some((field) => leg.uncertain?.includes(field)) ? COPY.check[locale] : undefined
  const detailsError = [...DETAILS_UNCERTAIN, 'durationManual'].some((field) => !!error(field))
  const detailsUncertain = DETAILS_UNCERTAIN.some((field) => leg.uncertain?.includes(field))
  const country = countryNamer(locale)
  const schedule = useMemo(() => {
    const input = legPreview(leg)
    return input && leg.durationManual.trim() === '' ? railLegDuration(input) : null
  }, [leg])
  const durationHint =
    leg.durationManual.trim() !== '' && parseWholeNumber(leg.durationManual, 1, 20_160) === null
      ? undefined
      : schedule?.minutes != null
        ? ru
          ? `По расписанию ${knownDuration(locale, schedule.minutes)}`
          : `From the schedule ${knownDuration(locale, schedule.minutes)}`
        : ru
          ? 'Если оставить пустым, время возьмётся из расписания, когда его хватает.'
          : 'Left empty, the time comes from the schedule when it has enough to go on.'
  const when = [
    leg.departureDate && formatDateOnly(locale, leg.departureDate, 'medium'),
    leg.departureTime,
  ]
    .filter(Boolean)
    .join(' ')
  const service = leg.trainNumber.trim() || leg.operator.trim()
  const crossBorder =
    leg.from && leg.to && leg.from.countryCode !== leg.to.countryCode
      ? `${country(leg.from.countryCode)} → ${country(leg.to.countryCode)}`
      : ''
  const summary =
    leg.from && leg.to ? `${placeLabel(leg.from, locale)} → ${placeLabel(leg.to, locale)}` : ''
  const detail = [when, service].filter(Boolean).join(' · ') || crossBorder
  const needsYear = legNeedsYear(leg, 'departure') || legNeedsYear(leg, 'arrival')
  const notice = leg.uncertain && leg.uncertain.length > 0 ? COPY.notice[locale] : undefined

  return (
    <RowFields
      locale={locale}
      summary={summary}
      detail={detail}
      notice={notice}
      disabled={disabled}
      complete={!!leg.from && !!leg.to && !needsYear}
      hasError={Object.keys(errors).some((key) => key.startsWith(`leg:${leg.id}:`))}
      fresh={fresh}
    >
      <div className="gt-fields">
        <div className="gt-pair">
          <PlacePicker
            label={ru ? 'Откуда' : 'From'}
            locale={locale}
            value={leg.from}
            onChange={(from) => onChange({ from, fromCity: undefined }, 'fromCity')}
            error={error('from')}
            hint={check('fromCity')}
            disabled={disabled}
            prefill={prefill('from')}
          />
          <PlacePicker
            label={ru ? 'Куда' : 'To'}
            locale={locale}
            value={leg.to}
            onChange={(to) => onChange({ to, toCity: undefined }, 'toCity')}
            error={error('to')}
            hint={check('toCity')}
            disabled={disabled}
            prefill={prefill('to')}
          />
        </div>
        {(pending.from || pending.to) && (
          <div className="gt-actions">
            {(['from', 'to'] as const).map((side) => {
              const city = pending[side]
              if (!city) return null
              const sideLabel = side === 'from' ? (ru ? 'Откуда' : 'From') : ru ? 'Куда' : 'To'
              const text = ru ? `Найти «${city}»` : `Find “${city}”`
              return (
                <Button
                  key={side}
                  disabled={disabled}
                  aria-label={`${text}: ${sideLabel}`}
                  onClick={() => setFind({ side, nonce: (find?.nonce ?? 0) + 1 })}
                >
                  {text}
                </Button>
              )
            })}
          </div>
        )}
        <div className="gt-pair">
          <LegDateField
            leg={leg}
            side="departure"
            locale={locale}
            disabled={disabled}
            error={error('departureDate')}
            hint={check('departureDate')}
            onChange={onChange}
          />
          <LegDateField
            leg={leg}
            side="arrival"
            locale={locale}
            disabled={disabled}
            error={error('arrivalDate')}
            hint={check('arrivalDate')}
            onChange={onChange}
          />
        </div>
        <RowDetails locale={locale} hasError={detailsError} defaultOpen={detailsUncertain}>
          <div className="gt-fields">
            <div className="gt-pair">
              <TimeField
                label={ru ? 'Время отправления (местное)' : 'Departure time (local)'}
                value={leg.departureTime}
                locale={locale}
                onChange={(departureTime) => onChange({ departureTime }, 'departureTime')}
                error={error('departureTime')}
                hint={check('departureTime')}
                disabled={disabled}
              />
              <TimeField
                label={ru ? 'Время прибытия (местное)' : 'Arrival time (local)'}
                value={leg.arrivalTime}
                locale={locale}
                onChange={(arrivalTime) => onChange({ arrivalTime }, 'arrivalTime')}
                error={error('arrivalTime')}
                hint={check('arrivalTime')}
                disabled={disabled}
              />
            </div>
            <div className="gt-pair">
              <Field
                label={ru ? 'Станция отправления' : 'Departure station'}
                optionalLabel={ru ? 'необязательно' : 'optional'}
                hint={check('fromStation')}
                hintPosition="below"
                value={leg.fromStation}
                maxLength={GROUND_LIMITS.station}
                disabled={disabled}
                onChange={(event) => onChange({ fromStation: event.target.value }, 'fromStation')}
                error={error('fromStation')}
              />
              <Field
                label={ru ? 'Станция прибытия' : 'Arrival station'}
                optionalLabel={ru ? 'необязательно' : 'optional'}
                hint={check('toStation')}
                hintPosition="below"
                value={leg.toStation}
                maxLength={GROUND_LIMITS.station}
                disabled={disabled}
                onChange={(event) => onChange({ toStation: event.target.value }, 'toStation')}
                error={error('toStation')}
              />
            </div>
            <div className="gt-pair">
              <Field
                label={ru ? 'Номер поезда' : 'Train number'}
                optionalLabel={ru ? 'необязательно' : 'optional'}
                hint={check('trainNumber')}
                hintPosition="below"
                value={leg.trainNumber}
                maxLength={GROUND_LIMITS.trainNumber}
                disabled={disabled}
                onChange={(event) => onChange({ trainNumber: event.target.value }, 'trainNumber')}
                error={error('trainNumber')}
              />
              <Field
                label={ru ? 'Перевозчик' : 'Operator'}
                optionalLabel={ru ? 'необязательно' : 'optional'}
                hint={check('operator')}
                hintPosition="below"
                value={leg.operator}
                maxLength={GROUND_LIMITS.operator}
                disabled={disabled}
                onChange={(event) => onChange({ operator: event.target.value }, 'operator')}
                error={error('operator')}
              />
            </div>
            <Field
              label={ru ? 'Время в пути, минут' : 'Time on the train, minutes'}
              optionalLabel={ru ? 'необязательно' : 'optional'}
              hint={durationHint}
              hintPosition="below"
              inputMode="numeric"
              value={leg.durationManual}
              disabled={disabled}
              onChange={(event) => onChange({ durationManual: event.target.value })}
              error={error('durationManual')}
            />
          </div>
        </RowDetails>
      </div>
    </RowFields>
  )
}

function LegDateField({
  leg,
  side,
  locale,
  disabled,
  error,
  hint,
  onChange,
}: {
  leg: LegDraft
  side: 'departure' | 'arrival'
  locale: Locale
  disabled: boolean
  error?: string
  hint?: string
  onChange: (patch: Partial<LegDraft>, ...cleared: RailCandidateField[]) => void
}) {
  const ru = locale === 'ru'
  const departure = side === 'departure'
  const label = departure
    ? ru
      ? 'Дата отправления'
      : 'Departure date'
    : ru
      ? 'Дата прибытия'
      : 'Arrival date'
  const field = departure ? 'departureDate' : 'arrivalDate'
  const setDate = (date: string): Partial<LegDraft> =>
    departure
      ? { departureDate: date, departurePartial: undefined }
      : { arrivalDate: date, arrivalPartial: undefined }
  const partial = legNeedsYear(leg, side) ? leg[`${side}Partial`] : undefined
  return partial ? (
    <PartialDateField
      label={label}
      partial={partial}
      locale={locale}
      disabled={disabled}
      error={error}
      uncertain={!!hint}
      onResolve={(date) => onChange(setDate(date), field)}
      onSwitchToFull={() =>
        onChange(departure ? { departurePartial: undefined } : { arrivalPartial: undefined })
      }
    />
  ) : (
    <DateField
      label={label}
      value={leg[field]}
      locale={locale}
      onChange={(date) => onChange(setDate(date), field)}
      error={error}
      hint={hint}
      disabled={disabled}
    />
  )
}

function PartialDateField({
  label,
  partial,
  locale,
  disabled,
  error,
  uncertain,
  onResolve,
  onSwitchToFull,
}: {
  label: string
  partial: RailPartialDate
  locale: Locale
  disabled: boolean
  error?: string
  uncertain: boolean
  onResolve: (iso: string) => void
  onSwitchToFull: () => void
}) {
  const ru = locale === 'ru'
  const [year, setYear] = useState('')
  const printed = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' }).format(
    new Date(2000, partial.month - 1, partial.day),
  )
  const trimmed = year.trim()
  const invalid = trimmed.length === 4 && resolvePartialYear(partial, trimmed) === ''
  const hint = `${COPY.noYear[locale]}${uncertain ? ` ${COPY.check[locale]}.` : ''}`
  const shownError = invalid
    ? ru
      ? 'Нужен год из четырёх цифр, при котором дата существует.'
      : 'Use a four-digit year that makes a real date.'
    : error
  return (
    <div className="gt-partial-date">
      <Field
        inputMode="numeric"
        maxLength={4}
        autoComplete="off"
        label={`${label}: ${printed}`}
        placeholder={ru ? 'Год' : 'Year'}
        hint={hint}
        hintPosition="below"
        value={year}
        disabled={disabled}
        error={shownError}
        onChange={(event) => {
          const next = event.target.value
          setYear(next)
          const iso = resolvePartialYear(partial, next)
          if (iso) onResolve(iso)
        }}
      />
      <Button variant="ghost" dense disabled={disabled} onClick={onSwitchToFull}>
        {ru ? 'Другая дата' : 'Other date'}
      </Button>
    </div>
  )
}
