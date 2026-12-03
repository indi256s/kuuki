'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronRight } from '@keyline-icons/react'
import { formatCount, formatNumber } from '../../../lib/format'
import { Button } from '../../ui/button'
import { Disclosure } from '../../ui/disclosure'
import { REGION_LABELS } from '../../passport/model'
import { forms } from '../copy'
import { useOverview } from '../store/overview-context'
import { UNKNOWN_REGION, countryEvidence } from './country-evidence'

export function CountryRanks() {
  const { payload, filter, locale, actions, scope } = useOverview()
  const [open, setOpen] = useState(false)
  const [region, setRegion] = useState<string | null>(null)
  const rootButton = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const shown = useRef(region)
  const evidence = useMemo(
    () => (payload ? countryEvidence(payload, filter) : []),
    [payload, filter],
  )
  useEffect(() => {
    const left = shown.current
    shown.current = region
    if (left === region) return
    if (region) rootButton.current?.focus()
    else
      Array.from(list.current?.querySelectorAll<HTMLElement>('[data-code]') ?? [])
        .find((row) => row.dataset.code === left)
        ?.focus()
  }, [region])
  const selected = evidence.find((item) => item.region === region)
  const names = new Intl.DisplayNames([locale], { type: 'region' })
  const regionName = (code: string) =>
    code === UNKNOWN_REGION
      ? locale === 'ru'
        ? 'Регион не указан'
        : 'Unknown region'
      : (REGION_LABELS[code as keyof typeof REGION_LABELS]?.[locale] ?? code)
  const canFilterRegion = (code: string) => code !== UNKNOWN_REGION
  const title =
    locale === 'ru' ? 'Страны по завершённым перелётам' : 'Countries from completed flights'
  const root = locale === 'ru' ? 'Все регионы' : 'All regions'
  const add = locale === 'ru' ? 'Добавить фильтр' : 'Add filter'
  const remove = locale === 'ru' ? 'Убрать фильтр' : 'Remove filter'
  const regionApplied = !!selected && (filter.regions?.includes(selected.region) ?? false)
  const drill = locale === 'ru' ? 'Показать страны' : 'Show countries'
  const applied = locale === 'ru' ? ', фильтр применён' : ', filter applied'
  const count = selected ? selected.countries.length : evidence.length
  const visits = (value: number) => formatCount(locale, value, forms.visits)
  if (scope?.figures.scope === 'ground') return null
  return (
    <div className="globe-country-evidence">
      <Disclosure summary={title} open={open} onOpenChange={setOpen}>
        <p className="globe-country-note">
          {locale === 'ru'
            ? 'Одно посещение на завершённый перелёт в каждой стране, транзит не учитывается. Регионы объединяют страны и суммируют их посещения, поэтому число у региона может быть больше числа перелётов.'
            : 'One visit per completed flight in each country, transit excluded. Regions group countries and add up their visits, so a region can exceed your flight count.'}
        </p>
        <nav aria-label={locale === 'ru' ? 'Регионы и страны' : 'Regions and countries'}>
          <Button
            ref={rootButton}
            dense
            onClick={() => setRegion(null)}
            aria-current={!selected ? 'location' : undefined}
          >
            {root}
          </Button>
          {selected && (
            <>
              <span>{regionName(selected.region)}</span>
              {canFilterRegion(selected.region) && (
                <Button
                  dense
                  onClick={() =>
                    regionApplied
                      ? actions.remove('regions', selected.region)
                      : actions.add('regions', selected.region)
                  }
                >
                  {regionApplied ? remove : add}
                </Button>
              )}
            </>
          )}
        </nav>
        {!count ? (
          <p className="globe-country-note">
            {locale === 'ru'
              ? 'По завершённым перелётам стран нет.'
              : 'No countries from completed flights.'}
          </p>
        ) : (
          open && (
            <ol
              ref={list}
              className="globe-country-list"
              data-long={count > 12 || undefined}
              aria-label={
                selected
                  ? `${locale === 'ru' ? 'Страны' : 'Countries'}: ${regionName(selected.region)}`
                  : locale === 'ru'
                    ? 'Регионы по посещениям'
                    : 'Regions by visits'
              }
            >
              {selected
                ? selected.countries.map(({ code, value }) => {
                    const name = names.of(code) ?? code
                    const active = filter.countries?.includes(code) ?? false
                    return (
                      <li key={code}>
                        <button
                          type="button"
                          className="globe-country-row"
                          aria-pressed={active}
                          aria-label={`${name}, ${visits(value)}`}
                          onClick={() =>
                            active
                              ? actions.remove('countries', code)
                              : actions.add('countries', code)
                          }
                        >
                          <span className="globe-country-name">{name}</span>
                          {active ? (
                            <Check
                              className="globe-country-check"
                              size={16}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="globe-country-count" aria-hidden="true">
                            {formatNumber(locale, value)}
                          </span>
                        </button>
                      </li>
                    )
                  })
                : evidence.map(({ region: code, value }) => {
                    const name = regionName(code)
                    const filtered = filter.regions?.includes(code) ?? false
                    return (
                      <li key={code}>
                        <button
                          type="button"
                          className="globe-country-row"
                          data-code={code}
                          aria-label={`${name}, ${visits(value)}${filtered ? applied : ''}. ${drill}`}
                          onClick={() => setRegion(code)}
                        >
                          <span className="globe-country-name">{name}</span>
                          {filtered ? (
                            <Check
                              className="globe-country-check"
                              size={16}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="globe-country-count" aria-hidden="true">
                            {formatNumber(locale, value)}
                          </span>
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      </li>
                    )
                  })}
            </ol>
          )
        )}
      </Disclosure>
    </div>
  )
}
