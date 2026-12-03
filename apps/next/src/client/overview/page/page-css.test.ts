import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const read = (path: string) =>
  readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8').replace(/\s+/g, ' ')
const page = read('./page.css')
const mobile = read('../mobile/mobile.css')

const block = (source: string, prelude: string) => {
  const start = source.indexOf(`${prelude} {`)
  expect(start, prelude).toBeGreaterThanOrEqual(0)
  let depth = 0
  for (let at = source.indexOf('{', start); at < source.length; at++) {
    if (source[at] === '{') depth++
    else if (source[at] === '}' && --depth === 0) return source.slice(start, at + 1)
  }
  return ''
}

it('breaks a tile title inside a word only when the word cannot fit on a line of its own', () => {
  expect(block(mobile, '.ov3-tile-title')).toContain('overflow-wrap: break-word;')
})

it("sets a narrow tile list's half-tile values at 22px and breaks a tile value inside a word only when the word cannot fit on a line of its own", () => {
  expect(block(page, '@container ov3-tiles (max-width: 21rem)')).toContain(
    ".ov3-sections[data-surface='tiles'] .ov3-tile[data-tile-span='half'] .ov3-cookie-value { font-size: 1.375rem; }",
  )
  expect(block(mobile, '.ov3-tile strong')).toContain('overflow-wrap: break-word;')
})

it('gives a narrow tile list a smaller title without the chevron, and stacks only the full tiles whose text needs the width', () => {
  expect(block(page, ".ov3-sections[data-surface='tiles']")).toContain(
    'container: ov3-tiles / inline-size;',
  )
  const narrow = block(page, '@container ov3-tiles (max-width: 21rem)')
  expect(narrow).toContain(
    ".ov3-sections[data-surface='tiles'] .ov3-tile .ov3-tile-title { font-size: 0.9375rem; }",
  )
  expect(narrow).toContain(
    ".ov3-sections[data-surface='tiles'] .ov3-tile-heading > svg { display: none; }",
  )
  expect([...narrow.matchAll(/\[data-section-tile='(\w+)'\]/g)].map((match) => match[1])).toEqual([
    'rankings',
    'routes',
    'rhythm',
    'aircraft',
  ])
  expect(narrow).toContain('& .ov3-cookie { flex-direction: column;')
})
