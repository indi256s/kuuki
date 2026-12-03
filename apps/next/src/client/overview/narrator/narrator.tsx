'use client'

import { useSyncExternalStore } from 'react'
import { useOverview } from '../store/overview-context'
import { pickLine } from './pick'
import type { NarratorSlot } from './triggers'

export function Narrator({ slot }: { slot: NarratorSlot }) {
  const { scope, all, ownerKey, locale, bus } = useOverview()
  const view = useSyncExternalStore(
    bus.subscribe,
    () => (slot === 'rankings' ? bus.getSnapshot().rankingsView : undefined),
    () => (slot === 'rankings' ? bus.getServerSnapshot().rankingsView : undefined),
  )
  if (!scope || !all) return null
  const line = pickLine(slot, scope, all, ownerKey, locale, view)
  return line === null ? null : <p className="narrator">{line}</p>
}
