import {
  nightPath,
  progressAt,
  railOffset,
  skyLight,
  sunAt,
  sunBearing,
  sunElevation,
  sunSide,
  type SkyLight,
  type SkyRoute,
  type SkyView,
  type SunSide,
} from './flight-sky'

export type ScrubOptions = {
  route: SkyRoute
  view: SkyView
  departMs: number
  arriveMs: number
  reduced: boolean
  intro: boolean
  lane: readonly [number, number]
  describe: (light: SkyLight, side: SunSide) => string
  clocks: (utcMs: number) => string
  valueText: (minutes: number, state: string, clocks: string) => string
}

export const INTRO_MS = 1100

const DEPRESSIONS = [0, 3, 6, 9, 12]
const GRAB = 26
const REST = 0.9995
const KEY_STEPS: Record<string, number> = {
  ArrowUp: -5,
  ArrowLeft: -5,
  ArrowDown: 5,
  ArrowRight: 5,
  PageUp: -30,
  PageDown: 30,
}

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const smooth = (low: number, high: number, value: number) => {
  const x = clamp((value - low) / (high - low), 0, 1)
  return x * x * (3 - 2 * x)
}

export function mountScrub(root: HTMLElement, options: ScrubOptions): () => void {
  const nights = root.querySelectorAll<SVGPathElement>('.jd-sky-night')
  const plane = root.querySelector<SVGGElement>('.jd-sky-plane')
  const done = root.querySelector<SVGLineElement>('.jd-sky-done')
  const live = root.querySelector<SVGGElement>('.jd-sky-live')
  const word = root.querySelector<SVGElement>('.jd-sky-word')
  const clocks = root.querySelector<SVGTextElement>('.jd-sky-clocks')
  const disc = root.querySelector<SVGCircleElement>('.jd-sky-sun')
  const hit = root.querySelector<SVGRectElement>('.jd-sky-hit')
  const grip = root.querySelector<SVGCircleElement>('.jd-sky-grip')
  if (
    nights.length !== DEPRESSIONS.length ||
    !plane ||
    !done ||
    !live ||
    !word ||
    !clocks ||
    !disc ||
    !hit ||
    !grip
  )
    return () => {}

  const { route, view, departMs, arriveMs, reduced, intro } = options
  const minutes = (arriveMs - departMs) / 60000
  let t = 1
  let frame = 0
  let run = 0
  let grab: { id: number; offset: number; target: Element } | null = null

  const render = () => {
    frame = 0
    const utc = departMs + t * (arriveMs - departMs)
    const y = view.y + view.scale * railOffset(route, t)
    const sun = sunAt(utc)
    const elevation = sunElevation(route, t, utc)
    const bearing = sunBearing(route, t, utc)
    const rest = t >= REST
    for (let i = 0; i < nights.length; i++)
      nights[i].setAttribute('d', nightPath(route, view, sun, DEPRESSIONS[i]))
    plane.setAttribute('transform', `translate(${view.x} ${y.toFixed(1)})`)
    done.setAttribute('y2', y.toFixed(1))
    live.setAttribute(
      'transform',
      `translate(${view.x + 42} ${clamp(y, options.lane[0], options.lane[1]).toFixed(1)})`,
    )
    const state = options.describe(skyLight(elevation), sunSide(bearing))
    const times = options.clocks(utc)
    word.textContent = state
    clocks.textContent = times
    disc.setAttribute('cx', (-24 * Math.sin(bearing)).toFixed(1))
    disc.setAttribute('cy', (24 * Math.cos(bearing)).toFixed(1))
    disc.setAttribute('opacity', rest ? '0' : smooth(-1.5, 2, elevation).toFixed(2))
    root.toggleAttribute('data-live', !rest)
    root.style.setProperty(
      '--jd-sky-warm',
      (smooth(-7, 1, elevation) * (1 - smooth(1, 10, elevation))).toFixed(3),
    )
    root.style.setProperty('--jd-sky-dark', (1 - smooth(-12, 0, elevation)).toFixed(3))
    plane.setAttribute('aria-valuenow', String(Math.round(t * minutes)))
    plane.setAttribute('aria-valuetext', options.valueText(t * minutes, state, times))
  }

  const set = (next: number) => {
    t = clamp(next, 0, 1)
    if (!frame) frame = requestAnimationFrame(render)
  }
  const stop = () => {
    cancelAnimationFrame(run)
    run = 0
  }
  function fly(from: number, to: number, duration: number) {
    stop()
    if (reduced || duration <= 0) return set(to)
    const began = performance.now()
    const tick = (now: number) => {
      const x = clamp((now - began) / duration, 0, 1)
      set(from + (to - from) * (x === 1 ? 1 : 1 - Math.pow(2, -10 * x)))
      run = x < 1 ? requestAnimationFrame(tick) : 0
    }
    run = requestAnimationFrame(tick)
  }

  const unitsY = (event: PointerEvent) => {
    const box = root.getBoundingClientRect()
    return ((event.clientY - box.top) / box.height) * view.height
  }
  const fromPointer = (event: PointerEvent, offset: number) =>
    progressAt(route, (unitsY(event) - offset - view.y) / view.scale)

  const down = (event: PointerEvent) => {
    event.stopPropagation()
    if (grab || event.button || (event.currentTarget === hit && event.pointerType !== 'mouse'))
      return
    stop()
    const at = view.y + view.scale * railOffset(route, t)
    const gap = unitsY(event) - at
    const target = event.currentTarget as Element
    grab = { id: event.pointerId, offset: Math.abs(gap) < GRAB ? gap : 0, target }
    target.setPointerCapture(event.pointerId)
    plane.focus({ preventScroll: true })
    root.setAttribute('data-held', '')
    set(fromPointer(event, grab.offset))
    event.preventDefault()
  }
  const move = (event: PointerEvent) => {
    if (grab && event.pointerId === grab.id) set(fromPointer(event, grab.offset))
  }
  const up = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return
    grab = null
    root.removeAttribute('data-held')
    fly(t, 1, 180 + 120 * (1 - t))
  }
  const keep = (event: TouchEvent) => event.stopPropagation()
  const key = (event: KeyboardEvent) => {
    const step = KEY_STEPS[event.key]
    if (step) {
      stop()
      set(t + step / minutes)
    } else if (event.key === 'Home' || event.key === 'End') {
      stop()
      set(event.key === 'Home' ? 0 : 1)
    } else return
    event.preventDefault()
  }

  const targets: SVGElement[] = [hit, grip]
  for (const target of targets) {
    target.addEventListener('pointerdown', down)
    target.addEventListener('pointermove', move)
    target.addEventListener('pointerup', up)
    target.addEventListener('pointercancel', up)
    target.addEventListener('lostpointercapture', up)
  }
  grip.addEventListener('touchstart', keep, { passive: true })
  plane.addEventListener('keydown', key)

  t = intro ? 0 : 1
  render()
  if (intro) fly(0, 1, INTRO_MS)

  return () => {
    for (const target of targets) {
      target.removeEventListener('pointerdown', down)
      target.removeEventListener('pointermove', move)
      target.removeEventListener('pointerup', up)
      target.removeEventListener('pointercancel', up)
      target.removeEventListener('lostpointercapture', up)
    }
    if (grab?.target.hasPointerCapture(grab.id)) grab.target.releasePointerCapture(grab.id)
    grab = null
    grip.removeEventListener('touchstart', keep)
    plane.removeEventListener('keydown', key)
    cancelAnimationFrame(frame)
    cancelAnimationFrame(run)
    frame = 0
    run = 0
    root.removeAttribute('data-live')
    root.removeAttribute('data-held')
  }
}
