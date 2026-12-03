'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType } from 'react'
import { matches, routeKey } from '@kuuki/shared/overview/filter'
import { useOverview } from '../store/overview-context'
import { GlobeCard, type GlobeCardProps } from './globe-card'
import { legendFor, S, t } from '../copy'
import { buildTimeline, monthCandidates, monthEndMs, replayDurationMs } from './replay'
import { useReplay } from './use-replay'
import { ReplayTransport } from './replay-transport'
import type { MaplibreGlobeProps } from './maplibre-globe'

function GlobeSurface(props: Omit<MaplibreGlobeProps, 'onReady' | 'onError'>) {
  const [Renderer, setRenderer] = useState<ComponentType<MaplibreGlobeProps> | null>(null)
  const [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false)
  const current = useRef(props.isCurrent)
  useEffect(() => {
    current.current = props.isCurrent
  }, [props.isCurrent])
  useEffect(() => {
    let retired = false
    const stop = () => {
      retired = true
    }
    window.addEventListener('kuuki:identity-reset', stop)
    try {
      const context = document.createElement('canvas').getContext('webgl2')
      if (context) {
        context.getExtension('WEBGL_lose_context')?.loseContext()
        void import('./maplibre-globe')
          .then((module) => {
            if (!retired && current.current()) setRenderer(() => module.MaplibreGlobe)
          })
          .catch(() => {
            if (!retired && current.current()) setFailed(true)
          })
        // oxlint-disable-next-line react/set-state-in-effect -- WebGL support is only knowable in the browser
      } else setFailed(true)
    } catch {
      setFailed(true)
    }
    return () => {
      stop()
      window.removeEventListener('kuuki:identity-reset', stop)
    }
  }, [])
  return (
    <div className="globe-surface" data-webgl-ready={ready && !failed}>
      <div className="globe-viewport">
        {(!ready || failed) && (
          <p className="globe-status" role="status">
            {t(failed ? S.globeUnavailable : S.globeLoading, props.locale)}
          </p>
        )}
        {Renderer && !failed && (
          <div className="globe-webgl-layer">
            <Renderer {...props} onReady={() => setReady(true)} onError={() => setFailed(true)} />
          </div>
        )}
      </div>
    </div>
  )
}

type Props = Pick<GlobeCardProps, 'topLeft' | 'onFullscreenChange'> & { blank?: boolean }
export function OverviewGlobe({ topLeft, onFullscreenChange, blank }: Props) {
  const overview = useOverview()
  if (!overview.payload || !overview.scope || !overview.all) return null
  return (
    <OwnedGlobe
      key={overview.ownerKey}
      topLeft={topLeft}
      onFullscreenChange={onFullscreenChange}
      blank={blank}
    />
  )
}
function OwnedGlobe({ topLeft, onFullscreenChange, blank }: Props) {
  const { payload, scope, all, filter, locale, bus, actions, isCurrent } = useOverview()
  useEffect(() => () => onFullscreenChange?.(false), [onFullscreenChange])
  const host = useRef<HTMLDivElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [motion, setMotion] = useState({ reduced: true, read: false })
  const reduced = motion.reduced
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setMotion({ reduced: query.matches, read: true })
    change()
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  const items = scope!.replay
  const travelScope = scope!.figures.scope
  const durationMs = replayDurationMs(scope!.figures.flights)
  const timeline = useMemo(
    () => (travelScope === 'ground' ? [] : buildTimeline(items, durationMs)),
    [items, durationMs, travelScope],
  )
  const replay = useReplay(timeline, durationMs, !playing, reduced, fullscreen, host, isCurrent)
  const { seek } = replay
  useLayoutEffect(() => {
    if (!reduced || !started || !timeline.length) return
    const months = monthCandidates(timeline, durationMs)
    seek(monthEndMs(timeline, months, months.length - 1, durationMs), 'commit')
  }, [reduced, started, seek, timeline, durationMs])
  const routeDistances = useMemo(() => {
    const distances = new Map<string, { km: number; weight: number; missing: boolean }>()
    for (const row of payload!.rows) {
      if (row.state === 'upcoming' || !matches(row, filter, payload!.refs)) continue
      const key = routeKey(row.origin, row.destination),
        value = distances.get(key) ?? { km: 0, weight: 0, missing: false }
      if (row.distanceKm === null || !Number.isFinite(row.distanceKm) || row.distanceKm < 0)
        value.missing = true
      else {
        value.km += row.distanceKm
        value.weight += row.weight
      }
      distances.set(key, value)
    }
    return new Map(
      [...distances].map(([key, value]) => [
        key,
        value.missing || !value.weight ? null : Math.round(value.km / value.weight),
      ]),
    )
  }, [payload, filter])
  const legendLabel = t(legendFor(payload!.ground.length > 0, travelScope), locale)
  return (
    <div ref={host} className="globe-host">
      <GlobeCard
        locale={locale}
        legendLabel={legendLabel}
        topLeft={topLeft}
        bare={blank}
        onFullscreenChange={(open) => {
          setFullscreen(open)
          onFullscreenChange?.(open)
        }}
        bottomLeft={
          !motion.read || travelScope === 'ground' ? undefined : (
            <ReplayTransport
              key={`${payload!.etag}:${JSON.stringify(filter)}`}
              timeline={timeline}
              durationMs={durationMs}
              timeMs={replay.timeMs}
              getFrame={replay.getFrame}
              paused={!playing}
              started={started}
              setPaused={(paused) => {
                setPlaying(!paused)
                if (!paused) setStarted(true)
                bus.setReplayStarted(!paused)
              }}
              onOpen={() => setStarted(true)}
              seek={seek}
              reduced={reduced}
              locale={locale}
            />
          )
        }
      >
        {({ fullscreen, active }) => (
          <GlobeSurface
            globe={scope!.globe}
            all={all!.globe}
            airports={payload!.refs.airports}
            filter={filter}
            travelScope={travelScope}
            locale={locale}
            fullscreen={fullscreen}
            active={active}
            reduced={reduced}
            bus={bus}
            isCurrent={isCurrent}
            onScope={(key) => actions.add('routes', key)}
            routeDistances={routeDistances}
            replay={replay}
            timeline={timeline}
            still={!started}
          />
        )}
      </GlobeCard>
    </div>
  )
}
