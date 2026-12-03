# Phase 1. Entries on the face

Implementation spec for phase 1 of the brief `.scratch/overview-opens-at-today/spec.md` (approved 2026-12-02; the owner took option (a) on all four questions of its section 7.3; phase 7 is not built). Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`.

Conventions in this file:

- `OV` = `apps/next/src/client/overview`. Paths are relative to the worktree root.
- "The repairs" are the seven audit specs in the session scratchpad `specs/` folder (`numbers.md`, `copy.md`, `state.md`, `adapt.md`, `distill.md`, `polish.md`, `optimize.md`). An ID such as S3, T6 or O1 names a section of those specs.
- Code is located by quoted content. A line number is given only beside a quote, as a hint, and is the working tree's line on the day this was written.
- "New" marks a file, function, key, class or test that does not exist yet. Everything else named here was checked in the working tree.
- No code comments anywhere (project rule). Every rule that a comment would have carried goes to ADR 0013 (item P1.8).
- Names follow `redesign/interfaces.md` (session scratchpad); where this file and that one disagree, `interfaces.md` wins.

## Build notes

- **Must exist before this phase starts.** The audit repairs in the working tree (waves 1 to 3; this phase relies on q-hero-page's S3, N2, S11, T9, C8, A5 and polish T6). Then **O1** (`specs/optimize.md`: the three store contexts with `useOverview()`, `useOverviewFilter()`, `useOverviewLayout()`; the module-scope `memo` wrappers in `OV/page/overview-page.tsx`, such as `const Hero = memo(HeroPanel)`; `chaptersVisible = chaptersOut && chaptersMounted`; its repair of `scripts/performance-audit.mjs`) and **O2** (O2-1's `NavigationLink` swap in `hero-panel.tsx`, `next-strip.tsx`, `page-states.tsx`, `travel-patterns.tsx`). No earlier redesign phase: build order is 1, 2, 3, 4, 5, 8, 6 and this is the first. Phase 7 is not built and nothing here depends on it.
- **What this phase creates for later phases**, under the canonical names of `interfaces.md`: `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo` (`packages/shared/src/overview/next.ts`); `cityNames` (`OV/labels.ts`); `formatDayMonth`, `formatWeekdayDate` (`apps/next/src/lib/format.ts`); `places`, `Places`, `directionText`, `filterLine`, `facingRoute`, `newestFirst`, `latestEntries`, `pastEntry`, `nextEntry` (`OV/hero/entries.ts`); `EntryList`, `ArrivalQuestion` (`OV/hero/entry-list.tsx`); `JournalPage` and its lead slot (`OV/hero/journal-page.tsx`); `Totals`, `JournalLink` (`OV/hero/hero-panel.tsx`); `MaplibreGlobeProps.facing`, `routeMiddle` (`OV/globe/maplibre-globe.tsx`).
- **Items that need O1:** P1.6 change 1.3 (`const Journal = memo(JournalPage)` beside O1's wrappers, replacing its `NextStrip` wrapper) and P1.6 change 4 (two selectors in O1's repaired audit script); P1.5 and P1.6 edit O1's version of `overview-page.test.tsx`. P1.1 to P1.5, P1.7 and P1.8 read only `useOverview()` fields that exist before and after O1 (`payload`, `scope`, `all`, `filter`, `locale`, `ownerKey`, `aggregate`, `bus`, `isCurrent`, `navigation`, `flushPrefs`). If O1 has not landed, build those, hold P1.6 changes 1.3 and 4, and say so in the hand-off; do not invent O1's wrappers. If O2-1 has not landed, `entry-list.tsx` still uses `NavigationLink` and `JournalLink` keeps `next/link` until O2-1 swaps it where it now lives.
- **Unit tests for the files this phase touches** (run from the workspace root):
  - `pnpm exec vitest run --config functions/vitest.config.ts packages/shared/src/overview/next.test.ts`
  - `pnpm --filter @kuuki/next exec vitest run src/lib/format.test.ts src/client/overview/labels.test.ts src/client/overview/hero src/client/overview/page/overview-page.test.tsx src/client/overview/globe/maplibre-globe.test.tsx src/client/overview/globe/globe.test.tsx`
  - `pnpm typecheck` and `pnpm lint` (the comment check included).
- Playwright cases are written in the final pass.

---

## Summary

What the owner sees after this phase that they do not see before:

- The figures card is gone. In its place is one card, the **journal page**. Its first text is a short list of dated **entries**: the next booked flight (the countdown pill and details it already had), then the latest flights of the current filters with city names, for example "13 DAYS AGO · Tbilisi → Istanbul · Thu, Sep 24 · TK 168 · 1,324 km · Awaiting confirmation" (English dates in the app's month-first order, ruling R1). There are three rows: Next plus two flights, or three flights when nothing is booked.
- The newest flight's pill reads Today, Yesterday or "N days ago" for 14 days; after that, and for every older row, the pill is the short date ("JUL 23", "NOV 14, 2025"; the capitals are CSS, the text is "Jul 23"). Pills close to today are tinted with the accent; dates further away are grey.
- Pressing a row opens that flight in the existing flight sheet, and focus comes back to the row. Hovering or focusing a row thickens its route on the globe and puts the still plane glyph on it, as hovering does elsewhere; the camera does not move.
- When any flight awaits confirmation, one line under the entries asks "Did you arrive?" and links to the Journal's review queue ("Confirm in Journal", or "Confirm 3 flights in Journal"). The old "Review 3 flights" link and the separate Next card are gone.
- With a filter applied, the card opens with one line: "These filters show 12 of your 69 flights."
- The narrator's line now sits between the entries and the totals, inside the first viewport, instead of at the foot of the card.
- The totals are compact: Flights, Distance, Flight time and Geography as four rows, or a two-by-two grid from 1280px. The 80px flight count and the spike drawing beside it are gone from the flights page.
- From 1024px the journal page is the left column and the globe the right one. Tab order, reading order and what you see now agree.
- The globe opens centred on the newest flight's route when that flight is no more than 13 days old and in the current filters; otherwise it opens on the usual centre. It jumps there, as it does today; nothing flies.

What stays exactly as it is:

- Ground scope: the Ground card (distance with the odometer, geography, the ground Journal link) is unchanged, and has no entries, no Next, no question and no narrator.
- First run and the zero-result card (S3): unchanged, except that a booked flight or an awaiting flight still shows above them as the entries' Next row and the question, as the Next strip does today.
- Open in Journal and its carry rules, the "Journal omits …" note, the country source and the "includes N km by ground" note (N2), the globe, its replay and legend, the chapters, the country disclosure, the ending line (T9), the announcements (S6).
- No server, payload, preferences, D1 or motion change. Nothing new animates.

---

## Depends on

Phases build in the order 1, 2, 3, 4, 5, 8, 6; this is the first, so it depends on no earlier phase. It depends on the repairs as follows.

| Repair | What phase 1 uses from it | State today |
| --- | --- | --- |
| q-hero-page wave 2 (S3, N2, S2, S6, S11, T9, C8, A5; report `impl/q-hero-page-report.md`) | `ZeroResult` as a `<section class="ov3-zero">` mounted inside `[data-region="figures"]` (S3); `HeroPanel` without zero branches and with the never-blank country source and the "includes N km by ground" note (N2); `blank={firstRun}` on `OverviewGlobe` (S11); `HiddenFooter` with `flights` and `since` (T9); `reading-flow: grid-rows` on `.ov3-globe-band` (A5), which this phase deletes; `.ov3-next-route` `white-space: nowrap` (C8), which this phase deletes with the strip. | Done in the working tree (`OV/page/overview-page.tsx`, `OV/hero/hero-panel.tsx`, `OV/page/page.css`). |
| T6 (globe framing, `specs/polish.md` "## T6 Globe framing") | The first framing of a map instance is a jump (`const instant = reduced \|\| framed.current !== map`), so the new first centre needs no motion code. | Done: `OV/globe/maplibre-globe.tsx` holds `const framed = useRef<LibreMap \| null>(null)` and `const instant = reduced \|\| framed.current !== map`. |
| S11 (state.md) | The fallback centre `restCenter(new Date().getTimezoneOffset())` when there is no centroid. | Done in `maplibre-globe.tsx` (`: restCenter(new Date().getTimezoneOffset())`) and `OV/globe/camera.ts`. |
| C6 / ui-bus (f0-foundations) | `bus.setHoverRoute`, `bus.setHoverGhost`, `bus.getSnapshot()` in `OV/store/ui-bus.ts`. `setHoverRoute` has no caller today; this phase is its first. | Done. |
| O1 (optimize.md, "Step 1" to "Step 3") | `useOverview()` keeps `payload`, `scope`, `all`, `filter` (the shown filter, always the pair of `scope`), `locale`, `ownerKey`, `aggregate`, `bus`, `isCurrent`, `flushPrefs`, `navigation`. Step 3 wraps page panels in `memo` in `overview-page.tsx` ("`const Hero = memo(HeroPanel)`", and `NextStrip`). Phase 1 deletes `NextStrip` and adds `JournalPage`, so the memo list changes (P1.6). | Not started on 2026-12-02; it lands before phase 1 (`interfaces.md`, "Every redesign phase starts after O1 and O2 have landed"). This spec reads no hook O1 adds: the fields above exist today (`OV/store/overview-context.tsx` "`scope: scopeFor(store, prefs.filter),`" and below). If O1 is missing at build time, follow Build notes (hold P1.6 changes 1.3 and 4). |
| O2-1 (optimize.md) | Links on Overview use `NavigationLink` (`apps/next/src/client/navigation-link.tsx`, `export function NavigationLink`) instead of bare `next/link`, and `grep -rn "from 'next/link'" apps/next/src/client/overview` must print nothing. Every link this phase adds or moves uses `NavigationLink`. | Not started; `hero-panel.tsx` and `next-strip.tsx` still `import Link from 'next/link'`. `NavigationLink` exists. |
| O1 performance-audit script repair (optimize.md "Measure before and after") | Its readiness selector `.ov3-hero-lead dd` and the `overview:scope` sample's `.ov3-hero-panel[data-scope]` stop matching on the flights page after this phase; P1.6 changes both. | Not started; `scripts/performance-audit.mjs:63` still reads `.ov3-hero-flight .ov3-hero-value`. |
| Contract agent (wave 2, `impl/requests-wave2.md` "## Contract agent") | Its DESIGN.md edits (A5, S2 in the "Page and scope" paragraph; T6, A2, A3 in the globe paragraph; N2 in the figures-card paragraph; S3, S11, T9) land first; P1.8 replaces some of the sentences they add. | Done (checked 2026-12-02: `git diff --stat` shows `DESIGN.md` 169 lines changed and ADR 0013 38). Lines moved: the base commit's `:535`, `:547`, `:549`, `:551`, `:557`, `:267`, `:308`, `:541`, `:624` are now `:534`, `:546`, `:548`, `:550`, `:556`, `:266`, `:307`, `:540`, `:623`, and `:713` is now `:714`. P1.8 quotes the working-tree text; edit by quote, not by number. |

Files being edited by wave 2 while this was written (`OV/sections/**`, `OV/hero/**`, `OV/page/**`, `OV/copy.ts`): the q-hero-page report says its part is done; quotes below are from the working tree and match its "Exports other areas will consume".

---

## P1.1 Entry model (pure functions)

### Status

Nothing orders counted flights newest-first on the client. What exists:

- `packages/shared/src/overview/next.ts`: `export function nextFlights(payload: OverviewPayload, counted: OverviewRow[]): NextFlight[]` (upcoming rows only, ascending) and `export function calendarDay(label: string): number | null`. "Today" is derived there as `calendarDay(generated.toISOString().slice(0, 10))` from `payload.generatedAt`.
- `packages/shared/src/overview/next.ts` has a module-private `chronological` (date, then id) used for Next and replay; no exported comparator in the Journal's firsts order exists anywhere in `packages/shared` or `apps/next/src`.
- No function maps airport codes to city names under the brief's rule (`OV/labels.ts` exports only `referenceLabels`).
- `OV/hero/next-strip.tsx` formats the Next date with `'en-GB'` parts (ruling R1 retires this: the entries use the app's `'en'` order, as `formatDateOnly` does): "``new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })``" and builds "Tue, 1 Dec" / «вт, 1 дек.».
- `functions/api/_services/firsts.ts` `function compareFlights(a, b)`: date ascending, then `departure_utc` ascending with `null` after any instant ("`if (a.departure_utc === null) return 1`"), then id.
- `recordFlights().latest` exists but the brief rules it out (a shared date picks the lowest id).
- City names: the Journal ledger prints `origin?.city ?? origin?.name ?? flight.origin` (`apps/next/src/client/journal/ledger.tsx`); Russian aliases exist for five airports only (`packages/shared/src/airportSearch.ts`, `export const airportAliases`: SVO, DME, VKO, TBS, IST).
- Flight code: `apps/next/src/client/journal/model.ts` `export function flightCode(flight: Pick<JournalFlight, 'airline_iata' | 'flight_number'>): string | null` ("`return flight.airline_iata && /^\d/.test(number) ? `${flight.airline_iata} ${number}` : number`").

### Data

Every input exists in the payload or in the scope the browser already computes:

| Input | Where it is defined |
| --- | --- |
| `payload.generatedAt: string` | `packages/shared/src/overview/model.ts`, `interface OverviewPayload` ("`generatedAt: string`") |
| `payload.mode: 'flights' \| 'aggregate'` | same interface ("`mode: 'flights' \| 'aggregate'`") |
| `payload.rows[]`: `id`, `weight`, `date`, `state`, `origin`, `destination`, `airline`, `flightNumber`, `distanceKm`, `departureUtc` | `interface OverviewRow` in the same file ("`state: 'upcoming' \| 'awaiting' \| 'logged'`", "`departureUtc: string \| null`", "`distanceKm: number \| null`") |
| `payload.refs.airports[code].city`, `.lat`, `.lon` | `refs.airports: Record<string, { lat: number \| null; lon: number \| null; country: string \| null; city: string \| null; name: string }>` |
| `scope.filter`, `scope.figures.scope` | `packages/shared/src/overview/figures.ts`, `interface OverviewScope` ("`filter: OverviewFilter`") and `interface Figures` ("`scope: 'all' \| TravelScope`") |
| `NextFlight` (`flightId`, `date`, `origin`, `destination`, `airline`, `flightNumber`, `daysAway`, `newCountry`) from `all.next` | `packages/shared/src/overview/next.ts` `export interface NextFlight`; `OverviewScope.next` |
| `matches(row, filter, refs)`, `routeKey(a, b)` | `packages/shared/src/overview/filter.ts` (`export function matches`, `export const routeKey`) |
| `airportAliases` | `@kuuki/shared` (imported this way by `OV/narrator/welcome.ts`: "`import { airportAliases } from '@kuuki/shared'`") |
| `formatCount`, `formatNumber`, `formatDistanceKm`, `formatDateOnly`, `type Locale` | `apps/next/src/lib/format.ts` |

Small shared helpers in three modules (all new), placed where the later phases look for them, so the order, today and the window, the city rule and the date formats exist once:

```ts
// packages/shared/src/overview/next.ts (after calendarDay)
export function compareEntries(a: OverviewRow, b: OverviewRow): number
export function journalToday(payload: Pick<OverviewPayload, 'generatedAt'>): number | null
export const WINDOW_DAYS = 14
export function daysAgo(today: number | null, date: string): number | null
// apps/next/src/client/overview/labels.ts (beside referenceLabels)
export function cityNames(
  locale: Locale,
  refs: OverviewPayload['refs'] | undefined,
  codes: readonly string[],
): string[] | null
// apps/next/src/lib/format.ts (beside formatDateOnly)
export function formatDayMonth(locale: Locale, value: string, month: 'long' | 'short' = 'long'): string
export function formatWeekdayDate(locale: Locale, value: string): string
```

- `compareEntries`: the Journal's firsts order, ascending, exactly `compareFlights` in `functions/api/_services/firsts.ts`: `a.date` vs `b.date` as strings; then `departureUtc` (equal values tie; `null` sorts after any string); then `a.id - b.id`. Phase 2 (`firstEntry`), phase 3 (`news.ts`) and phase 8 (`firstOfYear`) import this one; none adds another comparator.
- `journalToday` (rule 1 below): `new Date(payload.generatedAt)`; if its time is not finite, `null`; else `calendarDay(date.toISOString().slice(0, 10))`. This is the exact derivation `nextFlights` uses ("`const today = Number.isFinite(generated.getTime()) ? calendarDay(generated.toISOString().slice(0, 10)) : null`"), so the pill and Next's `daysAway` never disagree. `nextFlights` may keep its inline copy; do not change its output.
- `WINDOW_DAYS = 14`: a day is in the window when `0 <= daysAgo < WINDOW_DAYS`.
- `daysAgo(today, date)` (rule 4 below): `null` when `today` or `calendarDay(date)` is `null`; else `(today - calendarDay(date)) / 86_400_000`, an integer (negative for a date after today).
- These three live in `next.ts` (not `entries.ts`) because phase 3's shared `news.ts` needs the same day and window and cannot import from the client.
- `cityNames`: the brief's City names rule (4.3) over any list of codes, the exact shape phase 5 asks for (`redesign/phase-5.md` P5.1). Catalogue cities are `codes.map((code) => refs?.airports[code]?.city?.trim() || null)`; if any is null the result is `null`. `en` returns the trimmed catalogue cities. `ru` returns `codes.map((code) => airportAliases[code].city)` when every code has an alias, otherwise the catalogue cities. `airportAliases` comes from `@kuuki/shared`.
- `formatDayMonth` / `formatWeekdayDate`: `Intl.DateTimeFormat(locale, …)` with the same locale tags, `timeZone: 'UTC'`, `utcFromDateOnly` parsing and `\u202f`-to-space replacement as `formatDateOnly`, cached per locale and style; an unparseable value returns the input. `formatDayMonth` uses `{ day: 'numeric', month }`: EN "July 23" / "Jul 23", RU «23 июля» / «23 июл.». `formatWeekdayDate` uses `{ weekday: 'short', day: 'numeric', month: 'short' }`: EN "Thu, Sep 24", RU «чт, 24 сент.». Checked with Node's ICU on 2026-12-02. With a year, the entries use the existing `formatDateOnly(locale, date)` ('medium'): EN "Nov 14, 2025", RU «14 нояб. 2025 г.». Phase 8 calls `formatDayMonth(locale, value)` for its year line. No `'en-GB'` formatter is added (ruling R1).

New module **`OV/hero/entries.ts`** (new). Pure, no React, no MapLibre. Exports:

```ts
export type Mark = { text: string; near: boolean; relative: boolean }
export type Places = { from: string; to: string; codes: boolean }
export type EntryView = {
  key: string
  mark: Mark
  places: Places
  details: string
}

export function newestFirst(payload: OverviewPayload): OverviewRow[]
export function latestEntries(payload: OverviewPayload, scope: OverviewScope, count: number): OverviewRow[]
export function places(
  row: Pick<OverviewRow, 'origin' | 'destination'>,
  refs: OverviewPayload['refs'],
  locale: Locale,
): Places
export function directionText(p: Places): string
export function pastEntry(
  row: OverviewRow,
  newest: boolean,
  today: number | null,
  refs: OverviewPayload['refs'],
  locale: Locale,
): EntryView
export function nextEntry(
  next: NextFlight,
  today: number | null,
  refs: OverviewPayload['refs'],
  locale: Locale,
): EntryView
export function facingRoute(
  payload: OverviewPayload,
  scope: OverviewScope,
): { origin: string; destination: string } | null
export function filterLine(scope: OverviewScope, all: OverviewScope, locale: Locale): string | null
```

`WINDOW_DAYS`, `journalToday` and `daysAgo` are not exported from `entries.ts`: it imports them from `@kuuki/shared/overview/next` with `calendarDay` and `compareEntries`, and so do later phases.

`directionText(p)` is `` `${p.from}${noBreak(' →')} ${p.to}` `` for cities and codes alike (C8: the arrow stays with the origin; the line may break after it). Phases 2, 3, 5 and 8 build every one-flight route string with it; an undirected pair stays `routeArrow`.

Rules (each is a test case in "Tests"):

1. `journalToday` (exported from `next.ts`, above): the UTC day of `generatedAt`, `null` when it is not a finite time.
2. `newestFirst`: the counted rows (`state === 'logged' || state === 'awaiting'`) sorted with `(a, b) => compareEntries(b, a)`, the exact reverse of the Journal's firsts order: date descending; on one date, a row with `departureUtc === null` first, then `departureUtc` descending, then `id` descending. Rows with an unparseable `date` (`calendarDay(row.date) === null`) go last: partition them out before the sort and append them in payload order (the string comparison alone would put a malformed date such as `'nope'` first). Cached in a module `WeakMap<OverviewPayload, OverviewRow[]>`, so the sort runs once per payload object and never on a filter change. Returns `[]` when `payload.mode === 'aggregate'`.
3. `latestEntries`: `[]` when `scope.figures.scope === 'ground'` or `count <= 0`. Otherwise walk `newestFirst(payload)` and keep rows for which `matches(row, scope.filter, payload.refs)` is true, stopping at `count`. With an empty filter this stops after `count` rows; with a narrow filter it may test every row once (about 5,000 `matches` calls at the flight-mode ceiling).
4. `daysAgo(today, date)` (exported from `next.ts`, above): `null` when `today` or `calendarDay(date)` is `null`; else `(today - calendarDay(date)) / 86_400_000`, an integer (negative for a date after today).
5. `places`: `const names = cityNames(locale, refs, [row.origin, row.destination])`; `null` gives `{ from: row.origin, to: row.destination, codes: true }`, otherwise `{ from: names[0], to: names[1], codes: false }`. The rule itself lives only in `cityNames` (above). This is the signature and rule phase 2 asks for under the name `places` (`redesign/phase-2.md`, "Place names"); phase 2 imports it from here.
6. Mark of a past entry (`pastEntry`): let `d = daysAgo(today, row.date)`. If `newest` and `d` is 0, 1, or 2 to 13: `relative: true`, `near: true`, text "Today" / "Yesterday" / `formatCount(locale, d, forms.daysAgo)`. Otherwise `relative: false`, text `shortDate(locale, row.date, year)` where `year` is true when the row's year (`row.date.slice(0, 4)`) differs from today's UTC year (or `today` is `null`), and `near` is `d !== null && d >= 0 && d < WINDOW_DAYS`. `mark.text` stays in sentence case ("Yesterday", "Jul 23"); the pill's capitals come from CSS (`text-transform: uppercase`, P1.3), so the visible text and the accessible name are the same words (ruling R2).
7. Mark of Next (`nextEntry`): exactly today's countdown (`OV/hero/next-strip.tsx`, "`next.daysAway === 0 ? t(S.today, locale) : next.daysAway === 1 ? t(S.tomorrow, locale) : formatCount(locale, next.daysAway, forms.inDays)`") when `calendarDay(next.date) !== null`, `today !== null`, `Number.isInteger(next.daysAway)` and `next.daysAway >= 0`; `relative: true`. Otherwise the short date with year when the year differs, `relative: false`. `near` is `relative && next.daysAway < WINDOW_DAYS`.
8. Details, joined with " · ", each part dropped with its separator when missing:
   - past: `formatWeekdayDate(locale, row.date)` only when the mark is relative; `flightCode({ airline_iata: row.airline, flight_number: row.flightNumber })`; `formatDistanceKm(locale, Math.round(row.distanceKm / row.weight))` when `distanceKm` is finite, `>= 0` and `weight > 0`; `t(S.awaitingConfirmation, locale)` when `row.state === 'awaiting'`.
   - Next: `formatWeekdayDate(locale, next.date)` when `calendarDay(next.date) !== null` (else `next.date`); `flightCode({ airline_iata: next.airline, flight_number: next.flightNumber })`; `t(S.newCountry, locale)` when `next.newCountry`.
9. Date formats, in the app's order (ruling R1): `shortDate(locale, date, withYear)` (module-private) is `withYear ? formatDateOnly(locale, date) : formatDayMonth(locale, date, 'short')`: EN "Jul 23", "Nov 14, 2025"; RU «23 июл.», «14 нояб. 2025 г.». Weekday dates are `formatWeekdayDate`: EN "Tue, Dec 1", RU «вт, 1 дек.». An unparseable date returns the input string. No long dates are needed: the accessible name is the visible text (rule 11).
10. Route text: the visible route is rendered by P1.3 as `from`, `noBreak(' →')` then an ordinary space (the same characters `directionText` returns), `to` (C8: the arrow stays with the origin).
11. Accessible name: there is no `aria-label` and no stored name (ruling R2). The row's name is its visible content in DOM order, pill, route, details, with a visually hidden `" · "` (`<span className="sr-only">`) between the pill and the route and between the route and the details, so it reads "Yesterday · Istanbul → Tbilisi · Tue, Dec 1 · TK 382 · 1,330 km · Awaiting confirmation" (the space before the arrow is U+00A0). A date mark: "Jul 23 · Tbilisi → Istanbul · TK 167 · 1,325 km · Awaiting confirmation". The button role already says the row acts; the old "Open flight ·" prefix is dropped because it would put unprinted words in front of the printed ones.
12. `key`: `String(row.id)` for a past entry, `` `next:${next.flightId}` `` for Next.
13. `facingRoute`: `null` when `payload.mode === 'aggregate'` or `scope.figures.scope === 'ground'`. Else take `latestEntries(payload, scope, 1)[0]`; if it exists and `0 <= daysAgo(journalToday(payload), row.date) < WINDOW_DAYS`, return `{ origin: row.origin, destination: row.destination }`; else `null`.
14. `filterLine`: `null` when `isEmptyFilter(scope.filter)` (`packages/shared/src/overview/filter.ts`), when `scope.figures.scope === 'ground'`, or when `scope.figures.flights === 0` (that is the zero card's case). Otherwise, with `shown = scope.figures.flights` and `total = all.figures.flights`: if `total === 1`, `t(S.filterLineOne, locale)`; else `fill(t(S.filterLine, locale), { shown: formatNumber(locale, shown), total: formatCount(locale, total, forms.flightsOf) })` (`t(pair, locale)` takes the locale; `OV/copy.ts` "`export const t = (pair: Pair, locale: Locale) => pair[locale]`").

### Change

1. `packages/shared/src/overview/next.ts`: add `export function compareEntries`, `export function journalToday`, `export const WINDOW_DAYS = 14` and `export function daysAgo` (above) after `calendarDay`; `chronological` stays as it is (Next and replay keep date-then-id). Test them in `packages/shared/src/overview/next.test.ts` (new; run by `functions/vitest.config.ts`, whose `include` has `packages/shared/src/**/*.test.ts`): two rows on one date with `departureUtc` 08:00Z (id 9) and 18:00Z (id 3) sort `[9, 3]`; a `null` departure sorts after an instant on the same date; equal departures sort by id; an earlier date sorts first whatever its instant; `journalToday({ generatedAt: '2026-12-02T06:40:00Z' })` equals `calendarDay('2026-12-02')` and `journalToday({ generatedAt: 'nope' })` is `null`; `daysAgo` gives `1` for the day before, `-1` for the day after, `null` for `'2026-02-30'` or a `null` today.
2. `apps/next/src/lib/format.ts`: add `formatDayMonth` and `formatWeekdayDate` (above) after `formatDateOnly`, with cases in the existing `apps/next/src/lib/format.test.ts`: `formatDayMonth('en', '2026-07-23', 'short')` "Jul 23", `('ru', …, 'short')` «23 июл.», default `'long'` "July 23" / «23 июля»; `formatWeekdayDate('en', '2026-09-24')` "Thu, Sep 24", RU «чт, 24 сент.»; `'nope'` returns `'nope'`.
3. `OV/labels.ts`: add `cityNames` (above); import `airportAliases` from `@kuuki/shared` (as `OV/narrator/welcome.ts` does). Cases in the existing `OV/labels.test.ts`: IST and TBS give `['Istanbul', 'Tbilisi']` in EN and `['Стамбул', 'Тбилиси']` in RU; TBS and DXB in RU give `['Tbilisi', 'Dubai']`; a code missing from `refs.airports`, or with `city: null` or `'  '`, gives `null` in both locales.
4. Create `OV/hero/entries.ts` with the exports and rules above. Imports: `calendarDay`, `compareEntries`, `daysAgo`, `journalToday`, `WINDOW_DAYS`, `type NextFlight` from `@kuuki/shared/overview/next`; `isEmptyFilter`, `matches` from `@kuuki/shared/overview/filter`; `type OverviewScope` from `@kuuki/shared/overview/figures`; `type OverviewPayload`, `type OverviewRow` from `@kuuki/shared/overview/model`; `formatCount`, `formatDateOnly`, `formatDayMonth`, `formatDistanceKm`, `formatNumber`, `formatWeekdayDate`, `noBreak`, `type Locale` from `../../../lib/format`; `fill`, `forms`, `S`, `t` from `../copy`; `cityNames` from `../labels`; `flightCode` from `../../journal/model` (its module imports only types, so nothing of the Journal enters the Overview bundle).
5. Create `OV/hero/entries.test.ts` (new; see Tests).

### Copy

This item formats strings whose keys are added in P1.2; see the P1.2 table.

### Tests

Unit tests in **`OV/hero/entries.test.ts`** (new, node environment). Fixture facts: a small synthetic payload built from `board.json`'s `refs` plus one added airport (`board.json` has no SVO: add `SVO: { lat: 55.97, lon: 37.41, country: 'RU', city: 'Moscow', name: 'Sheremetyevo International Airport' }` to the copied `refs.airports`), with `generatedAt: '2026-12-02T06:40:00Z'` and these rows (all `weight: 1`, other fields from `board.rows[0]`):

| id | date | state | route | flightNumber / airline | distanceKm | departureUtc |
| --- | --- | --- | --- | --- | --- | --- |
| 10 | 2026-12-01 | awaiting | IST → TBS | `TK 382` / TK | 1330 | 2026-12-01T08:00:00.000Z |
| 11 | 2026-12-01 | logged | TBS → IST | `TK 383` / TK | 1330 | 2026-12-01T05:00:00.000Z |
| 12 | 2026-11-14 | logged | SVO → IST | `2130` / SU | 1750 | null |
| 13 | 2026-12-11 | upcoming | TBS → DXB | `FZ 712` / FZ | null | null |

Cases (each is a regression for one rule):

1. `directionText(places(row10, refs, 'en'))` is `'Istanbul\u00a0→ Tbilisi'` and, for a row with a code missing from `refs.airports` (`IST` → `ZZZ`), `'IST\u00a0→ ZZZ'` (escape written in the test source; `journalToday` and `daysAgo` are tested in `next.test.ts`, P1.1 Change 1).
2. `newestFirst` returns ids `[10, 11, 12]`: on 1 December the 08:00 departure is listed before the 05:00 one ("two flights on one date list the later departure first"); upcoming row 13 is absent.
3. Same date, one row with `departureUtc: null` and one with an instant: the null row comes first. Same date and same instant: higher id first.
4. `newestFirst` is called twice on the same payload object and returns the identical array (`toBe`); on `{ ...payload }` it returns a new one.
5. `newestFirst` on a payload with `mode: 'aggregate'` returns `[]`.
6. `latestEntries(payload, computeOverview(payload, {}), 2)` is ids `[10, 11]`; with `{ airlines: ['SU'] }` it is `[12]`; with a Ground scope (`scope.figures.scope === 'ground'`, from a payload with one ground journey and `{ scope: 'ground' }`) it is `[]`.
7. Pill, newest entry, EN and RU, by moving `date` against the fixed today: 0 days "Today" / «Сегодня»; 1 "Yesterday" / «Вчера»; 2 "2 days ago" / «2 дня назад»; 4 "4 days ago" / «4 дня назад»; 5 "5 days ago" / «5 дней назад»; 11 "11 days ago" / «11 дней назад»; 13 "13 days ago" / «13 дней назад», all `near: true`, `relative: true`; 14 days: `relative: false`, text "Nov 18" / «18 нояб.», `near: false`.
8. Second entry 1 day old (`newest: false`): a date mark ("Dec 1"), `near: true`.
9. A newest entry dated in the previous year more than 13 days ago: text "Nov 14, 2025" / «14 нояб. 2025 г.».
10. A row dated after today (`d = -1`): a date mark, `near: false`.
11. `places` EN for IST → TBS: `{ from: 'Istanbul', to: 'Tbilisi', codes: false }`; RU: `{ from: 'Стамбул', to: 'Тбилиси' }`; RU for TBS → DXB: `{ from: 'Tbilisi', to: 'Dubai' }` (DXB has no alias, so neither end uses one); a code missing from `refs.airports` (`ZZZ`): `{ from: 'IST', to: 'ZZZ', codes: true }` in both locales (the blank and `null` city cases are `cityNames`' own tests in `labels.test.ts`).
12. `pastEntry` for row 10 (newest), EN: `mark.text` "Yesterday" (sentence case; the capitals are CSS), `details` "Tue, Dec 1 · TK 382 · 1,330\u00a0km · Awaiting confirmation" (match `1,330\skm`), `places` Istanbul and Tbilisi. RU: `mark.text` «Вчера», details «вт, 1 дек. · TK 382 · 1\u00a0330\u00a0км · Ждёт подтверждения» (match `1\s330\sкм`).
13. `pastEntry` for row 12 (not newest): `mark.text` "Nov 14", `relative: false`; details "SU 2130 · 1,750\u00a0km" (no date; `flightCode` adds the airline to a bare number); places "Moscow" and "Istanbul" in EN, «Москва» and «Стамбул» in RU (both have aliases).
14. Missing parts drop with their separator: `flightNumber: null` and `distanceKm: null` on row 10 give details "Tue, Dec 1" with no stray " · ".
15. `nextEntry` for row 13 as `NextFlight` (`daysAway: 9`, `newCountry: true`): `mark.text` "In 9 days" / «Через 9 дней», `near: true`; details "Fri, Dec 11 · FZ 712 · a new country" / «пт, 11 дек. · FZ 712 · новая страна»; `daysAway: 20`: `near: false`; `daysAway: -1` (a stale booking): a date mark "Dec 11".
16. `facingRoute`: today's set gives `{ origin: 'IST', destination: 'TBS' }`; the same rows with `generatedAt` 14 days after 1 December give `null`; `{ airlines: ['SU'] }` gives `null` (row 12 is 18 days old); aggregate gives `null`.
17. `filterLine` on `board.json` (69 counted flights) with `{ period: { years: [2025] } }` (12 flights): "These filters show 12 of your 69 flights." / «В выборке 12 из 69 перелётов.»; with `{}` or `{ scope: 'flights' }`: `null`; RU totals 21 and 22 (synthetic): «… из 21 перелёта.», «… из 22 перелётов.»; total 1: "These filters show your one flight." / «В выборке ваш единственный перелёт.».

Playwright: none for this item; the journeys are in "Playwright cases (written in the final pass)".

### Contract

The ordering, window, script and facing rules go to ADR 0013 in P1.8 (bullet "Journal page entries").

### Acceptance

- "Two flights on one date list the later departure first" (brief): case 2.
- "The pill reads Today, Yesterday, then passes its EN and RU plural forms for 2, 4, 5, 11 and 13 days, and becomes a date on day 14" (brief): case 7.
- Added: the sort runs once per payload (case 4); a line never mixes scripts (case 11).

### Edge states

- No flights: `newestFirst` is `[]`; `latestEntries` is `[]`; `facingRoute` is `null`.
- One flight: one row, a date mark when older than 13 days (n1: "Jan 1, 2020", shown as "JAN 1, 2020").
- About 5,000 flights (flight mode): one sort per payload (about 5,000 rows); `latestEntries` stops early without a filter, and tests at most every row once under a narrow one.
- Aggregate: every function returns empty or `null`; `filterLine` still works (it reads figures only).
- Zero-result filter: `latestEntries` is `[]`; `filterLine` is `null`.
- A filter under All that matches only ground journeys (not a zero result: `isZeroScope` counts ground journeys): `latestEntries` is `[]`, `filterLine` is `null` (no flights shown), so the journal page opens on Next or the question, then the totals with Flights 0.
- Ground scope: `latestEntries` `[]`, `facingRoute` `null`, `filterLine` `null`.
- Dark theme, reduced motion: not applicable (no output style).
- Russian: plural forms in case 7; aliases in case 11.
- 320px, 200% text: not applicable here (see P1.3).

### Size and risk

S. Risk: ICU differences between the Workers runtime and the browser could change a date string between server HTML and hydration. The formats are the ones `formatDateOnly` already prints on both sides (locale `en`, whose abbreviations are "Sep", not en-GB's "Sept"), and every date is derived from `generatedAt` and the row, never from the client clock.

---

## P1.2 Copy keys

### Status

`OV/copy.ts` has `S.today` ("`today: p('Today', 'Сегодня')`"), `S.tomorrow`, `S.flights`, `S.figures` ("`figures: p('Totals for the period', 'Итоги за период')`"), `forms.inDays`, `forms.flights`, `forms.flightsOf`. Inline strings in `OV/hero/next-strip.tsx`: "`locale === 'ru' ? 'Открыть перелёт' : 'Open flight'`", "`locale === 'ru' ? 'новая страна' : 'a new country'`", "`locale === 'ru' ? 'ещё забронировано' : 'more booked'`", "`locale === 'ru' ? 'Проверить' : 'Review'`".

### Data

None.

### Change

`OV/copy.ts`:

1. Add a `CountForms` constant `daysAgo` beside `inDays` and export it in `forms`:
   `en: { one: '{count} day ago', other: '{count} days ago' }`, `ru: { one: '{count} день назад', few: '{count} дня назад', many: '{count} дней назад', other: '{count} дня назад' }`.
2. Add to `S`, after `tomorrow: p('Tomorrow', 'Завтра'),` (all new; `grep -rn "Did you arrive" apps/next/src` prints nothing today):
   - `arrivedPrompt: p('Did you arrive?', 'Вы долетели?')`
   - `journalPage: p('Latest in the journal', 'Последнее в журнале')`
   - `entries: p('Latest entries', 'Последние записи')`
   - `yesterday: p('Yesterday', 'Вчера')`
   - `newCountry: p('a new country', 'новая страна')`
   - `moreBooked: p('+{count} more booked', '+{count} ещё забронировано')`
   - `awaitingConfirmation: p('Awaiting confirmation', 'Ждёт подтверждения')`
   - `confirmOne: p('Confirm in Journal', 'Подтвердить в журнале')`
   - `confirmMany: p('Confirm {flights} in Journal', 'Подтвердить {flights} в журнале')`
   - `filterLine: p('These filters show {shown} of your {total}.', 'В выборке {shown} из {total}.')`
   - `filterLineOne: p('These filters show your one flight.', 'В выборке ваш единственный перелёт.')`
3. Do not remove `S.figures`: the Ground card keeps it as its region name.

### Copy

| Use (where shown) | EN | RU | Source |
| --- | --- | --- | --- |
| Journal page region name (`aria-label`) | Latest in the journal | Последнее в журнале | brief |
| Entries list name (`aria-label`) | Latest entries | Последние записи | brief |
| Pill, same day | Today | Сегодня | exists (`S.today`) |
| Pill, 1 day | Yesterday | Вчера | brief |
| Pill, 2 to 13 days | one: {count} day ago · other: {count} days ago | one: {count} день назад · few: {count} дня назад · many: {count} дней назад · other: {count} дня назад | brief. Checked: 2 «2 дня назад», 4 «4 дня назад», 5 «5 дней назад», 11 «11 дней назад», 13 «13 дней назад»; 1 and 21 never occur (1 is "Yesterday", the window ends at 13) but read «1 день назад», «21 день назад» |
| Pill, older (text; shown in capitals by CSS) | Jul 23 · Nov 14, 2025 | 23 июл. · 14 нояб. 2025 г. | brief, in the app's date order (ruling R1; the brief's "14 Nov" is a draft) |
| Pill, Next | Today · Tomorrow · In {count} day(s) | Сегодня · Завтра · Через {count} день / дня / дней | exists (`S.today`, `S.tomorrow`, `forms.inDays`) |
| Route | Istanbul → Tbilisi | Стамбул → Тбилиси | brief |
| Details | Tue, Dec 1 · TK 382 · 1,330 km | вт, 1 дек. · TK 382 · 1 330 км | brief, EN date reordered (R1) |
| Status in details | Awaiting confirmation | Ждёт подтверждения | brief |
| Next details | a new country | новая страна | exists (inline in `next-strip.tsx`, moved to `S.newCountry`) |
| Row name (the visible text with hidden " · " joins; no `aria-label`, ruling R2) | Yesterday · Istanbul → Tbilisi · Tue, Dec 1 · TK 382 · 1,330 km · Awaiting confirmation | Вчера · Стамбул → Тбилиси · вт, 1 дек. · TK 382 · 1 330 км · Ждёт подтверждения | brief's name, with the unprinted "Open flight" prefix and long date dropped (R2) |
| Extra bookings link on the Next row | +{count} more booked | +{count} ещё забронировано | exists (inline, moved to `S.moreBooked`); count is a bare number, no plural |
| Question | Did you arrive? | Вы долетели? | brief (new `S.arrivedPrompt`) |
| Question link, one flight | Confirm in Journal | Подтвердить в журнале | brief |
| Question link, several | Confirm {flights} in Journal, `{flights}` = `formatCount(forms.flights)`: 2 "2 flights", 5 "5 flights", 21 "21 flights" | Подтвердить {flights} в журнале: 2 «2 перелёта», 5 «5 перелётов», 11 «11 перелётов», 21 «21 перелёт» | brief |
| Filter line | These filters show {shown} of your {total}. `{total}` = `formatCount(forms.flightsOf)`: "12 of your 69 flights" | В выборке {shown} из {total}. `{total}`: 2 «из 2 перелётов», 5 «из 5 перелётов», 11 «из 11 перелётов», 21 «из 21 перелёта», 69 «из 69 перелётов» | brief |
| Filter line, journal of one flight | These filters show your one flight. | В выборке ваш единственный перелёт. | drafted |
| Totals labels | Flights · Distance · Flight time · Geography | Перелёты · Расстояние · Время перелётов · География | exists (`S.flights`, `copy.distance`, `copy.air`, `copy.geography` in `hero-panel.tsx`) |
| Units and notes | km · {count} countries & territories · in your Passport · last published total · by air · by air and ground · includes {km} km by ground · {count} airports | км · {count} страна или территория / страны и территории / стран и территорий · в паспорте · последний опубликованный итог · по воздуху · по воздуху и по земле · включая {km} км по земле · {count} аэропорт / аэропорта / аэропортов | exists |
| Open in Journal, its note | Open in Journal · Journal omits {names}. | Открыть в журнале · В журнале без фильтров «{names}». | exists |

Forms of address: no string here addresses the owner except the question «Вы долетели?» (formal «вы») and «ваш единственный перелёт» (formal possessive).

### Tests

The strings are asserted through P1.1 and P1.3 to P1.5. No test reads `copy.ts` directly (CODING_STANDARDS review call 1).

### Contract

None beyond P1.8.

### Acceptance

- `pnpm --filter @kuuki/next exec tsc --noEmit` passes with the removed inline strings gone from `next-strip.tsx` (the file is deleted in P1.3).

### Edge states

Russian plurals as listed; 320px and 200% text are P1.3's.

### Size and risk

S, low.

---

## P1.3 Entries list with Next merged in

### Status

`OV/hero/next-strip.tsx` `export function NextStrip()` renders, outside any card on phones and as its own bordered card from 701px (`OV/hero/hero.css` "`[data-region='figures'] > .ov3-next-strip {`" with "`border: 1px solid var(--hairline);`"):

- `all?.next[0]` as one button: "`<span className="ov3-next-pill">{pill}</span>`", "`<span className="ov3-next-route">{route}</span>`" with "``const route = `${next.origin} → ${next.destination}` ``" (IATA codes, mono, `white-space: nowrap`), details, a chevron; accessible name "``${locale === 'ru' ? 'Открыть перелёт' : 'Open flight'} · ${pill} · ${route} · ${details}``";
- hover and focus set `bus.setHoverGhost(next.flightId)`; an unmount effect clears it;
- `ownerKey === 'dev'` or `aggregate`: a focusable `<div tabIndex={0}>` instead of the button;
- "`+{formatNumber(locale, all.next.length - 1)}{' '}`" more booked, linking `/journal?status=upcoming`;
- without a booking but with awaiting flights: "`<Link className="ov3-next-review" href="/journal?queue=awaiting">`" "Review N flights";
- in Ground scope: nothing.

No list of past flights exists.

### Data

- `all.next` (`OverviewScope.next`, global, `NextFlight[]`): the Next row and the "+N" count. Proof: `packages/shared/src/overview/figures.ts` "`next: NextFlight[]`"; computed in `packages/shared/src/overview/compute.ts` "`next: nextFlights(payload, counted),`".
- `latestEntries(payload, scope, all.next.length ? 2 : 3)` (P1.1) for the past rows.
- `journalToday(payload)` for both.
- `useOpenFlight()` (`OV/store/open-flight.tsx`, "`export function useOpenFlight()`"): it already refuses `aggregate` and `ownerKey === 'dev'` ("`if (aggregate || ownerKey === 'dev' || !Number.isSafeInteger(id) || id <= 0) return`") and calls `navigation.captureOpener()` before pushing `?flight=`, so the existing sheet returns focus to the pressed row through `navigation.restoreFocus()` in `OverviewFlightSheet`.
- `bus.setHoverRoute(routeKey(row.origin, row.destination))` for past rows: the globe draws `snapshot.hoverRoute` at width 3.5 ("`['==', ['get', 'key'], snapshot.hoverRoute ?? snapshot.focusRoute ?? ''], 3.5,`") and puts the still mid-arc glyph on `highlightedRoute = selectedRoute ?? hoverRoute ?? focusRoute` when no replay plane is active. Only `focusRoute` moves the camera (its effect calls `moveCamera`), so `hoverRoute` gives "highlights its route; the camera does not move".
- `bus.setHoverGhost(next.flightId)` for the Next row, as today.

### Change

1. Create **`OV/hero/entry-list.tsx`** (new, `'use client'`), exporting `EntryList({ latest }: { latest: boolean })`:
   - Reads `payload`, `scope`, `all`, `locale`, `bus`, `isCurrent`, `aggregate`, `ownerKey` from `useOverview()`.
   - Returns `null` when `!payload || !scope || !all`, when `aggregate`, or when `scope.figures.scope === 'ground'`.
   - Imports: `useEffect`, `useMemo`, `useRef` from `react`; `ChevronRight` from `@keyline-icons/react`; `routeKey` from `@kuuki/shared/overview/filter`; `journalToday` from `@kuuki/shared/overview/next`; `formatCount`, `formatNumber`, `noBreak` from `../../../lib/format`; `Button` from `../../ui/button`; `NavigationLink` from `../../navigation-link`; `fill`, `forms`, `S`, `t` from `../copy`; `useOverview` from `../store/overview-context`; `useOpenFlight` from `../store/open-flight`; `latestEntries`, `nextEntry`, `pastEntry` from `./entries`; `./hero.css`.
   - `const today = payload ? journalToday(payload) : null`; `const next = all?.next[0]`; `const booked = next !== undefined`; `const rows = useMemo(() => (latest && payload && scope ? latestEntries(payload, scope, booked ? 2 : 3) : []), [payload, scope, latest, booked])` (a boolean dependency, because `all` is a fresh scope object on every render of the controller). Hooks run before the early returns.
   - Returns `null` when there is no `next` and `rows` is empty.
   - Renders `<ul className="ov3-entries" aria-label={t(S.entries, locale)}>`, one `<li className="ov3-entry-item">` per row, Next first, then `rows` in order with `newest` true for the first past row only.
   - Each `<li>` holds one `EntryRow` (module-private component). Interactive when `ownerKey !== 'dev'`: `<Button variant="ghost" static className="ov3-entry" onClick=…>` with no `aria-label` (ruling R2: the visible text names the row); with `ownerKey === 'dev'`: `<div className="ov3-entry" tabIndex={0}>`, as the strip does. Content:
     ```tsx
     <span className="ov3-entry-head">
       <span className="ov3-entry-pill" data-near={view.mark.near ? '' : undefined}>
         {view.mark.text}
       </span>
       <span className="sr-only">{' · '}</span>
       <span className="ov3-entry-route" data-codes={view.places.codes ? '' : undefined}>
         <span className="ov3-entry-place">{view.places.from}</span>
         {noBreak(' →')}{' '}
         <span className="ov3-entry-place">{view.places.to}</span>
       </span>
     </span>
     {view.details ? (
       <>
         <span className="sr-only">{' · '}</span>
         <span className="ov3-entry-details">{view.details}</span>
       </>
     ) : null}
     <ChevronRight size={16} aria-hidden="true" />
     ```
     The no-break space comes from `noBreak` (ruling R4); tests write it as the escape `\u00a0`. The two place spans and the characters between them are exactly `directionText(view.places)` (P1.1). `.sr-only` is the global class in `apps/next/src/app/styles.css`; it is absolutely positioned, so it adds no grid item. The pill text is sentence case and the capitals are CSS (P1.3 change 3), so the name reads "Yesterday · Istanbul → Tbilisi · Tue, Dec 1 · …" and contains the printed words in printed order. The dev `<div>` has the same content without the chevron, as today.
     Phase 3 inserts `<span className="sr-only">{' · '}</span><NewMark />` immediately after the `.ov3-entry-route` span inside `.ov3-entry-head` for a marked past row, and adds `aria-describedby={leadId}` to the button (`Button` merges it with its own); keep the head a flex container so the mark wraps with the route. `EntryRow` therefore takes the row (or Next) and its view as props, so phase 3 can pass a `marked` flag without restructuring.
   - Next row: `onClick={() => openFlight(next.flightId)}` (`const openFlight = useOpenFlight()`, called once in `EntryList` before its early returns and passed to each `EntryRow`; the hook also subscribes to URL and history events, so one call per list is enough); `onMouseEnter`/`onFocus` call `bus.setHoverGhost(next.flightId)` when `isCurrent()`; `onMouseLeave`/`onBlur` clear it when the snapshot still holds that id. Past row: the same four handlers with `bus.setHoverRoute(key)` and `getSnapshot().hoverRoute === key`, where `const key = routeKey(row.origin, row.destination)` (sorted codes, `'IST-TBS'` for TBS → IST, the key the globe's route layer carries), `onClick={() => openFlight(row.id)}`.
   - Each row keeps an unmount effect that clears its own hover value if the bus still holds it and `isCurrent()` (copy of the strip's "`if (current.current() && bus.getSnapshot().hoverGhost === id) bus.setHoverGhost(null)`" pattern, with a ref to `isCurrent`).
   - After the Next row's button, in the same `<li>`, when `all.next.length > 1`: `<NavigationLink className="ov3-entry-more" href="/journal?status=upcoming">{fill(t(S.moreBooked, locale), { count: formatNumber(locale, all.next.length - 1) })}</NavigationLink>`.
2. Delete **`OV/hero/next-strip.tsx`**. Its review-link branch is replaced by P1.4.
3. `OV/hero/hero.css`: delete every rule whose selector names `.ov3-next-review`, `.ov3-next-flight`, `.ov3-next-more`, `.ov3-next-strip`, `.ov3-next-pill`, `.ov3-next-route` or `.ov3-next-details` (from "`.ov3-next-review {`" to the end of the file's `@media (max-width: 700px)` block). Add (tokens named; type sizes are `rem` literals because `apps/next/src/app/styles.css` defines no type tokens, as the rest of `hero.css` does):
   ```css
   .ov3-entries { margin: 0; padding: 0; list-style: none; display: grid; gap: var(--space-1); }
   .ov3-entry-item { display: grid; min-inline-size: 0; }
   .ov3-entry,
   .ov3-entry.ui-button {
     display: grid;
     grid-template-columns: minmax(0, 1fr) auto;
     align-items: center;
     justify-items: stretch;
     column-gap: var(--space-3);
     row-gap: var(--space-1);
     min-block-size: 44px;
     inline-size: calc(100% + 2 * var(--space-2));
     margin-inline: calc(-1 * var(--space-2));
     padding: var(--space-2);
     border: 0;
     border-radius: var(--radius-sm);
     background: transparent;
     color: var(--text);
     font-weight: 400;
     text-align: start;
     transition: none;
   }
   .ov3-entry.ui-button > span { display: contents; }
   .ov3-entry-head { grid-column: 1; display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--space-1) var(--space-3); min-inline-size: 0; }
   .ov3-entry-details { grid-column: 1; color: var(--text-muted); font-size: 0.8125rem; line-height: 1.25rem; }
   .ov3-entry.ui-button > span > svg { grid-column: 2; grid-row: 1 / span 2; color: var(--text-muted); }
   .ov3-entry-pill { flex: none; max-inline-size: 100%; padding: 2px var(--space-2); border-radius: var(--radius-full); background: var(--surface-inset); color: var(--text-muted); font-size: 0.75rem; line-height: 1rem; letter-spacing: 0.06em; font-weight: 600; text-transform: uppercase; }
   .ov3-entry-pill[data-near] { background: var(--accent-tint); color: var(--accent-on-tint); }
   .ov3-entry-route { min-inline-size: 0; font-size: 1.0625rem; line-height: 1.5rem; font-weight: 600; color: var(--text); }
   .ov3-entry-route[data-codes] { font-family: var(--font-mono); }
   .ov3-entry-place { display: inline-block; max-inline-size: 100%; }
   .ov3-entry:focus-visible, .ov3-entry-more:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
   .ov3-entry-more { justify-self: start; min-block-size: 44px; display: inline-flex; align-items: center; color: var(--text-muted); font-size: 0.8125rem; line-height: 1.25rem; }
   @media (hover: hover) and (pointer: fine) {
     .ov3-entry:hover, .ov3-entry.ui-button:hover:not([aria-disabled='true']) { background: var(--hover-surface); }
     .ov3-entry-more:hover { color: var(--text); }
   }
   ```
   The `2px` pill padding is the one literal spacing value; there is no 2px spacing token, the existing pill used `3px 8px`, and the repository has no token lint (no stylelint configuration), so nothing rejects it. `Button` (`apps/next/src/client/ui/button.tsx`) renders non-string children as one direct `<span>{children}</span>` when it is not `loading` and has no `icon` (checked 2026-12-02), and the strip's CSS already targeted "`.ov3-next-flight.ui-button > span`"; `display: contents` on that span makes the head, the details and the chevron the button's grid items. Selectors still follow the DOM, not the boxes: the chevron is `button > span > svg`, so its rule is `.ov3-entry.ui-button > span > svg` (as the strip's "`.ov3-next-flight.ui-button > span > svg`" was); a `.ov3-entry > svg` selector would match nothing and leave the chevron to auto-placement, without its two-row span or muted colour. `justify-items: stretch` is required: `.ui-button` sets `place-items: center` (`apps/next/src/client/ui/ui.css`), which would otherwise centre the head and the details in their column. `transition: none` removes the shared `.ui-button` background and colour transition from these rows (ruling R6: only transform and opacity animate in what the redesign adds), so the hover background changes at once; `data-static` already stops the press scale. The pill's capitals are `text-transform: uppercase` with the eyebrow's tracking (DESIGN.md "Caption / eyebrow: 12/16; eyebrow 600, uppercase, +0.06em"), so the DOM text stays sentence case for the accessible name (ruling R2) and Russian upper-cases by the page's `lang`. (DESIGN.md's type table gives the eyebrow as 12/16 with "eyebrow 600, uppercase, +0.06em, `--text-muted`"; quote that row, not a paraphrase.)
4. No hairline between rows (`DESIGN.md:9`), no card around a row (no nested cards), no side stripe.

### Copy

All strings are P1.2's: `S.entries`, the marks, `S.awaitingConfirmation`, `S.newCountry`, `S.moreBooked`. The inline "Open flight" / «Открыть перелёт» of the strip is deleted with it, not moved (ruling R2).

### Tests

Unit, **`OV/hero/entry-list.test.tsx`** (new, jsdom), rendering `<OverviewProvider payload=… prefs=… ownerKey="entries-owner" locale=… live={false} saver=…><EntryList latest /><Probe /></OverviewProvider>` (no `OverviewFlightSheet`: it would load `capture/flight-panels`, and its own tests own the sheet) with the `next/navigation` mock from `OV/hero/hero-panel.test.tsx`; `Probe` renders `useOverviewUI().hoverRoute` and `.hoverGhost` (`OV/store/overview-context.tsx`, `export function useOverviewUI`). Fixture facts, `board.json` (`generatedAt` 2026-10-07T09:00:00Z): counted flights 69; upcoming 70 (2026-10-10 DXB → MLE, `EK 169`, 3 days away, MV already in the Passport so no "new country") and 71 (2026-11-16 IST → NRT); newest counted 69 (2026-09-24 TBS → IST, `TK 168`, 1,324 km, awaiting, 13 days old), then 68 (2026-07-23 TBS → IST, `TK 167`, 1,325 km, awaiting).

1. The list named "Latest entries" has three items. Button names in order (ruling R1 dates, ruling R2 names; `\s` matches the no-break spaces): `/^In 3 days · Dubai\s→ Male · Sat, Oct 10 · EK 169$/`, `/^13 days ago · Tbilisi\s→ Istanbul · Thu, Sep 24 · TK 168 · 1,324\skm · Awaiting confirmation$/`, `/^Jul 23 · Tbilisi\s→ Istanbul · TK 167 · 1,325\skm · Awaiting confirmation$/`. No row has an `aria-label` attribute, and each name starts with its pill's text.
2. Pills (`.ov3-entry-pill` text, sentence case in the DOM): "In 3 days" and "13 days ago" carry `data-near`; "Jul 23" does not.
3. RU: names start «Через 3 дня · Dubai\s→ Male ·» (no alias for DXB or MLE) and «13 дней назад · Тбилиси\s→ Стамбул · чт, 24 сент. ·»; the second pill's text is «13 дней назад».
4. "+1 more booked" is a link to `/journal?status=upcoming` inside the first item.
5. Without upcoming rows (`rows` filtered to counted ones): three past rows, the first "13 days ago".
6. With `{ airlines: ['QR'] }`: Next is still the DXB → MLE row (global), and the past rows are QR flights only.
7. `ownerKey="dev"`: no `button` inside the list; three elements with the class `ov3-entry` and `tabindex="0"`.
8. `payload.mode: 'aggregate'`: the list is absent.
9. Ground scope (payload with a ground journey, `{ scope: 'ground' }`): the list is absent.
10. Hover: `fireEvent.mouseEnter` on the second row sets the bus `hoverRoute` to `'IST-TBS'`; `mouseLeave` clears it; focusing the Next row sets `hoverGhost` to 70; unmounting while hovered clears it. Read the bus through `Probe`.
11. Opening: clicking the second row calls `window.history.pushState` with a URL containing `flight=69` (with the mocked `usePathname` it is `/dev/overview?flight=69`).
12. Regression for the C8 rule the strip used to carry: the visible route has a no-break space before the arrow and an ordinary space after it: `expect(route.textContent).toBe('Tbilisi\u00a0→ Istanbul')` (the escape written in the test source).

Playwright: cases A to D in "Playwright cases (written in the final pass)" at the end of this spec.

### Contract

`DESIGN.md:535`, `:547` and `:557` sentences in P1.8.

### Acceptance

- Brief: "a row opens the flight sheet and focus returns to it": Playwright B; unit 11.
- Brief: "at 390, 1024 and 1440px the first text after the filters is the entries list, in DOM, tab and visual order": Playwright A (with P1.6).
- Brief: "nothing truncates at 320px or at 200% text": Playwright C.
- Added: Next stays global under a filter (unit 6); the dev fixture rows are not buttons (unit 7); hover sets the route and clears on leave (unit 10).

### Edge states

- No flights: first run; the list renders only when a booking exists (Next row alone, above the first-run card, as the strip does today).
- One flight (n1): one past row "JAN 1, 2020" (text "Jan 1, 2020"), grey pill, "TBS → IST" as "Tbilisi → Istanbul", details "TK 1 · 1,349 km · Awaiting confirmation".
- About 5,000 flights: three rows; the sort is cached per payload.
- Aggregate: no list.
- Zero-result filter: Next row only (global), when booked; past rows absent.
- Ground scope: no list.
- Dark theme: `--accent-tint`/`--accent-on-tint` and `--surface-inset`/`--text-muted` are redefined in dark and their contrast is held by `apps/next/src/app/tokens.test.ts` ("keeps text, muted and accent text readable on every surface and the tint").
- Reduced motion: nothing transitions (the rows set `transition: none`); hover and focus change colour at once.
- Russian: Latin city names for airports without an alias (risk 2 of the brief); a line never mixes scripts.
- 320px: the pill wraps above the route when both do not fit (flex wrap); a long city wraps inside its own inline block; the arrow stays with the origin.
- 200% text: rows grow; nothing has `white-space: nowrap`, `text-overflow` or a line clamp.

### Size and risk

M. Risk: `Button`'s inner wrapper markup decides whether `display: contents` gives the grid its three children; check it in the browser at 390 and 1440.

---

## P1.4 "Did you arrive?"

### Status

`OV/hero/next-strip.tsx` shows the review link only when nothing is booked: "`if (!next) { const awaiting = all.figures.awaiting; if (!awaiting) return null`" then "`{locale === 'ru' ? 'Проверить' : 'Review'} {formatCount(locale, awaiting, forms.flights)}`". With a booking, nothing mentions awaiting flights.

### Data

`all.figures.awaiting` (`packages/shared/src/overview/figures.ts`, "`awaiting: rows.reduce((sum, row) => sum + (row.state === 'awaiting' ? row.weight : 0), 0),`"), from the unfiltered scope `all`, so the question is global like Next.

### Change

1. In `OV/hero/entry-list.tsx` export `ArrivalQuestion()`:
   - Reads `all`, `scope`, `locale` from `useOverview()`; `const awaiting = all.figures.awaiting`. Returns `null` when `!all || !scope`, when `scope.figures.scope === 'ground'`, or when `all.figures.awaiting === 0`. Aggregate journals keep the question (see Decisions 6).
   - Renders `<p className="ov3-arrive"><span>{t(S.arrivedPrompt, locale)}</span> <NavigationLink href="/journal?queue=awaiting">{awaiting === 1 ? t(S.confirmOne, locale) : fill(t(S.confirmMany, locale), { flights: formatCount(locale, awaiting, forms.flights) })}<ChevronRight size={16} aria-hidden="true" /></NavigationLink></p>`.
2. `OV/hero/hero.css`: add
   ```css
   .ov3-arrive { margin: 0; display: flex; flex-wrap: wrap; align-items: center; column-gap: var(--space-2); color: var(--text); font-size: 0.9375rem; line-height: 1.5rem; }
   .ov3-arrive a { min-block-size: 44px; display: inline-flex; align-items: center; gap: var(--space-1); color: var(--accent-text); font-weight: 600; text-decoration: none; }
   .ov3-arrive a:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
   @media (hover: hover) and (pointer: fine) { .ov3-arrive a:hover { text-decoration: underline; text-underline-offset: 3px; } }
   ```

### Copy

`S.arrivedPrompt` (new), `S.confirmOne`, `S.confirmMany` with `forms.flights` (P1.2 table).

### Tests

In `OV/hero/entry-list.test.tsx`:

1. `board.json` (3 awaiting): "Did you arrive?" and a link named "Confirm 3 flights in Journal" with `href` `/journal?queue=awaiting`; RU «Вы долетели?» and «Подтвердить 3 перелёта в журнале».
2. One awaiting flight (keep row 69 awaiting, set 67 and 68 to `logged`): "Confirm in Journal" / «Подтвердить в журнале».
3. RU plural regression with synthetic awaiting counts 5, 11, 21: «Подтвердить 5 перелётов в журнале», «… 11 перелётов …», «… 21 перелёт …».
4. No awaiting flight: no "Did you arrive?".
5. With a booking present (board): both the Next row and the question show (the old strip showed the link only without a booking).
6. Ground scope: absent. Under `{ airlines: ['BA'] }` (no awaiting BA flight): present with 3 (global).

Playwright: case J in "Playwright cases (written in the final pass)".

### Contract

`DESIGN.md:547` and `:557` in P1.8.

### Acceptance

- Brief: "an awaiting flight shows its status and one question linking to the review queue": unit 1, P1.3 unit 1 (status in the row).
- Added: no "Review N flights" link anywhere (`grep -rn "ov3-next-review" apps/next/src` prints nothing).

### Edge states

- No flights: absent. One flight awaiting (n1): "Confirm in Journal".
- 5,000 flights: count formatted with grouping ("Confirm 1,204 flights in Journal").
- Aggregate: shown with the weighted count (Decisions 6).
- Zero-result filter: shown (global), above the zero card.
- Ground: absent.
- Dark: `--accent-text` on `--surface` is held by `tokens.test.ts`.
- 320px / 200%: the link wraps under the question (flex wrap), stays 44px tall.

### Size and risk

S, low.

---

## P1.5 The journal page: lead slot, narrator above the totals, compact totals, Open in Journal

### Status

`OV/hero/hero-panel.tsx` `export function HeroPanel()` renders, for both flights and Ground, `<section className="ov3-hero-panel" data-scope={f.scope} aria-label={t(S.figures, locale)}>` holding: a lead `<dl className="ov3-hero-lead">` (flights: "`<dt>{ground ? t(copy.distance, locale) : noun(locale, f.flights, forms.flights)}</dt>`", "`<dd aria-label={ground ? t(copy.distance, locale) : t(S.flights, locale)}>`" at 80px), the spike or odometer drawing ("`spike(0.65, { stubs: stubBucket(flights) })`"), the facts `<dl className="ov3-hero-facts">` (km, air, countries rows with `data-record`), the `JournalLink`, and the narrator footer "`{footer ? <p className="ov3-hero-footer">{footer}</p> : null}`" with "`const footer = pickLine('hero', scope, all, ownerKey, locale)`".

### Data

- Totals: `scope.figures.flights`, `.travelKm`, `.distanceKm`, `.durationMinutes`, `.countries.value`, `.countries.source`, `.groundJourneys`, `.airports`, `payload.derivedReady` (all read by `HeroPanel` today; `interface Figures` in `packages/shared/src/overview/figures.ts`).
- Narrator: `<Narrator slot="hero" />` (`OV/narrator/narrator.tsx`, "`export function Narrator({ slot }: { slot: NarratorSlot })`"; `'hero'` is a `NarratorSlot`: "`export type NarratorSlot = SectionId | 'globe' | 'hero' | 'heroSmall' | 'firstRun' | 'zero'`"). It calls `pickLine(slot, scope, all, ownerKey, locale, view)`, which returns `null` in Ground ("`if (scope.figures.scope === 'ground') return null`"): the same line the footer shows today.
- Filter line: `filterLine(scope, all, locale)` (P1.1).
- Open in Journal: `JournalLink` (module-private in `hero-panel.tsx`, uses `journalLinkFor(filter, payload!)`), unchanged.

### Change

1. `OV/hero/hero-panel.tsx`:
   1. Export two pieces for reuse: `export function Totals()` and `export function JournalLink(…)` (the existing function, unchanged body; after O2-1 it uses `NavigationLink`).
   2. `Totals()` renders `<dl className="ov3-hero-facts">` with four rows, in this order: a new `<div className="ov3-hero-row" data-record="flights"><dt>{t(S.flights, locale)}</dt><dd aria-label={t(S.flights, locale)}><NumericValue locale={locale} value={formatNumber(locale, f.flights)} /></dd></div>`, then the existing `km`, `air` and `countries` rows exactly as today (including the N2 notes and the airports sub-line). It reads `scope`, `payload`, `locale` from `useOverview()` and returns `null` when either is missing. The countries row and its source note are shared with the Ground card: move them into one module-private `CountriesRow({ f, payload, locale, ground })` in the same file so the N2 source rule is written once.
   3. `HeroPanel` becomes the Ground card only: delete the flights branches (`spike`, `stubBucket`, the non-ground `dt`/`dd` choices, the `{!ground ? (<> … km … air …</>) : null}` block, `{f.flights > 0 && !ground ? <JournalLink /> : null}`, the footer and its `pickLine` import). Keep its `<section className="ov3-hero-panel" data-scope={f.scope} aria-label={t(S.figures, locale)}>`, the distance lead, the odometer, the countries row and `<JournalLink ground />`. It returns `null` when `f.scope !== 'ground'`.
   4. Remove the now-unused imports (`spike`, `pickLine`, `stubBucket`, `forms` if unused).
2. `OV/hero/records.ts`: delete `stubBucket`. `OV/hero/records.test.ts`: delete the `describe('stubBucket', …)` block and its import; the "record lines" tests stay.
3. Create **`OV/hero/journal-page.tsx`** (new, `'use client'`), exporting `JournalPage({ full }: { full: boolean })`:
   - Imports: `S`, `t` from `../copy`; `Narrator` from `../narrator/narrator`; `useOverview` from `../store/overview-context`; `filterLine` from `./entries`; `ArrivalQuestion`, `EntryList` from `./entry-list`; `JournalLink`, `Totals` from `./hero-panel`; `./hero.css`.
   - Reads `scope`, `all`, `payload`, `locale`, `aggregate` from `useOverview()`. Returns `null` when any of the first three is missing or `scope.figures.scope === 'ground'`.
   - `const lead = full ? filterLine(scope, all, locale) : null`.
   - When `!full`: render the card only if `EntryList` or `ArrivalQuestion` would render (compute `all.next.length > 0 && !aggregate` or `all.figures.awaiting > 0`); otherwise `null`.
   - Markup:
     ```tsx
     <section className="ov3-journal-page" data-scope={scope.figures.scope} aria-label={t(S.journalPage, locale)}>
       {lead ? <p className="ov3-journal-lead">{lead}</p> : null}
       <EntryList latest={full} />
       <ArrivalQuestion />
       {full ? (
         <>
           <Narrator slot="hero" />
           <Totals />
           {scope.figures.flights > 0 ? <JournalLink /> : null}
         </>
       ) : null}
     </section>
     ```
     The lead is a `<p>` slot holding one line in this phase; phase 3 renders its news sentence as its own paragraph before it (see Shared files). Phase 3 renders `<NewsLead clear={full} />` before `{lead ? <p className="ov3-journal-lead">{lead}</p> : null}` in both states and adds `|| news !== null` to the `!full` render condition; phase 8 chooses the paragraph's text (`yearLine` on a year page, else `filterLine`). Keep the lead paragraph the section's first child and the `!full` condition one expression, so both insertions are one-line edits.
4. `OV/hero/hero.css`:
   1. Give the card style to both cards: change "`.ov3-hero-panel {`" to `.ov3-hero-panel, .ov3-journal-page {` and, in that rule, keep `container: hero / inline-size` for `.ov3-hero-panel` only by adding a separate `.ov3-journal-page { container: journal / inline-size; }`. Both get the 16px padding and 20px gap below 1024px from the existing `@media (max-width: 1023px)` block (add `.ov3-journal-page` to its selector).
   2. Change "`[data-region='figures'] > .ov3-hero-panel {`" (inside `@media (min-width: 2176px)`) to `[data-region='figures'] > :is(.ov3-hero-panel, .ov3-journal-page) {`.
   3. Delete `.ov3-hero-footer` and its two declarations in the `max-width: 1023px` block (the narrator now uses `.ov3-page .narrator`, `OV/page/page.css`: 15/24 400 `--text-muted`, 60ch, which is the style of DESIGN.md's "**Narrator is a product pillar.**" paragraph, `:623` today: "It is Commissioner 15/24 400, `--text-muted`, max 60ch").
   4. Add:
      ```css
      .ov3-journal-lead { margin: 0; color: var(--text); font-size: 1.25rem; line-height: 1.625rem; font-weight: 600; text-wrap: balance; }
      .ov3-journal-page .ov3-hero-row[data-record='flights'] dd { font-size: 1.75rem; line-height: 2rem; font-weight: 500; letter-spacing: -0.02em; }
      .ov3-journal-page .ov3-hero-row:not([data-record='flights']) dd { font-size: 1.25rem; line-height: 1.75rem; letter-spacing: 0; }
      .ov3-journal-page .ov3-hero-facts { gap: var(--space-3); }
      @media (min-width: 1024px) { .ov3-journal-lead { font-size: 1.375rem; line-height: 1.75rem; } }
      @media (min-width: 1280px) {
        .ov3-journal-page .ov3-hero-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-5) var(--space-4); }
        .ov3-journal-page .ov3-hero-row { grid-template-columns: minmax(0, 1fr); gap: var(--space-1); }
        .ov3-journal-page .ov3-hero-row dd { text-align: start; }
      }
      @container journal (max-width: 15rem) {
        .ov3-journal-page .ov3-hero-row { grid-template-columns: minmax(0, 1fr); gap: var(--space-1); }
        .ov3-journal-page .ov3-hero-row dd { text-align: start; }
      }
      ```
      The existing `@container hero (…)` rules do not reach the journal page (its container is named `journal`), so the 28px row size of "`.ov3-hero-row dd { font-size: 1.75rem; }`" under 18.75rem does not apply there.
5. `docs/README.md:85`: replace "The figures card (a leading total and static illustration, followed by distance, flight time and geography) lives in [hero-panel.tsx](../apps/next/src/client/overview/hero/hero-panel.tsx) and [records.ts](../apps/next/src/client/overview/hero/records.ts), with figure bucket tests in [records.test.ts](../apps/next/src/client/overview/hero/records.test.ts)." with "The journal page (entries, the question, the narrator's `hero` line, totals and Open in Journal) lives in [journal-page.tsx](../apps/next/src/client/overview/hero/journal-page.tsx), [entry-list.tsx](../apps/next/src/client/overview/hero/entry-list.tsx) and [entries.ts](../apps/next/src/client/overview/hero/entries.ts), with tests in [entries.test.ts](../apps/next/src/client/overview/hero/entries.test.ts); the Ground card and the totals rows live in [hero-panel.tsx](../apps/next/src/client/overview/hero/hero-panel.tsx)."

### Copy

`S.journalPage`, `S.filterLine`, `S.filterLineOne` (P1.2); totals labels and notes exist.

### Tests

**`OV/hero/hero-panel.test.tsx`** (exists): its `hero(payload, filter, locale)` helper renders `<HeroPanel />`; change it to render `<><JournalPage full /><HeroPanel /></>` so the eight `it.each` rows (N2 table) keep reading `[data-record="km"] .ov3-hero-note` and `[data-record="countries"] .ov3-hero-note` (now inside `.ov3-journal-page` for flights and All, inside `.ov3-hero-panel` for Ground). The Ground test ("leads the ground scope with its own distance and source") and the D9 test ("names a filter the Journal cannot apply") keep passing unchanged. Add:

1. Board, `{}`: the region "Latest in the journal" contains, in DOM order, the list "Latest entries", "Did you arrive?", the narrator `.narrator`, the totals (`[data-record="flights"]` first, then `km`, `air`, `countries`) and the link "Open in Journal". `getByLabelText('Flights', { exact: true })` has text "69".
2. Board, `{}`: no `.ov3-journal-lead`; no `.iso` inside `.ov3-journal-page` (no illustration on the flights page).
3. Board, `{ period: { years: [2025] } }`: `.ov3-journal-lead` is "These filters show 12 of your 69 flights." and is the first child of the region; RU «В выборке 12 из 69 перелётов.».
4. Narrator regression: `const line = pickLine('hero', computeOverview(board, {}), computeOverview(board, {}), 'hero-owner', 'en')`; first `expect(line).not.toBeNull()` (if the board fires no `hero` trigger for this owner key, use a payload that does, such as one with 25 or more flights in scope, and say so in the test name), then the `.narrator` text equals `line` and it is before `[data-record="flights"]` and after the list.
5. Ground (`withGround`, `{ scope: 'ground' }`): no region "Latest in the journal"; the region "Totals for the period" holds the odometer `.iso` and no `.narrator`.
6. `full={false}` on the board: the region holds the list (Next row only) and the question, and no `[data-record]`, no `.narrator`, no "Open in Journal".
7. `full={false}` with no booking and no awaiting flight: no region rendered.

**`OV/hero/records.test.ts`**: the `stubBucket` case is deleted with the function.

**`OV/page/overview-page.test.tsx`** (exists): the four region queries `{ name: 'Totals for the period' }` / `{ name: 'Итоги за период' }` (tests "keeps grouped Russian hours…", "saved exact-day preferences…" twice, "reads mobile controls…") become `{ name: 'Latest in the journal' }` / `{ name: 'Последнее в журнале' }`; the Russian hours test keeps "`within(totals).getByText('Время перелётов').nextElementSibling`". The aggregate refresh in "saved exact-day preferences…" then also proves "an aggregate journal renders totals only, without error": add `expect(within(region).queryByRole('list', { name: 'Latest entries' })).toBeNull()` after the refresh.

Playwright: case K in "Playwright cases (written in the final pass)". Existing journeys that read `getByLabel('Flights', { exact: true })` (`capture.test.ts:34`, `navigation.test.ts:259` and `:278`, `read-journeys.test.ts:73`, `performance.bench.ts:123`) keep working without edits: the label stays on the flights `dd`, and `navigation.test.ts:278` (first run, count 0) still holds because first run renders no totals.

### Contract

`DESIGN.md:549`, `:551`, `:267`, `:308`, `:624`, `:713`; ADR 0013:136; GLOSSARY "Lead" (P1.8).

### Acceptance

- Brief: "with a facet applied the lead reads 'These filters show 9 of your 27 flights.'": unit 3 (board numbers 12 of 69; the brief's numbers are its example journal).
- Brief: "an aggregate journal renders totals only, without error": the page test addition above.
- Added: the narrator is between the entries and the totals (unit 4); the flights page has no illustration (unit 2); Ground is unchanged (unit 5); `getByLabel('Flights')` journeys pass.

### Edge states

- No flights: first run; no journal page unless a booking or an awaiting flight exists (then `full={false}`).
- One flight: one entry, no lead, totals "1", narrator per its triggers (usually none under 25 flights).
- About 5,000 flights: totals wrap at thousands separators (`NumericValue` inserts `<wbr>`), as today.
- Aggregate: lead (when filtered), question, narrator, totals, Open in Journal; no entries.
- Zero-result filter: `full={false}` card (Next, question) above the zero card; no totals or dashes (S3's card has none).
- Ground: the Ground card only.
- Dark theme: same tokens as today's hero card.
- Reduced motion: nothing moves.
- Russian: «Время перелётов» is the longest label; at 1280+ it sits above its value.
- 320px / 200% text: the `journal` container query stacks rows under 15rem; the lead wraps with no clamp.

### Size and risk

M. Risk: removing the 80px lead changes the first-viewport rhythm the owner knows; the browser pass at 390, 1024 and 1440 decides spacing (`--space-*` values above are the defaults).

---

## P1.6 Page assembly: the journal page on the left from 1024px, loading skeleton

### Status

`OV/page/overview-page.tsx`:

```tsx
<div data-region="figures" data-first-run={firstRun ? '' : undefined}>
  <NextStrip />
  {firstRun ? <FirstRun /> : zero ? <ZeroResult /> : <HeroPanel />}
</div>
```

`OV/page/page.css`: "`.ov3-globe-band > .ov3-globe-region { grid-column: 1; grid-row: 1; }`", "`.ov3-globe-band > [data-region='figures'] { grid-column: 2; grid-row: 1; …}`", "`grid-template-columns: minmax(0, 1fr) clamp(360px, 33%, 480px);`", "`reading-flow: grid-rows;`" (A5); in `@media (min-width: 2176px)`: "`grid-template-columns: minmax(0, 1fr) clamp(360px, 20%, 480px) clamp(320px, 15%, 380px);`" and "`& > [data-region='figures']:has(> .ov3-next-strip) {`". `OV/page/overview-skeleton.tsx` draws one block "`<div className="ui-skeleton ov3-skeleton-figures" />`" with `min-height: 522px` (`overview-skeleton.css`).

### Data

`firstRun`, `zero`, `groundOnly` are computed in `PageContent` today ("`const zero = scope ? isZeroScope(scope, filter) : false`", "`const groundOnly = scope?.figures.scope === 'ground'`").

### Change

1. `OV/page/overview-page.tsx`:
   1. Replace the `NextStrip` import with `import { JournalPage } from '../hero/journal-page'`.
   2. Replace the figures region's children with:
      ```tsx
      <JournalPage full={!firstRun && !zero} />
      {firstRun ? (
        <FirstRun />
      ) : zero ? (
        <ZeroResult
          onAct={() => {
            zeroAct.current = true
          }}
        />
      ) : groundOnly ? (
        <HeroPanel />
      ) : null}
      ```
      `ZeroResult` keeps its `onAct` exactly as today (its prop is optional, so dropping it would compile and silently break the zero card's focus hand-off through `zeroAct`). With O1 landed, `JournalPage` and `HeroPanel` here are O1's module-scope wrappers (`Journal`, below, and O1's `Hero`).
   3. After O1 step 3: in the module-scope memo wrappers drop the `NextStrip` one and add `const Journal = memo(JournalPage)`; use `<Journal full={…} />` (its only prop is a boolean, so `memo` holds).
2. `OV/page/page.css`:
   1. `.ov3-globe-band > .ov3-globe-region` gets `grid-column: 2;` and `.ov3-globe-band > [data-region='figures']` gets `grid-column: 1;` (both keep `grid-row: 1`).
   2. In `.ov3-globe-band`: `grid-template-columns: clamp(360px, 33%, 480px) minmax(0, 1fr);` and delete `reading-flow: grid-rows;` (DOM order now equals visual order at every width).
   3. In `@media (min-width: 2176px)`: `grid-template-columns: clamp(360px, 20%, 480px) minmax(0, 1fr) clamp(320px, 15%, 380px);` (the Visits per country card, `CountryList` (`.globe-country-card`), has no explicit placement and auto-places into the free cell of row 1, column 3). Do not delete the `& > [data-region='figures']:has(> .ov3-next-strip) { grid-template-rows: auto minmax(0, 1fr); }` rule: change its selector to `& > [data-region='figures']:has(> .ov3-journal-page + *)`. The region holds two children in exactly one state, a zero result with a booking or an awaiting flight (`JournalPage full={false}` above `ZeroResult`); without the rule the region's single `minmax(0, 1fr)` row would hold the journal page and push the zero card into an implicit row.
   4. The `@media (max-width: 1023px)` reset ("`grid-column: auto; grid-row: auto;`") stays: one column, DOM order.
3. `OV/page/overview-skeleton.tsx` and `overview-skeleton.css`: replace the single figures block with a card-shaped skeleton at the journal page's boxes: `<div className="ov3-skeleton-journal">` holding three `<div className="ui-skeleton ov3-skeleton-entry" />`, one `<div className="ui-skeleton ov3-skeleton-line" />` and four `<div className="ui-skeleton ov3-skeleton-total" />`. CSS: `.ov3-skeleton-journal { display: grid; gap: var(--space-3); padding: var(--space-6); border: 1px solid var(--hairline); border-radius: var(--radius-md); background: var(--surface); }`, `.ov3-skeleton-entry { height: 52px; }`, `.ov3-skeleton-line { height: 24px; }`, `.ov3-skeleton-total { height: 32px; }`, `padding: var(--space-4)` below 1024px; delete `.ov3-skeleton-figures` and its three `min-height` rules, and take it out of the shared "`.ov3-skeleton-figures, .ov3-skeleton-globe { height: 100%; }`" selector (the globe keeps it). The heights are first estimates (a row is 8 + 24 + 4 + 20 = 56px less the list gap); the browser pass measures them against the ready page and corrects them so that nothing below moves.
4. `scripts/performance-audit.mjs` (after O1's repair): the Overview readiness check reads `document.querySelector('[data-record="flights"] dd')` instead of `.ov3-hero-lead dd`, and the `overview:scope` sample's done condition reads `[data-region="figures"] [data-scope]` instead of `.ov3-hero-panel[data-scope]`.

### Copy

None new.

### Tests

**`OV/page/overview-page.test.tsx`**:

1. "reads mobile controls and facts before the map while upcoming bookings remain global in a filtered scope" (filter `{ period: { years: [2025] } }`): replace the three Next lines ("`toHaveAccessibleName(/ · [A-Z]{3} → [A-Z]{3} · /)`", "`.ov3-next-route`") with: the button `/^In 3 days · Dubai\s→ Male · /` exists (ruling R2 name, `getAllByRole` is not needed: only the Next row matches); the region "Latest in the journal" starts with the lead "These filters show 12 of your 69 flights."; the order check becomes `[controls, region]`, `[region, map]`, and inside the region `[lead, list]`, `[list, totals]`. The "+N more booked" assertion stays.
2. New, desktop (`viewport(false)`): the same DOM order check (filters, journal page, globe) with no filter, and the first `button` after `[aria-label="Overview filters"]` in DOM order is the Next row (name `/^In 3 days/`).
3. "puts a filter that matches nothing where the figures were on %s": add `expect(within(figures).getByRole('button', { name: /^In 3 days/ })).toBeVisible()` and that it precedes the "Nothing matches" heading; keep "`expect(container.querySelector('.ov3-hero-panel')).toBeNull()`" (the journal page is `.ov3-journal-page`).
4. "shows the first-run state after revalidation removes the last flight": unchanged (`one` holds board row 0 only, a logged 2014 flight, so before the refresh the journal page shows one entry "Mar 28, 2014" and after it there is no booking and no awaiting flight, so no journal page).
5. Ground tests ("renders no aviation chapter under the ground scope", the Russian one): add `expect(screen.queryByRole('list', { name: 'Latest entries' })).toBeNull()`.

Playwright: cases E, F and G in "Playwright cases (written in the final pass)".

### Contract

`DESIGN.md:535` (sides, order), A5's sentence (P1.8).

### Acceptance

- Brief: "at 390, 1024 and 1440px the first text after the filters is the entries list, in DOM, tab and visual order": page test 2, Playwright A, E, F.
- Brief: journal page on the left from 1024px: Playwright E.
- Added: the zero card and the Next row coexist (page test 3); the 2176 layout keeps its third card after the globe (Playwright E).

### Edge states

- No flights: first-run card on the left from 1024px, globe on the right (DOM order unchanged: first-run card, then globe).
- One flight, 5,000 flights, aggregate: as P1.5.
- Zero-result: the Next-and-question card, then the zero card, in the left column.
- Ground: the Ground card in the left column.
- Dark theme: no new colour.
- Reduced motion: nothing moves.
- Russian, 320px, 200% text: one column below 1024px, as today.

### Size and risk

S. Risk: `scripts/performance-audit.mjs` is edited by O1's repair; this phase's two selector edits must follow it.

---

## P1.7 The globe's first centre

### Status

`OV/globe/maplibre-globe.tsx`, camera effect:

```ts
const { globe, travelScope, reduced } = latest.current
const instant = reduced || framed.current !== map
framed.current = map
const center: [number, number] = globe.centroid
  ? [globe.centroid.lon, globe.centroid.lat]
  : restCenter(new Date().getTimezoneOffset())
```

It runs on `[map, ready, props.active]` only, so a filter change never re-frames, and the first framing of a map is a jump (T6). The route-focus effect already computes a route's middle: "`interpolatePosition(unwrapArcCoordinates(geometry), 0.5)`" from `routeGeometry({ from, to })`. `OV/globe/globe.tsx` `OwnedGlobe` passes the props to `GlobeSurface`, which loads the MapLibre module after mount ("`void import('./maplibre-globe')`").

### Data

- `facingRoute(payload, scope)` (P1.1): the newest counted flight of the current scope, when it is 0 to 13 days old; `null` otherwise, in aggregate and in Ground.
- `props.airports` (`MaplibreGlobeProps.airports`, "`airports: OverviewPayload['refs']['airports']`") and `coordinates` (`@kuuki/shared/geo`, already imported in the file) for the two ends.
- `routeGeometry` (`apps/next/src/client/maps/geometry.ts`), `interpolatePosition`, `unwrapArcCoordinates` (`apps/next/src/client/maps/flightcn.tsx`), all already imported in `maplibre-globe.tsx`. They stay inside the lazily loaded MapLibre chunk (`flightcn.tsx` imports `maplibre-gl`), so nothing above the globe waits for them.

### Change

1. `OV/globe/maplibre-globe.tsx`:
   1. Add to `MaplibreGlobeProps`: `facing: { origin: string; destination: string } | null`.
   2. Add a module-level helper `routeMiddle(airports: MaplibreGlobeProps['airports'], route: { origin: string; destination: string }): [number, number] | null` that returns `interpolatePosition(unwrapArcCoordinates(geometry), 0.5)` for `routeGeometry({ from, to })` built from `coordinates(airports[code])`, or `null` when either end has no coordinates or the geometry is `null`. Make the route-focus effect call it too, so the two middles cannot drift.
   3. In the camera effect read `facing` and `airports` from `latest.current` and compute `const center: [number, number] = (facing && routeMiddle(airports, facing)) ?? (globe.centroid ? [globe.centroid.lon, globe.centroid.lat] : restCenter(new Date().getTimezoneOffset()))`. The Ground branch (`bounds`) is unchanged and takes precedence as today. Nothing else in the effect changes: the first framing stays an `instant` jump; entering or leaving Fullscreen flies to the same centre (600ms, or a jump under reduced motion), as it flies to the centroid today.
2. `OV/globe/globe.tsx`, `OwnedGlobe`: `const facing = useMemo(() => facingRoute(payload!, scope!), [payload, scope])` (import from `../hero/entries`), and pass `facing={facing}` to `GlobeSurface`. `GlobeSurface` already spreads its props into `Renderer`.
3. No change to `OV/globe/camera.ts`.

### Copy

None.

### Tests

**`OV/globe/maplibre-globe.test.tsx`** (exists; `makeProps()` gains `facing: null`; the existing `fakeMap()` and `framedProps()` helpers are reused):

1. New: with `framedProps()` plus `airports: { A: { lat: 0, lon: 0, … }, B: { lat: 0, lon: 90, … } }` and `facing: { origin: 'A', destination: 'B' }`, mount with `active`: `flyTo` is not called and the last `jumpTo` centre is close to `[45, 0]` (`toBeCloseTo(45, 3)` and `toBeCloseTo(0, 3)`). Fails today.
2. New: same, with `facing` naming an airport without coordinates: the centre is the centroid `[10, 50]` (regression for the fallback).
3. New: after mount, rerender with a different `facing` and a different `globe.centroid`: no further `jumpTo` or `flyTo` (a filter change keeps the view; guards against adding `facing` to the effect's dependencies).
4. Existing "frames a new map with a jump…", "lands on the framing target when a resize interrupts…" and "turns a globe with nothing to centre on…" pass unchanged with `facing: null`.

**`OV/globe/globe.test.tsx`** (exists; it mocks `./maplibre-globe` at the props level: the stand-in stores each render's props in `maps.card`, read through the file's `card()` helper): add one case. `render(page(<OverviewGlobe />))` (the file's helper: `board.json`, `DEFAULT_PREFS`), `await waitFor(() => expect(maps.card).not.toBeNull())`, then `expect(card().facing).toEqual({ origin: 'TBS', destination: 'IST' })` (flight 69, 13 days before `generatedAt`); click the file's existing "Only JFK-LHR" control and `await waitFor(() => expect(card().facing).toBeNull())` (no JFK ↔ LHR flight in the window).

Playwright: cases H and I in "Playwright cases (written in the final pass)".

### Contract

`DESIGN.md:541`, ADR 0013:157 (P1.8).

### Acceptance

- Brief: "the map's first centre is the newest flight's route inside the window and the centroid outside it, with no camera motion": unit 1 and 2, `entries.test.ts` case 16, Playwright H and I.
- Added: a later filter change does not move the camera (unit 3).

### Edge states

- No flights: `facing` is `null`; the blank first-run globe keeps the time-zone longitude (S11).
- One flight: the route middle when it is under 14 days old; else the centroid, which for one flight is the same middle up to the great-circle versus vector mean difference.
- About 5,000 flights: one `latestEntries(…, 1)` call per scope; no extra pass.
- Aggregate: `null`, centroid.
- Zero-result filter: `latestEntries` is empty, so the centroid (the ghost globe keeps today's framing).
- Ground scope: the ground bounds, as today.
- Dark theme, Russian, 320px, 200% text: no effect.
- Reduced motion: the first framing is already a jump; Fullscreen enter and leave cut instantly, as today.

### Size and risk

S. Risk: an antimeridian route's middle can carry a longitude beyond ±180 from `unwrapArcCoordinates`; MapLibre wraps it, and the route-focus flight already passes such values today.

---

## P1.8 Contract text

### Status

The wave-2 contract agent has run: `DESIGN.md`, ADR 0013 and `docs/README.md` carry the repairs' sentences in the working tree (checked 2026-12-02). Every quote below was found in the working tree; line numbers are the working tree's on that day and are hints only: replace by the quoted text. The brief's line numbers are the base commit's (one higher for `:535` to `:624`, one lower for `:713`).

### Data

None.

### Change

**`DESIGN.md`**

1. `:534` ("**Page and scope.**"; the brief's `:535`). Replace "Next shows global upcoming flights independently of completed-flight filters." with "Next is the first of the journal page's entries and stays global: it shows the next booked flight whatever the completed-flight filters, and the entries after it are the latest counted flights of the current filters."
   Replace "Below 1024px (phones, and tablets while one column is all that fits) the order is filters, compact figures, globe, chapters, in both DOM and reading order; from 1024px the filters are one row above the globe (left) and the figures (right)." with "Below 1024px (phones, and tablets while one column is all that fits) the order is filters, journal page, globe, chapters; from 1024px the filters are one row above the journal page (left, `clamp(360px, 33%, 480px)`) and the globe (right). DOM, reading and tab order are the same at every width."
   Delete A5's sentence, present today (re-checked 2026-12-02; its wording has moved once, so match by its opening words "The DOM order stays filters, figures, globe at every width"): "The DOM order stays filters, figures, globe at every width, so the server's first paint is final; the band sets reading-flow: grid-rows, so from 1024px keyboard focus and the accessibility tree follow the visual order (globe, then figures) in browsers that support it."
   Replace "The figures card leads with flights, then labelled rows for distance, flight time and geography." with "The journal page leads with its entries; the totals below them are labelled rows for flights, distance, flight time and geography."
2. `:546` (the brief's `:547`). Replace "Next is one full-width mobile button with countdown, prominent mono route, date/flight/new-country details and a reserved trailing chevron; it opens the existing flight sheet. Extra bookings link to `/journal?status=upcoming`." with "Entries are one list named Latest entries / Последние записи: Next when a flight is booked, then the latest counted flights of the current filters (two with Next, three without), newest first by date, departure instant and id. Each row is one button that opens the existing flight sheet, with focus returning to the row, and its visible text, in reading order, is its accessible name: a pill (12/16 600, capitals and +0.06em by CSS), the route as two city names (17/24 600; it wraps at the arrow and never truncates; IATA codes in mono when either end has no city), and 13/20 muted details. Next keeps its countdown; the newest past entry reads Today, Yesterday or N days ago while it is within the 14 days ending on the journal's generation day; every other past entry reads its short date. Pills within 14 days of that day, past or future, use `--accent-tint`; other dates use `--surface-inset` with muted text. Details are the weekday and date when the pill is relative, then the flight code, the distance and, for an awaiting flight, Awaiting confirmation / Ждёт подтверждения; Next keeps a new country. Russian rows use the Russian city names only when both airports have one, otherwise the catalogue names, so a line never mixes scripts. Hovering or focusing a row highlights its route on the globe without moving the camera. Extra bookings link to `/journal?status=upcoming` from the Next row. When any counted flight awaits confirmation, one line under the entries asks Did you arrive? / Вы долетели? and links to `/journal?queue=awaiting`."
3. `:548` (the brief's `:549`). Replace the whole paragraph that starts "**Figures card.** One leading fact (80/80 flights at weight 500, or 40/45 ground km) sits beside the static [illustration](#illustration)." with:
   "**Journal page.** One level 1 card, named Latest in the journal / Последнее в журнале. Top to bottom: the lead (only when there is something to say: in this release the filter line, These filters show 12 of your 69 flights. / В выборке 12 из 69 перелётов., at 22/28 600 from 1024px and 20/26 below, balanced, never clamped), the entries, the question, the narrator's `hero` line, the totals and Open in Journal. Totals are four rows below 1280px (labels left in 5.25rem, values right) and a two-by-two grid from 1280px (label above value); under a 15rem container labels and values stack. Flights is 28/32 at weight 500; distance, flight time and geography are 20/28. Countries and territories retain their count-dependent noun and always name their source (in your Passport, last published total, by air, by ground, or by air and ground); airports are the geography sub-line. In the All scope the distance row adds an "includes N km by ground" note whenever completed ground journeys contribute, so the total reconciles with the flight count above it; this is a composition label, not an estimate caption. The duration uses smaller inline units (14/21). Font sizes use rem and line heights are unitless, so the type and reflow thresholds follow the reader's default font size. Values, including grouped hours, can wrap at thousands separators or between duration parts without character-count font shrinking. Padding is 24px from 1024px and 16px below. The page has no illustration. Cards hug their contents instead of stretching to the globe's height. **Ground card.** In Ground scope the journal page gives way to the Ground card: the ground distance (40/45) beside the odometer [illustration](#illustration), then geography and the ground link; no entries, Next, question or narrator."
4. `:550` (the brief's `:551`). Replace "Open in Journal / Открыть в журнале is a full-width 44px link after all facts, followed by the existing narrator's `hero` footer (absent when no trigger qualifies)." with "Open in Journal / Открыть в журнале is a full-width 44px link after the totals. The narrator's `hero` line sits between the entries and the totals (absent in Ground and when no trigger qualifies)." Replace "The year strip, monthly sparklines, deltas, share, review link and "On this day" line remain absent." with "The year strip, monthly sparklines, deltas, share and "On this day" line remain absent; the question replaces the review link."
5. `:556` ("**Bento and sheets.**"). Replace "When no upcoming booking exists, Next retains its global 44px review-queue link if awaiting flights remain." with "Awaiting flights are reached through the journal page's question, with or without a booking."
6. `:266`. Replace "**Built (figures card).** One static illustration accompanies the leading fact at every viewport: the spike for flights (k 0.65), or the odometer with the real scoped distance for Ground (k 0.36)." with "**Built (Ground card).** Only the Ground card has an illustration: the odometer with the real scoped distance (k 0.36), at every viewport. The journal page has none; first run keeps its spike (k 0.65)." Replace "The figure library below records the earlier objects and their available poses; the current card uses only Spike and Odometer." with "The figure library below records the earlier objects and their available poses; the current cards use only Spike (first run) and Odometer (Ground)."
7. `:307`. Replace "**Built (figures card).** Its illustration is static on mouse, touch and keyboard, including reduced motion." with "**Built (Ground card).** Its odometer is static on mouse, touch and keyboard, including reduced motion; the journal page has no illustration."
8. `:540`. After T6's sentence, present today, "It centres on the visit-weighted centre of the airports in scope (Ground scope fits the journeys instead).", add: "When the newest counted flight in the current filters is dated within the 14 days ending on the journal's generation day, the framing centres on the middle of that flight's route instead; the first framing is still a jump, so the camera does not move."
9. `:623`. Replace "per ready section foot, plus the dedicated first-run/zero/globe slots" with "per ready section foot, plus the dedicated first-run/zero/globe slots and the journal page's `hero` line between its entries and its totals".
10. `:714`. Replace "it appears in ready section feet, threshold placeholders and dedicated empty/filter/globe slots" with "it appears in ready section feet, threshold placeholders, dedicated empty/filter/globe slots and above the totals on the journal page".

**`GLOSSARY.md`**, under "## Overview vocabulary", after "### Ghost layer" and its paragraph, add:

```markdown
### Journal page

The first card of Overview: entries, the arrival question, the narrator's line,
the totals and Open in Journal. It replaced the figures card. Ground scope
shows the Ground card instead.

### Entries

The dated rows at the top of the journal page: the next booked flight, which
ignores the filters, then the latest counted flights of the current filters,
newest first by date, departure instant (a flight without one counts as the
latest of its date) and id. The newest past entry reads Today, Yesterday or
N days ago for 14 days; other entries read their date.

### Lead

The line that opens the journal page when there is something to say about the
page as a whole, such as how many flights the filters show. A resting,
unfiltered journal has no lead.
```

**`docs/adr/0013-overview-journal-and-maps-client-decisions.md`**

1. `:90`. Replace the bullet that starts "- **Ground scope and the next strip** ([next-strip.tsx](…), [hero-panel.tsx](…))" with: "- **Ground scope and the journal page** ([journal-page.tsx](../../apps/next/src/client/overview/hero/journal-page.tsx), [hero-panel.tsx](../../apps/next/src/client/overview/hero/hero-panel.tsx)) — По земле describes ground trips only: entries, Next and the arrival question show under Всё and Перелёты, and the Journal's ground link carries no Overview filters because the ground list has none. In a filtered zero and on first run the journal page keeps only Next and the question, above the zero or first-run card, because both are global."
2. After that bullet, add: "- **Journal page entries** ([entries.ts](../../apps/next/src/client/overview/hero/entries.ts), [entry-list.tsx](../../apps/next/src/client/overview/hero/entry-list.tsx)) — the order is the reverse of the Journal's firsts order (`functions/api/_services/firsts.ts`), not `recordFlights().latest`, which picks the lowest id on a shared date; a flight without a departure instant is the latest of its date because firsts puts it last. The sort runs once per payload (a `WeakMap` on the payload object) and a filter change only walks it. Today is the UTC day of `generatedAt`, the clock `nextFlights` uses, so a pill and Next's countdown never disagree. Only the newest past entry is relative; a pill is accent-tinted when its day is 0 to 13 days from today either way. City names come from `refs.airports`; Russian uses `airportAliases` only when both ends have one, so a row never mixes scripts; a missing city prints both ends as IATA codes (`cityNames` in [labels.ts](../../apps/next/src/client/overview/labels.ts), the one copy of the rule). The order comparator `compareEntries`, today (`journalToday`) and the window (`WINDOW_DAYS`, `daysAgo`) live in [next.ts](../../packages/shared/src/overview/next.ts), so shared and client code read one definition. English dates use the app's order (`formatDateOnly`, `formatDayMonth`, `formatWeekdayDate`), the one the Journal prints, so one flight never carries two date orders. Aggregate journals have no entries (rows are groups, not flights), but keep the question, which counts weights. Rows hover the globe through `hoverRoute` (Next through `hoverGhost`), never `focusRoute`, because `focusRoute` moves the camera. The visible route has a no-break space before the arrow so the arrow stays with the origin; `directionText` returns the same characters for every one-flight route string. A row has no `aria-label`: its name is its visible text (pill, route, details, joined by visually hidden " · "), and the pill's capitals are CSS so the name keeps sentence case."
3. `:145`. Replace "the footer shows the winner" with "the journal page shows the winner between its entries and totals", and "`hero:flights` uses a bar of 25 because under 25 flights the spike holds its smallest stack." with "`hero:flights` uses a bar of 25, set when the spike drew the flight count; the bar is kept so the line set does not change."
4. `:166`. Immediately after "The camera frames the travel when the map first shows and on entering or leaving Fullscreen;" (the sentence continues "a filter or scope change keeps the member's view; …"), insert the clause: "the framing centres on the middle of the newest counted flight's route when that flight is in the current scope and 0 to 13 days old (`facingRoute` in [entries.ts](../../apps/next/src/client/overview/hero/entries.ts), computed per scope and read only when the camera frames, so a filter change still keeps the view), otherwise on the centroid;" (ending with a semicolon, so the existing sentence reads on).

### Copy

The contract quotes P1.2's strings; no new copy.

### Tests

Prose only: check every quoted path exists after the build and every claim matches the code (CODING_STANDARDS "Prose only").

### Contract

This item is the contract.

### Acceptance

- Every `DESIGN.md` sentence the brief names for phase 1 (base `:535`, `:547`, `:549`, `:551`, `:267`, `:308`, `:541`, `:624`, `:713`; working tree `:534`, `:546`, `:548`, `:550`, `:266`, `:307`, `:540`, `:623`, `:714`) and the ADR 0013 camera bullet (base `:157`, now `:166`) is edited as above; GLOSSARY has Entries and Lead.
- `grep -n "next-strip\|NextStrip\|figures card" DESIGN.md docs/adr/0013-overview-journal-and-maps-client-decisions.md docs/README.md` prints only historical mentions (none in current-behaviour sentences).

### Edge states

Not applicable.

### Size and risk

S. Risk: the contract agent's edits move lines and may rewrite a sentence quoted here; replace by meaning and keep its additions.

---

## Shared files

| File | Also edited by | Order that avoids rework |
| --- | --- | --- |
| `OV/hero/hero-panel.tsx` | q-hero-page (done: N2, S3), O2-1 (`Link` → `NavigationLink` in `JournalLink`), O1 step 3 (memo wrapper in the page, not this file), phase 3 (none planned) | Repairs first. Phase 1 then splits the file (Totals, JournalLink exported, HeroPanel Ground-only). If O2-1 lands after phase 1, it edits `JournalLink` where it now lives (same file) and `entry-list.tsx` needs nothing (it already uses `NavigationLink`). |
| `OV/hero/next-strip.tsx` | O2-1 (link swap at `:3, 35, 120`) | Phase 1 deletes the file. If O2-1 runs after phase 1, its next-strip edits are void; its `grep` acceptance still holds. |
| `OV/hero/hero.css` | q-hero-page (done: T1, C8 nowrap) | Phase 1 deletes the Next strip rules, including C8's `white-space: nowrap`, after the repairs. |
| `OV/page/overview-page.tsx` | q-hero-page (done), O1 steps 1, 3, 4 (`useOverviewLayout`, memo wrappers, `chaptersVisible`), phases 2, 3, 5, 8; phase 6 reads and copies | O1 → 1 → 2 → 3 → 5 → 8. Phase 1 touches the figures region and the memo list only. |
| `OV/page/overview-page.test.tsx` | q-hero-page (done), O1 (its page test), phases 2, 3, 5, 8 | O1 → 1 → 2 → 3 → 5 → 8. Phase 1 renames the four region queries to "Latest in the journal" and rewrites "reads mobile controls and facts before the map…"; later phases edit only the assertions they name. |
| `OV/page/page.css` | q-hero-page (done: S3, S2, T7, T10a, A5) | Phase 1 only (phase 2's ending has its own `journal-ending.css`; phase 7 is not built). It deletes A5's `reading-flow` line and re-targets the 2176px two-child rule. |
| `OV/page/overview-skeleton.tsx`, `.css` | nobody else | Any time after the repairs. |
| `OV/copy.ts` | q-hero-page (done), phases 2 and 8 (phases 3 and 5 keep their strings in their own modules) | 1 → 2 → 8; phase 1 adds keys after `tomorrow` and one `CountForms` (`daysAgo`). |
| `OV/globe/maplibre-globe.tsx`, `maplibre-globe.test.tsx` | T6, S11, A2, A3, A6, A8, T10 (done in wave 1), phase 3 (`newsRoute`, `newsDirection`), phase 4 (the arc; phase 9's replay fills ride inside it) | 1 → 3 → 4. Phase 1 edits only the camera effect, the props type and `routeMiddle`, and adds `facing: null` to `makeProps()`; phase 3 adds `newsRoute: null`, `newsDirection: null` beside it. |
| `OV/globe/globe.tsx`, `globe.test.tsx` | O1 (memo of `OverviewGlobe` in the page, not this file), phases 3 and 4 | 1 → 3 → 4. Phase 1 adds one `useMemo` and one prop. |
| `OV/hero/entries.ts` (new) | no later phase edits it; phases 2, 3, 5, 8 import `places`, `directionText`, `filterLine` | Phase 1 creates it with `places`, `directionText`, `filterLine`, `facingRoute`, `newestFirst`, `latestEntries`, `pastEntry`, `nextEntry`, and imports `calendarDay`, `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo` from `next.ts`. |
| `OV/hero/entry-list.tsx` (new) | phase 3 (the New mark on marked past rows) | Phase 1 leaves the row content order (pill, sr-only " · ", route, sr-only " · ", details, chevron) and no `aria-label`. Phase 3 inserts `<span className="sr-only">{' · '}</span><NewMark />` right after the route span inside `.ov3-entry-head`, and `aria-describedby={leadId}` on the button. |
| `OV/hero/journal-page.tsx` (new) | phase 3 (news lead), phase 8 (year line) | Phase 1 leaves the lead `<p className="ov3-journal-lead">` as the first child when present. Phase 3 renders `<NewsLead clear={full} />` before it in both `full` states and widens the `!full` condition with `useNewsView().news !== null`; phase 8 replaces `filterLine(…)` with `yearPage !== null ? yearLine(…) : filterLine(…)` in the same `p`. |
| `OV/hero/records.ts`, `records.test.ts` | nobody else | Phase 1 deletes `stubBucket`. |
| `packages/shared/src/overview/next.ts`, `next.test.ts` (new) | phases 2, 3, 8 import them | Phase 1 adds `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo` after `calendarDay`; `chronological` stays; later phases only import. |
| `OV/labels.ts`, `labels.test.ts` | C7 (done), phase 3 (airports fact), phase 5 (`placeName`) | Phase 1 adds `cityNames`; later phases only import it. |
| `apps/next/src/lib/format.ts`, `format.test.ts` | phases 3 and 8 import `formatDayMonth` | Phase 1 adds `formatDayMonth(locale, value, month = 'long')`, `formatWeekdayDate`; later phases only import. |
| `scripts/performance-audit.mjs` | O1 (its repair), phase 8 (`overview:year-step`, `overview:year-burst`) | O1 repair → 1 → 8; phase 1 changes two selectors. |
| `DESIGN.md`, `GLOSSARY.md`, ADR 0013, `docs/README.md` | wave-2 contract agent (done), then phases 2, 3, 4, 5, 8 (phase 6 edits none) | Contract pass → 1 → 2 → 3 → 4 → 5 → 8. Every edit anchors on quoted text. GLOSSARY: phase 1's Journal page, Entries, Lead follow "### Ghost layer"; phase 3 adds after Lead; phase 8 after phase 3's New by air. |

---

## Decisions taken

1. **Where Next and the question live in a zero result and on first run.** The brief keeps Next in a zero result ("Next stays (it is global)") but S3 (built) puts the zero card where the figures card was, and the brief keeps first run "unchanged" while today's first run still shows the Next strip above its card. Default: the journal page renders with `full={false}` (Next row and question only) above the zero or first-run card; no totals, narrator or lead in those states. Why: Next and the awaiting queue are global and today's page already shows them there; the zero card keeps its S3 form.
2. **Zero-result totals.** The brief says "totals show em dashes"; S3 (built, code wins) removed the em-dash card. Default: no totals in a zero result.
3. **Lead type size and the filter line's condition.** The brief applies 22/28 600 to the lead. Default: the filter line uses it, shown whenever `isEmptyFilter(scope.filter)` is false (a period counts; the travel scope alone does not), in flights and All scopes, not in Ground or at zero.
4. **Filter line for a journal of one flight.** "These filters show 1 of your 1 flight." is not English. Default: "These filters show your one flight." / «В выборке ваш единственный перелёт.» (drafted).
5. **Aggregate journals.** The brief: "no entries … The journal page is totals"; acceptance "renders totals only". Default: no entries and no Next (aggregate rows are groups, and today's Next strip in aggregate is already a non-button). The lead, the question, the narrator and Open in Journal stay, because none needs a flight id or an exact date. Read "totals only" as "no entries".
6. **The question in aggregate.** Default: shown with the weighted awaiting count (the old review link did the same).
7. **Tint of a dated pill within 14 days.** The brief says both "pills within 14 days … use `--accent-tint`" and "dates use `--surface-inset`". Default: tint follows distance from today (0 to 13 days either way), whatever the pill says; a date further away is grey. A Next countdown 14 or more days out is grey too (today it is always tinted).
8. **Same-date order.** The brief: "Date, then `departureUtc` (missing last), then id: the Journal's firsts order". Entries are newest first, so the order is the exact reverse: on one date a flight without a departure instant is listed first. Default: reverse, as written in P1.1 rule 2.
9. **"Today" pill when two flights share today.** The brief gives the relative pill to the newest entry only. Default: as written; the second flight of the day shows its date, tinted.
10. **Future-dated counted rows** (a logged flight dated after `generatedAt`'s day): date pill, grey, never "N days ago" with a negative number; the globe does not face it.
11. **Flight code.** The payload carries the raw `flight_number`; the Journal prints `flightCode`. Default: `flightCode` for every row, including Next, which today prints the raw number ("169" on a hand-entered EK row becomes "EK 169").
12. **English date style.** Changed by ruling R1. `formatDateOnly` uses `'en'` (month first) and the Journal prints the same flights with it; the Next strip and the brief use British order ("Tue, 1 Dec", "14 Nov"). Now: the app's order everywhere in the entries ("Tue, Dec 1", "Jul 23", "Nov 14, 2025"), through `formatDateOnly` and two new siblings in `format.ts` (`formatDayMonth`, `formatWeekdayDate`); no `'en-GB'` formatter. Was: `'en-GB'` parts assembled in `entries.ts`. Why: one flight must not carry two date orders between Overview and the Journal. Russian is unchanged.
13. **Accessible name of a row.** Changed by ruling R2. Now: no `aria-label`; the name is the visible text in reading order with visually hidden " · " joins ("Yesterday · Istanbul → Tbilisi · Tue, Dec 1 · TK 382 · 1,330 km · Awaiting confirmation"; a dated row "Jul 23 · Tbilisi → Istanbul · …"). Was: an `aria-label` starting "Open flight ·" with long dates ("Tuesday 1 December", "23 July") that are not printed, which fails WCAG 2.5.3 because the name does not start with, and in parts does not contain, the printed text. The brief's example name is a draft. The button role already announces the action, so "Open flight" adds nothing a screen-reader user lacks, and `S.openFlight` is not added.
14. **Totals labels and sizes.** The brief: "Flights (28/32), Distance, Flight time, Geography (20/28)". Default: Flights at 28/32 weight 500 with the label "Flights" / «Перелёты» (`S.flights`, as in the 390 diagram), the other three at 20/28. The `dd` keeps `aria-label="Flights"` so `getByLabel('Flights', { exact: true })` journeys keep working.
15. **The totals breakpoint.** The brief says "a two-by-two grid from 1280px". Default: a viewport media query at 1280px, plus a `journal` container query that stacks rows under 15rem for 200% text.
16. **Region names.** The journal page is the region "Latest in the journal"; the totals list is not separately named (a named `dl` has no valid role to carry it). The Ground card keeps "Totals for the period".
17. **Narrator markup.** The brief says "the existing `hero` line". Default: `<Narrator slot="hero" />` (the same `pickLine('hero', …)` result) with the page's narrator style 15/24, instead of `.ov3-hero-footer`'s 15/1.6 and 13px below 1024px; DESIGN.md's narrator paragraph (`:623` today, base `:624`) specifies 15/24 for narrator lines.
18. **Globe height.** The brief's section 4.2 globe heights belong to phase 7's `DESIGN.md:94` edit. Default: no globe height change in phase 1; only the column swap.
19. **First-run and zero cards on the left.** The brief's layout section shows only the journal page. Default: whatever the figures region holds sits on the left from 1024px, so DOM and visual order agree in every state.
20. **A5's `reading-flow`.** With the journal page first in DOM and on the left, the rule is a no-op. Default: delete it and A5's contract sentence; rewrite q-hero-page's A5 Playwright request as Playwright F.
21. **`DESIGN.md:557` and `docs/README.md:85`.** The brief does not list them for phase 1, but both describe the review link or the figures card that phase 1 removes. Default: edit them in P1.8 and P1.5.
22. **Same city at both ends** (SVO → VKO prints "Moscow → Moscow"). Default: printed as is; the shared `cityNames` / `places` rule has no exception, and phase 2 imports this `places` rather than keeping a fallback of its own.
23. **Hover on touch.** Rows set `hoverRoute` on `mouseenter` and `focus`; a tap focuses the button and opens the sheet in the same gesture. Default: accept the brief highlight on tap; the sheet covers the globe.
24. **Pill padding.** No 2px spacing token exists and the repository has no token lint. Default: `2px var(--space-2)`.
25. **Skeleton heights.** The brief asks for skeletons at final boxes without numbers. Default: first estimates in P1.6, corrected by Playwright G.
26. **Pill capitals by CSS, not code** (changed). The brief says "Pills are upper-cased in code, as Next's is". Now: the DOM holds sentence case ("Yesterday", "Jul 23", «13 дней назад») and `.ov3-entry-pill` sets `text-transform: uppercase` with the eyebrow's 12/16 600 +0.06em. Was: `toLocaleUpperCase(locale)` in the view. Why: with no `aria-label` (Decision 13) the pill text is the start of the row's name, and screen readers spell some all-capital words ("IN", "JUL") letter by letter; DESIGN.md's eyebrow is already a CSS-uppercase style, and the page's `lang` gives Russian capitals. Visible result is identical.
27. **No hover transition on rows** (changed, ruling R6). Was: `transition: background-color var(--dur-fast) var(--ease-out)`. Now: `transition: none` on `.ov3-entry` (it also removes the shared `.ui-button` colour transition there); the hover background changes at once, which also gives reduced motion its still form without a media query.
28. **One copy of the shared rules** (changed). Was: the order inside `newestFirst`, the city rule inside `places`, private date helpers in `entries.ts`. Now: `compareEntries` in `packages/shared/src/overview/next.ts`, `cityNames` in `OV/labels.ts` (the exact shape phase 5 asks for), `formatDayMonth` and `formatWeekdayDate` in `apps/next/src/lib/format.ts` (the name and output phase 8 asks for). Why: phases 3, 4 and 8 each said they would add a comparator if phase 1 had none, phase 3 and phase 5 each a city helper, phase 8 a day-month formatter; building them once here means no later phase writes a second copy. `places` stays as the row wrapper phase 2 imports.
29. **The 2176px two-child rule is kept, not deleted** (changed). Was: delete `[data-region='figures']:has(> .ov3-next-strip)`. Now: re-target it to `:has(> .ov3-journal-page + *)`. Why: a zero result with a booking still puts two cards in the region, which the single-row grid at 2176px cannot hold.
30. **Unit test for the entries list renders no flight sheet** (changed). Was: `<OverviewFlightSheet />` beside `<EntryList />`. Now: a bus probe only; the click asserts `history.pushState`. Why: the sheet lazy-loads `capture/flight-panels`, and opening is the sheet's own tested behaviour; focus return is Playwright B.
31. **Playwright cases move to one final section** (ruling R9). Items now point at cases A to K at the end; the browser checks the spec previously described with a MapLibre handle (D, H, I) are rewritten as screenshot comparisons, because `apps/next/tests/map.test.ts` reads no camera state.
32. **Today and the window live in `next.ts`** (changed, `interfaces.md` conflict 2). Was: `journalToday`, `WINDOW_DAYS`, `daysAgo` exported from the client `entries.ts`. Now: exported from `packages/shared/src/overview/next.ts` beside `compareEntries`, and imported by `entries.ts`. Why: phase 3's shared `news.ts` needs the same day and window and cannot import from the client.
33. **`directionText`** (new, `interfaces.md` conflict 4). One-flight route strings are `` `${p.from}${noBreak(' →')} ${p.to}` `` for cities and codes alike, built in `entries.ts`; the row renders the same characters from its two place spans. Why: phases 2, 3, 5 and 8 each spelled the arrow's spacing differently.

---

## Not in this phase

- The news sentence ("Since Tuesday: …"), the `seen` record, its write, the prefs schema change and "New" marks on rows or chapters (phase 3). The lead slot is built; nothing writes a news line into it.
- The outside-filters line and the news-day route mark on the globe (phase 3).
- The arc, or any motion, including a camera move to the new route (phase 4). The first centre is a jump.
- The ending (first entry, Passport door, "Nothing booked. The next line is blank.") (phase 2). T9's "N flights in your journal since …" line stays until then.
- Sentence headlines in chapters and the narrator slot in `ChapterCard` (phase 5).
- Year arrows and the year line in the lead (phase 8).
- The shelf, spreads and globe heights that follow the viewport (phases 6 and 7; phase 7 is not built).
- Replay country fills and the reduced-motion scrubber change (phase 9).
- Ground trips in the entries (cut by the brief); a Russian city-name catalogue (cut).
- Any server, payload, `OverviewPayload` type, `computeOverview`, prefs or D1 change.
- Any new React context state; everything is derived per payload or per scope in components and a module `WeakMap`.
- The `next/link` → `NavigationLink` swap in files this phase does not otherwise touch (`OV/page/page-states.tsx`, `OV/sections/rankings/travel-patterns.tsx`): that is O2-1.

---

## Playwright cases (written in the final pass)

All cases go in one new file, `apps/next/tests/overview-journal.test.ts`, written in the final pass by the agent that can run a production build and Playwright (ruling R9); phase implementers do not write it. Account set-up copies the module-private `journalAccount(page, origin)` from `apps/next/tests/read-journeys.test.ts` (it signs up, returns `create(date, flightNumber, details)` posting `POST /api/flights` with JFK → BOS unless `details` gives `origin` and `destination`, and `awaiting(number, details)`, which creates a flight two days ahead and PATCHes it to yesterday, asserting `lifecycle_state === 'awaiting'`). Dates are computed from the test's own clock in UTC, as `awaiting` does. No screenshot is committed (ruling R3); comparisons stay in memory. Captures stay in the scratchpad `proto/` folder (ruling R3); the sign-off note, if any, carries numbers and file names only. Copy `journalAccount` without its module-level `journalCookies` cache: that cache makes every test in a file share one account, so Seed S would be created again by each case and the rows, counts and tab order below would include the earlier cases' flights. Each case signs up its own account; H and I are one test (I continues H's account).

**Seed S** (used by A to G, J, K): `awaiting('382', { origin: 'IST', destination: 'TBS' })` (yesterday, awaiting); `create(<20 days ago>, 'SU 2130', { origin: 'SVO', destination: 'IST' })`; `create(<40 days ago>, '100')` (JFK → BOS); `create(<9 days ahead>, 'FZ 712', { origin: 'TBS', destination: 'DXB' })` (booked); `create(<30 days ahead>, '200')` (a second booking, for "+1 more booked"). If a past-dated `create` comes back `awaiting` rather than `logged`, the cases below still hold except where they count awaiting flights (J): read the count from the page instead.

- **A. First text after the filters.** Seed S. Viewports 390×844, 1024×768, 1440×900; EN. Steps: `goto('/overview')`, wait for `.ov3-entries`. Expected: walking the DOM from `[aria-label="Overview filters"]`, the first following element with non-empty text is inside `.ov3-entries` (no filter is applied, so no lead); focusing the last focusable control inside the filter bar and pressing Tab focuses the button named `/^In 9 days/`; at 390 that button's top is above the top of `.ov3-globe-region`; at 1024 and 1440 its left is left of `.ov3-globe-region`'s left.
- **B. Open and return.** Seed S, 1440×900. Steps: click the button named `/^Yesterday ·/`; wait for `getByRole('dialog')`; press Escape; wait for the dialog to close. Expected: the dialog opened; after it closes, `document.activeElement` is that same button (compare with `evaluate` on the element handle).
- **C. Nothing truncates.** Seed S, 320×640, EN and RU (switch the language the way `apps/next/tests/navigation.test.ts` does, through the Settings radio "Русский" or the account menu's "EN" / "RU" item, then return to `/overview`). Steps: set `document.documentElement.style.fontSize = '200%'` and inject the WCAG 1.4.12 text-spacing style (`* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important } p { margin-block-end: 2em !important }`). Expected: no element inside `.ov3-journal-page` other than `.sr-only` spans (1px wide by design, so their `scrollWidth` always exceeds their `clientWidth`) has `scrollWidth > clientWidth + 1`; every `.ov3-entry-place` and every `.ov3-entry-pill` rect lies inside the `.ov3-journal-page` rect; no element in the card has computed `text-overflow: ellipsis` or `-webkit-line-clamp` other than `none`.
- **D. Hover highlights, the camera stays.** Seed S, 1440×900. Steps: wait for `.globe-surface[data-webgl-ready="true"]` (as `map.test.ts` does); screenshot the globe canvas (`before`); hover the button named `/^Yesterday ·/`, wait 300 ms, screenshot (`hovered`); move the mouse onto the page heading area, wait 300 ms, screenshot (`after`). Expected: `hovered` differs from `before` (the thicker route and its still glyph); `after` equals `before` within a 0.1% pixel tolerance, so the camera did not move. There is no MapLibre handle in the tests to read a centre from; the screenshots are the measure.
- **E. Columns.** Seed S. Expected: at 1024×768 and 1440×900, `.ov3-journal-page`'s rect `right` ≤ `.ov3-globe-region`'s `left` and their `top` values differ by at most 1px; at 2560×1440 `.globe-country-card`'s `left` ≥ `.ov3-globe-region`'s `right`; at 1023×768 `.ov3-journal-page`'s `bottom` ≤ `.ov3-globe-region`'s `top`.
- **F. Tab order.** Seed S, 1440×900. Steps: wait for `.globe-surface[data-webgl-ready="true"]` (the canvas exists only after the lazy MapLibre chunk mounts); focus the last focusable control in the filter bar, then press Tab repeatedly, recording each focused element. Expected order: the Next row (`/^In 9 days/`), the link "+1 more booked", the row `/^Yesterday ·/`, the row `/^\w{3} \d{1,2} · Moscow/` (the 20-day-old flight, a date pill), the link "Confirm in Journal", the link "Open in Journal", the globe canvas (accessible name "Globe"). This replaces q-hero-page's A5 request ("Tab from the last filter control enters `.ov3-globe-region` before `[data-region='figures']`"), which this phase reverses.
- **G. Skeleton height.** Seed S, 390×844 and 1440×900. Steps: open `/journal`; route every request whose URL path is `/overview` and whose query has `_rsc` (the client navigation's RSC fetch; the Overview data is read on the server, so delaying `/api/me/overview/data` would not hold the skeleton) and hold it; click the Overview navigation link; read `.ov3-skeleton-journal`'s height; release the held requests; wait for `.ov3-journal-page`. Expected: the two heights differ by at most 24px (the guard for the estimates in P1.6 change 3).
- **H. First centre faces a new route, without motion.** Seed: `awaiting('382', { origin: 'IST', destination: 'TBS' })` (yesterday) plus `create(<200 days ago>, '100')` and `create(<400 days ago>, '101')` (JFK → BOS). 1440×900. Steps: `goto('/overview')`; wait for `data-webgl-ready="true"`; take four canvas screenshots 500 ms apart (`f1` to `f4`); then PATCH the IST → TBS flight's `date` to 20 days ago (`page.request.patch('/api/flights/<id>', { headers, data: { date, timezone: 'UTC' } })`, as `awaiting` does), reload, wait, screenshot (`far`). Expected: `f1` to `f4` are identical (no camera motion after the canvas shows); `far` differs from `f1` (the first view faced the route). The exact centre (the route's middle) is unit test 1 of P1.7.
- **I. Outside the window, the centroid.** Same test and account as H, continuing after it. Steps: PATCH the date to 14 days ago, reload, wait, screenshot (`day14`); PATCH it to 13 days ago, reload, wait, screenshot (`day13`). Expected: `day14` equals `far` (both are the centroid view; the routes drawn are the same); `day13` differs from `far`.
- **J. The question.** Seed S, 390×844. Expected: "Did you arrive?" is visible below `.ov3-entries` (its top ≥ the list's bottom); the link "Confirm in Journal" (one awaiting flight) has `href="/journal?queue=awaiting"`; clicking it lands on `/journal?queue=awaiting`, where the review queue shows the flight "TK 382" (or the flight code the Journal prints for it).
- **K. Totals layout.** Seed S. Expected: at 1440×900 the four `dt` inside `.ov3-journal-page .ov3-hero-facts` have exactly two distinct `left` values; at 1024×768 they have one, and every `dd`'s `right` is within 1px of the facts list's `right`; at 320×640 with root font size 200%, every `dt`'s `bottom` ≤ its `dd`'s `top` and no `dd` has `scrollWidth > clientWidth + 1`.

## Verification

Date: 2026-12-02. Claims tested against the working tree, the base commit, the fixtures and the other phase specs: 96.

Corrections (each one line):

1. "`DESIGN.md` is unmodified; the contract agent has not run" was false: `DESIGN.md` (169 lines), ADR 0013 and `docs/README.md` are modified; A5, T6 and N2 sentences are present. P1.8 and Depends on now quote the working-tree text and give both line numbers (`:535`→`:534`, `:547`→`:546`, `:549`→`:548`, `:551`→`:550`, `:557`→`:556`, `:267`→`:266`, `:308`→`:307`, `:541`→`:540`, `:624`→`:623`, `:713`→`:714`).
2. ADR 0013 bullets are at `:90`, `:145`, `:166`, not `:86`, `:136`, `:157`.
3. `board.json` has no SVO, so the synthetic fixture's SVO → IST row would have printed codes, not "Moscow → Istanbul": the fixture now adds SVO to `refs.airports`.
4. `apps/next/tests/map.test.ts` reads no camera state; cases D, H and I now compare screenshots.
5. Case G delayed `/api/me/overview/data`, but Overview's data is read on the server inside the RSC request; it now holds the `_rsc` request.
6. `.ui-button` sets `place-items: center` (`ui.css`); the row grid would have centred its head and details. Added `justify-items: stretch`.
7. Deleting the 2176px `:has(> .ov3-next-strip)` rule would break a zero result with a booking (two children in a one-row grid); it is re-targeted instead.
8. `.ov3-skeleton-figures` also sits in a shared `height: 100%` selector with the globe skeleton; the change now says to remove it there too.
9. Case F listed "+N" after the entry rows; the link sits in the Next row's `<li>`, so it follows the Next row.
10. `JournalPage` used `aggregate` without reading it; `ArrivalQuestion` used an undefined `awaiting` and read an unused `aggregate`. Fixed.
11. "If the token lint objects": the repository has no token lint.
12. The entries unit test rendered `OverviewFlightSheet`, which lazy-loads `capture/flight-panels`; replaced by a bus probe and a `pushState` assertion.
13. The narrator style is in DESIGN.md's "Narrator is a product pillar" paragraph (`:623`), not `:624`.
14. The spec text carried literal U+00A0 and U+202F characters; now written as escapes (ruling R4).
15. Phases 3, 4, 5 and 8 each planned their own comparator, city helper or day-month formatter "if phase 1 has none"; phase 1 now exports `compareEntries`, `cityNames`, `formatDayMonth`, `formatWeekdayDate`.
16. The narrator unit test could pass vacuously if `pickLine` returned `null`; it now asserts non-null first (the board's 69 flights clear `hero:flights`' bar of 25).
17. Confirmed true, no change: `Button` renders non-string children in one direct `<span>` (`button.tsx`), so `display: contents` works; `useOpenFlight`, `setHoverRoute` (no caller yet), the globe's 3.5 width and still glyph for `hoverRoute`, `restCenter`, `framed`/`instant`, `interpolatePosition`/`unwrapArcCoordinates`/`routeGeometry`, `flightCode`, `airportAliases` (five airports), `isEmptyFilter`, `forms.flightsOf` RU forms, board facts (69 counted, 3 awaiting, 12 in 2025, flights 70 and 71 booked, 69 is 13 days old on `generatedAt`), n1 facts, `tokens.test.ts` contrast test, `.sr-only`, `getByLabel('Flights')` journeys. The journal page is in the server HTML: `app/(member)/overview/page.tsx` reads the payload on the server and renders `OverviewPage`, whose `PageContent` renders the band from the payload; every date derives from `generatedAt` and the row, never the client clock. Nothing is added to the page context (brief 7.1): entries, `facingRoute` and the filter line are derived per payload or scope, the sort cache is a module `WeakMap`.

Rulings applied: R1 (every English date in rules, copy table, tests, edge states and contract text now month-first: "Tue, Dec 1", "Jul 23", "Nov 14, 2025", "Jan 1, 2020"); R2 (no `aria-label` on rows; visible text plus hidden " · " joins; "Open flight" prefix and long dates dropped; pill capitals by CSS); R4 (escapes only); R5 (keys stay in `OV/copy.ts`, which DESIGN.md `:714` allows: "inline `{en, ru}` pairs or `locale-en` / `locale-ru` spans"); R6 (row hover transition removed); R7 (checked: no context state, MapLibre still loads after mount, no migration); R9 (all Playwright moved to the final section, A to K).

Decisions changed: 12 (date order), 13 (accessible name), and new 26 (pill capitals by CSS), 27 (no hover transition), 28 (shared helpers), 29 (2176px rule kept), 30 (no flight sheet in the unit test), 31 (Playwright section).

Open:

- Whether a flight created through `POST /api/flights` with a past date is `logged` or `awaiting` decides one count in case J; the case reads it from the page.
- ICU on the Workers runtime was not checked for these formats; the risk is the same one `formatDateOnly` already carries.
- Settled in `interfaces.md` (conflicts 3 and 6): phase 3 uses `cityNames` for its airports fact and inserts its mark into the row's visible content, with no `aria-label` and no "Open flight" prefix.

### Settlement pass (2026-12-02/03, against `interfaces.md`)

Edits applied from `interfaces.md` "Edits per phase / phase-1.md":

1. P1.1: `journalToday`, `WINDOW_DAYS = 14`, `daysAgo` added to the `next.ts` block beside `compareEntries`, with rules 1 and 4 moved there and the reason (shared `news.ts` cannot import from the client); `next.test.ts` cases for them.
2. P1.1 `entries.ts`: the three removed from its exports and imported from `@kuuki/shared/overview/next`; `directionText(p: Places): string` added with its rule; `noBreak` added to the `format` import (Change 4); entries test case 1 now tests `directionText`.
3. Rule 10 rewritten to `noBreak(' →')` then an ordinary space (the characters `directionText` returns).
4. P1.3 markup uses `{noBreak(' →')}{' '}`; the R4 sentence says the no-break space comes from `noBreak` and tests write the escape.
5. P1.3: the phase 3 insertion point (`sr-only " · "` plus `NewMark` after `.ov3-entry-route`, `aria-describedby={leadId}`) recorded after the row content.
6. P1.5: `<NewsLead clear={full} />` before the lead paragraph in both states, the widened `!full` condition, phase 8's choice of text; "phase 3 prepends" replaced.
7. Shared files: `next.ts`, `entries.ts`, `labels.ts` rows as `interfaces.md` words them; `entry-list.tsx` and `journal-page.tsx` split into their own rows; `overview-page.tsx`, its test, `page.css`, `copy.ts`, the globe files, the audit script and the contract files now carry the settled edit order.
8. Playwright: captures stay in the scratchpad `proto/` folder (R3).
9. Added the "Build notes" block; Depends on's O1 row now says O1 and O2 land first and what to hold if O1 is missing. Decisions 32 (today and window in `next.ts`) and 33 (`directionText`) added; Decision 22 no longer points at a phase 2 `places`.

Ten claims re-tested against the working tree (each re-read, not taken from the first pass):

1. `compareEntries` order: `functions/api/_services/firsts.ts` `compareFlights` is date string, then `departure_utc` with `null` after any instant, then id. Holds. Found: `compareEntries(b, a)` alone would sort a malformed date such as `'nope'` first, contradicting rule 2; the partition is now explicit.
2. `journalToday` equals `nextFlights`' today (`calendarDay(generated.toISOString().slice(0, 10))` when finite) in `next.ts`. Holds; `next.ts` already imports `OverviewPayload`.
3. Date strings (Node ICU 78.3, `timeZone: 'UTC'`): "Jul 23", «23 июл.», "July 23", «23 июля», "Thu, Sep 24", «чт, 24 сент.», "Tue, Dec 1", «вт, 1 дек.», "Sat, Oct 10", "Nov 14, 2025", «14 нояб. 2025 г.». Holds.
4. `filterLine` copy calls: `t` is `(pair, locale) => pair[locale]`; rule 14 called `t(S.filterLine)` and `t(S.filterLineOne)` without a locale, a type error at build. Fixed. `forms.flightsOf` RU gives «21 перелёта», «22 перелётов», «69 перелётов». Holds.
5. Row layout through `Button`: non-string children render in one `<span>`, and `ui.css` targets `.ui-button > span > svg`; the spec's `.ov3-entry > svg` matched nothing under `display: contents`. Fixed to `.ov3-entry.ui-button > span > svg`.
6. Row names in jsdom: no stylesheet is applied, so spans are inline and the name joins pill, hidden " · ", route and details with no extra spaces; `\s` in the regexes covers U+00A0. Board facts behind the names: flight 70 `EK 169`, airline EK (so `flightCode` prints "EK 169"), MV already in the Passport (no "a new country"); 69 is TBS → IST `TK 168`, 1,324 km, awaiting, 13 days before `generatedAt`; 68 `TK 167`, 1,325 km; 3 awaiting; 12 flights in 2025; QR flights 64 and 54 newest. Holds.
7. Focus path: `useOpenFlight` calls `navigation.captureOpener()` (reads `document.activeElement`) then pushes `?flight=`; `restoreFocus()` focuses the opener while it is connected. The lifetime that `isCurrent()` checks is created by an unconditional effect, so with `live={false}` the click still pushes `/dev/overview?flight=69` under the mocked pathname. Holds. Changed: `useOpenFlight` is called once in `EntryList` (it also subscribes to URL and history events) and passed to the rows.
8. Hover without camera motion: `routeKey` sorts codes (`'IST-TBS'`); the route width expression reads `hoverRoute ?? focusRoute` at 3.5; the still glyph comes from `props.globe.routes` when no replay plane runs; only the `focusRoute` branch calls `moveCamera`. Holds.
9. First centre: `latest.current` is the whole props object, so `facing` and `airports` are readable in the camera effect, whose dependencies stay `[map, ready, props.active]`; `maplibre-globe.test.tsx` keeps the real `interpolatePosition` and `unwrapArcCoordinates` (only `FlightPlane` is mocked), so the [45, 0] middle is computable; `framedProps()` centres on [10, 50]. Holds. `globe.test.tsx` does mock the renderer at props level (`maps.card`), so the hedge "skip if not" is replaced by a concrete case (JFK ↔ LHR's only board flight is from 2019, so `facing` is `null`).
10. Page assembly: `ZeroResult({ onAct }: { onAct?: () => void })`; the spec's replacement markup dropped `onAct`, which compiles and silently breaks the `zeroAct` focus hand-off. Fixed: kept as today, and the markup names O1's wrappers when O1 has landed.

Also found while re-testing: DESIGN.md's A5 sentence now reads "…; the band sets reading-flow: grid-rows, so from 1024px keyboard focus…" (quote updated; the other seventeen P1.8 quotes and the ADR 0013 and `docs/README.md` quotes each match once); Playwright C would have failed on every `.sr-only` span (1px wide by design), now excluded; `journalAccount` caches its cookies at module scope, so copied unchanged it would put Seed S into one account once per case, now one account per case and H with I in one test; case F now waits for the canvas; the ADR 0013 camera clause now ends with a semicolon so the existing sentence reads on; `next.test.ts` runs under `functions/vitest.config.ts`, not the Next app's config (Build notes give both commands).

Not re-tested here: ICU on the Workers runtime (unchanged risk, see Open) and anything that needs a browser (Playwright cases A to K).
