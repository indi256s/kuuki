'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronsUpDown } from '@keyline-icons/react'
import { PlayPauseIcon } from '../../ui/icon-morph'
import { Button } from '../../ui/button'
import { formatMonthYear, type Locale } from '../../../lib/format'
import {
  fitYearTicks,
  monthAt,
  monthCandidates,
  monthEndMs,
  yearTicks,
  type TimelineItem,
} from './replay'

const YEAR_LABEL = 30,
  YEAR_GAP = 12

export function ReplayTransport({
  timeline,
  durationMs,
  timeMs,
  getFrame,
  paused,
  started,
  setPaused,
  onOpen,
  seek,
  reduced,
  locale,
}: {
  timeline: TimelineItem[]
  durationMs: number
  timeMs: number
  getFrame?: () => { timeMs: number }
  paused: boolean
  started: boolean
  setPaused: (paused: boolean) => void
  onOpen: () => void
  seek: (time: number, phase: 'preview' | 'commit' | 'cancel') => void
  reduced: boolean
  locale: Locale
}) {
  const [expanded, setExpanded] = useState(false)
  const [cursor, setCursor] = useState({ timeline, draft: null as number | null })
  const draft = cursor.timeline === timeline ? cursor.draft : null
  const host = useRef<HTMLDivElement>(null),
    label = useRef<HTMLButtonElement>(null),
    play = useRef<HTMLButtonElement>(null),
    range = useRef<HTMLInputElement>(null)
  const handoff = useRef<'play' | 'range' | null>(null)
  useEffect(() => {
    if (!started || !handoff.current) return
    const target = handoff.current === 'range' ? range.current : play.current
    handoff.current = null
    target?.focus()
  }, [started])
  const candidates = useMemo(() => monthCandidates(timeline, durationMs), [timeline, durationMs])
  const month = monthAt(timeline, timeMs, durationMs)
  const value =
    draft ?? candidates.find((item) => item.month === month)?.startMs ?? candidates[0]?.startMs ?? 0
  const formatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }),
    [locale],
  )
  const monthLabel = useMemo(() => {
    const item = candidates.find((item) => item.startMs === value)
    return item
      ? formatter.format(new Date(`${item.month}-01T00:00:00Z`)).toLocaleUpperCase(locale)
      : '—'
  }, [candidates, value, formatter, locale])
  const monthAlternatives = useMemo(
    () =>
      Array.from({ length: 12 }, (_, month) =>
        formatter.format(new Date(Date.UTC(2000, month, 1))).toLocaleUpperCase(locale),
      ),
    [formatter, locale],
  )
  const at = useCallback(
    (startMs: number) =>
      reduced
        ? monthEndMs(
            timeline,
            candidates,
            candidates.findIndex((item) => item.startMs === startMs),
            durationMs,
          )
        : startMs,
    [reduced, timeline, candidates, durationMs],
  )
  const drag = useRef<{ origin: number; value: number } | null>(null)
  const change = (index: number, phase: 'preview' | 'commit') => {
    const next = candidates[index]?.startMs
    if (next === undefined) return
    if (drag.current) drag.current.value = next
    setCursor({ timeline, draft: phase === 'preview' ? next : null })
    seek(at(next), phase)
  }
  const finish = useCallback(
    (phase: 'commit' | 'cancel') => {
      const current = drag.current
      if (!current) return
      drag.current = null
      setCursor({ timeline, draft: null })
      seek(phase === 'cancel' ? current.origin : at(current.value), phase)
    },
    [timeline, seek, at],
  )
  const index = Math.max(
    0,
    candidates.findIndex((item) => item.startMs === value),
  )
  const years = useRef<HTMLDivElement>(null)
  const [yearsWidth, setYearsWidth] = useState(0)
  useEffect(() => {
    const node = years.current
    if (!node || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setYearsWidth(entry.contentRect.width)
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduced, started, timeline.length])
  const ticks = useMemo(
    () =>
      fitYearTicks(
        yearTicks(timeline, durationMs).map((item) => ({
          ...item,
          at:
            Math.max(
              0,
              candidates.findIndex((candidate) => candidate.month === item.month),
            ) / Math.max(1, candidates.length - 1),
        })),
        yearsWidth,
        YEAR_LABEL,
        YEAR_GAP,
      ),
    [timeline, durationMs, candidates, yearsWidth],
  )
  useEffect(() => {
    if (!expanded) return
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !host.current?.contains(event.target)) {
        finish('cancel')
        setExpanded(false)
      }
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [expanded, finish])
  if (!timeline.length || (reduced && candidates.length < 2)) return null
  if (!started)
    return (
      <div className="replay-transport" data-still="">
        {reduced ? (
          <Button
            className="replay-start"
            dense
            aria-label={
              locale === 'ru' ? 'Показать маршруты по месяцам' : 'Show routes month by month'
            }
            onClick={() => {
              handoff.current = 'range'
              setExpanded(true)
              seek(at(candidates[candidates.length - 1].startMs), 'commit')
              onOpen()
            }}
          >
            {locale === 'ru' ? 'По месяцам' : 'Month by month'}
          </Button>
        ) : (
          <Button
            className="replay-start"
            dense
            aria-label={
              locale === 'ru' ? 'Воспроизвести маршруты по месяцам' : 'Replay routes month by month'
            }
            onClick={() => {
              handoff.current = 'play'
              setPaused(false)
            }}
          >
            <PlayPauseIcon state={false} size={16} />
            {locale === 'ru' ? 'Воспроизвести' : 'Replay'}
          </Button>
        )}
      </div>
    )
  return (
    <div
      ref={host}
      className="replay-transport"
      data-expanded={expanded}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          finish('cancel')
          setExpanded(false)
          label.current?.focus()
        }
      }}
    >
      {reduced ? null : (
        <Button
          ref={play}
          className="replay-play"
          dense
          aria-label={
            paused
              ? locale === 'ru'
                ? 'Продолжить повтор'
                : 'Play replay'
              : locale === 'ru'
                ? 'Приостановить повтор'
                : 'Pause replay'
          }
          onClick={() => setPaused(!paused)}
        >
          <PlayPauseIcon state={!paused} size={16} />
        </Button>
      )}
      <Button
        ref={label}
        className="replay-month"
        dense
        morphText
        instantText
        textAlternatives={monthAlternatives}
        icon={<ChevronsUpDown size={14} aria-hidden="true" />}
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {monthLabel}
      </Button>
      <div className="replay-scrubber">
        <input
          ref={range}
          type="range"
          min={0}
          max={Math.max(0, candidates.length - 1)}
          step={1}
          value={index}
          aria-label={
            reduced
              ? locale === 'ru'
                ? 'Месяц'
                : 'Month'
              : locale === 'ru'
                ? 'Месяц повтора'
                : 'Replay month'
          }
          aria-valuetext={candidates[index] ? formatMonthYear(locale, candidates[index].month) : ''}
          onPointerDown={(event) => {
            drag.current = { origin: getFrame?.().timeMs ?? timeMs, value }
            event.currentTarget.setPointerCapture?.(event.pointerId)
            seek(at(value), 'preview')
          }}
          onChange={(event) =>
            change(Number(event.currentTarget.value), drag.current ? 'preview' : 'commit')
          }
          onPointerUp={() => finish('commit')}
          onPointerCancel={() => finish('cancel')}
          onBlur={() => finish('cancel')}
          onKeyDown={(event) => {
            const keys: Record<string, number> = {
              ArrowRight: index + 1,
              ArrowUp: index + 1,
              ArrowLeft: index - 1,
              ArrowDown: index - 1,
              Home: 0,
              End: candidates.length - 1,
            }
            if (event.key in keys) {
              event.preventDefault()
              change(Math.max(0, Math.min(candidates.length - 1, keys[event.key])), 'commit')
            }
          }}
        />
        <div ref={years} className="replay-years" aria-hidden="true">
          {ticks.map((item) => (
            <span key={item.year} style={{ left: `${item.at * 100}%` }}>
              {item.year}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
