'use client'

import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react'
import { useAirportOverviewRestoration } from '../../airport-models/overview-restoration'
import type { OverviewScope } from '@kuuki/shared/overview/figures'
import { isEmptyFilter } from '@kuuki/shared/overview/filter'
import { SECTION_GATES } from '@kuuki/shared/overview/goals'
import type { OverviewFilter } from '@kuuki/shared/overview/model'
import type { SectionId } from '@kuuki/shared/overview/prefs'
import { OverviewProvider, useOverview } from '../store/overview-context'
import { isAviationFacetNote, isZeroScope } from '../store/scope-state'
import { FlightsOnly } from '../layout/flights-only'
import { OverviewFlightSheet } from '../store/open-flight'
import { HeroPanel } from '../hero/hero-panel'
import { NextStrip } from '../hero/next-strip'
import { OverviewGlobe } from '../globe/globe'
import { forms, S, t } from '../copy'
import { Button } from '../../ui/button'
import { Skeleton } from '../../ui/skeleton'
import { FilterBar } from '../filters/filter-bar'
import { useMobile } from '../../ui/use-mobile'
import { formatCount, formatNumber, type Locale } from '../../../lib/format'
import { packTiles } from '../mobile/tiles'
import { SectionTile } from '../mobile/section-tile'
import { SectionSheet } from '../mobile/section-sheet'
import { moveSection } from '../layout/reorder'
import { useReorder } from '../layout/use-reorder'
import { useLanes } from '../layout/use-lanes'
import { CountryList } from '../globe/country-list'
import { CountryRanks } from '../globe/country-ranks'
import { SectionFrame } from '../layout/section-frame'
import { HiddenFooter } from '../layout/hidden-footer'
import { Narrator } from '../narrator/narrator'
import { ChapterPreloads, SECTIONS, useChaptersLoaded } from '../sections/registry'
import { FirstRun, ZeroResult } from './page-states'
import './page.css'

function resultLine(scope: OverviewScope, filter: OverviewFilter, locale: Locale): string {
  const { flights, groundJourneys, scope: travel } = scope.figures
  if (isZeroScope(scope, filter))
    return t(
      travel !== 'ground'
        ? S.zeroTitle
        : isAviationFacetNote(scope, filter)
          ? S.aviationFacetNote
          : S.groundZero,
      locale,
    )
  if (travel === 'ground' || (travel === 'all' && flights === 0))
    return formatCount(locale, groundJourneys, forms.shownGround)
  const shown = formatCount(locale, flights, forms.shownFlights)
  return travel === 'all' && groundJourneys > 0
    ? `${shown}, ${formatCount(locale, groundJourneys, forms.groundTrips)}`
    : shown
}

type Props = Omit<ComponentProps<typeof OverviewProvider>, 'children'> & { name: string }
export function OverviewPage({ name: _name, ...provider }: Props) {
  return (
    <OverviewProvider {...provider}>
      <PageContent />
      <OverviewFlightSheet />
    </OverviewProvider>
  )
}
function PageContent() {
  const {
    scope,
    all,
    payload,
    filter,
    layout,
    locale,
    ownerKey,
    setLayout,
    isCurrent,
    actions,
    revalidate,
  } = useOverview()
  const mobile = useMobile()
  const [fullscreen, setFullscreen] = useState(false)
  const firstRun =
    scope?.figures.flights === 0 &&
    isEmptyFilter(filter) &&
    payload?.derivedReady === true &&
    payload.ground.length === 0 &&
    payload.passport.countries === 0 &&
    payload.passport.countryCodes.length === 0 &&
    payload.passport.regions === 0
  const zero = scope ? isZeroScope(scope, filter) : false
  const groundOnly = scope?.figures.scope === 'ground'
  const locked = all
    ? layout.order.filter(
        (id) => id !== 'rankings' && SECTION_GATES[id].gate(all).status === 'below',
      )
    : []
  const shown = ({ order, hidden }: typeof layout) =>
    order.filter((id) => !hidden.includes(id) && !locked.includes(id))
  const visible = groundOnly ? [] : shown(layout)
  const [openId, setOpenId] = useState<SectionId | null>(null)
  const opener = useRef<HTMLButtonElement | null>(null)
  if (openId && (mobile === false || !scope || firstRun || zero || !visible.includes(openId)))
    setOpenId(null)
  const [announcement, setAnnouncement] = useState({ text: '', tick: 0 })
  const say = (text: string) => setAnnouncement((old) => ({ text, tick: old.tick + 1 }))
  const travelScope = scope?.figures.scope ?? null
  const filterKey = JSON.stringify(filter)
  const [announced, setAnnounced] = useState({ scope: travelScope, filter: filterKey })
  if (scope && payload && (travelScope !== announced.scope || filterKey !== announced.filter)) {
    setAnnounced({ scope: travelScope, filter: filterKey })
    if (announced.scope && travelScope !== announced.scope)
      say(
        t(
          travelScope === 'ground'
            ? S.scopeShownGround
            : travelScope === 'flights'
              ? S.scopeShownFlights
              : S.scopeShownAll,
          locale,
        ),
      )
    else if (announced.scope && !firstRun) say(resultLine(scope, filter, locale))
  }
  const chaptersShown = !firstRun && !zero && !groundOnly
  const chapterCode = useChaptersLoaded(visible)
  const [chaptersReleased, setChaptersReleased] = useState(false)
  if (chapterCode && !chaptersReleased) setChaptersReleased(true)
  const chaptersHeld = mobile === false && chaptersShown && !chaptersReleased
  const chaptersOut = chaptersShown && mobile !== null && !chaptersHeld
  useEffect(() => {
    if (!chaptersHeld) return
    const timer = setTimeout(() => setChaptersReleased(true), 250)
    return () => clearTimeout(timer)
  }, [chaptersHeld])
  const page = useRef<HTMLDivElement>(null)
  const zeroAct = useRef(false)
  useEffect(() => {
    if (!zeroAct.current) return
    zeroAct.current = false
    const active = document.activeElement
    if (zero || (active && active !== document.body)) return
    ;(
      page.current?.querySelector<HTMLElement>('.ov-filter-add') ??
      page.current?.querySelector<HTMLElement>('h1')
    )?.focus()
  }, [filterKey, zero])
  const restoreChapter = useCallback((id: SectionId) => setOpenId(id), [])
  useAirportOverviewRestoration({
    mobile,
    ready: Boolean(scope) && !firstRun && !zero && !chaptersHeld,
    openId,
    open: restoreChapter,
    visible,
    page,
  })
  const pendingFocus = useRef<{
    target: SectionId | undefined
    menu: Element
    trigger: Element | null
  } | null>(null)
  const restoreMenuFocus = (target: SectionId | undefined) => {
    const menu = document.activeElement?.closest('[role="menu"]')
    if (menu)
      pendingFocus.current = {
        target,
        menu,
        trigger: document.getElementById(menu.getAttribute('aria-labelledby') ?? ''),
      }
  }
  useEffect(() => {
    const request = pendingFocus.current
    if (!request) return
    const timer = setTimeout(() => {
      if (pendingFocus.current !== request) return
      pendingFocus.current = null
      if (!isCurrent() || !page.current?.isConnected) return
      const active = document.activeElement
      if (active !== document.body && active !== request.trigger && !request.menu.contains(active))
        return
      ;(
        page.current.querySelector<HTMLElement>(
          request.target
            ? `[data-section-options="${request.target}"], [data-section-tile="${request.target}"]`
            : '[data-section-show]',
        ) ?? page.current.querySelector<HTMLElement>('h1')
      )?.focus()
    }, 0)
    return () => clearTimeout(timer)
  }, [layout, isCurrent])
  const announce = (id: SectionId, index: number, count: number) => {
    const title = t(SECTIONS[id].title, locale),
      position = formatNumber(locale, index + 1),
      total = formatNumber(locale, count)
    say(
      t(
        {
          en: `${title} moved to position ${position} of ${total}`,
          ru: `${title}: позиция ${position} из ${total}`,
        },
        locale,
      ),
    )
  }
  const showAllTravel = () => {
    if (!isCurrent()) return
    ;(
      page.current?.querySelector<HTMLElement>('.ov-filter-bar [role="radio"]') ??
      page.current?.querySelector<HTMLElement>('h1')
    )?.focus()
    actions.setScope(null)
  }
  const move = (id: SectionId, index: number) => {
    if (
      !isCurrent() ||
      !visible.includes(id) ||
      index < 0 ||
      index >= visible.length ||
      visible.indexOf(id) === index
    )
      return false
    setLayout((old) => {
      const current = shown(old)
      const target = current[index]
      return target && current.includes(id)
        ? { ...old, order: moveSection(old.order, id, old.order.indexOf(target)) }
        : old
    })
    return true
  }
  const reorder = useReorder({
    ids: mobile !== null && !firstRun && !zero ? visible : [],
    onCommit: move,
    announce,
  })
  const hide = (id: SectionId) => {
    if (!isCurrent() || !visible.includes(id)) return
    const index = visible.indexOf(id)
    if (openId === id) setOpenId(visible[index + 1] ?? visible[index - 1] ?? null)
    else restoreMenuFocus(visible[index + 1] ?? visible[index - 1])
    setLayout((old) => (old.hidden.includes(id) ? old : { ...old, hidden: [...old.hidden, id] }))
  }
  const show = (id: SectionId | 'all') => {
    if (!isCurrent()) return
    if (id === 'all' || (layout.hidden.length === 1 && layout.hidden.includes(id))) {
      restoreMenuFocus(
        id === 'all' ? layout.order.find((section) => layout.hidden.includes(section)) : id,
      )
    }
    setLayout((old) => ({
      ...old,
      hidden: id === 'all' ? [] : old.hidden.filter((section) => section !== id),
    }))
  }
  const lanes = useLanes(visible.join(','))
  const frame = (id: SectionId) => {
    const { Section, title } = SECTIONS[id]
    return (
      <SectionFrame
        key={id}
        id={id}
        title={t(title, locale)}
        index={visible.indexOf(id)}
        count={visible.length}
        onMove={(section, index) => {
          if (move(section, index)) {
            restoreMenuFocus(section)
            announce(section, index, visible.length)
          }
        }}
        onHide={hide}
        drag={reorder.bindings(id)}
        narrator={scope ? <Narrator slot={id} /> : null}
      >
        <Section span="full" />
      </SectionFrame>
    )
  }
  return (
    <div ref={page} className="ov3-page" lang={locale}>
      <h1 className="sr-only" tabIndex={-1}>
        {locale === 'ru' ? 'Обзор' : 'Overview'}
      </h1>
      {payload?.mode === 'aggregate' &&
      payload.aggregateResolution !== 'day' &&
      filter.period &&
      'from' in filter.period &&
      filter.period.from.length === 10 ? (
        <div role="alert">
          <p>
            {locale === 'ru' ? 'В этой сводке нет точных дат.' : 'This summary has no exact dates.'}
          </p>
          <Button onClick={() => void revalidate()}>{t(S.retry, locale)}</Button>
          <Button onClick={() => actions.setPeriod(null)}>
            {locale === 'ru' ? 'Очистить диапазон' : 'Clear range'}
          </Button>
        </div>
      ) : !scope || !all || !payload ? (
        <>
          <p role="status">{t(S.loading, locale)}</p>
          <Skeleton height={520} label={t(S.loading, locale)} />
        </>
      ) : (
        <>
          {!payload.derivedReady ? (
            <p role="status" className="status-note">
              {t(S.countriesUpdating, locale)}
            </p>
          ) : null}
          <div className="ov3-overview-workspace">
            {!firstRun ? (
              <div className="ov3-common-controls">{!fullscreen ? <FilterBar /> : null}</div>
            ) : null}
            <div className="ov3-globe-band">
              <div data-region="figures" data-first-run={firstRun ? '' : undefined}>
                <NextStrip />
                {firstRun ? (
                  <FirstRun />
                ) : zero ? (
                  <ZeroResult
                    onAct={() => {
                      zeroAct.current = true
                    }}
                  />
                ) : (
                  <HeroPanel />
                )}
              </div>
              <section
                className="ov3-globe-region ov-globe"
                aria-label={t(S.map, locale)}
                data-globe={firstRun ? 'blank' : zero ? 'ghost' : 'ready'}
              >
                <OverviewGlobe
                  blank={firstRun}
                  topLeft={(expanded) => (expanded ? <FilterBar /> : null)}
                  onFullscreenChange={setFullscreen}
                />
              </section>
              {!firstRun ? <CountryList /> : null}
            </div>
            {!firstRun ? <CountryRanks key={ownerKey} /> : null}
          </div>
          {mobile === false && chaptersShown ? <ChapterPreloads ids={visible} /> : null}
          {chaptersOut ? (
            <>
              <FlightsOnly />
              {mobile ? (
                <div className="ov3-sections" data-surface="tiles">
                  {packTiles(visible).map(({ id, span }) => {
                    const { Tile } = SECTIONS[id]
                    return (
                      <SectionTile
                        key={id}
                        id={id}
                        span={span}
                        drag={reorder.bindings(id)}
                        onOpen={(section, trigger) => {
                          if (isCurrent()) {
                            opener.current = trigger
                            setOpenId(section)
                          }
                        }}
                      >
                        <Tile span={span} />
                      </SectionTile>
                    )
                  })}
                </div>
              ) : (
                <div ref={lanes} className="ov3-bento" data-surface="sections">
                  {visible.map(frame)}
                </div>
              )}
            </>
          ) : groundOnly && !zero ? (
            <FlightsOnly onShowAll={showAllTravel} />
          ) : null}
          {mobile === true ? (
            <SectionSheet
              openId={openId}
              order={visible}
              onNavigate={(id) => {
                if (isCurrent() && visible.includes(id)) setOpenId(id)
              }}
              onClose={() => setOpenId(null)}
              onMove={(id, index) => {
                if (move(id, index)) announce(id, index, visible.length)
              }}
              onHide={hide}
              onCloseAutoFocus={(event) => {
                event.preventDefault()
                if (isCurrent() && page.current?.isConnected)
                  (opener.current?.isConnected
                    ? opener.current
                    : page.current.querySelector<HTMLElement>('h1')
                  )?.focus()
              }}
            />
          ) : null}
          <div className="ov3-layout-status" role="status" aria-live="polite" aria-atomic="true">
            <span key={announcement.tick}>{announcement.text}</span>
          </div>
          {chaptersOut ? (
            <HiddenFooter
              hidden={layout.order.filter((id) => layout.hidden.includes(id))}
              onShow={show}
              flights={all.figures.flights}
              since={all.figures.firstDate}
            />
          ) : null}
        </>
      )}
    </div>
  )
}
