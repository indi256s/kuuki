# Phase 5. Sentence headlines — implementation spec

## Build notes

- **Must exist before this phase starts.** The audit repairs (waves 1 and 2: A1, C5, S8, C6, D3, N5 and the wave-2 section edits), O1 and O2, then phases 1, 2, 3 and 4 (build order 1, 2, 3, 4, 5, 8, 6). By canonical name (`interfaces.md`): phase 1's `cityNames` in `OV/labels.ts`, `places`, `Places` and `directionText` in `OV/hero/entries.ts`; phase 3's `SectionTile` `mark` prop with `.ov3-tile-mark` and `aria-describedby={mark ? \`${preview} ${reason}\` : preview}`, `SectionFrame` `mark` prop with `.ov3-section-heading`, `NewMark`, `markFor` in `overview-page.tsx`, and `OV/mobile/section-tile.test.tsx`; O1's `memo` chapters and tiles (`registry.ts`), `memo` `Narrator`, `Disclosure lazy`. Phases 2 and 4 provide nothing phase 5 calls; they only edit DESIGN.md and ADR 0013 first. What to do if a phase 1 or phase 3 name is missing: Depends on, rows "Phase 1" and "Phase 3".
- **This phase creates** (later phases rely on the names): `Sentence`, `sentenceText` (`OV/layout/sentence.ts`); `placeName`, `pairName`, `lineName` and the nine `*Sentence` functions (`OV/sections/headlines.ts`); `ChapterIdContext` (`OV/layout/chapter-context.ts`, read by phase 6); `SlotText`'s `enter` prop; classes `.ov3-card-head`, `.ov3-card-sentence`, `.ov3-card-sentence-code`, `.ov3-card-narrator`.
- **Items that need O1 landed:** P5.4 (`chapter-card.tsx` after O1's `lazy`), P5.5 (`section-sheet.tsx` and its test after O1's `SheetFilterRow` change; the memo reasoning), P5.6 (`records/section.tsx` after O1's `lazy`; section tests after O1's Details changes), P5.7 (tiles after O1's `memo` wrappers; `overview-page.test.tsx` after O1). P5.1, P5.2, P5.3 and P5.8 do not. No item calls an O1 hook (`useOverviewFilter`, `useOverviewLayout`).
- **Unit tests** (from the workspace root): `pnpm --filter @kuuki/next exec vitest run src/client/overview/sections/headlines.test.ts src/client/ui/slot-text.test.tsx src/client/overview/layout src/client/overview/mobile src/client/overview/narrator src/client/overview/sections src/client/overview/page/overview-page.test.tsx`, then `pnpm lint`, `pnpm typecheck` and `pnpm --filter @kuuki/next test`.
- Playwright cases are written in the final pass.

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` (branch `worktree-overview-audit-fixes`, base `f9c7bd31`). Paths are relative to it. `OV` = `apps/next/src/client/overview`. Brief = `.scratch/overview-opens-at-today/spec.md` (approved 2026-12-02, option (a) on all four questions; phase 7 is not built).

Code is quoted by content, never by line number alone. Where a file is still being edited by the audit repairs (wave 2: `OV/sections/**`, `OV/hero/**`, `OV/page/**`, `OV/copy.ts`; then O1/O2), this spec anchors on the repair's end state and says so. Everything named "new" does not exist yet; everything else was checked in the working tree on 2026-12-02.

Project rules for every item: no code comments (decisions go to `docs/adr/0013-overview-journal-and-maps-client-decisions.md`); every visible string is an inline `{en, ru}` pair (or a `CountForms` set) with real plural forms and «вы»; colours, spacing and radii only through tokens in `apps/next/src/app/styles.css` (`--text`, `--text-muted`, `--space-1` … `--space-4`, `--font-mono`, `--dur-base`, `--ease-out`); type sizes are rem literals from the DESIGN.md scale, as the rest of `chapter-card.css` does; no new dependency; no D1 migration; no state added to the page context (`OV/store/overview-context.tsx`); figures stay `aria-hidden` and are never CSS-scaled; no bounce, no ease-in, no `transition: all`. Checks the implementer runs before reporting done: `pnpm lint` and `pnpm test` (Vitest only). `CODING_STANDARDS.md` ("Verify a change", Next UI row) also requires `pnpm next:build` and the full `pnpm test:next:navigation`; phase implementers cannot run a production build or Playwright (ruling R9), so those run in the final pass together with the cases in "Playwright cases (written in the final pass)" at the end of this spec. "Ruling R1 … R9" below means the design rulings; the copy rows R1 … R6 of P5.2 are unrelated ids.

---

## Summary

What the owner sees after this phase that they do not see before:

- Every chapter opens on a sentence instead of a number. Rankings says "Turkish Airlines carried you on 24 flights, more than any other airline.", Records says "Your longest flight is Doha → Auckland: 14,535 km.", Rhythm on a phone says "July is your busiest month: 11 flights across all years.", and so on for Routes, Continents, Clock and Aircraft, in English and Russian. This is true in the desktop cards and in the phone sheet.
- Picking a bar, a dot, a month or pressing the figure button replaces the sentence with today's big value, unit and caption, the digits roll in, and "Only …" appears exactly as it does now. Picking the same mark again, or Escape, brings the sentence back.
- The narrator's witty line now sits directly under the headline, inside the card, instead of after Details at the card's foot. In the phone sheet it always takes two lines of room, so swiping from one chapter to the next keeps the charts at the same height.
- A screen reader hears the sentence as each phone tile's description. The tiles look exactly as before.
- A long sentence, Russian at 320px or text at 200% wraps onto more lines and the band grows; nothing is cut off with an ellipsis or a line clamp.

What stays exactly as it is: the figures and their motion; the picked value, unit, caption and their line limits; "Only …" and its focus handoff; the chart, its tooltip and table; Details; the tile's visible value, labels, sizes and pack; the narrator bank, its triggers and variants; the order and gates of chapters; Ground scope, first run and the zero-result page; the payload, the server, prefs and the page context.

---

## Depends on

Build order is 1, 2, 3, 4, 5, 8, 6. Phase 5 starts after the audit repairs (both waves, then O1 and O2) and after phases 1 to 4.

| Needs | What phase 5 uses from it |
| --- | --- |
| A1 (`specs/adapt.md` "A1", built in wave 1) | The hero sized in line units in `OV/layout/chapter-card.css`: the component properties `--hero-size`, `--hero-line`, `--hero-caption`, `--hero-block` on `.ov3-card[data-span='sheet']`, `.ov3-card[data-span='full']` and `.ov3-card[data-wide]`; `.ov3-card-hero { min-block-size: var(--hero-block) }`; the skeleton rule `.ov3-card[data-span] .ov3-card-hero:has(> .ui-skeleton) { height: var(--hero-block); padding-top: 0 }`; the CSS-source test `OV/layout/chapter-card-css.test.ts`. Phase 5 changes the full-span `--hero-block` and adds bands; it keeps every A1 invariant. |
| C5 (`specs/copy.md` "C5", built) | `hero.text` in `ChapterCardProps` (plain-text value, `data-text`), used by Rankings for a picked name. Phase 5 replaces C5's resting Rankings headline (the leader's name over "24 flights · 35% of your flights") with the sentence; C5 stays for picks. |
| S8 (`specs/state.md` "S8", built) | `useReading` returns `{ reading, isHeadline, picked, pick, next, clear }`; `pick` of the current non-headline key returns to the headline; `ChapterCard` takes `onClear` and clears on Escape inside the card; every section passes `onClear={r.clear}`. Phase 5 shows the sentence whenever `r.isHeadline` is true, so S8's toggle and Escape bring the sentence back with no new code. |
| C6 (built: `OV/narrator/narrator.tsx`, `OV/store/ui-bus.ts`) | `Narrator({ slot })` reads the Rankings view from the bus through `useSyncExternalStore`. Phase 5 only moves where `Narrator` is mounted. |
| D3 (built by q-rankings) | Rankings has two views, `type Category = 'airlines' \| 'airports'` in `OV/sections/rankings/section.tsx`. The brief's "Rankings, Routes" row has no view to live in (see Decisions). |
| N5 (built) | `shareBase(locale, scoped)` in `OV/sections/rankings/display.tsx` ("of your flights" / "of flights in this selection"). Phase 5's share sentences use the same base vocabulary. |
| O1 (`specs/optimize.md` "O1", after wave 2) | Chapters wrapped in `memo` through `chapter()` in `OV/sections/registry.ts` (props `{ span }`), each `Tile` wrapped the same way, `export const Narrator = memo(function Narrator({ slot }) …)`, `lazy` on the two `Disclosure`s in `chapter-card.tsx` and the three in `records/section.tsx`, and `useOverviewFilter()` in the sheet's `SheetFilterRow` (O1 adds `useOverviewFilter` to `section-sheet.test.tsx`'s store mock; keep it). Phase 5 passes the narrator slot as a string context (`ChapterIdContext`) so those memos keep holding; it does not touch the Disclosures. O1's constraint holds: `ChapterCard`, `use-reading.ts`, the sections and the tiles call only `useOverview()` from the store (thirteen test files mock the store with `useOverview` alone); phase 5 adds no other store hook to them, and `Narrator` itself reads only `useOverview()`. Phase 5 uses no O1 export by name. |
| Phase 1 (brief 6.1, 4.3 "City names") | The city-name rule `export function cityNames(locale: Locale, refs: OverviewPayload['refs'] \| undefined, codes: readonly string[]): string[] \| null` in `OV/labels.ts` (EN the trimmed catalogue cities; RU the `airportAliases` cities only when every listed code has one, otherwise the catalogue cities; any missing or blank city gives `null`), and in `OV/hero/entries.ts` its one-flight wrapper `export function places(row: Pick<OverviewRow, 'origin' \| 'destination'>, refs: OverviewPayload['refs'], locale: Locale): Places` with `export type Places = { from: string; to: string; codes: boolean }` (`null` from `cityNames` gives `{ from: origin, to: destination, codes: true }`) and `export function directionText(p: Places): string` (`` `${p.from}${noBreak(' →')} ${p.to}` `` for cities and codes alike, C8). P5.1 builds its three place builders on these three. If any of them is missing or has another signature when this phase starts, phase 1 is unfinished: add it in its canonical module with the signature from `interfaces.md` ("Canonical names") and phase 1's own test cases, say so in the report, and never write a private copy in `headlines.ts`. Phase 1 also edits the DESIGN.md sentences "One deterministic, dry, sarcastic …" (`:623` on 2026-12-02) and "it appears in ready section feet …" (`:714`) for the `hero` slot; phase 5 edits other words of the same two sentences. |
| Phase 3 (brief 6.1) | The "New" mark on the Routes, Records and Continents tiles and card headers. In `OV/mobile/section-tile.tsx`: the `mark?: string` prop, `<span className="ov3-tile-mark"><NewMark /><span id={reason} hidden>{mark}</span></span>` after the preview span, and `aria-describedby={mark ? \`${preview} ${reason}\` : preview}`, so the preview (which now holds the sentence, then any coverage line) leads and the mark's reason ends the description. Phase 5 keeps that order (see Decisions). In `OV/layout/section-frame.tsx`: the `mark?: string` prop, the `.ov3-section-heading` wrapper round the `h2` with `NewMark`, the hidden reason span after the header and the section's `aria-describedby`; P5.5 keeps all of it. Phase 3 also creates `OV/mobile/section-tile.test.tsx` (P5.7 test 4 is added there). If `SectionTile` has no `mark` prop when this phase starts, phase 3 is unfinished: build P5.7 without touching `aria-describedby` beyond `preview` and report it; do not add the mark here. Phase 3 also edits the DESIGN.md tile sentence (`:556`) and the desktop card paragraph (`:607`). |
| Phases 2 and 4 | Nothing. |

---

## P5.1 Sentence parts and city names

### Status

- No sentence type exists. Headline copy is assembled inline in each section (for example `caption` and `fact` in `OV/sections/rankings/section.tsx`).
- `OV/labels.ts` exports `referenceLabels(locale, refs)` with `airport: (iata) => { const city = refs?.airports[iata]?.city; return city ? \`${iata} · ${city}\` : iata }`. It never uses Russian names. Phase 1 adds `cityNames` to the same file (see Depends on); this phase only imports it.
- `airportAliases` is exported from `@kuuki/shared` (`packages/shared/src/airportSearch.ts`: `export const airportAliases: Record<string, AirportAlias> = { SVO: { city: 'Москва', … }, DME: …, VKO: …, TBS: { city: 'Тбилиси', … }, IST: { city: 'Стамбул', … } }`) and read with `import { airportAliases } from '@kuuki/shared'` in `OV/narrator/welcome.ts`.
- `noBreak(text)` in `apps/next/src/lib/format.ts` replaces spaces with U+00A0.

### Data

`refs.airports[iata].city` (payload field, read today by `referenceLabels`); `airportAliases[iata].city`. Nothing new in the payload.

### Change

1. New file `OV/layout/sentence.ts`:
   ```ts
   export type Sentence = readonly (string | { code: string })[]
   export const sentenceText = (sentence: Sentence): string =>
     sentence
       .map((part) => (typeof part === 'string' ? part : part.code))
       .join('')
       .replaceAll('\u00a0', ' ')
   ```
   A `{ code }` part is set in mono by the card. String parts may contain U+00A0; `sentenceText` (used for live regions and tile descriptions) turns them back into ordinary spaces, because accessible text keeps ordinary spaces (`requests-wave2.md`, "Two facts every receiver needs").
2. City names come from phase 1: `cityNames` in `OV/labels.ts` for a single place and `places` in `OV/hero/entries.ts` for a pair or a flight, with `directionText` (same file) for one flight's direction, so the journal page and the sentences print the same names under one rule. Add no second implementation. If one of the three is missing, follow Depends on (phase 1 row).
3. In the new `OV/sections/headlines.ts` (P5.2) add three place builders that every sentence uses. `refs` is `OverviewPayload['refs']` (non-optional, as `places` takes it; callers pass `payload.refs` only once `payload` is known):
   - `placeName(locale, refs, iata): Sentence`: `const names = cityNames(locale, refs, [iata])`; `names ? [\`${names[0]} (\`, { code: iata }, ')'] : [{ code: iata }]`. The code stays mono inside the parentheses (DESIGN.md: "mono is for routes/codes/times/ticks", `:617` on 2026-12-02).
   - `pairName(locale, refs, key): Sentence` for an undirected route key (`routeKey` sorts the two codes and joins them with `-`, `packages/shared/src/overview/filter.ts`): `const [a, b] = key.split('-')`, `const p = places({ origin: a, destination: b }, refs, locale)`; with cities `[\`${p.from}${noBreak(' ↔')} ${p.to}\`]` (the arrow stays with the first city, the line may wrap after it, a city's own spaces stay breakable), else `[{ code: noBreak(routeArrow(key)) }]` (ruling R4).
   - `lineName(locale, refs, origin, destination): Sentence` for a directed flight: `const p = places({ origin, destination }, refs, locale)`; `p.codes ? [{ code: directionText(p) }] : [directionText(p)]` (cities `'Doha\u00a0→ Auckland'`; codes `{ code: 'DOH\u00a0→ AKL' }`: the arrow stays with the origin and the line may break after it, the same characters the journal page's entry rows print).

### Copy

No user-visible string of its own; the arrows are the C8 notation (`→` for a flight, `↔` for a route pair).

### Tests

The city rule itself is tested by phase 1 (its `cityNames` cases in `OV/labels.test.ts`, its `places` and `directionText` cases). New cases in `OV/sections/headlines.test.ts` (P5.2) for the builders, on `refs` built inline (`airports` with a `city` for IST, TBS, DOH and AKL; `ZZZ` with `city: null`):

1. `pairName('en', refs, 'IST-TBS')` is `['Istanbul\u00a0↔ Tbilisi']` (write the escape, never the pasted character).
2. `pairName('ru', refs, 'IST-TBS')` is `['Стамбул\u00a0↔ Тбилиси']` (both ends aliased).
3. `pairName('ru', refs, 'DOH-TBS')` is `['Doha\u00a0↔ Tbilisi']`: DOH has no alias, so the whole line keeps the catalogue names (regression for "a line never mixes scripts").
4. `pairName('en', refs, 'IST-ZZZ')` is `[{ code: 'IST\u00a0↔\u00a0ZZZ' }]`.
5. `lineName('ru', refs, 'DOH', 'AKL')` is `['Doha\u00a0→ Auckland']`.
6. `placeName('ru', refs, 'IST')` is `['Стамбул (', { code: 'IST' }, ')']` and its `sentenceText` is `'Стамбул (IST)'`; `placeName('en', refs, 'ZZZ')` is `[{ code: 'ZZZ' }]`.
7. `sentenceText(['A\u00a0↔ B', { code: 'X' }])` is `'A ↔ BX'`.
8. `lineName('en', refs, 'IST', 'ZZZ')` is `[{ code: 'IST\u00a0→ ZZZ' }]` (codes through `directionText`: one no-break space before the arrow, an ordinary one after it), and `lineName('en', refs, 'DOH', 'AKL')` equals `[directionText(places({ origin: 'DOH', destination: 'AKL' }, refs, 'en'))]` (regression for "no second implementation").

Playwright: none of its own (covered by P5.6).

### Contract

No bullet of its own: phase 1's ADR bullet ("Journal page entries") already states the city rule; the P5.2 bullet says the sentences use the same `cityNames`, `places` and `directionText`.

### Acceptance

- Builder cases 1 to 8 pass; `headlines.ts` holds no city or arrow rule of its own (it calls `cityNames`, `places`, `directionText`, and `noBreak` only for the undirected pair); no line built by `pairName` or `lineName` contains both Cyrillic and Latin city names; every IATA code in a sentence is a `{ code }` part.

### Edge states

No flights / one flight / 5000 / zero / Ground: not reached or unaffected (pure functions). Aggregate journal: `refs.airports` is present in aggregate payloads, so names resolve the same way. Russian: five aliased airports today (risk 2 of the brief), so most Russian sentences print Latin city names inside Cyrillic sentences («Самый длинный перелёт — Doha → Auckland»), which the brief accepts. Dark theme, reduced motion, 320px, 200% text: no rendering here.

### Size and risk

S, low. Risk: phase 1 may be missing `cityNames`, `places` or `directionText`; follow Depends on (phase 1 row) rather than duplicate them.

---

## P5.2 Sentence functions and their copy

### Status

Each section builds its resting hero today:

- Rankings: `hero={{ value: reading ? readingName : '—', caption, text: true, only: … }}` with `caption = r.isHeadline ? \`${counted(reading.count)} · ${fact}\` : …`.
- Routes: `if (r.isHeadline) { … hero = { value: number(locale, data.distinct), unit: unitOf(locale, data.distinct, forms.routes), caption: (<>{repeats}{data.top ? … : null}</>) } }`.
- Records: `value: reading ? kmText(reading) : '—'`, caption `` `Longest flight · ${noBreak(arrow(witness(reading)))} · ${percent(…)} of the equator` ``.
- Continents (`OV/sections/crossings/section.tsx`): `value = number(locale, data.flown)`, `unit = copy(locale, \`of ${TOTAL} continents\`, …)`, caption `${name(headline)} most` · `${name(newest.id)} since ${newest.firstYear}`.
- Rhythm: `parts = calendar ? [busiestMonthLabel, tie || …] : [copy(locale, 'Busiest year', 'Самый активный год'), tie || base]`, History `['Record month', …]`.
- Clock: `caption = [peak && row.hour === peak.hour ? \`${copy(locale, 'Busiest hour', 'Самый частый час')} · ${counts(row)}\` : counts(row), tail(row.flights)]`.
- Aircraft: Makers `value = shareText(reading.share); unit = reading.name`, Fleet `value = number(locale, reading.flights); unit = \`× ${reading.key}\``.

No module holds a sentence; tiles compute their own short values.

### Data

All inputs exist in the scope the sections already read (`OverviewScope`, `packages/shared/src/overview/figures.ts`):

| Input | Source, proof |
| --- | --- |
| Airlines ranked, unknown bucket | `scope.rankings.airlines: RankRow[]` (complete list, sorted by count then key), `scope.rankings.unknownAirlines: number` (`packages/shared/src/overview/rankings.ts`, `rankings()`; `unknownAirlines = rows.reduce((sum, row) => sum + (row.airline ? 0 : row.weight), 0)`) |
| Airports ranked, home | `scope.rankings.airports`, `scope.home: { iata, source } \| null` |
| Flights in scope | `scope.figures.flights` |
| Scoped | `!isEmptyFilter(scope.filter)` (`@kuuki/shared/overview/filter`) |
| Routes | `scope.routes.value: Routes` (`distinct`, `flights`, `repeatShare`, `top` (null unless the top count is at least 2)); ranked pairs `scope.rankings.routes` |
| Longest flight | `scope.records.value.longest: RecordRef` with `origin`, `destination`, `value` (km) |
| Continents | `scope.continents.value.rows: { id, flights, firstYear }[]` in `CONTINENT_IDS` order, `flown` |
| Rhythm | `scope.rhythm.value.years`, the section's `record` rows (every row of the pool at the peak) |
| Clock | `scope.clock.value.peakHour`, `.byHour`, `.earliestDeparture.depMinute` (`packages/shared/src/overview/clock.ts`) |
| Makers | `makerRows(scope.makers.value).rows: MakerRow[]` (`OV/sections/aircraft/model.ts`; known makers by flights, then `unknown`; `share` over all live rows including unknown) |
| Fleet | `scope.fleet.value.topTypes: { key, flights, … }[]` (`packages/shared/src/overview/fleet.ts`, `ranked.slice(0, 5)`) |

New file `OV/sections/headlines.ts` (no React, no hooks). Imports: `formatCount`, `formatNumber`, `formatDistanceKm`, `monthName`, `monthTitle`, `noBreak`, `type Locale` from `apps/next/src/lib/format.ts`; `forms`, `t` from `OV/copy.ts` (read only); `shareText`, `type MakerRow` from `OV/sections/aircraft/model.ts` (every share in a sentence goes through `shareText`; do not import `percent` from `OV/sections/rankings/display.tsx`, a `'use client'` module that imports the page store and `below.css`, which would pull React and CSS into this pure module and its node-environment test); `continentName` from `OV/sections/crossings/continents.ts`; `hhmm` from `OV/sections/clock/departure.ts`; `routeArrow` from `@kuuki/shared/overview/filter`; `places`, `directionText` from `OV/hero/entries.ts` and `cityNames` from `OV/labels.ts` (phase 1; both pure modules); types `RankRow` (`@kuuki/shared/overview/rankings`), `Continents` (`@kuuki/shared/overview/continents`), `OverviewPayload` (`@kuuki/shared/overview/model`), `MakerKey` (`@kuuki/data/aircraft-makers`); `type Sentence` and `sentenceText` from `OV/layout/sentence.ts`. Every import is a pure module (no `'use client'`, no hooks).

Signatures (every function returns `null` for a state the brief's table does not cover; `null` means "keep today's value, unit and caption"):

```ts
export function airlinesSentence(
  locale: Locale,
  input: { airlines: readonly RankRow[]; unknown: number; flights: number; scoped: boolean },
  name: (code: string) => string,
): Sentence | null
export function airportsSentence(
  locale: Locale,
  input: { airports: readonly RankRow[]; home: string | null },
  place: (iata: string) => Sentence,
): Sentence | null
export function routesSentence(
  locale: Locale,
  input: { distinct: number; flights: number; repeatShare: number; top: readonly RankRow[]; scoped: boolean },
  pair: (key: string) => Sentence,
): Sentence | null
export function recordsSentence(
  locale: Locale,
  input: { lead: { origin: string; destination: string; value: number } | null; flights: number; scoped: boolean },
  line: (origin: string, destination: string) => Sentence,
): Sentence | null
export function continentsSentence(
  locale: Locale,
  input: { rows: Continents['rows']; view: 'flights' | 'firsts'; scoped: boolean },
): Sentence | null
export function rhythmSentence(
  locale: Locale,
  input: {
    view: 'calendar' | 'timeline' | 'history'
    years: readonly number[]
    record: readonly { month: number; year: number; flights: number }[]
    scoped: boolean
  },
): Sentence | null
export function clockSentence(
  locale: Locale,
  input: {
    peak: { hour: number; flights: number } | null
    byHour: readonly { hour: number; flights: number }[]
    earliest: number | null
  },
): Sentence | null
export function makersSentence(
  locale: Locale,
  input: { rows: readonly MakerRow[]; scoped: boolean },
  name: (key: MakerKey) => string,
): Sentence | null
export function fleetSentence(
  locale: Locale,
  input: { types: readonly { key: string; flights: number }[] },
  name: (icao: string) => string,
): Sentence | null
```

plus `placeName`, `pairName`, `lineName` from P5.1.

Rules, in the order each function tests them (n = a count; `top` = first row):

- **airlinesSentence**: (1) `airlines.length === 0` and `flights > 0` → "none recorded" (R6a when `flights === 1`, R6 otherwise). (2) `flights === 1` → "one flight" (scoped variant under a filter). (3) `airlines.length === 1`: `unknown === 0` → "one airline" (R2, "Both" form R2b when the count is 2); `unknown > 0` → "the only airline on record" (R2u: "more than any other airline" would imply other airlines exist, and "All N flights" would be false). (4) `airlines[1]?.count === top.count`: exactly two tied → "tie"; three or more tied → `null`. (5) `unknown >= top.count` → "leads the airlines on record". (6) otherwise → "more than any other airline". Rule 6 is reached only when the leader is strictly ahead of every other airline (rule 4) and of the unknown bucket (rule 5): this is the brief's "more than any other" rule, equality included.
- **airportsSentence**: `top.count < 2` → `null` (a one-flight journal's two airports are trivially level). Two tied → "tie" in codes; three or more tied → `null`. `home === top.key` → "home". Otherwise "most visited".
- **routesSentence**: `distinct === 1` → "one route" (scoped variant). `top[0].count < 2` → "no repeats". `top[1]?.count === top[0].count` → "tie at the top" (scoped variant of the share). Otherwise "one route leads", with `top[0].count` of `flights`.
- **recordsSentence**: `lead === null` → `null`. `flights === 1 && !scoped` → "only flight so far". `scoped` → "longest in this selection" (D1s: under a filter the card's own Details still prints the "Whole journal" range, so "Your longest flight" for a shorter selected flight would contradict it). Otherwise "longest".
- **continentsSentence**, `view === 'flights'` (`flown` = rows with flights > 0): 0 → `null`; 7 → "all seven"; 6 → "one left"; 5 → "two left" (names of the unflown rows in `CONTINENT_IDS` order, joined as a list); 1 → "one continent"; 2 to 4: the rows tied at the highest flight count: one → "most often", two → "two most often", three or more → bare count. `view === 'firsts'`: rows with flights and a `firstYear`; none → `null`; the rows at the smallest `firstYear` (one → singular, several → plural with a list), scoped variants under a filter.
- **rhythmSentence**: `record` arrives sorted chronologically (P5.6 sorts it). Empty, or a peak of fewer than 2 flights with more than one row, → `null`; three or more rows → `null`. `calendar`: one row → "busiest month" (`years.length > 1`) or "busiest month of {year}" (`years.length === 1`, year = `years[0]`); two rows → the matching tie. `timeline`: one → "busiest year", two → "busiest years". `history`: one → "record month", two → "share the record"; under a filter (`scoped`) H7s / H8s, because the History caption already says "in this selection" there (DESIGN.md `:581`, "the hero caption says "in this selection"") and the sentence must not drop it.
- **clockSentence**: `peak === null` or `peak.flights < 2` → `null`. Hours at `peak.flights`: one → "most common hour", two → "most common hours", three or more → `null`. A second sentence "The earliest departure on record is …" follows when `earliest !== null`.
- **makersSentence**: known = rows without `unknown`. None → `null`. `known[0].key === 'other'` → `null`. `known[1]?.flights === known[0].flights`: a third equal row or `other` among the two → `null`; else "tie". Otherwise "built the aircraft on {share}" with `shareText(known[0].share)` (the share already includes unknown aircraft in its denominator: `makerRows` divides by every live row, unknown included, as the DESIGN.md Aircraft row (`:566`, "Maker shares keep every flight in the denominator") requires).
- **fleetSentence**: no types → `null`. Two tied at the top → "tie", three or more → `null`. Otherwise "most flown aircraft type".

Lists: EN `A and B`, `A, B and C`; RU `A и B`, `A, B и C`. Month names: EN `monthName` (already capitalised); RU `monthTitle` at the start of a sentence, `monthName` (lower case) after «и». Counts always go through `formatCount` (`forms.flights`, `forms.flightsOf`, `forms.routes`, `forms.visits` in `OV/copy.ts`) or `formatNumber`; distances through `formatDistanceKm` (keeps "14,535 km" on one line).

### Change

1. Create `OV/sections/headlines.ts` with the functions above and the copy below as inline `{ en, ru }` pairs passed to `t(…, locale)`, plus one local `CountForms` for "N each" where a count is needed (`{count} flight each` / `{count} flights each`; `{count} visit each` / `{count} visits each`). Russian tie lines use the invariant «Перелётов у каждой: N» / «Посещений у каждого: N» / «Перелётов в каждом: N» form from the brief, which needs no plural.
2. Do not add these strings to `OV/copy.ts` (ruling R5). The governing sentence is DESIGN.md `:714` (Voice): "Every string is written in RU and EN together with real plural forms (inline `{en, ru}` pairs or `locale-en` / `locale-ru` spans, plurals through the shared formatter)"; `CODING_STANDARDS.md` ("States and copy") only requires EN and RU with real plural forms and «вы». Pure modules of the same kind already hold inline pairs next to their rules: `OV/sections/aircraft/model.ts` (`makerBase`, through `t({ en, ru }, locale)`) and `OV/sections/crossings/continents.ts` (`NAMES`). Write every pair as `t({ en: …, ru: … }, locale)`.
3. Create `OV/sections/headlines.test.ts` (P5.2 Tests).

### Copy

`{flights}` = `formatCount(locale, n, forms.flights)`: EN "1 flight", "2 flights"; RU 1 «перелёт», 2 «перелёта», 5 «перелётов», 11 «перелётов», 21 «перелёт». `{visits}` = `forms.visits`: RU 1 «посещение», 2 «посещения», 5 «посещений», 11 «посещений», 21 «посещение». `{routes}` = `forms.routes`: RU 1 «маршрут», 2 «маршрута», 5 «маршрутов», 11 «маршрутов», 21 «маршрут». `{of flights}` = `forms.flightsOf` after «из»: RU 1 «перелёта», 2 «перелётов», 5 «перелётов», 11 «перелётов», 21 «перелёта». "Brief" = taken word for word from the brief's table (4.4); "Drafted" = written for this spec.

| # | Chapter, view, state | EN | RU | Source | Shown in |
| --- | --- | --- | --- | --- | --- |
| R1 | Rankings, Airlines, clear leader | {airline} carried you on {flights}, more than any other airline. | {airline} — ваша самая частая авиакомпания: {flights}. | Brief | card, sheet, tile description |
| R2 | … one airline, 3 or more flights | All {flights} were with {airline}. | Все {flights} — {airline}. | Brief | same |
| R2b | … one airline, 2 flights | Both flights were with {airline}. | Оба перелёта — {airline}. | Drafted | same |
| R2u | … one airline, other flights without one | {airline} is the only airline on record: {flights}. | {airline} — единственная указанная авиакомпания: {flights}. | Drafted (verification) | same |
| R3 | … one flight | Your one flight was with {airline}. | Единственный перелёт — {airline}. | Brief | same |
| R3s | … one flight, under a filter | The one flight in this selection was with {airline}. | Единственный перелёт в выборке — {airline}. | Drafted | card, sheet |
| R4 | … two tied | {a} and {b} are level: {n} flights each. (1: {n} flight each) | {a} и {b} наравне. Перелётов у каждой: {n}. | Brief | card, sheet, tile description |
| R5 | … unknown bucket at or above the leader | {airline} leads the airlines on record: {flights}. | {airline} — первая среди указанных авиакомпаний: {flights}. | Brief | same |
| R6 | … none recorded | No airline is recorded for these flights. | У этих перелётов не указана авиакомпания. | Brief | same |
| R6a | … none recorded, one flight | No airline is recorded for this flight. | У этого перелёта не указана авиакомпания. | Drafted (verification) | same |
| P1 | Rankings, Airports, leader | {place} is your most visited airport: {visits}. | {place} — ваш самый посещаемый аэропорт: {visits}. | Brief (RU rewritten: «самый частый аэропорт» is a calque of "most frequent") | card, sheet |
| P2 | … home airport | {place} is your home airport: {visits}. | {place} — ваш домашний аэропорт: {visits}. | Brief, reworded (verification): "is home" overstates a home inferred from departures; this is the wording today's caption uses ("your home airport" / «ваш домашний аэропорт») | card, sheet |
| P3 | … two tied (codes, mono) | {A} and {B} are level: {n} visits each. (1: {n} visit each) | {A} и {B} наравне. Посещений у каждого: {n}. | Brief | card, sheet |
| T1 | Routes, one route leads | {pair} is your most flown route: {n} of {of flights}. | {pair} — ваш самый частый маршрут: {n} из {of flights}. | Brief, reworded (verification): "keep going back to" names a destination, but the pair is undirected, and it overclaims at a top count of 2; the wording follows the brief's own "Rankings, Routes" row | card, sheet, tile description |
| T2 | … tie at the top | {routes}; {share} of your flights were on routes you flew more than once. | {routes}; {share} ваших перелётов — на повторяющихся маршрутах. | Brief, reworded (verification): `repeatShare` counts every flight of a route flown twice or more, the first one too, so "repeat one of them" / «по уже знакомым» is false for the first flight; RU follows today's caption «на повторяющихся маршрутах» | same |
| T2s | … tie at the top, under a filter | {routes}; {share} of flights in this selection were on routes flown more than once. | {routes}; {share} перелётов в выборке — на повторяющихся маршрутах. | Drafted | card, sheet |
| T3 | … no repeats | {routes}, none flown twice. | {routes}, ни один не повторялся. | Brief | card, sheet, tile description |
| T4 | … one route | One route so far: {pair}. | Пока один маршрут: {pair}. | Brief | same |
| T4s | … one route, under a filter | One route in this selection: {pair}. | В выборке один маршрут: {pair}. | Drafted | card, sheet |
| D1 | Records | Your longest flight is {line}: {km}. | Самый длинный перелёт — {line}: {km}. | Brief | card, sheet, tile description |
| D1s | … under a filter | The longest flight in this selection is {line}: {km}. | Самый длинный перелёт в выборке — {line}: {km}. | Drafted (verification) | card, sheet |
| D2 | … one flight, no filter | Your only flight so far: {line}, {km}. | Пока единственный перелёт — {line}, {km}. | Drafted | same |
| C1 | Continents, Flights, all seven | You have flights on all 7 continents. | Перелёты есть на всех 7 континентах. | Brief | card, sheet, tile description |
| C2 | … two left | 5 of 7 continents. Left: {x} and {y}. | 5 из 7 континентов. Остались: {x} и {y}. | Brief (list joined with "and", as every other list here) | same |
| C3 | … one left | 6 of 7 continents. Left: {x}. | 6 из 7 континентов. Осталась: {x}. | Brief | same |
| C4 | … 2 to 4, one most-flown | {n} of 7 continents, {x} most often. | {n} из 7 континентов, чаще всего — {x}. | Brief, reworded: "most often" says what is counted (flights touching the continent) and matches the RU «чаще всего» | same |
| C5 | … 2 to 4, two most-flown | {n} of 7 continents, {x} and {y} most often. | {n} из 7 континентов, чаще всего — {x} и {y}. | Drafted | same |
| C6 | … 2 to 4, three or more most-flown | {n} of 7 continents. | {n} из 7 континентов. | Drafted | same |
| C7 | … one continent | 1 of 7 continents: {x}. | 1 из 7 континентов: {x}. | Drafted | same |
| C8 | Continents, Firsts | Your first continent was {x}, in {year}. | Первый континент — {x}, {year} год. | Brief | card, sheet |
| C9 | … several in the first year | Your first continents were {list}, in {year}. | Первые континенты — {list}, {year} год. | Drafted | card, sheet |
| C10 | … under a filter | The first continent in this selection was {x}, in {year}. | Первый континент в выборке — {x}, {year} год. | Drafted | card, sheet |
| C11 | … several, under a filter | The first continents in this selection were {list}, in {year}. | Первые континенты в выборке — {list}, {year} год. | Drafted | card, sheet |
| H1 | Rhythm, Seasonality, several years | {Month} is your busiest month: {flights} across all years. | {Месяц} — самый активный месяц: {flights} за все годы. | Brief | card, sheet, tile description |
| H2 | … one year | {Month} was the busiest month of {year}: {flights}. | {Месяц} — самый активный месяц {year} года: {flights}. | Brief | same |
| H3 | … two tied, several years | {M1} and {M2} are your busiest months: {n} flights each. | {М1} и {м2} — самые активные месяцы. Перелётов в каждом: {n}. | Brief | same |
| H4 | … two tied, one year | {M1} and {M2} were the busiest months of {year}: {n} flights each. | {М1} и {м2} — самые активные месяцы {year} года. Перелётов в каждом: {n}. | Drafted | same |
| H5 | Rhythm, Years | {year} is your busiest year: {flights}. | {year} — самый активный год: {flights}. | Brief | card, sheet |
| H6 | … two tied | {y1} and {y2} are your busiest years: {n} flights each. | {y1} и {y2} — самые активные годы. Перелётов в каждом: {n}. | Drafted | card, sheet |
| H7 | Rhythm, History | {Month} {year} is your record month: {flights}. | {Месяц} {year} года — рекордный месяц: {flights}. | Drafted (see Decisions) | card |
| H8 | … two tied | {M1} {y1} and {M2} {y2} share the record: {n} flights each. | {М1} {y1} года и {м2} {y2} года делят рекорд. Перелётов в каждом: {n}. | Drafted | card |
| H7s | … History, under a filter | {Month} {year} is the record month in this selection: {flights}. | {Месяц} {year} года — рекордный месяц в выборке: {flights}. | Drafted (verification) | card |
| H8s | … two tied, under a filter | {M1} {y1} and {M2} {y2} share the record in this selection: {n} flights each. | {М1} {y1} года и {м2} {y2} года делят рекорд в выборке. Перелётов в каждом: {n}. | Drafted (verification) | card |
| K1 | Clock | {hour} is your most common departure hour. The earliest departure on record is {time}. | {hour} — самый частый час вылета. Самый ранний вылет — {time}. | Brief ("departure" added: "the earliest on record" alone does not say of what) | card, sheet, tile description |
| K2 | … no earliest record | {hour} is your most common departure hour. | {hour} — самый частый час вылета. | Brief (first sentence) | same |
| K3 | … two tied hours | {h1} and {h2} are your most common departure hours. (+ the earliest sentence when known) | {h1} и {h2} — самые частые часы вылета. (+ «Самый ранний вылет — {time}.») | Drafted | same |
| M1 | Aircraft, Makers | {maker} built the aircraft on {share} of your flights. | {share} ваших перелётов — на самолётах {maker}. | Brief (RU rewritten: «производитель самолёта на 55% перелётов» is a word-for-word calque) | card, sheet, tile description |
| M1s | … under a filter | {maker} built the aircraft on {share} of flights in this selection. | {share} перелётов в выборке — на самолётах {maker}. | Drafted | same |
| M2 | … two tied | {a} and {b} are level: {share} each. | {a} и {b} наравне: по {share}. | Brief | same |
| Y1 | Aircraft, Fleet | The {type} is your most flown aircraft type: {flights}. | {type} — ваш самый частый тип самолёта: {flights}. | Brief ("aircraft" added: "type" alone is vague) | card, sheet |
| Y2 | … two tied | The {a} and the {b} are your most flown aircraft types: {n} flights each. | {a} и {b} — самые частые типы самолётов. Перелётов у каждого: {n}. | Drafted | card, sheet |

Placeholders: `{airline}` = the `name` callback, which the section passes as `referenceLabels(locale, payload.refs).airline(code)` (name from `@kuuki/data/airlines`, or the code); `{place}` = `placeName` ("Istanbul (IST)", «Стамбул (IST)» with the code in mono, or the code alone in mono); `{A} {B}` = IATA codes in mono; `{pair}` = `pairName`; `{line}` = `lineName`; `{n}` = `formatNumber`; `{km}` = `formatDistanceKm`; `{share}` = `shareText(...)` ("38%"); `{x} {y} {list}` = `continentName(id, locale)`; `{hour}` = `hhmm(hour * 60)` ("07:00"); `{time}` = `hhmm(earliest)`; `{maker}` = the `name` callback, passed as `makerName(key, locale)` (`OV/sections/manufacturers/section.tsx`); `{type}` = the `name` callback, passed as the Aircraft section's `typeName` (`payload?.refs.aircraft[key]?.name ?? key`, "Airbus A320"). No sentence prints a day-month date (ruling R1 has nothing to order here); H7's EN "September 2019" is the same order `formatMonthYear('en', …)` prints.

Worked examples on `board.json` (recomputed for this verification from the fixture's rows: 69 counted flights, TK 24 then QR 12, no flight without an airline; IST 29 visits and 14 departures, the most departed, so IST is home; IST ↔ TBS 11 then DOH ↔ TBS 6; longest DOH → AKL 14,535 km; July 11 across 2014 to 2026; 2019 has 14 flights; the record dated month is September 2019 with 4; 07:00 holds 9 departures, alone; Airbus 38 of 69 = 55%; A320 27, then B738 16): R1 "Turkish Airlines carried you on 24 flights, more than any other airline." / «Turkish Airlines — ваша самая частая авиакомпания: 24 перелёта.»; P2 "Istanbul (IST) is your home airport: 29 visits." / «Стамбул (IST) — ваш домашний аэропорт: 29 посещений.»; T1 "Istanbul ↔ Tbilisi is your most flown route: 11 of 69 flights." / «Стамбул ↔ Тбилиси — ваш самый частый маршрут: 11 из 69 перелётов.»; D1 "Your longest flight is Doha → Auckland: 14,535 km." / «Самый длинный перелёт — Doha → Auckland: 14 535 км.»; H1 "July is your busiest month: 11 flights across all years."; H5 "2019 is your busiest year: 14 flights."; H7 "September 2019 is your record month: 4 flights." / «Сентябрь 2019 года — рекордный месяц: 4 перелёта.»; K1 "07:00 is your most common departure hour. The earliest departure on record is …" (the time is whatever `earliestDeparture` holds; assert it by pattern); M1 "Airbus built the aircraft on 55% of your flights." / «55% ваших перелётов — на самолётах Airbus.»; Y1 "The Airbus A320 is your most flown aircraft type: 27 flights." On `n1.json` (one awaiting TK flight TBS → IST, 1,349 km): R3 "Your one flight was with Turkish Airlines." / «Единственный перелёт — Turkish Airlines.»; D2 "Your only flight so far: Tbilisi → Istanbul, 1,349 km." / «Пока единственный перелёт — Тбилиси → Стамбул, 1 349 км.»

### Tests

New `OV/sections/headlines.test.ts` (Vitest, node environment). Every case asserts `sentenceText(result)` in EN and RU unless stated; inputs are literal objects, names come from a small map (`UA` → "United", `TK` → "Turkish Airlines", `QR` → "Qatar Airways").

Rankings, airlines (each rule has its regression case):

1. Clear leader `[{UA,6},{TK,4}]`, unknown 0, flights 10 → R1 with "6 flights" / «6 перелётов».
2. Tie `[{UA,6},{TK,6}]` → R4; the EN text does not contain "more than any other".
3. Three tied `[{UA,6},{TK,6},{QR,6}]` → `null`.
4. Unknown equal to the leader `[{UA,6},{TK,4}]`, unknown 6 → R5; not "more than any other" (the strictness rule).
5. Unknown above the leader, unknown 7 → R5.
6. Unknown just below, unknown 5 → R1.
7. One airline `[{UA,6}]`, unknown 0, flights 6 → R2 «Все 6 перелётов — United.»; count 21 → «Все 21 перелёт — United.» and "All 21 flights were with United."; count 2 → R2b.
8. One airline with unknown 2, flights 8 → R2u "United is the only airline on record: 6 flights." (neither R2, which would be false, nor R1, which implies other airlines).
9. One flight `[{UA,1}]`, flights 1 → R3; with `scoped: true` → R3s.
10. None `[]`, unknown 5, flights 5 → R6; `[]`, unknown 1, flights 1 → R6a.
11. Plurals in R1, RU: leader counts 2, 5, 11, 21 (runner-up one less) → «2 перелёта», «5 перелётов», «11 перелётов», «21 перелёт».

Rankings, airports: 12. Leader IST 9 vs TBS 7, home TBS → P1 "Istanbul (IST) is your most visited airport: 9 visits." / «Стамбул (IST) — ваш самый посещаемый аэропорт: 9 посещений.» 13. Home IST → P2 "Istanbul (IST) is your home airport: 9 visits." 14. Tie IST 9, TBS 9 → P3 "IST and TBS are level: 9 visits each."; the two codes are `{ code }` parts. 15. Top count 1 → `null`. 16. RU place without an alias (DOH) → "Doha (DOH)". 17. Visits plurals RU 1, 2, 5, 11, 21.

Routes: 18. `distinct: 1` → T4; scoped → T4s. 19. `top: [{IST-TBS,1},{DOH-TBS,1}]` → T3 with "14 routes" / «14 маршрутов»; 21 routes → «21 маршрут, ни один не повторялся.» 20. Top 4, second 2, flights 28 → T1 "Istanbul ↔ Tbilisi is your most flown route: 4 of 28 flights." / «… 4 из 28 перелётов.»; flights 21 → «из 21 перелёта». 21. Top 4, second 4, repeatShare 0.38 → T2 "14 routes; 38% of your flights were on routes you flew more than once."; scoped → T2s.

Records: 22. DOH → AKL 14535 → D1, EN text "Your longest flight is Doha → Auckland: 14,535 km." 23. flights 1, not scoped → D2; flights 1, scoped → D1s; flights 9, scoped → D1s "The longest flight in this selection is Doha → Auckland: 14,535 km." 24. `lead: null` → `null`.

Continents (rows built over `CONTINENT_IDS`): 25. seven flown → C1. 26. six, Antarctica unflown → C3 with «Осталась: Антарктида». 27. five, Oceania and Antarctica unflown → C2 "Left: Oceania and Antarctica." / «Остались: Океания и Антарктида.» (order regression). 28. three, Europe top → C4 "3 of 7 continents, Europe most often." 29. three, Europe and Asia tied top → C5. 30. four, three tied → C6. 31. one → C7. 32. Firsts, Europe 2019 alone → C8; Europe and Asia both 2019 → C9 «Первые континенты — Европа и Азия, 2019 год.»; scoped → C10 and C11; no dated rows → `null`.

Rhythm: 33. calendar, years [2019, 2025], record July 11 → H1. 34. calendar, years [2025], record July 3 → H2 «Июль — самый активный месяц 2025 года: 3 перелёта.» 35. calendar, two tied July and August 6 → H3 «Июль и август — …» (lower-case second month). 36. calendar, one year, two tied → H4. 37. three tied → `null`. 38. timeline 2023 alone 11 → H5; 2023 and 2024 tied → H6 (chronological). 39. history September 2019 4 → H7 "September 2019 is your record month: 4 flights." / «Сентябрь 2019 года — рекордный месяц: 4 перелёта.»; two tied → H8; `scoped: true` → H7s and H8s. 40. peak of one flight with two rows → `null`.

Clock: 41. peak 07 with 9, earliest 310 → K1 "07:00 is your most common departure hour. The earliest departure on record is 05:10." 42. earliest null → K2. 43. 07 and 18 tied at 9 → K3. 44. three tied → `null`. 45. peak flights 1 → `null`.

Aircraft: 46. Airbus 0.62 → M1 "Airbus built the aircraft on 62% of your flights." / «62% ваших перелётов — на самолётах Airbus.»; scoped → M1s. 47. Airbus and Boeing tied 0.4 → M2 «Airbus и Boeing наравне: по 40%.» 48. top known row `other` → `null`. 49. only `unknown` → `null`. 50. Fleet A320 9 → Y1 "The Airbus A320 is your most flown aircraft type: 9 flights."; tie → Y2; three tied → `null`.

Playwright: none here (P5.6).

### Contract

`docs/adr/0013-overview-journal-and-maps-client-decisions.md`, new bullet in "Overview narrator and copy" after the `copy.ts` bullet (P5.1 adds none; phase 1's bullet owns the city rule):

"**Sentence headlines** ([headlines.ts](../../apps/next/src/client/overview/sections/headlines.ts)) — one pure function per chapter and view turns the scope into a sentence, or into nothing, and nothing keeps the chapter's value, unit and caption. Rankings says "more than any other airline" only when the leader is strictly ahead of every other airline and of the flights with no airline; an unknown bucket as large as the leader gives "leads the airlines on record", and a single named airline beside unnamed flights is "the only airline on record". Ties name two; three or more fall back to the value, except Routes (a count and a share) and Continents (the count alone, or every continent first reached in the same year). A share, a "one flight", a first continent, the longest flight or the record month that a filter would make untrue says "in this selection". Places are named through the journal page's rule: `cityNames` ([labels.ts](../../apps/next/src/client/overview/labels.ts)) for one airport, `places` and `directionText` ([entries.ts](../../apps/next/src/client/overview/hero/entries.ts)) for a pair or a flight, so a line never mixes scripts and a flight's arrow is the entry rows' own; every IATA code is set in mono. The sentences live outside `copy.ts` as inline pairs, next to the rules that choose them, as `aircraft/model.ts` and `crossings/continents.ts` already do."

### Acceptance

- Every row of the copy table is produced by its function, in EN and RU, by at least one test above.
- "More than any other" is absent for a tie, for an unknown bucket equal to the leader and for one above it (tests 2, 4, 5).
- Russian plural forms pass for 1, 2, 5, 11 and 21 wherever a count is inflected (tests 7, 11, 17, 19, 20).

### Edge states

- No flights: no chapter renders. One flight: R3, D2, airports `null`; Routes, Continents, Rhythm, Clock and Aircraft are below their gates. About 5000 flights / aggregate: weights are summed into the counts already; "2,412 flights" and «2 412 перелётов» (Intl puts a no-break group separator in Russian, so a number never breaks). Zero-result filter and Ground: no chapters. Russian: see plural tests; city names fall back to Latin. Dark theme, reduced motion, 320px, 200%: no rendering here.

### Size and risk

M, medium. The copy is the hardest part of the phase (brief risk 6). Risk: a sentence claims more than the chart shows; every rule above is a set-membership or count comparison on the same rows the chart draws.

---

## P5.3 SlotText can roll its first value in

### Status

`apps/next/src/client/ui/slot-text.tsx`: the initial state is `columns: split(text, fromEnd).map((column) => ({ ...column, prev: null, n: 0, dir: 'up' }))`, and `data-roll={column.n ? column.dir : undefined}`, so a freshly mounted `SlotText` never animates. `slot-text.css` animates `.ui-slot-in[data-roll='up']` with `ui-slot-enter-up var(--dur-base) var(--ease-out) both` and turns animation off under `prefers-reduced-motion: reduce`.

After P5.4 the value line mounts on the first pick (the sentence was there before), so without this step the first pick would show the value still.

### Data

None.

### Change

1. `SlotTextProps` gains `enter?: boolean`.
2. Initial state: `n: enter ? 1 : 0` for every column (`dir: 'up'`, `prev: null` as today). Nothing else changes: later value changes advance as before.

### Copy

None.

### Tests

New `apps/next/src/client/ui/slot-text.test.tsx` (`// @vitest-environment jsdom`):

1. `render(<SlotText value="24" />)`: no `.ui-slot-in` has `data-roll`.
2. `render(<SlotText value="24" enter />)`: every `.ui-slot-in` has `data-roll="up"`; there is no `.ui-slot-out`.
3. Rerender case 2 with `value="25"`: the changed column rolls (`data-roll` present, one `.ui-slot-out`), the unchanged one keeps its node.

### Contract

DESIGN.md `:363` on 2026-12-02 ("This amends the rule that Overview text swaps instantly …"), see P5.8 item 5.

### Acceptance

- Tests 1 to 3 pass; existing users of `SlotText` (no `enter`) render exactly as before.

### Edge states

Reduced motion: the CSS rule removes the animation, so the value appears still. Ruling R6: the roll-in is the existing pick roll (opacity and transform, `--dur-base`, `--ease-out`, already approved for every pick by DESIGN.md `:363`); it adds no new motion to a repeated key press, because a keyboard user stepping with the figure button already sees a roll on every step today, and the roll-in replaces the first of those. Other states: not applicable.

### Size and risk

S, low.

---

## P5.4 ChapterCard: the sentence, the head band and the narrator slot

### Status

`OV/layout/chapter-card.tsx` (A1, C5 and S8 built; O1 will add `lazy` to the two `Disclosure`s):

- `hero: { value: string; unit?: string; caption: ReactNode; only?: …; mono?: boolean; text?: boolean }`.
- The top band renders `<div className="ov3-card-figure">…</div>` then, for a ready card, `<div className="ov3-card-hero"><div className="ov3-card-value" …><span className="ov3-card-value-text">{hero.text || (span === 'full' && chart.layout === 'content') ? hero.value : <SlotText key={epoch} value={hero.value} />}</span>…</div><div className="ov3-card-caption">{hero.caption}</div>{hero.only ? … : null}</div>`, then the status node `<div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{rollValue && state === 'ready' ? (<>{hero.value}{hero.unit ? \` ${hero.unit}\` : ''}. {hero.caption}</>) : null}</div>`.
- Blank: `span === 'sheet' && empty ? <CardEmpty {...empty} /> : <div className="ov3-card-hero" aria-hidden="true" />`. Loading: `<div className="ov3-card-hero"><Skeleton height="100%" label={label} /></div>`.
- No narrator: it is rendered outside the card (P5.5).

`OV/layout/chapter-card.css` (A1 end state): `.ov3-card-hero { position: relative; min-width: 0; min-block-size: var(--hero-block); }`; `.ov3-card[data-span='full'] { --hero-block: max(calc(var(--figure-h, 160px) + var(--space-4)), calc(var(--space-3) + var(--hero-line) + var(--hero-caption))); }`; `.ov3-card[data-span='full'] .ov3-card-hero { flex: 1; padding-top: 8px; }`; `.ov3-card[data-wide] .ov3-card-hero { grid-area: hero; margin-bottom: 16px; padding-top: 0; }`; `.ov3-card[data-span='sheet'] .ov3-card-empty { min-block-size: calc(var(--hero-block) + 228px); }`; sheet chart `margin-top: var(--space-3)`.

### Data

`hero.sentence` (new prop, a `Sentence` from P5.1/P5.2). The chapter id from `ChapterIdContext` (P5.5). No store value.

### Change

`OV/layout/chapter-card.tsx`:

1. Import `useContext`, `Narrator` from `../narrator/narrator`, `ChapterIdContext` from `./chapter-context`, `sentenceText` and `type Sentence` from `./sentence`.
2. `hero` type gains `sentence?: Sentence | null`.
3. `const chapter = useContext(ChapterIdContext)`; `const sentence = state === 'ready' && hero.sentence?.length ? hero.sentence : null`.
4. Wrap the hero in a new `<div className="ov3-card-head">` in every branch except `CardEmpty` (which keeps its place in the sheet). Inside the head:
   - loading: today's hero skeleton;
   - blank (not `CardEmpty`): today's `aria-hidden` hero;
   - ready with `sentence`: `<div className="ov3-card-hero"><p className="ov3-card-sentence">{sentence.map((part, index) => typeof part === 'string' ? part : <span key={index} className="ov3-card-sentence-code">{part.code}</span>)}</p></div>`. No value, unit, caption or "Only …" is rendered;
   - ready without `sentence`: today's hero, with `<SlotText key={epoch} value={hero.value} enter={rollValue} />` (P5.3). The epoch logic is unchanged: `hero.value` keeps being passed by the sections at rest, so the first pick keeps the epoch and the newly mounted `SlotText` rolls in.
   - after the hero, unless blank: `<div className="ov3-card-narrator">{loading ? <Skeleton height={24} label={label} /> : state === 'ready' && chapter ? <Narrator slot={chapter} /> : null}</div>`.
5. Status node: `{rollValue && state === 'ready' ? (sentence ? sentenceText(sentence) : <>…today…</>) : null}`. A return to the headline after a pick (S8 toggle, Escape, the figure button wrapping round) is announced as the sentence.
6. The "Only …" focus effect and the Escape handler are unchanged.

`OV/layout/chapter-card.css`:

7. New rules:
   ```css
   .ov3-card-head {
     display: flex;
     flex-direction: column;
     min-width: 0;
   }
   .ov3-card-sentence {
     margin: 0;
     color: var(--text);
     font-weight: 600;
     letter-spacing: -0.01em;
     text-wrap: balance;
     overflow-wrap: anywhere;
   }
   .ov3-card-sentence-code {
     font-family: var(--font-mono);
   }
   .ov3-card[data-span='sheet'] .ov3-card-sentence {
     font-size: 1.25rem;
     line-height: 1.625rem;
   }
   .ov3-card[data-span='full'] .ov3-card-sentence {
     font-size: 1.5rem;
     line-height: 2rem;
   }
   .ov3-card-narrator {
     min-width: 0;
     font-size: 0.9375rem;
     line-height: 1.5rem;
   }
   .ov3-card-narrator .narrator {
     margin: 0;
     max-width: 60ch;
     font-weight: 400;
     color: var(--text-muted);
   }
   .ov3-card[data-span='sheet'] .ov3-card-narrator {
     margin-top: var(--space-2);
     min-block-size: 3rem;
     min-block-size: 2lh;
   }
   .ov3-card[data-span='full'] .ov3-card-narrator {
     margin-top: var(--space-3);
   }
   .ov3-card[data-span='full'] .ov3-card-narrator:empty {
     display: none;
   }
   .ov3-card-narrator > .ui-skeleton {
     inline-size: min(360px, 80%);
   }
   ```
   No rule on `.ov3-card-sentence` or `.ov3-card-narrator` sets a px block size, `line-clamp`, `overflow: hidden` or `text-overflow`: both wrap freely.
8. Full span: `--hero-block` becomes `calc(var(--space-3) + var(--hero-line) + var(--hero-caption))` (136px at the default size). The figure height moves out of the hero's minimum because `.ov3-card[data-span='full'] .ov3-card-top { min-block-size: calc(var(--figure-h, 160px) + 32px); }` already holds the row open, and the narrator now sits in the column beside the figure instead of below it.
9. Move `flex: 1` from `.ov3-card[data-span='full'] .ov3-card-hero` to a new `.ov3-card[data-span='full'] .ov3-card-head { flex: 1; }` (keep `padding-top: 8px` on the hero).
10. Wide: move `grid-area: hero; margin-bottom: 16px;` from `.ov3-card[data-wide] .ov3-card-hero` to a new `.ov3-card[data-wide] .ov3-card-head { grid-area: hero; margin-bottom: var(--space-4); }`; the hero keeps `padding-top: 0`.
11. Sheet empty state: `min-block-size: calc(var(--hero-block) + 228px)` becomes `min-block-size: calc(var(--hero-block) + var(--space-2) + 3rem + var(--space-3) + 216px)`, so an empty slide still covers hero, narrator and chart bands.
12. Nothing changes for `.ov3-card-value`, `.ov3-card-caption`, `.ov3-card-unit`, `.ov3-card-only` or the content-layout rules: the picked reading keeps today's line limits.

Geometry at the default text size after this item: sheet, chart top 168px below the hero top (100 hero + 8 + 48 narrator + 12), was 112; full card, narrator 12px under a 136px hero, beside the figure; wide card, unchanged 112px hero, narrator inside the same grid area.

### Copy

None of its own. The narrator skeleton uses the existing `t(S.loading, locale)` label.

### Tests

`OV/layout/chapter-card.test.tsx` (it mocks `useOverview` as `{ locale: 'en' }`; add `vi.mock('../narrator/narrator', () => ({ Narrator: ({ slot }: { slot: string }) => <p className="narrator">{\`line for ${slot}\`}</p> }))`):

1. Ready with `hero.sentence: ['United carried you on 6 flights, more than any other airline.']`: `.ov3-card-sentence` has that text; `.ov3-card-value`, `.ov3-card-caption` and any "Only" button are absent, even when `hero.only` is passed.
2. A `{ code: 'IST\u00a0↔\u00a0TBS' }` part renders inside `.ov3-card-sentence-code`.
3. Rerender from a sentence to `sentence: null` with `rollValue` true: `.ov3-card-value .ui-slot-in[data-roll="up"]` exists (the value rolls in). With `rollValue` false (a filter change): no `data-roll`.
4. Status node: after rerendering back to a sentence with `rollValue` true, `getByRole('status')` has the sentence text with ordinary spaces; with `rollValue` false it is empty (regression for "silent on a filter change").
5. Narrator slot: inside `ChapterIdContext.Provider value="routes"`, a ready card has `.ov3-card-head > .ov3-card-hero + .ov3-card-narrator` with "line for routes", and the narrator precedes `.ov3-card-chart` (`compareDocumentPosition`). Without the provider there is no `.narrator`. Loading: `.ov3-card-narrator` holds a skeleton. Empty in the sheet: no `.ov3-card-narrator`.
6. Existing tests stay green unchanged (they pass no `sentence`).

`OV/layout/chapter-card-css.test.ts` (A1's file), new cases with the same `subject()` helper:

7. `subject('sentence')` and `subject('narrator')` rules declare no block size in px, no `line-clamp` / `-webkit-line-clamp`, no `overflow: hidden`, no `text-overflow`.
8. The sheet `.ov3-card-narrator` rule declares `min-block-size` in `rem` or `lh` (two lines reserved).
9. The three existing A1 cases still pass (the hero and top rules keep their invariants).

Playwright: none written by the implementer (ruling R9). Cases PW1 to PW3 in "Playwright cases (written in the final pass)" at the end cover this item.

### Contract

`DESIGN.md` `:570`, `:571`–`:577`, `:581`, `:363`, `:276` (line numbers on 2026-12-02) and ADR 0013 `:79` (P5.8 items 1 to 6).

### Acceptance

- A ready card with a sentence shows only the sentence in its hero; a pick shows value, unit, caption and "Only …" exactly as before (`.ov3-card-value` computed styles unchanged), and the digits roll in unless reduced motion is on.
- In the sheet two narrator lines are reserved in loading and ready states, and the chart tops of two neighbouring slides at rest are equal (PW2, final pass).
- `chapter-card-css.test.ts` proves no clamp, no ellipsis and no px height on the sentence and narrator.

### Edge states

- No flights, zero-result filter, Ground: no chapter cards.
- One flight: Rankings and Records cards, each with a sentence and a narrator line (the generic fallback triggers fire whenever a chapter's gate is ready).
- About 5000 flights / aggregate: unchanged layout; numbers grow wider, sentences wrap.
- Chapter emptied by a filter (`state="empty"`): EmptyState as today, no sentence, no narrator; the sheet's empty box covers the narrator band.
- Loading: one skeleton line in the narrator band at both spans. On desktop, a ready line of two or three lines makes the card up to 48px taller than its skeleton (accepted: the line is unknown until data lands, and desktop chapters normally mount drawn after the 250ms hold).
- Dark theme: `--text` and `--text-muted` are themed tokens.
- Reduced motion: the value appears without the roll (P5.3); sentence and narrator never animate.
- Russian: longer sentences, up to four lines at 320px in the sheet (the band grows by 26px; the neighbours do not move).
- 320px and 200% text: the sentence and the narrator wrap without limit; `overflow-wrap: anywhere` breaks a long code or name rather than overflowing; the bands are minimums in rem and lines, so they grow.

### Size and risk

M, medium. It is the geometry every chapter shares. Risk: the full-span `--hero-block` change shortens the loading skeleton from 176px to 136px; the top row's own minimum keeps the row height, so nothing below moves.

---

## P5.5 The narrator moves into the card

### Status

- `OV/layout/section-frame.tsx`: prop `narrator: ReactNode`, rendered after the body: `{narrator ? <div className="ov3-section-narrator">{narrator}</div> : null}`; the body is `<div className="ov3-section-body"><ChapterContext.Provider value={FULL_CARD}>{children}</ChapterContext.Provider></div>`.
- `OV/page/overview-page.tsx` (`frame`): `narrator={scope ? <Narrator slot={id} /> : null}`; `import { Narrator } from '../narrator/narrator'` has no other use in the file today (wave 2 and phase 1 edit this file; re-check).
- `OV/mobile/section-sheet.tsx`, per slide: `<ChapterContext.Provider value={id === openId ? SHEET_ACTIVE : SHEET_IDLE}><Section span="sheet" />{scope ? <Narrator slot={id} /> : null}</ChapterContext.Provider>`.
- `OV/layout/layout.css`: `.ov3-section-narrator { margin-top: 24px; padding-inline: 24px; }`, `.ov3-section-narrator:empty { display: none; }`, `.ov3-section-narrator .narrator { margin: 0; max-width: 60ch; font-size: 0.9375rem; line-height: 1.5rem; font-weight: 400; color: var(--text-muted); }`.
- `OV/mobile/mobile.css`: `.ov3-section-sheet .narrator { max-width: 60ch; color: var(--text-muted); font-size: 0.9375rem; line-height: 1.5rem; }`.
- `OV/layout/chapter-context.ts`: `export type ChapterContext = { span: 'sheet' | 'full'; active: boolean }` with the constants `FULL_CARD`, `SHEET_ACTIVE`, `SHEET_IDLE`.

### Data

The section id each frame and slide already has (`id: SectionId`). `NarratorSlot` (`OV/narrator/triggers.ts`) is `SectionId | 'globe' | 'hero' | 'heroSmall' | 'firstRun' | 'zero'`, so a `SectionId` is a valid slot.

### Change

1. `OV/layout/chapter-context.ts`: add `import type { SectionId } from '@kuuki/shared/overview/prefs'` and `export const ChapterIdContext = createContext<SectionId | null>(null)`. A string value keeps O1's `memo` on chapters effective (a JSX node in context would change identity every render).
2. `OV/layout/section-frame.tsx`: delete the `narrator` prop and its `<div className="ov3-section-narrator">`; wrap the children: `<ChapterIdContext.Provider value={id}><ChapterContext.Provider value={FULL_CARD}>{children}</ChapterContext.Provider></ChapterIdContext.Provider>`.
3. `OV/page/overview-page.tsx`: delete `narrator={scope ? <Narrator slot={id} /> : null}` from `frame`, and the `Narrator` import if nothing else in the file uses it.
4. `OV/mobile/section-sheet.tsx`: replace the slide's children with `<ChapterIdContext.Provider value={id}><ChapterContext.Provider value={id === openId ? SHEET_ACTIVE : SHEET_IDLE}><Section span="sheet" /></ChapterContext.Provider></ChapterIdContext.Provider>`; delete the `Narrator` import. `scope` is still read for nothing else in this component after the change: drop it from the `useOverview()` destructuring if unused.
5. `OV/layout/layout.css`: delete the three `.ov3-section-narrator` rules. `OV/mobile/mobile.css`: delete `.ov3-section-sheet .narrator`. The card's own rules (P5.4) replace them with the same type and colour.
6. `OV/page/page.css` `.ov3-page .narrator` stays (it still styles the page-level narrator lines).
7. `OV/narrator/corpus.ts`: two lines point at a place on the page that the move changes ("below" is now the chart under the narrator in the card, "above" is now the sentence). Rewrite them so they hold wherever the line sits:
   - `aircraft:sample`, variant 1: EN "The fleet below is a sample. …" becomes "The fleet on record is a sample. The rest flew on something, presumably." RU «Ниже — выборка. …» becomes «Учтённый флот — лишь выборка. Остальные, предположительно, тоже летели на чём-то.»
   - `rankings:airline-spread`, variant 3: EN "… The list above keeps the receipts." becomes "Carriers tried: {airlines}. The ranking keeps the receipts." RU «… Список выше всё помнит.» becomes «Перевозчиков испробовано: {airlines}. Рейтинг всё помнит.» Keep the placeholder name exactly as the current line spells it.
   Every other corpus line was checked again on 2026-12-02 for "above", "below", "here", "this card", «выше», «ниже», «здесь»: the words occur, but none points at a place in a chapter card, so they stay. `crossings:arctic-circle` variant 3 "The line is invisible from above." / «С высоты линия не видна.» means from the air; `aircraft:sample` variant 3 "Nobody here is guessing." / «Гадать здесь не принято.» means in the journal; `rankings:airport-leader` ("A leading airport here is …", «Здесь вас видели …») is skipped in its chapter by change 8; `firstRun` «… здесь заведут досье …» is a page-level slot.
8. `OV/narrator/triggers.ts` and `OV/narrator/pick.ts`: six chapter triggers state the same fact the new sentence states, and would print it twice, one line apart (on the board, `rankings:airport-leader` under "Istanbul (IST) is your home airport…" and `clock:unique-peak` under "07:00 is your most common departure hour…"). Add `restates?: true` to the `Trigger` type and set it on `rankings:airline-leader`, `rankings:airport-leader`, `routes:top-repeat`, `records:longest-distance`, `clock:unique-peak` and `rhythm:pooled-month`. `pickLine` skips a trigger with `restates` when the slot is a `SectionId` (the page-level slots never set it). The corpus entries stay, so the lines are not lost for a later reuse; the next trigger in priority order fills the slot, and the generic fallback triggers still guarantee a line.

### Copy

The two corpus rewrites in change 7 (EN and RU). No other string changes.

### Tests

1. `OV/mobile/section-sheet.test.tsx`: change the registry mock so `Section` renders `<span data-chapter={useContext(ChapterIdContext) ?? ''} />`. `vi.mock` factories are hoisted above the imports, so the factory must load both inside itself: `const { useContext } = await import('react'); const { ChapterIdContext } = await import('../layout/chapter-context');` in an `async` factory. Opening `routes` gives the visible slide a `[data-chapter="routes"]` and its neighbour `[data-chapter="rankings"]`. Remove the now unused `vi.mock('../narrator/narrator', …)` only if lint flags it (it is harmless).
2. `OV/page/overview-page.test.tsx` (desktop render, board): the existing test "keeps the Rankings narrator on the view that is showing" still passes unchanged; append a new case asserting that `.narrator` inside `[data-section="rankings"]` is inside `.ov3-card-head` and that `.ov3-section-narrator` does not exist anywhere. Fails on today's code.
3. Same file, mobile render with the Rankings sheet open: the open slide has exactly one `.narrator`, inside `.ov3-card-narrator`.
4. `OV/narrator/triggers.test.ts` (exists): on the board fixture, for each of the six slots with a `restates` trigger (Rankings in both views, Routes, Records, Clock, Rhythm), the picked line is not one of that trigger's corpus variants, and is not `null`. Fails on today's code for at least Rankings Airports and Clock.
5. `OV/narrator/corpus.test.ts` (exists; add to its `describe('corpus lint', …)` block): no EN line matches `/\b(above|below)\b/i` except the phrase "from above" (so `crossings:arctic-circle` variant 3 stays legal), and no RU line matches `/(^|[^\p{L}])(выше|ниже)(?![\p{L}])/iu` (the `u` flag and `\p{L}` because `\b` does not see Cyrillic letters; «высоты» does not match). Fails on today's `aircraft:sample` variant 1 and `rankings:airline-spread` variant 3 (regression for change 7).

Playwright: none written by the implementer (R9); PW1 covers the DOM order.

### Contract

`DESIGN.md` `:276`, `:577`, `:623`, `:714` (line numbers on 2026-12-02), `GLOSSARY.md:318` and an ADR 0013 bullet (P5.8 items 1, 4, 9, 10, 11, 13).

### Acceptance

- The narrator line of each chapter is a descendant of its `.ov3-card` and comes directly after the hero, at both spans; no narrator renders after Details.
- Rankings' narrator still follows the view on screen (C6 test still green).

### Edge states

Ground scope, first run, zero result: no chapters, so no chapter narrator (unchanged). The page-level `hero`, `globe`, `firstRun` and `zero` slots are untouched. A slot whose triggers all fail returns `null`: the desktop band collapses, the sheet band keeps its two lines.

### Size and risk

S, low. Risk: a stale `narrator` prop passed by another branch of `overview-page.tsx`; typecheck catches it.

---

## P5.6 Chapters pass their sentences

### Status

Wave 2 is editing every `OV/sections/*/section.tsx` while this is written; the quotes in P5.2 Status are the repair end state as read on 2026-12-02 (C5, D3, N5, S8 applied). Each section calls `useReading(keys, headline)` and passes `rollValue={r.picked}` and `onClear={r.clear}` to `ChapterCard`.

### Data

Per P5.2's table. Variables already in scope in each section: Rankings `scope`, `payload`, `category`, `scoped`, `name`, `r`; Routes `scope`, `data`, `rows`, `filter`, `r` (add `payload` to its `useOverview()` destructuring); Records `scope`, `payload`, `lead`, `filtered`, `r`; Continents `rows`, `view`, `scoped`, `data`, `r`; Rhythm `view`, `data`, `record`, `r`; Clock `data`, `peak`, `earliest`, `reading`, `r`; Aircraft `view`, `made`, `fleet`, `scoped`, `typeName`, `makerName`, `r`.

### Change

Each section adds `sentence` to its `hero` prop and changes nothing else. The value, unit, caption and `only` it computes today stay as they are, because they show on a pick and keep the roll's epoch.

1. `OV/sections/rankings/section.tsx`:
   ```ts
   sentence: !r.isHeadline
     ? null
     : category === 'airlines'
       ? airlinesSentence(locale, { airlines: scope.rankings.airlines, unknown: scope.rankings.unknownAirlines, flights: scope.figures.flights, scoped }, (code) => name('airlines', code))
       : airportsSentence(locale, { airports: scope.rankings.airports, home: scope.home?.iata ?? null }, (iata) => placeName(locale, payload.refs, iata)),
   ```
2. `OV/sections/routes/section.tsx`: add `payload` to the `useOverview()` destructuring and import `isEmptyFilter` from `@kuuki/shared/overview/filter` (the section imports only `routeArrow` from it today). Derive `scoped` as the Rhythm section does (`rhythm/section.tsx:174`): `const scoped = !!scope && !isEmptyFilter(scope.filter)` (the applied filter of the scope, not the `filter` value the section also destructures). `sentence: data && payload && r.isHeadline ? routesSentence(locale, { distinct: data.distinct, flights: data.flights, repeatShare: data.repeatShare, top: rows.slice(0, 2), scoped }, (key) => pairName(locale, payload.refs, key)) : null` (spread into the existing `hero={{ ...hero, only: … }}`). `pairName` takes a non-optional `refs` (P5.1).
3. `OV/sections/records/section.tsx`: first add `|| !scope` to the early-return guard `if (state !== 'ready' || !data || !payload)`, because TypeScript does not narrow `scope` through the derived `state` and nothing after that guard reads `scope` today (the guard's outcome does not change: `state` is `'loading'` whenever `scope` is null). Then `sentence: r.isHeadline ? recordsSentence(locale, { lead, flights: scope.figures.flights, scoped: filtered }, (origin, destination) => lineName(locale, payload.refs, origin, destination)) : null`.
4. `OV/sections/crossings/section.tsx`: `hero={{ value, unit, caption, only: null, sentence: data && r.isHeadline ? continentsSentence(locale, { rows, view, scoped }) : null }}`.
5. `OV/sections/rhythm/section.tsx`: `sentence: data && r.isHeadline ? rhythmSentence(locale, { view, years: data.years, record: record.toSorted((a, b) => (a.key < b.key ? -1 : 1)), scoped }) : null`. Keys sort chronologically inside each view (`m01`…`m12`, `y2019`…, `YYYY-MM`).
6. `OV/sections/clock/section.tsx`: `sentence: data && r.isHeadline && reading === 'busiest' ? clockSentence(locale, { peak, byHour: data.byHour, earliest: earliest?.depMinute ?? null }) : null`.
7. `OV/sections/aircraft/section.tsx`: `sentence: !r.isHeadline ? null : view === 'makers' ? (made ? makersSentence(locale, { rows: made.rows, scoped }, (key) => makerName(key, locale)) : null) : fleet ? fleetSentence(locale, { types: fleet.topTypes }, typeName) : null`.

Timeline, Fleet and Manufacturers are not chapters of their own (their `Section`s are embedded); they get no sentence.

### Copy

As P5.2. No other string changes.

### Tests

Rule for every existing section test: an assertion that reads `.ov3-card-value*`, `.ov3-card-unit` or `.ov3-card-caption` before any pick, or after a return to the headline, now reads `.ov3-card-sentence` (or asserts that the value is absent); assertions after a pick stay as they are. Files: `OV/sections/{rankings,routes,records,crossings,rhythm,clock,aircraft}/section.test.tsx`. Fixture facts below come from `packages/shared/src/overview/__fixtures__/board.json` (69 counted flights) and `n1.json`.

New or changed cases, each failing on today's code:

1. Rankings (board): at rest `.ov3-card-sentence` is "Turkish Airlines carried you on 24 flights, more than any other airline." and `.ov3-card-value` is absent; `row('Qatar Airways')` shows the value "Qatar Airways" and the caption `/^2nd airline · 12 flights · 17% of your flights$/` (C5, unchanged) and an "Only QR" button; Escape on "Only QR" returns the sentence (S8 test updated). `view('Airports')` → "Istanbul (IST) is your home airport: 29 visits." (IST is the most departed airport on the board and there is no home override); RU render → «Стамбул (IST) — ваш домашний аэропорт: 29 посещений.» `n1.json` → "Your one flight was with Turkish Airlines." The C5 test "the headline is the name as plain text…" moves its resting assertions to a picked row (the name is the picked value now).
2. Routes (board): at rest "Istanbul\u00a0↔ Tbilisi is your most flown route: 11 of 69 flights." (T1; assert with the escape); clicking the second row shows value "6" and "Only …"; clicking it again shows the sentence (S8 test 2 now expects the sentence, not the route count).
3. Records (board): "Your longest flight is Doha\u00a0→ Auckland: 14,535\u00a0km."; `pick('DOH ↔ NRT')` shows value "8,207" and caption "2nd longest · DOH ↔ NRT · 3 flights" (N6, unchanged). `n1.json` → "Your only flight so far: Tbilisi\u00a0→ Istanbul, 1,349\u00a0km."
4. Continents (board): at rest the sentence matches `/^(You have flights on all 7 continents\.|\d of 7 continents[.,:])/`; after switching to Firsts it matches `/^Your first continents? (was|were) /`; under `{ period: { years: [2025] } }` the Firsts sentence starts "The first continent".
5. Rhythm: full span (History default on the board) "September 2019 is your record month: 4 flights."; Escape after a pick returns it (the S8 test "returns to September 2019" now reads the sentence); sheet span "July is your busiest month: 11 flights across all years."; the Years view "2019 is your busiest year: 14 flights."; RU sheet «Июль — самый активный месяц: 11 перелётов за все годы.»
6. Clock (board): at rest `/^07:00 is your most common departure hour\. The earliest departure on record is \d\d:\d\d\.$/`; picking the 08:00 column shows the value "08:00"; the figure button steps to "earliest" and shows the value, not the sentence.
7. Aircraft (board): Makers "Airbus built the aircraft on 55% of your flights." / RU «55% ваших перелётов — на самолётах Airbus.»; Fleet "The Airbus A320 is your most flown aircraft type: 27 flights."; under a filter the Makers sentence ends "of flights in this selection." Records under a filter (any `{ airlines: ['TK'] }`): the sentence starts "The longest flight in this selection is " (D1s).
8. Aggregate: render Rankings and Records with `packages/shared/src/overview/__fixtures__/n5001.json` (aggregate mode): a sentence renders and nothing throws.

Playwright: none written by the implementer (ruling R9). Cases PW4 to PW8 in "Playwright cases (written in the final pass)" cover this item.

### Contract

`DESIGN.md` `:560`–`:566` (the chapter table on 2026-12-02) row by row (P5.8 item 3).

### Acceptance

- Every chapter at rest shows its sentence in EN and RU on the board fixture (cases 1 to 7), and a pick shows value, unit and caption with the roll and "Only …" (cases 1, 2, 6; Playwright).
- A state the table does not cover (for example a three-way tie) keeps today's value, unit and caption (P5.2 tests; one section case: Rankings with three airlines tied, built by editing board rows, shows the leader's name as the value).
- Nothing truncates at 320px or 200% text (PW7, final pass).

### Edge states

One flight: Rankings R3, Records D2; Airports view keeps today's value. 5000 per-flight rows: the sentence functions read the top two to five rows only. Aggregate: case 8. Zero-result filter and Ground: no chapters. Under a filter: R3s, T2s, T4s, D1s, C10, C11, H7s, H8s, M1s. Reduced motion, dark, Russian, 320px, 200%: PW4 to PW8 at the end.

### Size and risk

M, medium. Seven files that wave 2 is editing now; build after wave 2 and O1 land. Risk: many existing assertions read the resting value; the rule above converts them mechanically.

---

## P5.7 Tiles describe themselves with the sentence

### Status

`OV/mobile/section-tile.tsx`: the button has `aria-label={title}` and `aria-describedby={preview}`, where `preview` is the id of `<span id={preview} className="ov3-tile-preview">{children}</span>`, so a tile's description is all of its visible text. The seven `OV/sections/*/tile.tsx` render `.ov3-cookie` with `.ov3-cookie-value`, `.ov3-cookie-label` (`.ov3-cookie-full` / `.ov3-cookie-half`) and `.ov3-cookie-detail`; Clock wraps `.ov3-cookie` in a plain `<div>` and adds a `CoverageNote` after it; Aircraft adds `.ov3-sample` (the "Share of all … with an unknown maker" line) as the last child of its `.ov3-cookie-text`, inside `.ov3-cookie`. The figure is `aria-hidden` (`OV/iso/iso-figure.tsx`, `<svg … aria-hidden="true">`). No test asserts a tile description.

### Data

The same functions as P5.6 with each tile's default view: Rankings Airlines, Routes, Records, Continents Flights, Rhythm Seasonality (the sheet has no History), Clock, Aircraft Makers. Inputs the tiles already read: `scope`, `payload` (Rankings, Records; add `payload` to the Routes tile's `useOverview()` destructuring, which today reads only `scope` and `locale`, and guard on it as P5.6 item 2 does), `scoped = !isEmptyFilter(scope.filter)` (import `isEmptyFilter` from `@kuuki/shared/overview/filter` in the Rankings, Routes, Records, Continents and Rhythm tiles; the Aircraft tile already imports it for `makerBase`; the Clock function takes no `scoped`), `monthTotals(data)` (Rhythm, `OV/sections/rhythm/marks.ts`), `departures(scope)` and `scope.clock.value.byHour` (Clock), `makerRows` (Aircraft).

### Change

In each of the seven `tile.tsx`:

1. Compute `const sentence = …Sentence(…)` after the existing early returns (no hooks after it). The Routes (`if (!data)`), Records (`if (!lead)`), Continents (`if (!data)`) and Rhythm (`if (!data)`) tiles' early returns do not narrow `scope` for TypeScript; add `!scope ||` to each of those guards (no behaviour change: `data` and `lead` are null whenever `scope` is). Rankings, Clock and Aircraft already return on `!scope`. Rhythm tile builds `record` from `monthTotals(data)`: the months whose total equals the maximum, as `{ month, year: 0, flights }`, in month order.
2. Add `aria-hidden={sentence ? true : undefined}` to the tile's `.ov3-cookie-value`, every `.ov3-cookie-label` and `.ov3-cookie-detail` element. Coverage lines (`CoverageNote`, `.ov3-sample`) and phase 3's mark reason stay readable.
3. Append `{sentence ? <span className="sr-only">{sentenceText(sentence)}</span> : null}` as the last child of the tile's `.ov3-cookie` element, with one exception: on the Aircraft tile the coverage line `<p className="ov3-sample">{base}</p>` sits inside `.ov3-cookie` (in `.ov3-cookie-text`, after the detail), so the span goes inside `.ov3-cookie-text` directly before `{base ? <p className="ov3-sample">…</p> : null}`; at the end of `.ov3-cookie` it would read the coverage before the sentence. On the Clock tile, whose root is a plain `<div>` holding `.ov3-cookie` then `CoverageNote`, the last-child position places the sentence before the coverage line. Either way the description reads sentence, then coverage. `.ov3-cookie` and `.ov3-cookie-text` have no structural selectors (`:first-child`, `:last-child`, `:nth-child`) in `sections/cookie.css` or `mobile/mobile.css`, so the extra span changes no style. Phase 3's mark reason has its own id and comes last in `aria-describedby`, after the preview.
4. `OV/mobile/section-tile.tsx` (ruling R2: prefer no `aria-label` on a control with visible text): replace `aria-label={title}` with `aria-labelledby={name}`, where `const name = useId()` and `<span id={name} className="ov3-tile-title">{title}</span>`. The accessible name stays "Rankings" and is now taken from the visible title itself. `aria-describedby` keeps phase 3's order (`preview`, then the mark reason); `preview` now yields the sentence plus coverage, because a description skips `aria-hidden` descendants. A tile without a sentence keeps today's description.
5. No CSS change: `.sr-only` (`apps/next/src/app/styles.css`) is absolutely positioned and clipped, so nothing in the tile moves.

### Copy

The sentences of P5.2 rows R1–R6 (with R2u and R6a), T1–T4, D1–D2 (with D1s), C1–C7, H1–H4, K1–K3, M1–M2 (scoped variants where they apply). No visible string changes.

### Tests

1. `OV/page/overview-page.test.tsx`, mobile render on board (EN): `await screen.findByRole('button', { name: 'Rankings' })` has accessible description "Turkish Airlines carried you on 24 flights, more than any other airline."; the Records tile "Your longest flight is Doha → Auckland: 14,535 km." (ordinary spaces); the Rankings tile still shows the visible text "Turkish Airlines" and "Most flown · 24 flights" (unchanged look). RU render: the Rankings tile description «Turkish Airlines — ваша самая частая авиакомпания: 24 перелёта.»
2. `OV/sections/rankings/tile.test.tsx` (exists): with the board, `.ov3-cookie-value` has `aria-hidden="true"` and an `.sr-only` holds the sentence; with three tied airlines (edited rows) neither is present.
3. `OV/sections/clock/tile.test.tsx` (exists): the coverage line is not `aria-hidden`.
4. `OV/mobile/section-tile.test.tsx` (created by phase 3; if it is missing, create it with phase 3's stub `drag` prop `{ ref: () => {}, onPointerDown: () => {}, onClickCapture: () => {}, active: false }` and a `useOverview` mock returning `{ locale: 'en' }`): the button's accessible name is exactly its visible title and the button has no `aria-label` attribute (ruling R2); phase 3's case "name "Routes", description "14 routes New route"" still passes unchanged (preview, then reason).
5. Same mobile render as test 1: the Aircraft tile's accessible description matches `/^Airbus built the aircraft on 55% of your flights\.\s*Share of all 69 flights, 5 with an unknown maker$/` (sentence before the coverage line; the board has 5 flights without an aircraft). Fails if the span is appended at the end of `.ov3-cookie`.

Playwright: none written by the implementer (ruling R9). Case PW9 in "Playwright cases (written in the final pass)" covers this item.

### Contract

`DESIGN.md` `:556` on 2026-12-02, the tile name and description sentence (P5.8 item 2). `GLOSSARY.md` new term (item 12).

### Acceptance

- Every tile whose chapter has a sentence is described by it; its visible value, labels, detail and size are unchanged.
- On every tile the description reads the sentence first, then any coverage line, then any New-mark reason (test 5 for Aircraft, test 4 for the reason).
- A tile's name is its visible title, through `aria-labelledby`, with no `aria-label`.
- A tile without a sentence keeps today's description.

### Edge states

One flight: the Rankings tile describes R3, Records D2. Aggregate: same functions. Zero-result filter, first run, Ground: no tiles. Russian: RU sentences. Dark, reduced motion, 320px, 200%: nothing visible changes.

### Size and risk

S, low. Seven small edits in files wave 2 is editing now; phase 3 adds its mark to three of them.

---

## P5.8 Contract text

### Status

`DESIGN.md`, `GLOSSARY.md` and ADR 0013 describe a numeric hero, a narrator at the section foot and a tile described by its preview. The repairs' contract edits (A1, C5, S8, D3, T9, C6) are queued for the contract agent and may or may not be in the file when this phase is built; each replacement below says which text to replace in either case. Line numbers are those of 2026-12-02; locate by the quoted text.

### Data

None.

### Change

`DESIGN.md`:

1. `:276`: replace "The narrator line stays at the card foot." with "The narrator line sits directly under the chapter's sentence headline, in the sheet and the desktop card; tiles have no narrator."
2. `:556`: replace "A tile's accessible name is its title and its visible preview ("14,535 km · Longest · DOH → AKL") is its description." (or phase 3's wording of it) with "A tile's accessible name is its visible title (no `aria-label`) and its description is the chapter's sentence headline, then a coverage line when one shows, then the reason of a "New" mark when one shows; the tile's short value and labels stay visible and unchanged. A chapter state with no sentence keeps the visible preview ("14,535 km · Longest · DOH → AKL") as the description." Keep phase 3's appended sentence that follows it ("On a news day the Routes (a new route), Records (a new longest flight) and Continents (a new continent) tiles carry a New mark at their foot, and its reason ends the description; no other chapter is marked."): replace only the first sentence.
3. Chapter table:
   - `:560` Rankings (C5's wording is already in the file on 2026-12-02): replace "the hero is the leader's name, with its flights and share in the caption (a tie names the other; a sole airline or airport says so instead of showing a 100% share)" with "at rest the hero is a sentence ("Turkish Airlines carried you on 24 flights, more than any other airline."; "more than any other" only when the leader is strictly ahead of every other airline and of the flights without one; a tie of two, one airline, one flight, an unknown bucket as large as the leader and no recorded airline each have their own sentence; Airports names the most visited airport or home by city and code); a pick reads the picked name with its rank, flights and share in the caption". The later sentence "the hero names the picked airline, with its rank, count and share in the caption, and the centre reads the picked airline's count and share." is already right; leave it.
   - `:561` Routes: replace "The hero is distinct routes with the repeat share and the top route (two or more flights); a picked route reads its flights and share." with "At rest the hero is a sentence: the leading route by city and its flights ("Istanbul ↔ Tbilisi is your most flown route: 11 of 69 flights."), the route count and repeat share when the top is tied, the count alone when no route repeats, the one route when there is one; a picked route reads its flights and share."
   - `:562` Records: replace "The hero is the longest flight in km;" with "At rest the hero is a sentence naming the longest flight by city and its distance ("Your longest flight is Doha → Auckland: 14,535 km."; "The longest flight in this selection …" under a filter); a pick reads a route's km;".
   - `:563` Continents: replace "The hero is "N of 7 continents";" with "At rest the hero is a sentence: under Flights "N of 7 continents" with the one or two continents left or the most-flown ("You have flights on all 7 continents." when complete), under Firsts the first continent and its year; a pick reads a continent's flights and first year;".
   - `:564` Rhythm (the row names the views "Calendar" and "Over time"; use those names): after "Over time: one column per year, starting at the busiest year (the latest of a tie)." add "At rest the hero is a sentence: under Calendar the busiest month with its flights across all years, or of the one year in scope; under Over time the busiest year; on the record-month reading the record dated month ("in this selection" under a filter); a tie of two names both." Then replace the following "A tied headline names the other month or year, or counts them when there are several." with "A picked reading's caption names a tied month or year, or counts them when there are several."
   - `:565` Clock: after "Alarm-clock figure showing the picked time, the busiest departure hour at rest; its button steps busiest hour, earliest departure, then latest departure." add "At rest the hero is a sentence: the most common departure hour and the earliest departure on record ("07:00 is your most common departure hour. The earliest departure on record is 05:10.")."
   - `:566` Aircraft: after "A dense Makers / Fleet control (default Makers). Fleet shares use flights with an aircraft and carry a "Based on N of M flights with an aircraft" line." add "At rest the hero is a sentence: under Makers the leading maker and its share of all flights, unknown included ("Airbus built the aircraft on 55% of your flights."), under Fleet the most flown aircraft type and its flights." Replace the obsolete "At rest the Makers caption leads with the most-flown type ("Most-flown type: A320 ×27" / «Самый частый тип: A320 ×27»), so the concrete answer is visible before the toggle." with "A pick on Makers reads the maker's share; the Fleet sentence gives the most flown type before the toggle."
4. `:570`: replace "draw the same bands, in this order, each in a fixed box (the span comes from `ChapterContext`), so a swipe puts two chapters side by side with their stages aligned." with "draw the same bands, in this order, each in a reserved box (the span comes from `ChapterContext`); the hero and narrator bands are minimum heights in line units, so at the default text size a swipe puts two chapters side by side with their stages aligned, and a longer sentence grows its band instead of being cut."
5. `:363`: replace "This amends the rule that Overview text swaps instantly: the first value, a swipe, a filter change and a reset to the headline still render without a roll." (or S8's "… and an automatic return to the headline …") with "This amends the rule that Overview text swaps instantly. At rest the hero is the sentence headline; the first pick rolls the value in, character by character, and later picks roll from value to value; the first render, a swipe, a filter change and any return to the headline swap without a roll."
6. Band table `:571`–`:577` (hero row `:575`, chart stage `:576`, Details `:577`):
   - Hero row, sheet cell: replace its whole text (A1's or today's) with "At rest a sentence headline, 20/26 600 −0.01em `--text`, balanced, wrapping without a line cap. On a pick: value 40/44 600 −0.03em tabular, unit 22/28 500 `--text-muted`, caption 15/24 `--text-muted` with two reserved lines (a text headline such as a Rankings name sets 28/44 as plain text and ends in an ellipsis when it cannot fit). The band is a minimum height in lines, 100px at the default text size (4px, one 44px value line, 4px, two 24px caption lines); a longer sentence grows it."
   - Hero row, desktop cell: replace with "At rest a sentence 24/32 600. On a pick: value 48/52, caption of three lines (56/60 and two lines on a wide card), sized the same way. Minimum 136px beside the figure, 112px on a wide card."
   - New row after Hero: "| Narrator | The chapter's narrator line after 8px: 15/24 400 `--text-muted`, max 60ch, with two lines reserved (48px at the default size) even when no line qualifies, so neighbouring slides keep their charts aligned. | The same line after 12px, in the column beside the figure; no reserved space when no line qualifies; on a wide card it shares the hero's grid area. |"
   - Chart stage row, sheet cell: "216px after a 16px gap" (or A1's "after a 12px gap") becomes "216px, 12px after the narrator band".
   - `:577` Details, desktop cell: replace "the narrator stays outside." with "the narrator sits above it, under the hero."
7. `:581`: replace "their headline uses normal text that can wrap; other chapters and all mobile sheets retain the fixed bands above." with "their picked headline uses normal text that can wrap; other chapters and all mobile sheets keep the bands above. Every chapter's resting sentence wraps freely in every layout."
8. `:585` (the factual-captions sentence): append "The sentence headline is factual: it names the leader and its number, never jokes, and states only what the chapter's chart shows."
9. `:591` (Pick model): replace "The hero and the figure follow it, and a pick never filters." with "The hero and the figure follow it, and a pick never filters; while the reading is the headline the hero shows the chapter's sentence." In the same paragraph replace "(the value rolls and the card's status node reads it)" with "(the sentence returns without motion and the card's status node reads it)", since a return to the headline now shows the sentence, not a rolling value.
10. `:623`: replace "One deterministic, dry, sarcastic, data-backed EN/RU line at most per ready section foot" with "One deterministic, dry, sarcastic, data-backed EN/RU line at most per ready chapter, directly under its sentence headline". Phase 1 edits other sentences of this line; apply both.
11. `:714`: replace "it appears in ready section feet, threshold placeholders and dedicated empty/filter/globe slots" with "it appears under ready chapters' sentence headlines, in threshold placeholders and in dedicated empty/filter/globe slots". Phase 1 edits the same line for the `hero` slot; apply both.

`GLOSSARY.md`:

12. After the "Narrator" entry (`:318`) add:
    "### Sentence headline

    The sentence a chapter shows in its hero while the reading is the headline, such as "Turkish Airlines carried you on 24 flights, more than any other airline." A pick replaces it with the picked reading's value, unit and caption; returning to the headline brings it back. It states only what the chapter's own data proves. On a phone tile it is the tile's accessible description, while the tile keeps its short value."
13. "Narrator" entry: append "In a chapter it sits directly under the sentence headline."

ADR 0013 (`docs/adr/0013-overview-journal-and-maps-client-decisions.md`):

14. `:79` `ChapterCard` bullet: replace "every band (figure stage, hero, chart stage, details) has a fixed box, so swiping lines two chapters up and loading, empty and ready never move what is below." (and A1's appended "The hero's box is fixed in line units …" sentence if present) with "every band (figure stage, hero, narrator, chart stage, details) has a reserved box: the hero and the narrator are minimum heights in line units, so at the default text size swiping lines two chapters up and loading, empty and ready never move what is below, and a longer sentence or narrator line grows its band instead of being cut. The sheet reserves two narrator lines even when no line qualifies; the desktop card collapses the band." After "renders its first value still." append "At rest the hero shows the sentence headline; the value mounts on the first pick with `SlotText enter`, so it rolls in, and any return to the headline swaps the sentence back without motion. The narrator reaches the card through `ChapterIdContext`, a string, so memoised chapters do not re-render."
15. `:136` (`crossings:continent-majority`): replace "no name, the hero prints it" with "no name: the sentence or the chart names it"; replace "sits below the line facts because the hero already prints that year" with "sits below the line facts because the Firsts view already prints that year".
16. The new bullet of P5.2 (P5.1 adds none), and one for P5.5: "A chapter narrator trigger marked `restates` is skipped in its chapter slot, because the sentence headline already states that fact."

### Copy

The example sentences quoted in items 3 and 12 are the EN strings of P5.2 R1, T1, D1, D1s, C1, K1, M1 as corrected in this verification; the descriptive sentences added in items 1 to 16 are English contract prose with no RU pair (DESIGN.md, GLOSSARY and the ADRs are English only).

### Tests

Prose only (`CODING_STANDARDS.md`, "Prose only"): every claim checked against the built code and tests; links resolve.

### Acceptance

- Each item above is applied once; DESIGN.md no longer says the narrator is at a section or card foot, nor that the hero is a number at rest.

### Edge states

Not applicable.

### Size and risk

S, low. Risk: collisions with the queued repair contract edits and phases 1 and 3 on the same lines; each item names both texts.

---

## Shared files

| File | Also edited by | Order that avoids rework |
| --- | --- | --- |
| `OV/layout/chapter-card.tsx`, `chapter-card.css`, `chapter-card.test.tsx`, `chapter-card-css.test.ts` | A1, C5, S8 (done); O1 (`lazy` on the two Disclosures); phase 7 (not built) | After O1. P5.4 touches the top band only; O1 touches Details. |
| `OV/layout/chapter-context.ts`, `section-frame.tsx`, `layout.css` | Phase 3 (a "New" mark in the card header of `section-frame.tsx`); T7 / T9 (done) | After phase 3; P5.5 edits the body and foot, phase 3 the header. |
| `OV/mobile/section-sheet.tsx`, `section-sheet.test.tsx`, `mobile.css` | O1 (`useOverviewFilter()` in `SheetFilterRow`; the test's context mock) | After O1. |
| `OV/page/overview-page.tsx`, `overview-page.test.tsx` | Wave 2 (q-hero-page), O1, O2, phases 1, 2 and 3 | Last of all; P5.5 removes one prop and maybe one import; P5.7 adds tests. |
| `OV/sections/*/section.tsx`, `section.test.tsx` (seven chapters) | Wave 2 (q-rankings, q-routes-records, q-rhythm-clock, q-crossings-aircraft), O1, phase 3 (marks on Routes, Records, Continents headers) | After wave 2 and O1 land; one `sentence` field per file. |
| `OV/sections/*/tile.tsx`, `tile.test.tsx` | Wave 2, phase 3 (marks on the Routes, Records and Continents tiles) | After phase 3; the sentence span is the last child of `.ov3-cookie`, and the reason comes last. |
| `OV/hero/entries.ts` (read only: `places`, `directionText`), `OV/labels.ts` (read only: `cityNames`) | Phase 1 (creates `entries.ts`, adds `cityNames`) | After phase 1; P5.1 imports the three and edits neither file. |
| `OV/narrator/corpus.ts`, `triggers.ts`, `pick.ts`, `triggers.test.ts` | Phase 1 (the `hero` slot and its lines); O1 (`memo` on `Narrator`) | After phase 1; P5.5 changes two corpus lines and adds `restates` to six chapter triggers. |
| `OV/mobile/section-tile.tsx`, `section-tile.test.tsx` | Phase 3 (the `mark` prop, `.ov3-tile-mark`; the reason comes last in `aria-describedby`; creates the test file) | After phase 3; P5.7 swaps `aria-label` for `aria-labelledby`, keeps phase 3's order and adds its test 4 to the file. |
| `apps/next/src/client/ui/slot-text.tsx` | none | Any time. |
| `DESIGN.md`, `GLOSSARY.md`, ADR 0013 | Repair contract agent; phases 1, 2, 3, 4 | After the repair contract pass and phases 1 to 4; P5.8 names both texts for every collision. |
| `apps/next/tests/overview-adapt.test.ts` | A1 Playwright (not written on 2026-12-02; the file does not exist) | Final pass only (R9): if A1's case exists by then, its sheet chart offset changes from 112px to 168px (PW3). |

`OV/copy.ts` is deliberately not edited.

---

## Decisions taken

1. **Rankings has no Routes view (D3).** The brief's row "Rankings, Routes: Moscow → Istanbul is your most flown route" has nowhere to render; it is dropped. Routes' own chapter carries the route sentences.
2. **Route pairs are undirected.** `routeKey` sorts the two codes and C8 settled "↔" for a pair, so the Routes chapter writes "Istanbul ↔ Tbilisi" (alphabetical by code), not the brief's "Moscow → Istanbul". A directed flight (Records, the earliest departure) keeps "→".
3. **History's sentence is the record month, not the busiest year.** The brief groups "Years and History"; the History headline reading is the record dated month (`busiest` in `rhythm/section.tsx`) and the stamper prints that month, so a year sentence would disagree with the figure. Drafted H7/H8.
4. **The sentence shows whenever the reading is the headline** (`r.isHeadline`), including after S8's toggle or Escape and after a pick of the headline mark itself; `picked` cannot tell those apart (S8's `clear` sets `picked: true`).
5. **The first pick rolls the value in** through a new `SlotText enter` prop (P5.3), so the brief's "with the existing roll" holds; a return to the sentence is instant, like every automatic swap.
6. **Ties of three or more keep today's value**, as the brief's "a state not in this table keeps today's value" implies; exceptions where the sentence names no entry (Routes T2, Continents C6) or a list is natural (Continents Firsts C9).
7. **"More than any other" excludes an unknown bucket equal to the leader**, not only a larger one: the brief's rule says "strictly ahead … of the unknown bucket", which wins over the row label "more flights without an airline than with the leader".
8. **One airline plus unknown flights** reads R2u (changed in verification, see 28), not R2: "All 6 flights were with United" would be false, and R1's "more than any other airline" would imply others.
9. **Scoped wording only where a sentence would become false under a filter** (shares, "one flight", "one route so far", "first continent"); elsewhere "your" stays, as the phase 1 lead line names the selection.
10. **Airports at a top count of 1** (a one-flight journal) keep today's value: "TBS and IST are level: 1 visit each" says nothing.
11. **Picked captions keep today's line clamp.** The brief's "nothing truncates" applies to the sentence and the narrator; the picked value and caption stay "exactly as now", and keeping their fixed lines is what stops the chart moving under the finger on a pick.
12. **Full-span `--hero-block` drops the figure-height term**; `.ov3-card-top` already holds the row at the figure's height, and the freed space beside the figure holds the narrator.
13. **The narrator reaches the card through a string context** (`ChapterIdContext`), not a ReactNode prop or context, so O1's `memo` keeps working.
14. **Tile description via `aria-hidden` on the short values plus an `.sr-only` sentence**, inside the existing described preview, rather than a second id: the description also keeps coverage lines and phase 3's reason without the tile knowing about them.
15. **Airport codes are mono wherever they print, including inside parentheses** (changed in verification): DESIGN.md `:617` says mono is for routes, codes, times and ticks, so `placeName` returns the code as a `{ code }` part ("Istanbul (`IST`)").
16. **"Left:" lists follow `CONTINENT_IDS` order** (Oceania before Antarctica), the order of the chart's unflown rows; the brief's example lists them the other way round.
17. **City names come from phase 1** (changed twice in verification; settled by `interfaces.md` conflict 3): `cityNames` in `OV/labels.ts` for single places (`placeName`), `places` in `OV/hero/entries.ts` for pairs and flights (`pairName`, `lineName`), and `directionText` for one flight's direction; one implementation for the journal page and the sentences, none in `headlines.ts`.
18. **Sentence copy lives in `OV/sections/headlines.ts` as inline `t({ en, ru }, locale)` pairs** (reasoning changed in verification, ruling R5): DESIGN.md `:714` allows inline pairs beside the code that uses them, and the pure modules `aircraft/model.ts` and `crossings/continents.ts` already do this; the sentences are templates bound to their rule, not shared labels, so `OV/copy.ts` stays for shared labels.
19. **Sheet reserves two narrator lines always; desktop collapses an empty band.** The brief asks for alignment only on a swipe.
20. **Desktop loading shows one narrator skeleton line.** Most ready chapters have a line (the generic fallback triggers fire whenever a gate is ready), so the common case does not move when data lands.
21. **Sentence type `text-wrap: balance`, letter-spacing −0.01em**, matching the brief's lead treatment and the section title; sizes 20/26 (sheet) and 24/32 (full and wide cards) as the brief says.
22. **Clock times stay in the sans face**, as the clock hero value is today, although DESIGN.md `:617` lists times among mono uses; changing that is not this phase. (Kept; flagged under Verification, still open.)
23. **Fleet names the type by its catalogue name** ("The Airbus A320"), falling back to the ICAO code, because a bare "B738" in a sentence reads as a code.
24. **Makers sentence is withheld when the top known maker is "Other"**: "Other built the aircraft …" is not a sentence.
25. **Seasonality's one-year form says "was"** even for the current year, as in the brief.
26. **Clock needs at least two flights at the peak hour** for a sentence; at one flight every timed hour ties.
27. **Rhythm ties are listed chronologically** (months January to December, years and dated months ascending), whichever the code picked as the headline.
28. **One airline plus flights without one reads R2u** (added in verification, replaces the R1 of decision 8): "United is the only airline on record: 6 flights." R1's "more than any other airline" implies other airlines exist.
29. **No recorded airline on a one-flight journal reads R6a** (added in verification): the plural R6 would print "none of your 1 flights".
30. **Records, History under a filter have scoped forms D1s, H7s and H8s** (added in verification): "your longest flight" and "your record month" are false in a selection, the same test as decision 9.
31. **Narrator triggers that restate the sentence are skipped in their chapter** (added in verification, P5.5 change 8): with the sentence directly above, `rankings:airport-leader` and `clock:unique-peak` would repeat it word for word in meaning on the board.
32. **Two narrator lines that point at a place are rewritten** (added in verification, P5.5 change 7): "the fleet below" and "the list above" are wrong once the line sits between the sentence and the chart.
33. **Tiles are named by their visible title through `aria-labelledby`** (added in verification, ruling R2), not `aria-label`.
34. **A tile's description is the sentence, then coverage, then phase 3's reason** (changed again; settled by `interfaces.md` conflict 7): phase 3 builds `aria-describedby` preview-first; the brief: "the description is the sentence headline plus the mark's reason".
35. **Shares print through `shareText`** (`aircraft/model.ts`, pure), not `display.tsx`'s `percent` (a `'use client'` module with store and CSS imports), so `headlines.ts` stays pure and testable in the node environment.
36. **Several sentences were reworded in verification** (P5.2 copy table): "your home airport", "your most flown route", "most often", "earliest departure on record", "most flown aircraft type", and the RU forms that name «ваш» where the EN says "your".
37. **A Continents Firsts sentence may name a continent the figure does not light** (kept): the figure lights the headline continent; on a tie C9 names both. Open question under Verification.

---

## Not in this phase

- The shelf, the spread and paging (phase 7, not built); details open by default in a spread; arrow keys between chapters.
- "New" marks and their reasons (phase 3); this phase only orders the sentence before the reason.
- Any change to the picked value, unit, caption, "Only …", the figures, the charts, Details or the tiles' visible content and size.
- New narrator lines (brief 6.2: "New narrator lines for arrivals or years"); the C6 view-following stays as built. P5.5 only rewords two lines that name a place on the page and marks six triggers `restates`.
- Tile values that are names (brief 6.2).
- "New" marks for a changed leader (brief 6.2).
- A Russian city-name catalogue (brief 6.2, risk 2).
- Year arrows and year lines (phase 8), the journal page and lead (phase 1), the ending (phase 2), the arc (phase 4), Replay changes (phase 9).
- Sentences for Timeline, Fleet or Manufacturers as separate chapters (they are embedded views).
- Any server, payload, prefs, page-context or D1 change.

---

## Playwright cases (written in the final pass)

Ruling R9: implementers of P5.1 to P5.8 write Vitest only. The final pass writes these cases in a new `apps/next/tests/overview-headlines.test.ts`.

Fixture for every case: the eight-flight account that `account()` in `apps/next/tests/airport-models.test.ts` seeds (IST → JFK five times with TK in March 2024, IST → TBS and TBS → IST with TK in March 2024, TBS → JFK with BA in April 2023), without its saved filter. Reuse that helper; do not copy rows. Today it always saves the filter `{ period: { years: [2024] }, airlines: ['TK'], months: [3] }` after seeding, so export it with that step made optional (a parameter whose default keeps `airport-models.test.ts` unchanged). That account has no departure times and no aircraft, so Clock and Aircraft are gated out of it; Rankings, Routes, Records, Continents and Rhythm render. Language switch: Settings, `getByRole('radio', { name: 'Русский', exact: true })`, as `navigation.test.ts` does. Dark theme: the theme toggle as `theme-toggle.test.ts` uses it. Spaces are compared after replacing `\u00a0` with a space.

- **PW1 (P5.4, P5.5) DOM order.** Viewport 1440×900. Steps: open Overview, wait for the chapters to be ready. Expected: in every `[data-section]` card, `.ov3-card-sentence` is visible and `.ov3-card-value` is absent; `.ov3-card-head > .ov3-card-hero + .ov3-card-narrator`; the narrator precedes `.ov3-card-chart`; no `.ov3-section-narrator` exists.
- **PW2 (P5.4) sheet alignment.** Viewport 390×844. Steps: tap the Routes tile; measure the open slide's `.ov3-card-narrator` height and `.ov3-card-chart` top relative to the slide; press Next (or swipe). Expected: the narrator band is at least 48px tall; the new slide's chart top equals the previous slide's (±1px).
- **PW3 (P5.4) A1 offset.** Only if A1's `overview-adapt.test.ts` exists by the final pass: its case "in the sheet the chart top is 112px below the hero top" expects 168px. Otherwise add it to PW2: chart top − hero top = 168px ±1 at the default text size.
- **PW4 (P5.3, P5.6) pick rolls in.** Viewport 1440×900, `reducedMotion: 'no-preference'`. Steps: on Routes at rest, click the second row; press Escape. Expected: after the click `.ov3-card-value .ui-slot-in[data-roll]` exists and an "Only …" button shows; after Escape the sentence is back and focus stays inside the card.
- **PW5 (P5.3) reduced motion.** As PW4 with `reducedMotion: 'reduce'`. Expected: after the pick, the computed `animation-name` of `.ui-slot-in` is `none`.
- **PW6 (P5.6) Russian.** Viewport 1440×900. Steps: switch to Russian, open Overview. Expected: every `.ov3-card-sentence` ends with "."; inside one route name both cities are Cyrillic or both Latin (IST, TBS and JFK: the RU aliases cover IST and TBS, so a route with JFK prints both catalogue names).
- **PW7 (P5.4, P5.6) no truncation.** Viewports 320×640 (phone sheet, each tile opened in turn) and 1024×768, each with `html { font-size: 200% }` added by script, in EN and RU. Expected: for every `.ov3-card-sentence` and `.narrator`, `scrollWidth <= clientWidth` and `scrollHeight <= clientHeight + 1`; computed `-webkit-line-clamp` is `none` and `text-overflow` is `clip`; sentence bottom ≤ narrator top ≤ narrator bottom ≤ chart top.
- **PW8 (P5.4) dark theme.** Viewport 1440×900. Steps: switch to dark. Expected: `.ov3-card-sentence` colour equals the computed `--text` and `.narrator` equals `--text-muted`.
- **PW9 (P5.7) tiles.** Viewport 390×844. Steps: read each tile button's accessible name and description; open its sheet and read `.ov3-card-sentence`; record every tile's bounding box, then remove `.ov3-tile .sr-only` by script and record them again. Expected: the name is the tile's visible title; the description starts with the sheet's sentence text, followed by any coverage line and then any mark reason; the boxes are identical before and after the removal.

---

## Verification

Date: 2026-12-02. Verified against `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` (read only) and the synthetic fixtures `board.json`, `n1.json` and `n5001.json`. About 140 claims tested.

Corrections:

- Board facts recomputed: home is IST (most departed, no override), not "most visited only"; P2 applies, not P1.
- Routes top is IST ↔ TBS 11 of 69; T1 copy rewritten ("is your most flown route").
- City names: phase 1's rule, never a copy (superseded by the settlement below: `cityNames` in `OV/labels.ts` for single places, `places` and `directionText` in `OV/hero/entries.ts` for pairs and flights).
- `placeName` keeps the code mono inside parentheses (DESIGN.md `:617`).
- Shares use pure `shareText` (`aircraft/model.ts`), not `percent` from the `'use client'` `display.tsx`.
- New rules R2u, R6a, D1s, H7s, H8s for states whose sentence would have been false.
- `rhythmSentence` gains `scoped`; the Rhythm section passes its existing `scoped`.
- Routes section has no `payload` and no `isEmptyFilter` import today; P5.6 adds both and derives `scoped` from `scope.filter`.
- Clock K1 says "earliest departure on record"; Fleet Y1 says "most flown aircraft type".
- DESIGN.md line numbers were one too high almost everywhere; all now read 276, 363, 556, 560–566, 570, 571–577, 581, 585, 591, 617, 623, 714.
- DESIGN quotes for the Clock and Aircraft rows were wrong; replaced with the file's text. The Rankings row already has C5's wording. The Rhythm row names "Calendar / Over time". The obsolete Makers caption sentence and the "(the value rolls …)" clause in `:591` are now replaced.
- ADR 0013 anchors are `:79` and `:136`, not `:76` and `:129`.
- Two corpus lines ("the fleet below", "the list above") depend on position; P5.5 rewrites them.
- Six chapter triggers restate the sentence; P5.5 marks them `restates` and `pickLine` skips them.
- The sheet test's `vi.mock` factory must `await import` the context.
- Tiles: `aria-label={title}` becomes `aria-labelledby` (R2); the description is sentence, coverage, reason (phase 3's order); the sentence span is the last child of `.ov3-cookie`, so on Clock it precedes `CoverageNote`.
- Every Playwright case moved to the section above (R9); `overview-adapt.test.ts` does not exist yet.

Decisions changed: 8 (R2u), 15 (codes mono), 17 (`places`; later `cityNames` too, see the settlement below), 18 (R5 reasoning); added 28 to 37.

Open:

- Continents Firsts on a tie names two continents while the figure lights one (kept, decision 37).
- H2 says "was" for the current year (kept, decision 25).
- Clock times in sans although DESIGN.md `:617` lists times as mono (kept, decision 22).

### Settlement pass (2026-12-03, against `interfaces.md`)

Applied from `interfaces.md` "Edits per phase / phase-5.md":

- Depends on: the phase 1 row names `cityNames(locale, refs, codes)` in `OV/labels.ts`, `places` / `Places` and `directionText(p)` in `OV/hero/entries.ts`, with exact signatures and what to do if one is missing; the phase 3 row now says `aria-describedby={mark ? \`${preview} ${reason}\` : preview}` (preview first, reason last), names `SectionFrame`'s `mark` and `.ov3-section-heading` and phase 3's `section-tile.test.tsx`, and says what to do if `mark` is missing.
- P5.1 Change 2: `cityNames` for single places, `places` for pairs and flights, no second implementation. Change 3: `placeName` through `cityNames(locale, refs, [iata])`; `lineName = p.codes ? [{ code: directionText(p) }] : [directionText(p)]`. New builder test 8 (codes case `'IST\u00a0→ ZZZ'`; `lineName` equals `directionText(places(…))`). The Tests intro, Contract, Acceptance, Size and risk, the P5.2 imports and the P5.2 ADR bullet follow the rename.
- P5.7 Changes 3 and 4: the mark reason comes last in `aria-describedby`, after the preview.
- P5.8 item 2: the description is the sentence, then a coverage line when one shows, then the New mark's reason; phase 3's appended "On a news day …" sentence is kept (only the first sentence is replaced).
- Shared files: the tile rows say the reason comes last; `section-tile.test.tsx` joins the `section-tile.tsx` row; `OV/labels.ts` is read only, for `cityNames`.
- Decisions 17 (adds `cityNames`) and 34 (sentence, coverage, reason); PW9 (the description starts with the sentence, then coverage, then reason); the earlier Verification line now reads "sentence, coverage, reason".
- New "Build notes" block at the top.

Re-tested against the working tree (ten claims chosen for build-time cost):

1. **Phase 1 helpers that `headlines.ts` depends on.** `phase-1.md` defines `cityNames(locale, refs | undefined, codes): string[] | null` in `labels.ts` and `places` in `entries.ts` on top of it; `entries.ts`'s planned imports are pure (`journal/model.ts` imports only types), so `headlines.test.ts` runs in the node environment. `airportAliases` (`packages/shared/src/airportSearch.ts`, exported through `index.ts`) holds SVO, DME, VKO, TBS, IST. Holds.
2. **Tile description order.** False for Aircraft: its coverage line `.ov3-sample` sits inside `.ov3-cookie` (last child of `.ov3-cookie-text`), so a span appended at the end of `.ov3-cookie` would read the coverage before the sentence. Fixed: on Aircraft the span goes directly before `.ov3-sample`; new P5.7 test 5 asserts the Aircraft description order on the board (5 flights without an aircraft, so the line shows). This departs from `interfaces.md`'s shared-files wording ("appends the sr-only sentence as the last child of `.ov3-cookie`") for that one tile, because the same file's "tile description order" contract (sentence, then coverage, then reason) must hold. Also corrected: the Clock tile's root is a plain `<div>`, not a fragment. No structural selector targets `.ov3-cookie` children and `.sr-only` is absolutely positioned, so no tile moves.
3. **TypeScript narrowing in the sections and tiles.** False for Records: after its early return `scope` is still `OverviewScope | null` (the guard tests the derived `state`), so `scope.figures.flights` would not typecheck. Fixed: P5.6 item 3 adds `|| !scope` to that guard. The same holds for the Routes, Records, Continents and Rhythm tiles (their guards test `data` or `lead`); P5.7 Change 1 adds `!scope ||`. Rankings, Clock and Aircraft already narrow. Every other variable P5.6 Data names exists where it says (Rankings `name(kind, key)`; Routes lacks `payload` and `isEmptyFilter`; `scoped` at `rhythm/section.tsx:174`; Clock `peak`, `earliest`, `reading`; Aircraft `made`, `fleet`, `typeName`, `scoped`).
4. **Tile `scoped` input.** The spec named `isEmptyFilter` only for the Rankings tile, but the Routes, Records, Continents and Rhythm functions take `scoped` too. Fixed in P5.7 Data.
5. **Narrator corpus and its test.** False: "Every other corpus line … none" did not hold ("invisible from above", "Nobody here is guessing", «Здесь вас видели», «здесь заведут досье»), and test 5 as written would have failed on `crossings:arctic-circle` variant 3. Fixed: change 7 lists them and why they stay; test 5 exempts "from above", uses a Unicode-aware RU pattern and goes in the existing `corpus.test.ts`.
6. **Narrator triggers.** The six `restates` ids exist in `triggers.ts`; `Trigger` is an interface with `slot`, `priority`, `view`; `pickLine` filters by slot and view; priority-0 fallbacks exist for every chapter gate and for `rankings`, so test 4's "not null" holds. On the board `rankings:tbilisi-half` does not fire (TBS 23 × 2 ≠ 69), so today's Airports line is `rankings:airport-leader`, and test 4 fails today as it says. Only the seven chapters render `ChapterCard` (Fleet, Timeline, Manufacturers are embedded bodies), so no card shows a second narrator.
7. **SlotText roll-in and the card's epoch.** `SlotText`'s initial state sets `n: 0`; `enter` gives `n: 1`, so `data-roll="up"` on mount; `slot-text.css` turns the animation off under reduced motion. `useReading` resets `picked` to false on any filter change, so `enter={rollValue}` never rolls a value in on a filter change. Holds.
8. **Board numbers in the examples and tests** (`jq` over `board.json`): 69 counted rows; TK 24, QR 12, no flight without an airline; IST 29 visits and 14 departures (TBS 13), no home override; IST ↔ TBS 11, DOH ↔ TBS 6; DOH → AKL 14,535 km; A320 27, B738 16; Airbus 27 + 8 + 3 = 38 of 69 (55%) with 5 unknown; 07:00 holds 9 (08:00 6); July 11; 2019 holds 14; September 2019 holds 4, alone. `n1.json`: one awaiting TK flight TBS → IST, 1,349 km, cities Tbilisi and Istanbul; `n5001.json` is `mode: 'aggregate'`. Russian `formatNumber` groups with U+00A0, which `sentenceText` turns into a space. Holds.
9. **Contract anchors.** Every DESIGN.md text P5.8 replaces is present as quoted (`:276`, `:363` in S8's wording, `:556`, `:560`–`:566`, `:570`, band rows `:575`–`:577`, `:581`, `:585`, `:591`, `:623`, `:714`); the ADR 0013 quotes at `:79` and `:136` and the "Overview narrator and copy" section with its `copy.ts` bullet are present; GLOSSARY "### Narrator" is at `:318` (phase 1's three entries will move it down: locate it by heading). Holds.
10. **Test scaffolding and the Playwright fixture.** `section-sheet.test.tsx` mocks the registry with `Section: () => null` and already uses JSX inside `vi.mock` factories, so the async `await import` factory works; `chapter-card-css.test.ts`'s `subject()` matches `.ov3-card-sentence` but not `-code`, and its three A1 cases do not read the new rules. The Playwright `account()` helper always saves a filter after seeding, so the fixture line now asks for that step to become optional; its rows are IST → JFK five times (one direction), corrected there.

Still open: the three items above; none blocks the build.
