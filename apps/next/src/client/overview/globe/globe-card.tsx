'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Maximize, X } from '@keyline-icons/react'
import type { Locale } from '../../../lib/format'
import { BUCKET_LABELS, BUCKET_TOKENS, bucketIsWeak } from '../../../lib/map-buckets'
import { Button } from '../../ui/button'
import { Dialog } from '../../ui/dialog'
import { S, t } from '../copy'
import './globe.css'

export type GlobeCardProps = {
  locale: Locale
  legendLabel: string
  children: (mode: { fullscreen: boolean; active: boolean }) => ReactNode
  onFullscreenChange?: (open: boolean) => void
  bare?: boolean
  topLeft?: ReactNode | ((fullscreen: boolean) => ReactNode)
  topRight?: ReactNode
  bottomLeft?: ReactNode
  bottomRight?: ReactNode
}

export function GlobeCard({
  locale,
  legendLabel,
  children,
  bare = false,
  topLeft,
  topRight,
  bottomLeft,
  bottomRight,
  onFullscreenChange,
}: GlobeCardProps) {
  const [open, setOpen] = useState(false)
  if (bare && open) setOpen(false)
  const changeOpen = (next: boolean) => {
    setOpen(next)
    onFullscreenChange?.(next)
  }
  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && bare) onFullscreenChange?.(false)
    wasOpen.current = open
  }, [open, bare, onFullscreenChange])
  const openerRef = useRef<HTMLButtonElement>(null)
  const fullscreenLabel = locale === 'ru' ? 'На весь экран' : 'Fullscreen'
  const closeLabel = t(S.close, locale)
  const title = locale === 'ru' ? 'Глобус' : 'Globe'
  const legend = bare
    ? null
    : (bottomRight ?? (
        <div className="globe-legend">
          <span>{legendLabel}</span>
          <ul aria-label={legendLabel}>
            {BUCKET_LABELS[locale].map((label, index) => (
              <li key={label}>
                <span
                  aria-hidden="true"
                  data-weak={bucketIsWeak(index + 1) || undefined}
                  style={{ background: `var(${BUCKET_TOKENS[index + 1]})` }}
                />
                {label}
              </li>
            ))}
          </ul>
        </div>
      ))
  const surface = (fullscreen: boolean, corner?: ReactNode) => {
    const filters = typeof topLeft === 'function' ? topLeft(fullscreen) : topLeft
    return (
      <div className={`globe-card${fullscreen ? ' globe-card-fullscreen' : ''}`}>
        <div className="globe-card-content">
          {children({ fullscreen, active: fullscreen || !open || bare })}
        </div>
        {filters && (
          <div
            onPointerDown={(event) => event.stopPropagation()}
            className="globe-corner globe-top-left"
          >
            {filters}
          </div>
        )}
        {(topRight || corner) && (
          <div
            onPointerDown={(event) => event.stopPropagation()}
            className="globe-corner globe-top-right"
          >
            {topRight}
            {corner}
          </div>
        )}
        {(bottomLeft || legend) && (
          <div className="globe-bottom">
            {bottomLeft && (
              <div onPointerDown={(event) => event.stopPropagation()} className="globe-bottom-left">
                {bottomLeft}
              </div>
            )}
            {legend && (
              <div
                onPointerDown={(event) => event.stopPropagation()}
                className="globe-bottom-right"
              >
                {legend}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }
  return (
    <>
      {surface(
        false,
        bare ? null : (
          <Button
            ref={openerRef}
            className="globe-fullscreen"
            aria-label={fullscreenLabel}
            onClick={() => changeOpen(true)}
          >
            <Maximize size={16} strokeWidth={2} aria-hidden="true" />
            <span className="globe-fullscreen-label">{fullscreenLabel}</span>
          </Button>
        ),
      )}
      {bare ? null : (
        <Dialog
          open={open}
          onOpenChange={changeOpen}
          title={title}
          closeButton={false}
          className="globe-dialog"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            openerRef.current?.focus()
          }}
        >
          {surface(
            true,
            <Button
              className="globe-fullscreen"
              aria-label={closeLabel}
              onClick={() => changeOpen(false)}
            >
              <X size={16} strokeWidth={2} aria-hidden="true" />
              <span className="globe-fullscreen-label">{closeLabel}</span>
            </Button>,
          )}
        </Dialog>
      )}
    </>
  )
}
