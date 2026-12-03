'use client'

import { useLayoutEffect, useState, useSyncExternalStore } from 'react'

export const FALLBACK_WIDTH = 600
const BASE_REM = 16

const remListeners = new Set<() => void>()
let stopRem: (() => void) | null = null
const readRem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || BASE_REM
function subscribeRem(listener: () => void) {
  remListeners.add(listener)
  if (!stopRem && typeof ResizeObserver !== 'undefined') {
    const probe = document.createElement('div')
    probe.setAttribute('aria-hidden', 'true')
    probe.style.cssText =
      'position:absolute;inline-size:1rem;block-size:0;visibility:hidden;pointer-events:none'
    document.body.appendChild(probe)
    const observer = new ResizeObserver(() => remListeners.forEach((notify) => notify()))
    observer.observe(probe)
    stopRem = () => {
      observer.disconnect()
      probe.remove()
    }
  }
  return () => {
    remListeners.delete(listener)
    if (!remListeners.size) {
      stopRem?.()
      stopRem = null
    }
  }
}

export function useTextScale() {
  return useSyncExternalStore(subscribeRem, readRem, () => BASE_REM) / BASE_REM
}

export function useMeasuredWidth<E extends HTMLElement>() {
  const [node, setNode] = useState<E | null>(null),
    [width, setWidth] = useState(FALLBACK_WIDTH)
  useLayoutEffect(() => {
    if (!node) return
    const read = (value: number) => {
      const next = Math.round(value)
      if (next > 0) setWidth((current) => (current === next ? current : next))
    }
    read(node.clientWidth)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver((entries) =>
      read(entries[entries.length - 1].contentRect.width),
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [node])
  return [setNode, width] as const
}
