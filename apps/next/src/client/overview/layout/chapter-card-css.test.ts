import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const css = readFileSync(fileURLToPath(new URL('./chapter-card.css', import.meta.url)), 'utf8')

type Rule = { selector: string; declarations: Map<string, string[]> }

function selectors(prelude: string): string[] {
  const out: string[] = []
  let depth = 0,
    start = 0
  for (let at = 0; at < prelude.length; at++) {
    const char = prelude[at]
    if (char === '(') depth++
    else if (char === ')') depth--
    else if (char === ',' && depth === 0) {
      out.push(prelude.slice(start, at))
      start = at + 1
    }
  }
  out.push(prelude.slice(start))
  return out.map((selector) => selector.replace(/\s+/g, ' ').trim())
}

function rules(source: string): Rule[] {
  const out: Rule[] = []
  let at = 0
  while (at < source.length) {
    const open = source.indexOf('{', at)
    if (open < 0) break
    const prelude = source.slice(at, open).trim()
    let depth = 1,
      close = open + 1
    while (close < source.length && depth > 0) {
      if (source[close] === '{') depth++
      else if (source[close] === '}') depth--
      close++
    }
    const body = source.slice(open + 1, close - 1)
    if (prelude.startsWith('@')) {
      if (!prelude.startsWith('@keyframes')) out.push(...rules(body))
    } else {
      const declarations = new Map<string, string[]>()
      for (const line of body.split(';')) {
        const colon = line.indexOf(':')
        if (colon < 0) continue
        const property = line.slice(0, colon).trim(),
          value = line
            .slice(colon + 1)
            .replace(/\s+/g, ' ')
            .trim()
        declarations.set(property, [...(declarations.get(property) ?? []), value])
      }
      for (const selector of selectors(prelude)) out.push({ selector, declarations })
    }
    at = close
  }
  return out
}

const all = rules(css)
const RELATIVE = /:(?:has|not)\((?:[^()]|\([^()]*\))*\)/g
function lastCompound(selector: string): string {
  let depth = 0
  for (let at = selector.length - 1; at >= 0; at--) {
    const char = selector[at]!
    if (char === ')') depth++
    else if (char === '(') depth--
    else if (depth === 0 && /[\s>+~]/.test(char)) return selector.slice(at + 1)
  }
  return selector
}
const subject = (name: string) => {
  const own = new RegExp(`\\.ov3-card-${name}(?![\\w-])`)
  return all.filter((rule) => own.test(lastCompound(rule.selector).replace(RELATIVE, '')))
}
const BLOCK_SIZES = [
  'height',
  'min-height',
  'max-height',
  'block-size',
  'min-block-size',
  'max-block-size',
]
const describe = (rule: Rule, property: string) =>
  (rule.declarations.get(property) ?? []).map(
    (value) => `${rule.selector} { ${property}: ${value} }`,
  )

it('sizes the hero value, caption and "Only …" slot in lines, never in px', () => {
  const boxes = ['value', 'caption', 'only'].flatMap(subject)
  expect(boxes.length).toBeGreaterThan(6)
  expect(
    boxes.flatMap((rule) =>
      BLOCK_SIZES.flatMap((property) =>
        describe(rule, property).filter((line) => /\dpx/.test(line.split('{')[1]!)),
      ),
    ),
  ).toEqual([])
})

it('keeps the hero caption in flow, so it follows a taller value line', () => {
  const captions = subject('caption')
  expect(captions.length).toBeGreaterThan(2)
  expect(captions.flatMap((rule) => describe(rule, 'position'))).toEqual([])
})

it('gives the hero and its row a fixed height only around a loading skeleton', () => {
  const bands = ['hero', 'top'].flatMap(subject)
  expect(bands.length).toBeGreaterThan(4)
  expect(
    bands
      .filter((rule) => !rule.selector.includes(':has(> .ui-skeleton)'))
      .flatMap((rule) => describe(rule, 'height'))
      .filter((line) => !line.endsWith('height: auto }')),
  ).toEqual([])
})

const rule = (selector: string) => {
  const found = all.filter((each) => each.selector === selector)
  expect(found, selector).not.toHaveLength(0)
  return (property: string) =>
    found
      .flatMap((each) => each.declarations.get(property) ?? [])
      .at(-1)
      ?.replace(/\s+/g, '')
}
const CONTENT = ".ov3-card[data-span='full'][data-chart-layout='content']"

it('lets a headline unit drop to its own line instead of ending it in an ellipsis, picked or not', () => {
  const value = rule('.ov3-card-value')
  expect(value('flex-wrap')).toBe('wrap')
  expect(value('height')).toBeUndefined()
  expect(subject('value').flatMap((each) => describe(each, 'flex-wrap'))).toEqual([
    '.ov3-card-value { flex-wrap: wrap }',
  ])
  expect(subject('unit').flatMap((each) => describe(each, 'text-overflow'))).toEqual([])
  const below = '.ov3-card-hero[data-unit-below] > .ov3-card-value[data-only]'
  expect(rule(below)('padding-inline-end')).toBe('0')
  expect(rule(`${below} > .ov3-card-value-text`)('max-inline-size')).toBe(
    'calc(100%-var(--only-slot))',
  )
  expect(rule(`${below} > .ov3-card-unit`)('flex-basis')).toBe('100%')
  expect(rule(`${below} > .ov3-card-unit`)('white-space')).toBe('normal')
  expect(rule(`${CONTENT} .ov3-card-value[data-only] .ov3-card-unit`)('white-space')).toBe('normal')
})

it('keeps a picked unit as far from its number as an unpicked one', () => {
  const full = rule(".ov3-card[data-span='full'] .ov3-card-value")
  expect(full('--value-gap')).toBe('6px')
  expect(full('gap')).toBe('var(--value-gap)')
  expect(
    rule(`${CONTENT} .ov3-card-value[data-only] .ov3-card-value-text:has(+ .ov3-card-unit)`)(
      'margin-inline-end',
    ),
  ).toBe('var(--value-gap)')
  expect(
    all.filter((each) => each.declarations.has('content')).map((each) => each.selector),
  ).toEqual([`${CONTENT} .ov3-card-value[data-only]::before`])
})

it('reserves the "Only …" slot beside the first line only, so later lines take the full width', () => {
  expect(rule(`${CONTENT} .ov3-card-value[data-only]`)('padding-inline-end')).toBe('0')
  const slot = rule(`${CONTENT} .ov3-card-value[data-only]::before`)
  expect(slot('float')).toBe('inline-end')
  expect(slot('inline-size')).toBe('var(--only-slot)')
  expect(slot('block-size')).toBe('var(--hero-line)')
})

it('gives the "Only …" mark only the room a number or text headline leaves, never less than the old 112px cap', () => {
  expect(rule('.ov3-card')('--only-min')).toBe('112px')
  const caps = all.filter(
    (each) => each.selector.endsWith('.ui-button') && each.declarations.has('max-inline-size'),
  )
  expect(caps.map((each) => each.selector)).toEqual(['.ov3-card-only .ui-button'])
  expect(rule('.ov3-card-only .ui-button')('max-inline-size')).toBe(
    'clamp(var(--only-min),var(--only-room,var(--only-max))-var(--space-2),var(--only-max))',
  )
})

it('moves the control below only a caption that cannot fit on one line beside it', () => {
  expect(rule('.ov3-card-chart-caption')('max-inline-size')).toBe('max-content')
})

it('wraps a chart caption beside its control, or puts the control below, instead of ending it in an ellipsis', () => {
  const header = rule('.ov3-card-chart-header')
  expect(header('flex-wrap')).toBe('wrap')
  expect(header('height')).toBeUndefined()
  expect(
    subject('chart-caption-text').flatMap((each) => [
      ...describe(each, 'text-overflow'),
      ...describe(each, 'white-space'),
    ]),
  ).toEqual([])
})
