'use client'

import { useLayoutEffect, useState } from 'react'

export const LANE_UNIT = 4
export const LANE_GAP = 16
export const LANES_MIN_WIDTH = 1360
export const laneSpan = (height: number) => Math.max(1, Math.ceil((height + LANE_GAP) / LANE_UNIT))

export function useLanes(signature: string) {
  const [root, setRoot] = useState<HTMLElement | null>(null)
  useLayoutEffect(() => {
    if (!root) return
    const cards = ([...root.children] as HTMLElement[]).filter(
      (card) => !card.hasAttribute('data-ov-ghost'),
    )
    const span = (card: HTMLElement, height: number) => {
      const value = String(laneSpan(height))
      if (card.style.getPropertyValue('--ov-span') !== value)
        card.style.setProperty('--ov-span', value)
    }
    const lanes = (width: number) => {
      const value = width >= LANES_MIN_WIDTH ? '2' : '1'
      if (root.getAttribute('data-lanes') !== value) root.setAttribute('data-lanes', value)
    }
    lanes(root.clientWidth)
    for (const card of cards) span(card, card.offsetHeight)
    if (typeof ResizeObserver === 'undefined') return
    const heights = new Map<HTMLElement, number>()
    let resized = false
    let frame = 0
    const flush = () => {
      frame = 0
      if (resized) lanes(root.clientWidth)
      resized = false
      for (const [card, height] of heights) span(card, height)
      heights.clear()
    }
    const observer = new ResizeObserver((entries) => {
      for (const { target, borderBoxSize } of entries) {
        if (target === root) resized = true
        else
          heights.set(
            target as HTMLElement,
            borderBoxSize?.[0]?.blockSize ?? (target as HTMLElement).offsetHeight,
          )
      }
      if (!frame) frame = requestAnimationFrame(flush)
    })
    observer.observe(root)
    for (const card of cards) observer.observe(card)
    return () => {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [root, signature])
  return setRoot
}
