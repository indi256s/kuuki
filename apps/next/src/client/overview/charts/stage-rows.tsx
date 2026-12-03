'use client'

import type { ReactNode } from 'react'
import { KuukiChart, type ChartPoint } from './kuuki-chart'
import {
  num,
  stageMax,
  stageSpan,
  stageText,
  stageTicks,
  type StageAxisTick,
  type StageProps,
} from './stage-scale'
import { useTextScale } from './use-width'
import './stage.css'

export type { StageAxisTick }
export type StageRowsProps<T> = StageProps<T> & {
  rowHeight?: number
  name?: (point: ChartPoint<T>) => string
  mono?: boolean
  swatch?: (point: ChartPoint<T>) => ReactNode
  valueWidth?: number
  fill?: (point: ChartPoint<T>) => string
  outline?: (point: ChartPoint<T>) => boolean
  start?: (point: ChartPoint<T>) => number
  domain?: number
  axis?: readonly StageAxisTick[]
}

const LABEL = 160,
  LABEL_GAP = 12,
  LABEL_SHARE = 0.45,
  BAR_H = 8,
  GAP = 8,
  AXIS = 20,
  HIT = 44,
  VALUE_MIN = 48,
  DIGIT = { full: 10.2, sheet: 8.9 },
  PLOT = { full: 182, sheet: 152 }

export const rowPitch = (span: StageProps<unknown>['span'], count: number) => {
  const fit = Math.min(36, Math.floor(PLOT[span] / Math.max(1, count)))
  return span === 'full' ? fit : Math.max(24, fit)
}

const units = (text: string) =>
  Array.from(text).reduce((sum, char) => sum + (/\d/.test(char) ? 1 : 0.5), 0)
const valueColumn = (span: StageProps<unknown>['span'], texts: string[]) =>
  Math.max(VALUE_MIN, Math.ceil(Math.max(0, ...texts.map(units)) * DIGIT[span]))

export const cutName = (row: SVGGElement) => {
  const name = row.querySelector('.stage-name')
  return !!name && name.scrollWidth > name.clientWidth
}

function pill(x: number, y: number, length: number, width: number) {
  const r = Math.min(BAR_H / 2, width / 2),
    rx = (r * length) / width,
    right = x + length,
    bottom = y + BAR_H
  return `M${num(x + rx)} ${y}H${num(right - rx)}A${num(rx)} ${r} 0 0 1 ${right} ${y + r}V${bottom - r}A${num(rx)} ${r} 0 0 1 ${num(right - rx)} ${bottom}H${num(x + rx)}A${num(rx)} ${r} 0 0 1 ${x} ${bottom - r}V${y + r}A${num(rx)} ${r} 0 0 1 ${num(x + rx)} ${y}Z`
}

export function StageRows<T>(props: StageRowsProps<T>) {
  const { points, value, selectedKey, appliedKeys, span, name, mono, swatch, fill, outline } = props
  const { start, axis } = props
  const valueWidth =
      props.valueWidth ??
      valueColumn(
        span,
        points.map((point) => stageText(props, point)),
      ),
    scale = props.domain ?? stageMax(points, value),
    pitch = props.rowHeight ?? rowPitch(span, points.length),
    rows = points.length * pitch,
    height = rows + (axis?.length ? AXIS : 0),
    reach = Math.min(Math.max(0, (HIT - pitch) / 2), height - rows)
  const textScale = useTextScale()
  const applied = (point: ChartPoint<T>) => !!appliedKeys?.includes(point.key)
  return (
    <KuukiChart
      points={points}
      height={height}
      ariaLabel={props.ariaLabel}
      ariaDescription={props.ariaDescription}
      inView={props.inView}
      onPick={props.onPick}
      actions={props.actions}
      tip={props.tip}
      preview={props.preview}
      selected={(point) => point.key === selectedKey}
      applied={appliedKeys ? applied : undefined}
      tapPicks
    >
      {(mark, size) => {
        const label = Math.round(
            Math.max(LABEL, Math.min(LABEL * textScale, size.width * LABEL_SHARE)),
          ),
          barX = label + LABEL_GAP,
          room = Math.max(0, size.width - barX - valueWidth - GAP)
        return (
          <g className="stage" data-span={span}>
            {points.map((point, index) => {
              const amount = value(point),
                y = index * pitch,
                { offset, width } = stageSpan(start?.(point) ?? 0, amount, scale, room),
                length = Math.max(room, width),
                d = pill(barX, y + (pitch - BAR_H) / 2, length, width)
              return (
                <g key={point.key} {...mark(point)} data-zero={!(amount > 0) || undefined}>
                  <rect
                    className="stage-hit"
                    x={0}
                    y={y}
                    width={size.width}
                    height={pitch}
                    rx={6}
                    fill="transparent"
                  />
                  {reach > 0 && index === points.length - 1 ? (
                    <rect
                      className="stage-reach"
                      x={0}
                      y={rows}
                      width={size.width}
                      height={reach}
                      fill="transparent"
                    />
                  ) : null}
                  <foreignObject x={0} y={y} width={label} height={pitch} pointerEvents="none">
                    <div className="stage-label" data-mono={mono || undefined}>
                      {swatch ? <span className="stage-swatch">{swatch(point)}</span> : null}
                      <span className="stage-name">
                        {applied(point) ? '✓ ' : ''}
                        {name?.(point) ?? point.label}
                      </span>
                    </div>
                  </foreignObject>
                  <g
                    className="stage-bar"
                    data-axis="x"
                    data-kc-tip=""
                    data-outline={outline?.(point) || undefined}
                    data-fill={fill ? '' : undefined}
                    style={{
                      transform: `translateX(${num(offset)}px) scaleX(${num(width / length)})`,
                      ...(fill ? { '--stage-fill': fill(point) } : null),
                    }}
                  >
                    <path d={d} data-kc-outline={outline?.(point) || undefined} />
                    {amount > 0 && !fill ? <path className="stage-peak" d={d} /> : null}
                  </g>
                  <text
                    className="stage-value"
                    x={size.width}
                    y={y + pitch / 2 + 4}
                    textAnchor="end"
                  >
                    {stageText(props, point)}
                  </text>
                </g>
              )
            })}
            {axis?.length ? (
              <g aria-hidden="true" pointerEvents="none">
                <line
                  className="stage-axis"
                  x1={barX}
                  x2={barX + room}
                  y1={rows + 2.5}
                  y2={rows + 2.5}
                />
                {stageTicks(axis, scale, room).map((tick) => (
                  <text
                    key={tick.x}
                    className="stage-tick"
                    x={num(barX + tick.x)}
                    y={rows + 16}
                    textAnchor={tick.anchor}
                  >
                    {tick.text}
                  </text>
                ))}
              </g>
            ) : null}
          </g>
        )
      }}
    </KuukiChart>
  )
}
