import type { Map as LibreMap } from 'maplibre-gl'

export function gestureAxis(dx: number, dy: number, threshold = 10): 'x' | 'y' | null {
  return Math.max(Math.abs(dx), Math.abs(dy)) < threshold
    ? null
    : Math.abs(dx) > Math.abs(dy)
      ? 'x'
      : 'y'
}

const ARROW_PAN = new Map<string, [number, number]>([
  ['ArrowRight', [100, 0]],
  ['ArrowLeft', [-100, 0]],
  ['ArrowUp', [0, -100]],
  ['ArrowDown', [0, 100]],
])

export function attachGlobeGestures(
  map: LibreMap,
  host: HTMLElement,
  fullscreen: boolean,
  coarse: boolean,
): () => void {
  if (coarse || fullscreen) map.cooperativeGestures.disable()
  else map.cooperativeGestures.enable()
  map.scrollZoom.enable()
  map.dragRotate.disable()
  map.touchPitch.disable()
  map.keyboard.disableRotation()
  map.touchZoomRotate.enable()
  map.touchZoomRotate.disableRotation()
  const pageScrolls = coarse && !fullscreen
  if (pageScrolls) map.dragPan.disable()
  else map.dragPan.enable()
  const canvas = map.getCanvas()
  const key = (event: KeyboardEvent) => {
    const offset = ARROW_PAN.get(event.key)
    if (!offset || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    event.stopPropagation()
    map.panBy(offset, { duration: 300 }, { originalEvent: event })
  }
  canvas.addEventListener('keydown', key)
  if (!pageScrolls) return () => canvas.removeEventListener('keydown', key)
  const pointers = new Set<number>()
  let start: { x: number; y: number; lng: number; axis: 'x' | 'y' | null } | null = null
  const down = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return
    pointers.add(event.pointerId)
    start =
      pointers.size === 1
        ? { x: event.clientX, y: event.clientY, lng: map.getCenter().lng, axis: null }
        : null
  }
  const move = (event: PointerEvent) => {
    if (!start || pointers.size !== 1 || !pointers.has(event.pointerId)) return
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y
    start.axis ??= gestureAxis(dx, dy)
    if (start.axis !== 'x') return
    event.preventDefault()
    const latitude = map.getCenter().lat
    const radius = Math.max(
      1,
      (512 * 2 ** map.getZoom()) / (2 * Math.PI * Math.cos((latitude * Math.PI) / 180)),
    )
    map.jumpTo(
      { center: [start.lng - ((dx / radius) * 180) / Math.PI, latitude] },
      { originalEvent: event },
    )
  }
  const end = (event: PointerEvent) => {
    pointers.delete(event.pointerId)
    start = null
  }
  host.addEventListener('pointerdown', down)
  host.addEventListener('pointermove', move, { passive: false })
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
  return () => {
    canvas.removeEventListener('keydown', key)
    host.removeEventListener('pointerdown', down)
    host.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', end)
  }
}
