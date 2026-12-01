'use client'

import { Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'

const subscribe = () => () => {}
const supported = () => typeof IntersectionObserver !== 'undefined'
const server = () => true

export function Deferred({
  children,
  fallback,
  as: Host = 'div',
  className,
}: {
  children: ReactNode
  fallback: ReactNode
  as?: 'div' | 'span'
  className?: string
}) {
  const host = useRef<HTMLElement | null>(null)
  const [shown, setShown] = useState(false)
  const canObserve = useSyncExternalStore(subscribe, supported, server)
  useEffect(() => {
    if (shown || !canObserve || !host.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [shown, canObserve])
  return (
    <Host
      className={className}
      ref={(node) => {
        host.current = node
      }}
      style={Host === 'span' ? { display: 'block' } : undefined}
    >
      {shown || !canObserve ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </Host>
  )
}
