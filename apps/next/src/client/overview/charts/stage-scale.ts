import type { ChartPoint, KuukiChartProps } from './kuuki-chart'

export type StageSpan = 'sheet' | 'full'
export type StageProps<T> = Pick<
  KuukiChartProps<T>,
  'points' | 'onPick' | 'actions' | 'tip' | 'preview' | 'ariaLabel' | 'ariaDescription' | 'inView'
> & {
  value: (point: ChartPoint<T>) => number
  selectedKey?: string | null
  appliedKeys?: readonly string[]
  format?: (point: ChartPoint<T>) => string
  span: StageSpan
}

export const DASH = '—'
const round = (value: number) => +value.toFixed(3)
export const num = round

export function stageMax<T>(points: readonly ChartPoint<T>[], value: (p: ChartPoint<T>) => number) {
  return points.reduce((max, point) => Math.max(max, value(point)), 0)
}

export function stageExtent(value: number, max: number, room: number, stub: number, floor: number) {
  if (!(value > 0) || !(max > 0)) return stub
  return Math.max(floor, Math.min(room, (room * value) / max))
}

export function stageSpan(start: number, value: number, domain: number, room: number) {
  const width = stageExtent(value, domain, room, 4, 5)
  if (!(value > 0) || !(domain > 0)) return { offset: 0, width }
  return { offset: Math.max(0, Math.min(room - width, (room * start) / domain)), width }
}

export type StageAxisTick = { at: number; text: string }
type TickAnchor = 'start' | 'middle' | 'end'
const TICK_CHAR = 7.2,
  TICK_CLEAR = 6

export function stageTicks(axis: readonly StageAxisTick[], domain: number, room: number) {
  const place = (centred: boolean) =>
    axis
      .toSorted((a, b) => a.at - b.at)
      .map((tick) => {
        const x = domain > 0 ? Math.max(0, Math.min(room, (room * tick.at) / domain)) : 0,
          width = tick.text.length * TICK_CHAR,
          anchor: TickAnchor =
            centred || (domain > 0 && tick.at > 0 && tick.at < domain)
              ? 'middle'
              : domain > 0 && tick.at >= domain
                ? 'end'
                : 'start',
          from = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2
        return { x: round(x), text: tick.text, anchor, from, to: from + width }
      })
  const natural = place(false)
  if (natural.every((tick, index) => !index || tick.from >= natural[index - 1].to + TICK_CLEAR))
    return natural
  return place(true).reduce<typeof natural>(
    (kept, tick) =>
      kept.length && tick.from < kept.at(-1)!.to + TICK_CLEAR ? kept : [...kept, tick],
    [],
  )
}

export function stageText<T>(props: Pick<StageProps<T>, 'value' | 'format'>, point: ChartPoint<T>) {
  const value = props.value(point)
  return value > 0 ? (props.format?.(point) ?? String(value)) : DASH
}
