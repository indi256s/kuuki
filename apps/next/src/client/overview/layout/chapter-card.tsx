'use client'

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react'
import { Filter } from '@keyline-icons/react'
import { Button } from '../../ui/button'
import { Disclosure } from '../../ui/disclosure'
import { EmptyState } from '../../ui/empty-state'
import { SlotText } from '../../ui/slot-text'
import { Skeleton } from '../../ui/skeleton'
import { S, t } from '../copy'
import { useOverview } from '../store/overview-context'
import { TableView, type ChartTable } from '../charts/table-view'
import { useChapter } from './chapter-context'
import { FigureBoxContext, STAGE_BOX, cardLayout, type FigureBox } from './figure-box'
import { holdSeparators } from './separators'
import './chapter-card.css'

export type ChapterCardDetails = {
  heading: string
  columns?: { value: string; label: string }[]
  coverage?: ReactNode
  more?: { summary: string; content: ReactNode }[]
  extra?: ReactNode
}
export type ChapterCardProps = {
  state: 'ready' | 'loading' | 'empty'
  figure: ReactNode
  figureAction?: ReactNode
  figureButton?: { label: string; onPress(): void }
  hero: {
    value: string
    unit?: string
    units?: readonly string[]
    caption: ReactNode
    only?: { label: string; onPress(): void } | null
    mono?: boolean
    text?: boolean
  }
  rollValue?: boolean
  onClear?: () => void
  chart: {
    caption: string
    toggle?: ReactNode
    plot: ReactNode
    table?: ChartTable
    layout?: 'content'
  }
  details?: ChapterCardDetails
  empty?: { title: string; line: string; action: ReactNode }
}

export function ChapterCard({
  state,
  figure,
  figureAction,
  figureButton,
  hero,
  rollValue,
  onClear,
  chart,
  details,
  empty,
}: ChapterCardProps) {
  const { span } = useChapter()
  const { locale } = useOverview()
  const loading = state === 'loading',
    blank = state === 'empty'
  const label = t(S.loading, locale)
  const card = useRef<HTMLDivElement>(null)
  const heroBox = useRef<HTMLDivElement>(null)
  const onlyMark = useRef<HTMLDivElement>(null)
  const pressedAt = useRef(0)
  const hasOnly = !!hero.only
  const word = !!hero.text || /\p{L}/u.test(hero.value)
  const split = span === 'sheet' && word && (!!rollValue || hasOnly)
  useHeroFit(
    heroBox,
    onlyMark,
    state === 'ready',
    hasOnly,
    split,
    hero.value,
    hero.unit,
    hero.units?.join('\n') ?? '',
  )
  useEffect(() => {
    if (hasOnly || Date.now() - pressedAt.current > 2000) return
    pressedAt.current = 0
    const frame = requestAnimationFrame(() => {
      const active = document.activeElement
      if (active && active !== document.body) return
      const target =
        card.current?.querySelector<HTMLElement>('[data-picked]') ??
        card.current?.querySelector<HTMLElement>('.ov3-card-figure-button')
      target?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [hasOnly])
  const [roll, setRoll] = useState({ value: hero.value, epoch: 0 })
  let epoch = roll.epoch
  if (roll.value !== hero.value) {
    epoch = rollValue ? roll.epoch : roll.epoch + 1
    setRoll({ value: hero.value, epoch })
  }
  const { wide, box } = useCardLayout(card, span === 'full')
  return (
    <div
      ref={card}
      className="ov3-card"
      data-span={span}
      data-state={state}
      data-wide={wide ? '' : undefined}
      data-picked={onClear && state === 'ready' ? '' : undefined}
      data-chart-layout={span === 'full' ? chart.layout : undefined}
      style={
        box === STAGE_BOX
          ? undefined
          : ({ '--figure-w': `${box.width}px`, '--figure-h': `${box.height}px` } as CSSProperties)
      }
      onKeyDown={(event) => {
        const target = event.target as Element
        if (
          !onClear ||
          event.key !== 'Escape' ||
          (event.defaultPrevented && !leftToCard.has(event.nativeEvent)) ||
          !card.current?.contains(target)
        )
          return
        if (target.closest('.ov3-card-only')) pressedAt.current = Date.now()
        onClear()
      }}
    >
      <div className="ov3-card-top">
        <div className="ov3-card-figure">
          {loading ? (
            <div className="ov3-card-figure-box">
              <Skeleton height="100%" label={label} />
            </div>
          ) : (
            <div className="ov3-card-figure-box" aria-hidden="true">
              <FigureBoxContext.Provider value={box}>{figure}</FigureBoxContext.Provider>
            </div>
          )}
          {figureButton && state === 'ready' ? (
            <button
              type="button"
              className="ov3-card-figure-button"
              aria-label={figureButton.label}
              onClick={figureButton.onPress}
            />
          ) : null}
          {figureAction ? <div className="ov3-card-figure-action">{figureAction}</div> : null}
        </div>
        {blank ? (
          span === 'sheet' && empty ? (
            <CardEmpty {...empty} />
          ) : (
            <div className="ov3-card-hero" aria-hidden="true" />
          )
        ) : loading ? (
          <div className="ov3-card-hero">
            <Skeleton height="100%" label={label} />
          </div>
        ) : (
          <div ref={heroBox} className="ov3-card-hero" data-split={split ? '' : undefined}>
            <div
              className="ov3-card-value"
              data-mono={hero.mono || undefined}
              data-text={hero.text || undefined}
              data-word={word || undefined}
              data-only={hero.only ? '' : undefined}
            >
              <span className="ov3-card-value-text">
                {hero.text || (span === 'full' && chart.layout === 'content') ? (
                  hero.value
                ) : (
                  <SlotText key={epoch} value={hero.value} />
                )}
              </span>
              {hero.unit ? <span className="ov3-card-unit">{hero.unit}</span> : null}
            </div>
            <div className="ov3-card-caption">{hero.caption}</div>
            {hero.only ? (
              <div ref={onlyMark} className="ov3-card-only">
                <Button
                  dense
                  variant="secondary"
                  icon={<Filter size={14} aria-hidden="true" />}
                  onClick={() => {
                    pressedAt.current = Date.now()
                    hero.only?.onPress()
                  }}
                >
                  {hero.only.label}
                </Button>
              </div>
            ) : null}
          </div>
        )}
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {rollValue && state === 'ready' ? (
            <>
              {hero.value}
              {hero.unit ? ` ${hero.unit}` : ''}. {hero.caption}
            </>
          ) : null}
        </div>
      </div>
      {blank ? (
        span === 'full' && empty ? (
          <CardEmpty {...empty} />
        ) : null
      ) : loading || span !== 'full' || chart.plot != null || chart.toggle != null ? (
        <div className="ov3-card-chart">
          <div className="ov3-card-chart-header">
            <span className="ov3-card-chart-caption">
              <span className="ov3-card-chart-caption-text">{holdSeparators(chart.caption)}</span>
            </span>
            {chart.toggle}
          </div>
          <div className="ov3-card-plot">
            {loading ? <Skeleton height="100%" label={label} /> : chart.plot}
          </div>
        </div>
      ) : null}
      {chart.table && state === 'ready' ? <TableView table={chart.table} /> : null}
      {details && state === 'ready' ? (
        <div className="ov3-card-details">
          <Disclosure summary={<span className="ov3-card-heading">{details.heading}</span>}>
            <DetailsBody details={details} />
          </Disclosure>
        </div>
      ) : loading ? (
        <div className="ov3-card-details">
          <div className="ov3-card-details-loading">
            <Skeleton height={24} label={label} />
          </div>
        </div>
      ) : null}
    </div>
  )
}

const STAGE = { wide: false, box: STAGE_BOX }
const leftToCard = new WeakSet<Event>()

export function leaveEscapeToCard(event: KeyboardEvent) {
  if (!(event.target instanceof Element) || !event.target.closest('.ov3-card[data-picked]')) return
  event.preventDefault()
  leftToCard.add(event)
}

function useHeroFit(
  box: RefObject<HTMLDivElement | null>,
  mark: RefObject<HTMLDivElement | null>,
  ready: boolean,
  shown: boolean,
  split: boolean,
  value: string,
  unit: string | undefined,
  units: string,
) {
  const row = useRef<string | null>(null)
  useLayoutEffect(() => {
    if (!split) row.current = null
    const hero = box.current
    const line = hero?.querySelector<HTMLElement>('.ov3-card-value')
    const text = line?.querySelector<HTMLElement>('.ov3-card-value-text')
    if (!ready || !hero || !line || !text || typeof ResizeObserver !== 'function') return
    const node = shown ? mark.current : null
    const rest = line.querySelector<HTMLElement>('.ov3-card-unit')
    const give = (room: number) => {
      if (!node) return
      hero.style.setProperty('--only-room', `${room}px`)
      hero.style.setProperty('--only-w', `${node.getBoundingClientRect().width}px`)
    }
    const markBelow = () => {
      hero.removeAttribute('data-unit-below')
      hero.setAttribute('data-mark-row', '')
      give(hero.getBoundingClientRect().width)
    }
    const fit = () => {
      hero.removeAttribute('data-unit-below')
      hero.removeAttribute('data-mark-row')
      hero.style.removeProperty('--mark-block')
      const size = parseFloat(getComputedStyle(text).fontSize)
      const widths = words(text)
      const longest = Math.max(0, ...widths)
      if (size > 0 && longest > 0)
        hero.style.setProperty('--word-em', String(Math.ceil((longest / size) * 100) / 100))
      if (!node && !split) return
      const width = hero.getBoundingClientRect().width
      const gap = parseFloat(getComputedStyle(hero).columnGap) || 0
      if (split) {
        give(0)
        const own = rest ? Math.ceil(extent(rest)) : 0
        const every = units ? [...new Set(units.split('\n'))] : []
        const widest = Math.max(own, ...probe(line, every, 'ov3-card-unit').map(Math.ceil))
        const key = `${width} ${getComputedStyle(hero).fontSize}`
        const kept = !units && row.current === key
        if (!kept && !(widest > 0 && widest + gap + markFloor(hero).width > width))
          return give(width - own)
        row.current = key
        markBelow()
        if (!node) hero.style.setProperty('--mark-block', `${markFloor(hero).block}px`)
        return
      }
      if (!node) return
      const style = getComputedStyle(line)
      if (style.display !== 'flex') {
        const stepped = getComputedStyle(text)
        const scale = size > 0 ? parseFloat(stepped.fontSize) / size || 1 : 1
        const tail = widths.length === 1 ? parseFloat(stepped.marginInlineEnd) || 0 : 0
        const first = Math.ceil((widths[0] ?? 0) * scale + tail)
        give(width - first)
        if (first + node.getBoundingClientRect().width + gap > width + 0.5) markBelow()
        return
      }
      const own = extent(text)
      give(width - own - (rest ? (parseFloat(style.columnGap) || 0) + extent(rest) : 0))
      if (rest && rest.offsetTop >= text.offsetTop + text.offsetHeight) {
        hero.setAttribute('data-unit-below', '')
        give(width - own)
      }
      if (own - text.getBoundingClientRect().width > 0.05) markBelow()
    }
    fit()
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(fit)
    })
    for (const each of [hero, text, node]) if (each) observer.observe(each)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      hero.removeAttribute('data-unit-below')
      hero.removeAttribute('data-mark-row')
      for (const property of ['--only-room', '--only-w', '--word-em', '--mark-block'])
        hero.style.removeProperty(property)
    }
  }, [box, mark, ready, shown, split, value, unit, units])
}

function words(text: HTMLElement): number[] {
  if (text.querySelector('.ui-slot-text')) return [extent(text)]
  return probe(text, (text.textContent ?? '').split(/[ \t\n]+/).filter(Boolean))
}

function probe(host: HTMLElement, texts: string[], className?: string): number[] {
  if (!texts.length) return []
  const sample = document.createElement('span')
  if (className) sample.className = className
  sample.style.position = 'absolute'
  sample.style.visibility = 'hidden'
  sample.style.whiteSpace = 'pre'
  host.appendChild(sample)
  const widths = texts.map((text) => {
    sample.textContent = text
    return sample.getBoundingClientRect().width
  })
  sample.remove()
  return widths
}

function markFloor(hero: HTMLElement) {
  const sample = document.createElement('div')
  sample.className = 'ov3-card-only'
  sample.style.position = 'absolute'
  sample.style.visibility = 'hidden'
  sample.style.setProperty('--only-room', '0px')
  const button = sample.appendChild(document.createElement('span'))
  button.className = 'ui-button'
  button.dataset.dense = 'true'
  button.style.inlineSize = '100vw'
  button.appendChild(document.createElement('span')).textContent = 'x'
  hero.appendChild(sample)
  const { width, height } = sample.getBoundingClientRect()
  const block = height + (parseFloat(getComputedStyle(sample).marginBlockStart) || 0)
  sample.remove()
  return { width, block }
}

function extent(part: Element) {
  const start = part.getBoundingClientRect().left
  return [...part.childNodes].reduce((end, child) => {
    if (child instanceof Element) return Math.max(end, child.getBoundingClientRect().right - start)
    const range = document.createRange()
    range.selectNodeContents(child)
    return Math.max(end, range.getBoundingClientRect().right - start)
  }, 0)
}

function useCardLayout(
  card: RefObject<HTMLDivElement | null>,
  enabled: boolean,
): { wide: boolean; box: FigureBox } {
  const [layout, setLayout] = useState(STAGE)
  useLayoutEffect(() => {
    const node = card.current
    if (!enabled || !node || typeof ResizeObserver !== 'function') return
    const update = (width: number) => {
      const next = cardLayout(width)
      setLayout((old) =>
        old.wide === next.wide &&
        old.box.width === next.box.width &&
        old.box.height === next.box.height
          ? old
          : next,
      )
    }
    update(node.clientWidth)
    const observer = new ResizeObserver(([entry]) => {
      if (entry) update(entry.contentRect.width)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [card, enabled])
  return enabled ? layout : STAGE
}

function CardEmpty({ title, line, action }: NonNullable<ChapterCardProps['empty']>) {
  return (
    <div className="ov3-card-empty">
      <EmptyState title={title} description={line} action={action} />
    </div>
  )
}

function DetailsBody({ details }: { details: ChapterCardDetails }) {
  const { columns, coverage, more, extra } = details
  return (
    <div className="ov3-card-details-body">
      {columns?.length ? (
        <dl className="ov3-card-columns">
          {columns.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {coverage ? <p className="ov3-card-coverage">{coverage}</p> : null}
      {extra}
      {more?.map(({ summary, content }) => (
        <Disclosure key={summary} summary={<span className="ov3-card-more">{summary}</span>}>
          {content}
        </Disclosure>
      ))}
    </div>
  )
}
