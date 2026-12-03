import { readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const src = fileURLToPath(new URL('../..', import.meta.url))

const OFF_BY_ONE = [
  /min-width:\s*700px/,
  /max-width:\s*699px/,
  /width\s*>=\s*700px/,
  /width\s*<\s*700px/,
]

const mediaQueries = (css: string) =>
  [...css.matchAll(/@media([^{]*)\{/g)].map(([, query]) => query)

function cssFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return cssFiles(path)
    return entry.name.endsWith('.css') ? [path] : []
  })
}

it('starts every desktop layout at 701px, where the phone shell ends', () => {
  const files = cssFiles(src)
  expect(files.length).toBeGreaterThan(50)
  const offenders = files
    .map((path) => relative(src, path))
    .filter((path) => {
      const queries = mediaQueries(readFileSync(join(src, path), 'utf8'))
      return queries.some((query) => OFF_BY_ONE.some((pattern) => pattern.test(query)))
    })
  expect(offenders).toEqual([])
})
