# Phase 4. One arc (and the phase 9 gap check)

Implementation spec for phase 4 of the brief `.scratch/overview-opens-at-today/spec.md` (section 4.5 "Motion", the arc row and the six "Arc rules"; section 6.1 phase 4; section 7.1). The owner took option (a) on open question 1 ("May one plane fly the new route?"). All paths are relative to the worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. `OV` = `apps/next/src/client/overview`. Code is quoted, never located by line number alone; where a line number is given it is that of the working tree on 2026-12-02 and only a hint.

## Build notes

Names follow `redesign/interfaces.md`; where this file and that one disagree, `interfaces.md` wins.

Must exist before phase 4 starts (check each with `grep`; if one is missing, stop and report which phase has not landed, do not substitute a local version):

- Audit repairs, wave 1 and 2 (built): `motion` state `{ reduced, read }` and `ReplayTransport`'s `onOpen` (A8), the camera effect's `touch` handler (T6), `totals` and the fill effect (T10c), `OverviewGlobe`'s `blank` prop (S11), `attachGlobeGestures` (A2, A3).
- O1 and O2 (`specs/optimize.md`): `useOverviewFilter()` exported from `OV/store/overview-context.tsx`, `useOverview().filter` being the shown (deferred) filter, `memo(OverviewGlobe)` in `OV/page/overview-page.tsx`.
- Phase 1: `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo` in `packages/shared/src/overview/next.ts`; `facingRoute` in `OV/hero/entries.ts`; `MaplibreGlobeProps.facing` and `routeMiddle` in `OV/globe/maplibre-globe.tsx`; `makeProps()` in `maplibre-globe.test.tsx` with `facing: null`.
- Phase 2: nothing.
- Phase 3: `SeenMark`, `SeenRecord`, `seenAfter` in `packages/shared/src/overview/seen.ts`; `News` (with `newest`) and `computeNews` in `packages/shared/src/overview/news.ts`; `NewsProvider`, `useNews()` returning `{ news, loaded, leadId, markShown }`, `useNewsView()` returning `route` and `direction`, with inert defaults outside a provider, in `OV/news/news-context.tsx`; `MaplibreGlobeProps.newsRoute` and `newsDirection`, the `['in', …]` width test and the news glyph drawn from `newsDirection`; `OwnedGlobe` passing `newsRoute` and `newsDirection`; the `page()` helper in `globe.test.tsx` taking `seen`; `fixture === 'news'` in `apps/next/src/app/dev/overview/page.tsx`.

Items that need O1: P4.4 only (`useOverviewFilter()` for change detection, and the shown filter for the candidate). P4.1, P4.2, P4.3, P4.5, P4.6, P4.7 and P9.1 to P9.4 do not; P9.3's probe adds `useOverviewFilter()` because O1 has landed.

Unit tests for the files this phase touches (run from the workspace root):

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/globe/arrival-arc.test.ts src/client/overview/globe/use-arrival-arc.test.tsx src/client/overview/globe/globe.test.tsx src/client/overview/globe/maplibre-globe.test.tsx src/client/overview/globe/replay-transport.test.tsx src/client/maps/flightcn.test.tsx`
- `pnpm --filter @kuuki/next typecheck` and `pnpm --filter @kuuki/next lint` (`oxlint --deny-warnings`: a `react/exhaustive-deps` warning fails it, so every dependency list below is complete).

Playwright cases are written in the final pass.

## Summary

What the owner sees after this phase that they did not see before:

- The morning after a flight, on the first load that shows that flight as new, the globe appears already facing the route (phase 1) with every route at full strength and nothing moving (the news route at its ordinary weight, no glyph yet). 300 ms after the map is ready and at least half of the globe card is on screen, one plane fades in at the origin airport and leaves it. The route's line thickens over the first 200 ms, while the plane fades in. The plane reaches the destination 1.1 s after it left, then fades out over 200 ms while the still plane glyph fades in at the middle of the route. 1.3 s in all. Afterwards the map is exactly the phase 3 news-day still state: the thicker route and its mid-arc glyph.
- Any press of a key, a pointer down or wheel on the globe, a filter or scope change, Play, Fullscreen, switching tabs or scrolling the globe below half in view ends the motion at its final state at once. A filter or scope change, Play, Fullscreen or turning the globe by hand before it starts cancels it for good.
- On a phone the globe is below the first viewport on a news day, so the plane flies when the owner scrolls the globe half into view.
- It happens once. A reload, a return from another page, a remount, a second device or a second tab the same day show the still state with no plane.

What stays exactly as it is:

- Every number, word, figure and mark on the page. No text changes during or after the arc; the plane is not announced; no string is added in phase 4.
- The camera: the arc never moves it. Route opacity: the arc never dims or lights a line.
- Replay (Play, its transport, its clock, its planes and fills), Fullscreen, the legend, the country list, route cards, gestures, keyboard turning of the globe.
- Under reduced motion, in Ground scope, in an aggregate journal, for a new flight outside the filters, with no seen record (a baseline visit), and when the globe is unavailable, the page is exactly the phase 3 page (phase 3 already draws the still glyph the way the flight flew).

## Depends on

Build order is 1, 2, 3, 4, 5, 8, 6. Phase 4 needs:

1. **Audit repairs, wave 1 (built, stable).** From `impl/p-globe-report.md`:
   - A8: `ReplayTransport`'s `onOpen` and the `motion` state `{ reduced, read }` in `OV/globe/globe.tsx` (`const [motion, setMotion] = useState({ reduced: true, read: false })`). Phase 4 uses `motion.read` to wait for the real preference before offering the arc.
   - T6: the camera effect in `OV/globe/maplibre-globe.tsx` (`const instant = reduced || framed.current !== map`) with its `touch` handler (`if (event.originalEvent) moved = true`). Phase 4 adds one call there.
   - T10c: the single `totals` flag (`const totals = props.still || !props.timeline.length`) and the separate fill effect. Phase 4 changes neither.
   - S11: `OverviewGlobe`'s `blank` prop (a first-run globe has no news and no arc).
   - A3 and A2 (`OV/globe/gestures.ts`, `attachGlobeGestures`): arrow keys on the canvas call `map.panBy(offset, { duration: 300 }, { originalEvent: event })` (after `event.stopPropagation()`, which does not stop a window capture listener), and a one-finger horizontal swipe on a coarse pointer calls `map.jumpTo({ center }, { originalEvent: event })`. MapLibre 6.13.0 fires `movestart` with that event data (`MapMovementEvent('movestart', eventData)` in `maplibre-gl-dev.mjs`), so both reach the `touch` handler as a member move; `setMinZoom`/`setMaxZoom` and the camera effect's own `jumpTo`/`flyTo`/`fitBounds` fire `movestart` without `originalEvent`.
2. **Audit repair O1 (store context split, `specs/optimize.md`).** Phase 4 needs `useOverviewFilter()` from `OV/store/overview-context.tsx` (the applied filter, updated in the urgent render) only to detect a filter or scope change and end the arc in the same frame as the click. It does not exist yet (`grep useOverviewFilter` finds nothing); O1 adds it. After O1, `useOverview().filter` is the shown (deferred) filter that `scope` was computed from; the arc's candidate uses that pair, never the applied filter (O1's hazard (a)). O1's step 3 wraps `OverviewGlobe` in `memo` in `OV/page/overview-page.tsx`; phase 4 adds no prop to `OverviewGlobe`, so that memo is untouched. The applied filter is read only inside `ArcFilterEnd`, a child of `OwnedGlobe` that renders nothing (P4.4), so a filter click re-renders that child alone in the urgent render, not the globe. O1 lands before every redesign phase (`interfaces.md`, "Shared files and edit order"); if `useOverviewFilter` is not exported when phase 4 starts, stop: O1 has not landed.
3. **Audit wave 2.** `OV/page/overview-page.tsx` already passes `blank={firstRun}` to `<OverviewGlobe`. Phase 4 does not edit that file.
4. **Phase 1.** The globe's first centre: `facingRoute(payload, scope)` in `OV/hero/entries.ts` (the newest counted flight of the scope when `0 <= daysAgo(journalToday(payload), row.date) < WINDOW_DAYS`), passed as `MaplibreGlobeProps.facing` and centred through `routeMiddle(airports, route)`; and the entries order `compareEntries(a, b)` in `packages/shared/src/overview/next.ts` (date, then `departureUtc` with `null` last, then id). Phase 4 relies on the first centre facing the arc's route on a news load, and uses the entries order (through phase 3's `News.newest`) to pick the newest new flight (P4.1).
5. **Phase 3, as its spec (`redesign/phase-3.md`) defines it after the edits `interfaces.md` gives it:**
   - `packages/shared/src/overview/seen.ts`: `export interface SeenMark { date: string | null; ids: number[] }`, `export interface SeenRecord { through: SeenMark; from: SeenMark | null; until: string | null }` (`compareEntries` lives in `next.ts`, phase 1) and `seenAfter(row, mark)` (`mark.date === null` → true; later date → true; same date → id not in `mark.ids`). An empty baseline is `{ date: null, ids: [] }`, not an empty string.
   - `packages/shared/src/overview/news.ts`: `computeNews(payload, seen): News | null` with `News.flights` (sorted by `compareEntries`) and `News.newest` (the last of them). Aggregate journals, a missing record and nothing new give `null`. On a news day `computeNews` uses `seen.from` as its boundary, so a reload the same day still reports the flight: whether a load is the *first* one for a flight is not in `News` and phase 4 must decide it against the record the page was loaded with.
   - `OV/news/news-context.tsx`: `NewsProvider({ seen, live, writer, children })`, rendered by `OverviewPage` around `PageContent` with `seen={provider.prefs.seen ?? null}`; it keeps `const [basis, setBasis] = useState(seen)` and replaces `basis` after its own successful write. `useNews(): { news, loaded, leadId, markShown }` (`loaded: SeenRecord | null`, phase 3: the `seen` prop as the page was loaded, never replaced by this page's write) and `useNewsView(): { news, facts, visible, hidden, route, direction, marks }`, where `route` is the `routeKey` of the newest *visible* new flight (`visible.at(-1)`), `null` in Ground, with no news, or when filters hide every new flight, and `direction` is `[last.origin, last.destination]` of that flight (`null` whenever `route` is `null`). Outside a `NewsProvider` both hooks return phase 3's inert defaults (`useNews()` → `{ news: null, loaded: null, leadId: '', markShown: () => () => {} }`, `useNewsView()` → the empty view with `direction: null`); they never throw. The news is not a prop of `OverviewGlobe`; `OwnedGlobe` reads `useNewsView()` (P3.9 step 2).
   - P3.9 on the globe: `MaplibreGlobeProps.newsRoute: string | null` and `MaplibreGlobeProps.newsDirection: readonly [string, string] | null`, both passed by `OwnedGlobe` from `useNewsView()` (`route`, `direction`); the bus `update()` width becomes `['case', ['in', ['get', 'key'], ['literal', [hover ?? focus, newsRoute].filter(Boolean)]], 3.5, routeWidth]`; `const highlightedRoute = selectedRoute ?? hoverRoute ?? focusRoute ?? props.newsRoute`, so the news route takes the still glyph (drawn from `props.newsDirection` (phase 3), falling back to `route.a` → `route.b`, through `ReplayFlightPlane` keyed by `route.key`) only while nothing else is highlighted. `useNewsView().direction` and the `newsDirection` prop exist from phase 3; the still glyph already points the flight's way. Phase 3's P3.9 maplibre-globe tests 1 and 5 assert "the 3.5 branch" of the width; P4.5 changes both.
   - P3.11: `apps/next/src/app/dev/overview/page.tsx` gains `fixture === 'news'`: `board.json` unchanged with `prefs.seen = { through: { date: '2026-07-23', ids: [68] }, from: null, until: null }`, so row 69 (TBS → IST, `2026-09-24`, awaiting, 13 days before `generatedAt` `2026-10-07T09:00:00Z`) is the one new flight. The fixture route has `ownerKey="dev"` and `live={false}` and never writes.
   Phase 3 already exposes the loaded record as `useNews().loaded`; phase 4 adds nothing to `news-context.tsx`. (`basis` cannot serve: it changes after the write, which usually lands before the map is ready, and then covers the flight; phase 3's P3.6 test 12, "loaded keeps the record the page was loaded with after a successful write", guards it.) If `useNews()` has no `loaded` or `useNewsView()` no `direction` when phase 4 starts, phase 3 is incomplete: stop and report it; do not add them here.
6. **Phase 2:** nothing.

## P4.1 The arc model: frames, easing, candidate

### Status

Nothing of the kind exists. Relevant code today:

- The flight scrub's intro duration: `apps/next/src/client/journal/flight-sky-scrub.ts`, `export const INTRO_MS = 1100`, used as `if (intro) fly(0, 1, INTRO_MS)`.
- Easing tokens: `apps/next/src/app/styles.css`, `--ease-out: cubic-bezier(0.23, 1, 0.32, 1);` and `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);`; `--dur-base: 200ms;`. JavaScript reads tokens as strings elsewhere: `OV/layout/drag-motion.ts`, `const token = (name: string, fallback: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback`. No app code turns a `cubic-bezier()` string into an easing function (`grep -rn bezier apps/next/src` finds only strings), but the app's `motion` dependency (14.1.0, already imported from `motion/react` in `ui/toast.tsx` and the Passport) exports `cubicBezier(x1, y1, x2, y2): (t: number) => number` from `motion-utils` through its root entry `motion` (`sideEffects: false`), so no solver needs to be written.
- Route keys: `packages/shared/src/overview/filter.ts`, `export const routeKey = (a: string, b: string): string => [a, b].sort().join('-')`. Scope test: `export function matches(row: OverviewRow, filter: OverviewFilter, refs: Refs): boolean` in the same file.
- Geometry: `apps/next/src/client/maps/geometry.ts` `routeGeometry({ from, to })` takes `[lon, lat]` tuples (or `null`) and returns null for an invalid point, coincident points and antipodes; `coordinates(ref)` from `@kuuki/shared/geo` returns `{ lat, lon } | null`, so the call is `routeGeometry({ from: a ? [a.lon, a.lat] : null, to: b ? [b.lon, b.lat] : null })` as in the bus `update()` of `maplibre-globe.tsx`.

### Data

- `OverviewRow` fields `id`, `date`, `departureUtc`, `state`, `origin`, `destination` (`packages/shared/src/overview/model.ts`; present in every fixture row, for example `packages/shared/src/overview/__fixtures__/n10.json`).
- `payload.mode` (`'aggregate'` has no flight ids; `replayItems` in `packages/shared/src/overview/next.ts` sets `flightId: mode === 'aggregate' ? null : row.id`).
- `payload.refs.airports[iata]` with `lat`, `lon`.
- Phase 3: `useNews().news?.newest` (the newest new flight of this payload, `null` without news) and `useNews().loaded?.through` (the record the page was loaded with; `loaded` is phase 3's).

New file `OV/globe/arrival-arc.ts` (no React, no MapLibre import, so it stays in the page chunk without pulling MapLibre in):

```ts
export const ARC_DELAY_MS = 300
export const ARC_LINE_MS = 200
export const ARC_FLIGHT_MS = 1100
export const ARC_FADE_MS = 200
export const ARC_TOTAL_MS = ARC_FLIGHT_MS + ARC_FADE_MS

export type ArcFrame = { line: number; plane: number; planeOpacity: number; glyphOpacity: number }
export const ARC_START: ArcFrame = { line: 0, plane: 0, planeOpacity: 0, glyphOpacity: 0 }
export const ARC_END: ArcFrame = { line: 1, plane: 1, planeOpacity: 0, glyphOpacity: 1 }
export type Easing = (t: number) => number

export function parseCubicBezier(value: string): [number, number, number, number] | null
export function tokenEasing(name: '--ease-out' | '--ease-in-out'): Easing
export function arcFrame(elapsedMs: number, ease: { out: Easing; inOut: Easing }): ArcFrame

export type ArcRoute = { flightId: number; key: string; origin: string; destination: string }
export function arcCandidate(input: {
  payload: Pick<OverviewPayload, 'mode' | 'refs'>
  newest: OverviewRow | null
  through: SeenMark | null
  filter: OverviewFilter
  travelScope: 'all' | 'flights' | 'ground'
}): ArcRoute | null
```

Rules:

- The two 200 ms constants are the value of `--dur-base`; they are constants because the frame math runs in JavaScript, and a test pins them to the token (Tests). `ARC_FLIGHT_MS` is outside the duration scale on purpose (Decisions 18). `ARC_DELAY_MS` is a wait, not a motion.
- `parseCubicBezier`: accepts `cubic-bezier(a, b, c, d)` with any spacing and numbers such as `.23`; returns null for anything else, for `x1` or `x2` outside 0 to 1, or for a non-finite number.
- `tokenEasing(name)`: reads the token as `drag-motion.ts` does, parses it and returns `cubicBezier(...)` from `motion`; on a null parse falls back to the values defined in `styles.css` (`[0.23, 1, 0.32, 1]` for `--ease-out`, `[0.77, 0, 0.175, 1]` for `--ease-in-out`). Read once per arc run, at start, never per frame.
- `arcFrame(elapsed, ease)` with `clamp01 = (x) => Math.min(1, Math.max(0, x))`:
  - `line = ease.out(clamp01(elapsed / ARC_LINE_MS))`
  - `plane = ease.inOut(clamp01(elapsed / ARC_FLIGHT_MS))`
  - `fade = ease.out(clamp01((elapsed - ARC_FLIGHT_MS) / ARC_FADE_MS))`
  - `planeOpacity = Math.min(line, 1 - fade)` (the plane fades in with the line over the first 200 ms instead of popping in at the airport, and fades out at the end), `glyphOpacity = fade`
  - `elapsed >= ARC_TOTAL_MS` returns `ARC_END` itself (the same object), so the last frame is the end state exactly, not a float near it.
  - No ease-in anywhere; `--ease-in-out` is the token DESIGN.md's motion tokens sentence names for on-screen movement (the paragraph beginning "Tokens: `--ease-out` cubic-bezier(.23,1,.32,1)"); both fades are an enter and an exit and use `--ease-out`, as the motion "Rules:" sentence requires for exits.
- `arcCandidate` returns null when any of these holds, in this order:
  1. `payload.mode === 'aggregate'` (phase 3 already gives no news there; kept as a guard);
  2. `travelScope === 'ground'`;
  3. `newest === null` (no news);
  4. `through === null` (no record when the page was loaded: a baseline visit has no news, brief 4.3 "Baseline");
  5. `!seenAfter(newest, through)` (phase 3's test from `@kuuki/shared/overview/seen`, never re-implemented): the record the page was loaded with already covers the flight, so this is not its first load. An empty baseline (`through.date === null`) covers nothing, so the first flight after an empty journal plays (Script C, last paragraph);
  6. `!matches(newest, filter, payload.refs)` (a hidden flight; no fallback to an older new flight, brief 4.5 "the newest new flight");
  7. either airport lacks coordinates, or `routeGeometry` is null.
  Otherwise `{ flightId: newest.id, key: routeKey(newest.origin, newest.destination), origin: newest.origin, destination: newest.destination }`. The plane flies origin to destination of the flight, not in route-key order. No sort here: `News.newest` is already the last flight by `compareEntries` (phase 1, `next.ts`), and `News.flights` holds only counted (logged or awaiting) rows.

### Change

1. Create `OV/globe/arrival-arc.ts` with the exports above. Imports: `routeKey`, `matches` from `@kuuki/shared/overview/filter`; `seenAfter` and type `SeenMark` from `@kuuki/shared/overview/seen` (phase 3); types `OverviewFilter`, `OverviewPayload`, `OverviewRow` from `@kuuki/shared/overview/model`; `coordinates` from `@kuuki/shared/geo`; `routeGeometry` from `../../maps/geometry`; `cubicBezier` from `motion`. No comments (the reasons go to ADR 0013, P4.7).
2. Nothing else in this item; P4.2 adds the run and memory to the same file.

### Copy

None. No user-visible string.

### Tests

New file `OV/globe/arrival-arc.test.ts`, first line `// @vitest-environment jsdom` (the app's default environment is `node`, and the `arcMemory` cases in P4.2 need `sessionStorage`; one file has one environment); `tokenEasing` stubs `getComputedStyle` with `vi.stubGlobal`.

- `ARC_FLIGHT_MS` equals `INTRO_MS` imported from `../../journal/flight-sky-scrub` (regression: the arc keeps the flight scrub's duration, DESIGN.md Journal redesign, "the plane flies the route once in 1.1 s"). `ARC_TOTAL_MS` is 1300. `ARC_LINE_MS` and `ARC_FADE_MS` equal the `--dur-base` value read from `apps/next/src/app/styles.css` with `readFileSync` (as `apps/next/src/app/tokens.test.ts` reads that file), and the two fallback curves in `tokenEasing` equal the `--ease-out` and `--ease-in-out` values parsed from the same file (regression: a token change cannot leave the arc behind).
- `parseCubicBezier('cubic-bezier(0.23, 1, 0.32, 1)')` is `[0.23, 1, 0.32, 1]`; `'cubic-bezier(.77,0,.175,1)'` is `[0.77, 0, 0.175, 1]`; `'ease'`, `''`, `'cubic-bezier(1.2, 0, 0, 1)'` and `'cubic-bezier(0, 0, 0)'` are null.
- `tokenEasing`: with `getComputedStyle` returning `''` for the property, the result equals `cubicBezier(0.23, 1, 0.32, 1)` from `motion` at 0.3 (fallback); with `'cubic-bezier(0, 0, 1, 1)'` it is within `1e-5` of `t` at 0.1, 0.5 and 0.9; for `--ease-out`, `f(0.2) > 0.5` (front-loaded).
- `arcFrame` with linear easings: at 0, `{ line: 0, plane: 0, planeOpacity: 0, glyphOpacity: 0 }`; at 100, `line` 0.5 and `planeOpacity` 0.5; at 200, `line` 1 and `planeOpacity` 1; at 550, `plane` 0.5; at 1100, `plane` 1, `planeOpacity` 1, `glyphOpacity` 0; at 1200, opacities 0.5 and 0.5; at 1300 and 5000, `toBe(ARC_END)`. With the real token easings, `plane` is non-decreasing over 0 to 1300 in 10 ms steps.
- `arcCandidate`. Fixture: `n10.json` (`generatedAt` `2026-10-07T00:00:00.000Z`; row 10 is TBS → IST, TK, logged, airports TBS 41.67/44.95 GE and IST 41.28/28.75 TR; row 9 is NRT → SFO, JL), cloned with row 10's date set to `2026-10-06`, `newest = row10`, `through = { date: '2020-09-09', ids: [9] }`, `filter = {}`, `travelScope = 'all'`. One case per rule, each a regression for that rule:
  - returns `{ flightId: 10, key: 'IST-TBS', origin: 'TBS', destination: 'IST' }`;
  - `through = { date: '2026-10-06', ids: [10] }` (a second device after the first device's write, or a reload) gives null;
  - `through = { date: '2026-10-06', ids: [99] }` (same date, another id) gives the flight;
  - `through = { date: '2026-10-07', ids: [] }` (an old flight added late) gives null;
  - `through = { date: null, ids: [] }` (empty baseline) gives the flight;
  - `through = null` gives null; `newest = null` gives null;
  - `mode: 'aggregate'` gives null; `travelScope: 'ground'` gives null;
  - `filter = { airlines: ['BA'] }` gives null; `filter = { airlines: ['JL'] }` also gives null (row 9 would be visible, but the newest new flight is hidden: no fallback);
  - `refs.airports.TBS` without `lat` gives null; a row with `origin === destination` gives null.

### Contract

None in this item (P4.7 holds the whole contract).

### Acceptance

- The functions above exist with these signatures and every test listed passes.
- No ease-in curve is used; the arc's duration constants are 300, 200, 1100, 200 and 1300.

### Edge states

- No flights, one flight with no seen record (Script C), first-run page: `newest` null or `through` null, so null.
- Aggregate journal (`n5001.json`, 641 aggregate rows standing for 5,001 flights): null by rule 1 (and phase 3 gives no news).
- About 5000 per-flight rows: the function reads one row and makes one `matches` call; it is called once per change of its inputs (P4.4).
- Zero-result filter or a filter hiding the new flight: null by rule 6.
- Ground scope: null by rule 2.
- Dark theme, Russian, 320px, 200% text, reduced motion: no effect on this pure function.

### Size and risk

S. Low. The one subtle rule is the coverage test against `through`; it calls phase 3's exported `seenAfter`, so the two can never disagree.

## P4.2 The arc run: one per page load, once per flight

### Status

- The pattern the brief names (DESIGN.md, the paragraph beginning "Overview delight moments are quiet text and marks", "plays once per immutable ID (module `Set` plus `sessionStorage`) so remounts and refetches never replay it") is in `apps/next/src/client/signature/stamp.tsx`: `const STORAGE_KEY = 'kuuki:stamp-press'`, `const seen = new Set<string>()`, `wasPressed(id)`, `markPressed(id)` (keeps the last 200 ids), `resetStampPressMemory()`; every storage access is in `try {} catch {}`.
- The flight scrub keeps its own module set: `apps/next/src/client/journal/flight-sky-figure.tsx`, `const flown = new Set<number>()`.
- The replay clock (`OV/globe/use-replay.ts`, `createReplaySchedule` in `OV/globe/replay.ts`) is a looping, seekable schedule for many planes. It is not reused for the arc (see Decisions).

### Data

- `ownerKey` from `useOverview()` (`OV/store/overview-context.tsx`, returned by `useController`).
- `ArcRoute` from P4.1.

### Change

1. In `OV/globe/arrival-arc.ts` add the memory, modelled on `stamp.tsx` but with its own key:

   ```ts
   export const arcMemory: { has(id: string): boolean; mark(id: string): void; reset(): void }
   ```
   Storage key `kuuki:overview-arc`; ids are `${ownerKey}:${flightId}`; `mark` keeps the last 200 ids; every `sessionStorage` read and write is in `try {} catch {}` and the module `Set` works without storage; `load()` runs once per module like `stamp.tsx`. `reset()` exists for tests.

2. In the same file add the run host:

   ```ts
   export type ArcStatus = 'idle' | 'waiting' | 'running' | 'done'
   export type ArcSnapshot = { status: ArcStatus; route: ArcRoute | null }
   export type ArcCondition = 'ready' | 'inView' | 'visible'
   export type ArcHost = {
     getSnapshot(): ArcSnapshot
     getServerSnapshot(): ArcSnapshot
     subscribe(listener: () => void): () => void
     getFrame(): ArcFrame
     subscribeFrame(listener: () => void): () => void
     offer(route: ArcRoute | null, refreshed: boolean): void
     set(condition: ArcCondition, value: boolean): void
     touch(): void
     interrupt(): void
     finish(): void
     dispose(): void
   }
   export function createArcHost(
     memory: typeof arcMemory,
     ownerKey: string,
     clock?: {
       now(): number
       frame(callback: (time: number) => void): number
       cancelFrame(id: number): void
       wait(callback: () => void, ms: number): number
       cancelWait(id: number): void
     },
   ): ArcHost
   ```
   The default clock wraps `performance.now`, `requestAnimationFrame`, `cancelAnimationFrame`, `window.setTimeout`, `window.clearTimeout`, each looked up when called, never at construction: `useArrivalArc` creates the host during the server render too (P4.4), and `arcMemory` reads `sessionStorage` lazily on its first `has` or `mark`, as `stamp.tsx`'s `load()` does. The host is a plain object of closures over local state (no class, no `this`): callers pass `arc.subscribe`, `arc.getSnapshot`, `arc.getServerSnapshot` unbound to `useSyncExternalStore` and `arc.subscribeFrame` unbound to `FlightPlane`. Rules:

   - Starts `idle` with `route: null`, frame `ARC_START`, conditions all false, `touched` false, `spent` false. `getServerSnapshot()` always returns the same frozen `{ status: 'idle', route: null }` object; `getSnapshot()` returns a new object only when status or route changes (so `useSyncExternalStore` re-renders three times per arc at most, for `waiting`, `running` and `done`, never per frame).
   - `offer(route, refreshed)`: ignored when `spent` or status is not `idle` (one arc per page load, brief 4.5). Ignored when `route` is null. Otherwise set `route`, then:
     - `memory.has(id)` → `done` (a remount, back navigation or reload in the same tab);
     - `refreshed && touched` → `done` and `memory.mark(id)` (news by a later refresh after the owner pressed something: text and marks swap in still, brief 4.5);
     - else `waiting`, then evaluate the start conditions.
   - Start conditions: status `waiting` and `ready && inView && visible`. When they become true, `wait(start, ARC_DELAY_MS)`; when any becomes false before the wait fires, `cancelWait` (the 300 ms restart from zero the next time all hold). The wait never gives up: no timeout ends a `waiting` arc.
   - `start`: status `running`, `memory.mark(id)` (marked at the start, so a remount mid-flight never replays it), read both easings with `tokenEasing`, record `began = now()`, request a frame. Each frame: `frame = arcFrame(now() - began, ease)`, notify frame listeners; at `ARC_END` call `finish()`, else request the next frame.
   - `set(condition, false)` while `running`: `inView` or `visible` → `finish()` (the globe leaving view, a hidden tab). Callers never set `ready` back to false.
   - `touch()`: sets `touched` (any key or pointer since the page mounted).
   - `interrupt()`: `finish()` only when `running`; no effect otherwise (a key press or a pointer down on the globe before the start does not cancel first-paint news, brief 4.5 lists those inputs as ending the motion).
   - `finish()`: from `idle` sets `spent` (a filter change, Play or Fullscreen before any news cancels a later refresh's arc too); from `waiting` or `running` cancels the wait and the frame, sets the frame to `ARC_END`, status `done`, `memory.mark(id)`, and notifies frame listeners and then status listeners **synchronously, before returning**, so a caller inside an event handler has the end state painted on the next frame; from `done` does nothing.
   - `dispose()`: cancels the wait and the frame; marks nothing new; later calls to any method are no-ops. Only the `kuuki:identity-reset` listener calls it (P4.4). Effect cleanups never call it: React's development Strict Mode (on by default for the App Router, so under `next dev` and in the final pass's `dev.config.ts` runs) runs each mount effect, its cleanup and the effect again on the same host from `useState`, and a cleanup that disposed it would leave every later call a no-op, so the arc would never play in development. The cleanups use `set('visible', false)` and `set('inView', false)`, which cancel a pending wait, finish a running arc, and are undone when the effect runs again.

### Copy

None.

### Tests

In `OV/globe/arrival-arc.test.ts`, with a fake clock (`now` a number the test advances, `frame` and `wait` pushing callbacks to arrays the test runs) and a fake memory (`Set`-backed, so `arcMemory`'s storage is tested separately). Route `R = { flightId: 10, key: 'IST-TBS', origin: 'TBS', destination: 'IST' }`, owner `o`.

- idle until offered; `getServerSnapshot()` is `{ status: 'idle', route: null }` and the same object on every call.
- unbound use: `const { subscribe, getSnapshot, offer, set } = host`; calling them detached drives the same states as the method calls below (regression: `useSyncExternalStore` and `FlightPlane` receive the functions unbound).
- `offer(R, false)` → `waiting`, frame `ARC_START`; `set('ready', true)`, `set('visible', true)` → no wait scheduled; `set('inView', true)` → one wait of 300 ms; running it → `running`, memory holds `o:10`.
- frames: after the wait, advance 100 ms per frame; `getFrame().plane` grows; at 1300 ms status `done`, frame `toBe(ARC_END)`, no further frame requested; status listeners were called exactly for `waiting`, `running`, `done`.
- `interrupt()` at 500 ms → right after the call returns, status is `done` and `getFrame()` is `ARC_END`, and the frame listener has already been called with `ARC_END`; the pending frame is cancelled.
- `interrupt()` while `waiting` → still `waiting` (regression: a key press before the start does not cancel).
- `finish()` while `waiting` → `done`, memory holds `o:10`, the wait is cancelled; running the stale wait callback afterwards does nothing.
- `set('inView', false)` within the 300 ms wait → wait cancelled; `set('inView', true)` again → a new 300 ms wait (regression: the delay restarts).
- `set('visible', false)` while running → `done`; `set('inView', false)` while running → `done`.
- memory already holding `o:10` → `offer(R, false)` gives `done` at once and never `running` (regression: remount, back navigation, reload in the same tab).
- `touch()` then `offer(R, true)` → `done`, memory marked; `offer(R, true)` without `touch()` → `waiting` (Script A last paragraph).
- one per page load: after `done`, `offer({ ...R, flightId: 11 }, false)` is ignored (status `done`, route still R); after `finish()` from `idle`, any offer is ignored.
- `dispose()` while running → no frame or wait callbacks run afterwards; status stays `running` in the snapshot but no listener is notified again.
- `arcMemory` (jsdom): `mark('o:1')` then `has('o:1')`; after `vi.resetModules()` and a fresh import the id is still known (from `sessionStorage`); with `sessionStorage.setItem` throwing, `mark` and `has` still work in memory; after 201 marks the first id is gone from storage.

### Contract

None in this item (P4.7).

### Acceptance

- One arc per page load; once per flight per tab session; the same-tab guard never decides whether news or marks show (it only stops a replay).
- An interrupted arc is at its end state when `finish()` returns.

### Edge states

- Reduced motion, Ground, aggregate, hidden flight, baseline: the host is never offered a route (P4.4) and stays `idle`, or is finished; nothing moves.
- Second device and second tab: handled by the seen record (P4.1 coverage test), not by this memory.
- A failed seen write (brief section 5 "Error"): the next load in the same tab finds the id in `sessionStorage` and shows the still state; another tab or device may play the arc again on its first news load, which is true twice and never false.
- `sessionStorage` blocked (private mode): the module `Set` still prevents a remount replay within the page's lifetime; a reload may replay only if the seen write also failed.

### Size and risk

S. Low. The risk is a listener notified per frame triggering React renders; P4.5 keeps per-frame work out of React (MapLibre paint and marker updates only).

## P4.3 FlightPlane opacity

### Status

`apps/next/src/client/maps/flightcn.tsx` `FlightPlane({ from, to, progress, getProgress, subscribe })` creates a MapLibre `Marker` with `opacityWhenCovered: 0` and an `update()` that sets position and rotation on every `move`, `projectiontransition` and `subscribe` notification. It has no way to set opacity. MapLibre 6.13.0 owns the marker element's `style.opacity` for occlusion (`node_modules/.pnpm/maplibre-gl@6.13.0/node_modules/maplibre-gl/dist/maplibre-gl-dev.mjs`, `_updateOpacity`: `const targetOpacity = occluded ? this._opacityWhenCovered : this._opacity`), so writing `element.style.opacity` directly would be overwritten on the next move. The public API is `marker.setOpacity(opacity, opacityWhenCovered)` (same file: it stores both as strings and calls `_updateOpacity()` when the marker is on a map; the first call resets an unset pair to `'1'`/`'0.2'` before applying the arguments, so always pass both). `_updateOpacity` returns early while the marker is outside the viewport.

MapLibre's stylesheet (`/maps/maplibre-6.13.0/maplibre-gl.css`, loaded by `MaplibreGlobe`) gives every marker `.maplibregl-marker{…;transition:opacity .2s}`, and `.globe-plane` (the element `FlightPlane` creates, `OV/globe/globe.css`) does not override it. An opacity written every frame would therefore trail the frame by a 200 ms CSS `ease` transition, and a `finish()` that sets the glyph to 1 would still fade it in over 200 ms: the end state would not be on screen in the next frame. A driven marker needs `transition: none`.

`FlightPlane` has one consumer: `ReplayFlightPlane` in `OV/globe/maplibre-globe.tsx`.

### Data

None.

### Change

1. `apps/next/src/client/maps/flightcn.tsx`, `FlightPlane`: add the optional prop `getOpacity?: () => number`. When it is given, the created element also gets the class `globe-plane-driven` (`element.className = getOpacity ? 'globe-plane globe-plane-driven' : 'globe-plane'`). In `update()`, after `marker.setRotation(…)`, add `if (getOpacity) marker.setOpacity(String(getOpacity()), '0')`. Add `getOpacity` to the effect's dependency list (`[map, ready, path, getProgress, subscribe, getOpacity]`); callers must pass a stable function (a `useCallback`), or the marker is removed and re-created on every render. Without the prop nothing changes.
2. `OV/globe/globe.css`, after the `.globe-plane path` rule: `.globe-plane.globe-plane-driven { transition: none; }` (two classes, because `maplibre-gl.css` is linked inside the map after `globe.css` and its one-class rule would win a tie). The driven opacity is the animation; a second CSS transition on it would lag it and break the synchronous end.

### Copy

None.

### Tests

New file `apps/next/src/client/maps/flightcn.test.tsx` (jsdom). Mock `maplibre-gl` so `Marker` records `setLngLat`, `setRotation`, `setOpacity`, `addTo`, `remove`; mock `./mapcn` `useMap` to return a fake map with `on`, `off`, `project`. Cases:

- with `getOpacity={() => 0.25}` and a `subscribe` whose listener the test calls: `setOpacity` was called with `('0.25', '0')` on mount and again after the notification; the element passed to `Marker` has the classes `globe-plane` and `globe-plane-driven`;
- without `getOpacity`: `setOpacity` is never called and the element has only `globe-plane` (regression: replay planes keep MapLibre's own opacity handling and its 200 ms occlusion fade).

### Contract

`docs/adr/0013-…md`, bullet "**`calculateMarkerRotation`, `FlightPlane`**": append "An optional `getOpacity` sets opacity through `Marker.setOpacity(value, '0')`, because MapLibre rewrites the element's `style.opacity` on every move to hide covered markers; such a marker also drops MapLibre's 200ms opacity transition (`globe-plane-driven`), because the caller already animates the value frame by frame and must be able to end it at once."

### Acceptance

- The marker's opacity follows `getOpacity` on every update with no CSS transition, and a covered plane still hides.

### Edge states

Not applicable beyond the arc (P4.5): the replay planes and the static glyphs do not pass the prop.

### Size and risk

S. Low. `flightcn.tsx` carries a vendored licence line (`// Copyright (c) 2026 Yen Cheng Lin — MIT; …`); keep it.

## P4.4 The arc's owner: `useArrivalArc` and `OwnedGlobe`

### Status

`OV/globe/globe.tsx` (after wave 1):

- `OwnedGlobe` holds `const host = useRef<HTMLDivElement>(null)`, rendered as `<div ref={host} className="globe-host">`; `const [fullscreen, setFullscreen] = useState(false)`; `const [motion, setMotion] = useState({ reduced: true, read: false })`; `playing`, `started`; the replay clock `useReplay(timeline, durationMs, !playing, reduced, fullscreen, host, isCurrent)`.
- Play: `setPaused={(paused) => { setPlaying(!paused); if (!paused) setStarted(true); bus.setReplayStarted(!paused) }}`.
- Fullscreen: `onFullscreenChange={(open) => { setFullscreen(open); onFullscreenChange?.(open) }}`.
- `GlobeSurface(props: Omit<MaplibreGlobeProps, 'onReady' | 'onError'>)` passes `onReady={() => setReady(true)}` to the lazily imported renderer; the renderer calls it from `map.once('idle', idle)` after the layers are added. With no WebGL2 or a failed import, `failed` is set and the renderer never mounts.
- `OverviewGlobe({ topLeft, onFullscreenChange, blank })` returns null without `payload`, `scope` or `all`, and keys `OwnedGlobe` by `overview.ownerKey`.

### Data

- `payload`, `scope`, `filter` (the shown filter after O1), `ownerKey` from `useOverview()`; `travelScope = scope!.figures.scope` (already in `OwnedGlobe`).
- The applied filter from `useOverviewFilter()` (O1), for change detection only, read in `ArcFilterEnd` (step 3), never in `OwnedGlobe` itself.
- From phase 3's `NewsProvider`: `useNews().news` (`News | null`) and `useNews().loaded` (`SeenRecord | null`). `useNewsView().route` and `.direction` are already read by `OwnedGlobe` since phase 3 and passed as `newsRoute` and `newsDirection`; phase 4 does not change that.
- `motion.reduced`, `motion.read` (A8).

New file `OV/globe/use-arrival-arc.ts`:

```ts
export function useArrivalArc(input: {
  candidate: ArcRoute | null
  ownerKey: string
  reduced: boolean
  motionRead: boolean
  host: RefObject<HTMLElement | null>
}): ArcHost
export function useArcFilterEnd(arc: ArcHost): void
```

### Change

1. Removed: phase 3 already returns `useNews().loaded` (`SeenRecord | null`, never replaced by the page's own write); phase 4 adds nothing to `OV/news/news-context.tsx`. (Step numbers below are kept so other references stay valid.)
2. Create `OV/globe/use-arrival-arc.ts` (`'use client'`), destructuring `const { candidate, ownerKey, reduced, motionRead, host } = input` and `const flightId = candidate?.flightId ?? null`:
   - `const [arc] = useState(() => createArcHost(arcMemory, ownerKey))`; `const [mountedWith] = useState(flightId)`; `const latest = useRef(candidate)`.
   - Effect on `[candidate]`, declared before the offer effect below so it runs first in the same commit: `latest.current = candidate` (the `latest` pattern `maplibre-globe.tsx` uses).
   - Effect on `[arc]` (runs once; `arc` is stable): `window.addEventListener('pointerdown', touch, { capture: true })` and `window.addEventListener('keydown', key, { capture: true })` where `touch = () => arc.touch()` and `key = () => { arc.touch(); arc.interrupt() }`; `document.addEventListener('visibilitychange', visible)` with `visible = () => arc.set('visible', document.visibilityState === 'visible')`, called once immediately; `window.addEventListener('kuuki:identity-reset', retire)` with `retire = () => arc.dispose()`. Cleanup removes all four listeners and calls `arc.set('visible', false)`, never `arc.dispose()` (P4.2: Strict Mode runs this cleanup and the effect again on the same host; `set('visible', false)` cancels a pending wait or finishes a running arc, and the re-run's immediate `visible()` restores the condition).
   - Effect on `[arc, host]`: if `!host.current` return; on the element add `pointerdown` and `wheel` listeners, both `{ capture: true, passive: true }`, calling `arc.interrupt()`. If `typeof IntersectionObserver === 'undefined'`, call `arc.finish()` and stop (it cannot know the globe was seen; the still state shows at once). Else `new IntersectionObserver((entries) => arc.set('inView', entries.some((entry) => entry.intersectionRatio >= 0.5)), { threshold: [0.5] })` observing the host; cleanup disconnects, removes the two listeners and calls `arc.set('inView', false)` (a re-run's new observer reports the ratio again on `observe`).
   - Effect on `[arc, mountedWith, flightId, reduced, motionRead]`: `if (!motionRead) return`; `if (reduced) { arc.finish(); return }`; `arc.offer(latest.current, flightId !== null && flightId !== mountedWith)`. Calling an external store method in an effect is not a React state update, so no `set-state-in-effect` exception is needed. The candidate object is read through `latest`, so the effect re-runs only when the id changes.
   - Return `arc`.
   - `useArcFilterEnd(arc)` in the same file: `const applied = useOverviewFilter()` (O1, from `../store/overview-context`); `const [initial] = useState(applied)`; `useLayoutEffect(() => { if (applied !== initial) arc.finish() }, [arc, applied, initial])`. `applied` changes identity in the urgent render of a filter click (O1), and a layout effect runs before that frame paints, so the arc ends in the same frame; `finish()` notifies its listeners synchronously, and the `useSyncExternalStore` updates it causes are flushed before paint. A scope change is a filter change (`actions.setScope` writes `filter.scope`), so it is covered.
3. `OV/globe/globe.tsx`, `OwnedGlobe` (`OverviewGlobe` and its `Props` are unchanged: no new prop, so O1's `memo` wrapper in the page is untouched):
   - `const { news, loaded } = useNews()` (phase 3). `OwnedGlobe` does not call `useOverviewFilter()`.
   - `const candidate = useMemo(() => blank ? null : arcCandidate({ payload: payload!, newest: news?.newest ?? null, through: loaded?.through ?? null, filter, travelScope }), [blank, payload, news, loaded, filter, travelScope])`. `filter` here is `useOverview().filter`, the filter `scope` (and so `travelScope`) was computed from; pairing the applied filter with the shown scope is what O1's rule forbids.
   - `const arc = useArrivalArc({ candidate, ownerKey, reduced: motion.reduced, motionRead: motion.read, host })` (`ownerKey` is added to the existing `useOverview()` destructuring).
   - Module-private `function ArcFilterEnd({ arc }: { arc: ArcHost }) { useArcFilterEnd(arc); return null }` in `globe.tsx`, rendered as the first child of `.globe-host`: `<ArcFilterEnd arc={arc} />`. It is the only reader of the applied filter in the globe, so a filter click re-renders this empty child in the urgent render and leaves `OwnedGlobe`, the card and the map to the deferred one (O1's purpose).
   - Play: inside `setPaused`, when `!paused`, call `arc.finish()` before `setPlaying`.
   - Fullscreen: inside `onFullscreenChange`, when `open`, call `arc.finish()` before `setFullscreen`.
   - `const { status } = useSyncExternalStore(arc.subscribe, arc.getSnapshot, arc.getServerSnapshot)`; render `<div ref={host} className="globe-host" data-arc={status === 'idle' ? undefined : status}>`. The attribute is a test hook only; no CSS targets it.
   - Pass `arc={arc}` to `GlobeSurface`. `newsRoute` and `newsDirection` stay as phase 3 passes them (`const { route: newsRoute, direction: newsDirection } = useNewsView()`); phase 4 adds no direction code.
4. `OV/globe/globe.tsx`, `GlobeSurface`: `onReady={() => { setReady(true); if (!props.fullscreen) props.arc?.set('ready', true) }}`. `onError` stays as it is: a failed globe never reports ready, so a waiting arc never starts (brief: "nothing happens when the globe is unavailable").
5. `OV/globe/maplibre-globe.tsx`, `MaplibreGlobeProps`: add `arc: ArcHost | null` (type import of `ArcHost` and `ArcSnapshot` from `./arrival-arc`). `GlobeSurface`'s prop type follows from `Omit<MaplibreGlobeProps, 'onReady' | 'onError'>`.
6. `OV/page/overview-page.tsx`: no change. The loaded record reaches the globe through `useNews().loaded` (phase 3), never through a value updated by this visit's write: if the arc compared against `basis`, the write that phase 3 makes when the lead renders (usually before the map is ready) would cover the flight and the arc would never play.

### Copy

None. The plane and its glyph are `aria-hidden` markers (`element.setAttribute('aria-hidden', 'true')` in `FlightPlane`); nothing is announced; `data-arc` is not read by assistive technology.

### Tests

`OV/globe/globe.test.tsx` (extend; it already mocks `./maplibre-globe` to capture props per surface in `maps.card` / `maps.full` and stubs `matchMedia` and `getContext`). Add a controllable `IntersectionObserver` stub (`vi.stubGlobal`, installed before `render`, because the hook constructs the observer on mount) whose instances the test can fire with `intersectionRatio`. Timers: render and `await waitFor(() => expect(maps.card).not.toBeNull())` with real timers (the renderer arrives through `import('./maplibre-globe')`, and Testing Library's `waitFor` does not advance Vitest's fake timers), then call `vi.useFakeTimers()` before firing the observer; Vitest 5's default fakes `setTimeout`, `requestAnimationFrame` and `performance`, which is everything the default arc clock looks up when called. Drive time with `act(() => vi.advanceTimersByTime(ms))`; `afterEach` calls `vi.useRealTimers()`. Make the mock renderer call `props.onReady()` once when `props.fullscreen` is false, from a `useEffect` inside the mock (calling it during the mock's render would update `GlobeSurface` while rendering another component); make the factory `async` and take `useEffect` from `await vi.importActual<typeof import('react')>('react')`. `afterEach` calls `arcMemory.reset()`. The `page()` helper wraps the globe in phase 3's `NewsProvider` when given `seen` (`live={false}`, phase 3 P3.9); add an optional `prefs` argument after it (default `DEFAULT_PREFS`) for the Hidden flight and Ground cases. Without `seen` the hooks return phase 3's inert defaults, so the arc tests pass `seen` to get news.

Fixture facts: `n10.json` (`generatedAt` `2026-10-07T00:00:00.000Z`) with row 10 (TBS → IST, TK, logged) moved to `2026-10-06`; `seen = { through: { date: '2020-09-09', ids: [9] }, from: null, until: null }`, so phase 3's `computeNews` gives `flights [row10]`, `newest row10`; `maps.motion.reduce = false` unless stated.

- **Plays once on the first news load:** render with `seen`, fire the observer at 0.6: `.globe-host` has `data-arc="waiting"` until 300 ms pass, then `running`; the card props' `arc.getFrame().plane` is between 0 and 1 at 700 ms; still `running` at 1590 ms; `data-arc="done"` and `arc.getFrame()` is `ARC_END` by 1620 ms (the fake `requestAnimationFrame` fires on 16 ms boundaries, so the frame that reaches 1,300 ms of elapsed time can land up to one frame after 300 + 1,300 ms; asserting at exactly 1600 ms would fail).
- **Each listed input ends it in the same frame** (one test per input, each started at 500 ms into the run, each asserting `data-arc="done"` and `ARC_END` synchronously after the event inside `act`, with no timer advanced): `fireEvent.keyDown(window, { key: 'Tab' })`; `fireEvent.pointerDown(container.querySelector('.globe-host'))`; `fireEvent.wheel(container.querySelector('.globe-host'))`; clicking "Only JFK-LHR" (the existing `Controls` button: a filter change); clicking "Ground" (the existing `Controls` button calls `actions.setScope('ground')`; the applied filter's identity changes even though `n10` has no ground data, which is all the arc listens to); clicking "Replay routes month by month"; clicking "Fullscreen" (and `maps.full?.arc?.getSnapshot().status` is `done`); `document.visibilityState` stubbed to `hidden` and a `visibilitychange` event; the observer fired at 0.3.
- **Cancels for good before the start:** a filter click while `waiting` gives `done` and, after advancing 5 s with the observer at 1, never `running`. The same for Play and Fullscreen.
- **No key cancel before the start:** a `keyDown` on window while `waiting`, then 300 ms in view: `running` (regression for the brief's split between "before it starts" and "ends").
- **Never under reduced motion:** `maps.motion.reduce = true`: after the preference is read the host is finished from `idle` (no `data-arc` attribute, since no route was offered), and over 5 s with the observer at 1 it is never `running`; the card's `newsRoute` is `'IST-TBS'` and `arc.getSnapshot().route` is null, so the glyph is drawn at full opacity (P4.5).
- **Not before the preference is read:** the server render (`renderToString`) has no `data-arc` attribute (status `idle`).
- **Remount and back navigation never replay:** run the arc to `done`, unmount, render again with the same props: `data-arc="done"` at once, never `running`.
- **Reload in the same tab:** not written at this level. A `vi.resetModules()` and a fresh import of `globe.tsx` would also give a fresh `overview-context` module whose context the statically imported `OverviewProvider` does not provide. The reload is covered by the `arcMemory` case in `arrival-arc.test.ts` (a fresh module still knows the id from `sessionStorage`), the host case "memory already holding `o:10` → `done` at once", and Playwright A4.
- **Second device, news day already recorded:** `seen = { through: { date: '2026-10-06', ids: [10] }, from: { date: '2020-09-09', ids: [9] }, until: '2026-10-07T21:00:00.000Z' }` (phase 3 still reports row 10 as news, because `generatedAt` is before `until`): no `data-arc` (idle), never `running`.
- **Empty baseline (Script C's variant):** `seen = { through: { date: null, ids: [] }, from: null, until: null }`: plays.
- **Hidden flight:** prefs with `filter: { airlines: ['BA'] }` (row 10 is TK): idle.
- **Ground scope, aggregate, blank:** `travelScope` ground (payload with ground data, as the existing Ground test builds it, and `filter.scope: 'ground'`), `n5001.json` with any `seen`, and `<OverviewGlobe blank />`: idle in each.
- **Globe unavailable:** `getContext` returns null: no renderer mounts, so this case does not wait for `maps.card`; it waits for the `.globe-status` text "Globe unavailable." (`S.globeUnavailable`), then after 5 s with the observer at 1, `.globe-host` has `data-arc="waiting"` and was never `running`.
- **Without IntersectionObserver:** `vi.stubGlobal('IntersectionObserver', undefined)`: the hook finishes the host from `idle` on mount, before any offer, so there is no `data-arc` attribute, it is never `running`, and `arc.getSnapshot().route` is null, so the card's glyph is at opacity 1.

New file `OV/globe/use-arrival-arc.test.tsx` (`// @vitest-environment jsdom`, `renderHook` from `@testing-library/react`, `vi.useFakeTimers()` from the start (no lazy import here), the same `IntersectionObserver` stub, a host `div` attached to `document.body` passed as `host`), for the cases that need a candidate to change without a new payload, and for Strict Mode:

- **Later refresh:** render with `candidate: null`, `motionRead: true`, `reduced: false`; rerender with `candidate: R` (`R = { flightId: 10, key: 'IST-TBS', origin: 'TBS', destination: 'IST' }`): with the observer at 0.6 it reaches `running`. In a second test, `fireEvent.pointerDown(document.body)` between the two renders: `done` at once, never `running` (Script A last paragraph).
- **One arc per load:** after `done`, rerender with `candidate: { ...R, flightId: 11 }`: stays `done` with `getSnapshot().route` equal to R.
- **Strict Mode plays:** `renderHook(…, { wrapper: StrictMode })` with `candidate: R`, `motionRead: true`, `reduced: false`; fire the observer at 0.6 and advance 300 ms: `running` (regression: an effect cleanup that disposed the host would leave it `waiting` or `idle` for ever under `next dev`).
- **Unmount while waiting:** offer R, observer at 0.6, unmount before 300 ms, advance 1 s: the memory does not hold `o:10` (the cleanup cancelled the wait; an orphaned start would mark a flight the owner never saw).

The filter-end hook has no case of its own here: "clicking Only JFK-LHR" and "clicking Ground" in `globe.test.tsx` exercise `useArcFilterEnd` through `ArcFilterEnd`.

Playwright: cases A1 to A8 in "Playwright cases (written in the final pass)" at the end of this spec.

### Contract

P4.7.

### Acceptance

From the brief: it plays once on the first news load; each listed input ends it in the same frame; a reload, remount, back navigation or second device never replays it; under reduced motion it never runs; with the globe unavailable nothing happens. Added: a filter or scope change, Play, Fullscreen or a member move before the start cancels it for good; news by a later refresh plays only with no key or pointer pressed since the page mounted; the server HTML carries no `data-arc`. Each is one test above.

### Edge states

- **No flights:** first-run page; `blank` gives a null candidate; idle.
- **One flight:** Script C, no seen record: `loaded` null, idle. Script C's variant (an empty baseline then one flight): phase 3's empty baseline is `{ date: null, ids: [] }`, and `seenAfter` treats a null date as covering nothing, so the flight is fresh and it plays (test "Empty baseline").
- **No record and news by a later refresh in the same visit:** `loaded` stays null, so no arc, though phase 3 may show a lead after its baseline write. Accepted: the brief gives a baseline visit no news; the next load plays it.
- **About 5000 per-flight rows:** the candidate reads `news.newest` only; the listeners are constant-time; nothing per row runs per frame.
- **Aggregate (`n5001.json`):** idle.
- **Loading (client navigation):** "Loading globe…" in the globe's box; the arc waits for `ready` and never times out.
- **Error:** globe unavailable, idle or waiting forever, nothing moves; a failed seen write changes nothing here (P4.2 Edge states).
- **Zero-result filter:** the new flight is outside the filter, idle; the globe shows ghost context as built.
- **Ground scope:** idle; switching to Ground during the arc is a filter change and ends it.
- **Dark theme, Russian:** no strings, no colours here.
- **Reduced motion:** finished at once after the preference is read; the still state is the first state.
- **320px, 200% text:** no text; the observer works on the card at any width.

### Size and risk

M. Medium. Risks: (a) taking `through` from phase 3's `basis` after its own write would make the arc never play (phase 3's `loaded` exists for this; the "plays once" test, which renders with `live={false}` and so never writes, does not catch it; phase 3's P3.6 test 12, "loaded keeps the record the page was loaded with after a successful write", does); (b) O1's rule says only filter controls and the country list read `useOverviewFilter()`; the arc reads it only to detect a change, in the empty `ArcFilterEnd` child's layout effect, and computes its candidate from the shown filter and scope (see Decisions 17); (c) without `NewsProvider` the hooks return phase 3's inert defaults, so the arc tests wrap the provider to get news; (d) React's development Strict Mode runs mount effects twice on the same host; an effect cleanup that disposed the host would silence the arc under `next dev` only, which no production check would catch (the "Strict Mode plays" case guards it).

## P4.5 The map: line weight, the plane, the glyph

### Status

`OV/globe/maplibre-globe.tsx`, `GlobeLayers`:

- Route width: `const routeWidth: ExpressionSpecification = ['interpolate', ['linear'], ['get', 'bucket'], 1, 1.25, 4, 2.5]`; the bus effect builds `const width: ExpressionSpecification = ['case', ['==', ['get', 'key'], snapshot.hoverRoute ?? snapshot.focusRoute ?? ''], 3.5, routeWidth]` and sets it on `layers[2]` (`globe-route-lines`) and, through `casingWidth(width)` (`['+', 5, width]`), on `layers[6]` (`globe-route-casing`). Phase 3 (P3.9) turns the test into `['in', ['get', 'key'], ['literal', [hover ?? focus, newsRoute].filter(Boolean)]]` with the same 3.5 branch.
- The routes source: `for (const id of sources.slice(1)) map.addSource(id, { type: 'geojson', data: empty() })`, so `globe-routes` has no `promoteId` (its features carry `id: route.key` and `properties.key`; the ghost features `upcoming:<id>` carry the `key` of their route too). `globe-countries` already uses `promoteId: 'id'` for its feature state.
- MapLibre 6.13.0, measured in `node_modules/.pnpm/maplibre-gl@6.13.0/node_modules/maplibre-gl/dist/maplibre-gl-dev.mjs`: `Map.setPaintProperty` skips a value `deepEqual` to the current one; otherwise `StyleLayer.setPaintProperty` returns `newValue.isDataDriven() || wasDataDriven || …`, and a true result makes `Style._updateLayer(layer)` mark the layer's source `'reload'` and pause its tile manager. `routeWidth` reads `['get', 'bucket']`, so every change of the width expression reloads `globe-routes` through the worker: affordable for a hover, not for every animation frame, and asynchronous, so the new width lands some frames after the call. `setFeatureState` instead goes through `tileManager.setFeatureState` and `coalesceChanges` to `bucket.update` → `updatePaintArrays` on the main thread for the changed feature only, and the `line-width` spec lists `feature-state` among its expression parameters.
- Route opacity: set only by the lit effect (`map.setPaintProperty(layers[2], 'line-opacity', ['case', ['!', ['get', 'selected']], 0.15, lit, 1, 0.3])`). The arc never calls it.
- Planes: `const planes = props.reduced || props.replay.planes.length === 0 ? props.globe.routes.filter((route) => route.key === highlightedRoute).map((route) => ({ key: route.key, origin: route.a, destination: route.b, progress: 0.5, launchMs: null })) : props.replay.planes.map(…)`, rendered as `ReplayFlightPlane` (key `plane.key`) only when `props.active && land`. Phase 3 makes `highlightedRoute = selectedRoute ?? hoverRoute ?? focusRoute ?? props.newsRoute`, so the news glyph is the first branch's one plane, drawn from `props.newsDirection` (phase 3: `origin: props.newsDirection?.[0] ?? route.a`, `destination: props.newsDirection?.[1] ?? route.b` for the plane of `props.newsRoute`).
- `FlightPlane`'s props are `{ from; to; progress: number; getProgress?; subscribe? }`; `progress` is required.
- Camera effect: `const touch = (event: { originalEvent?: unknown }) => { if (event.originalEvent) moved = true }` on `movestart`.

### Data

- `props.arc` (P4.4), `props.newsRoute` (phase 3), `props.newsDirection` (phase 3), the bus snapshot (`OV/store/ui-bus.ts`, `hoverRoute`, `focusRoute`).

### Change

1. `OV/globe/maplibre-globe.tsx`, module scope: replace the literal `3.5` in the width `case` with
   ```ts
   const emphasis: ExpressionSpecification = [
     '+', routeWidth, ['*', ['number', ['feature-state', 'arc'], 1], ['-', 3.5, routeWidth]],
   ]
   ```
   A feature with no `arc` state (every feature, whenever no arc is running) evaluates to `routeWidth + (3.5 − routeWidth)`, the same 3.5 phase 3 draws; the expression object is the same with or without an arc, so the paint call after the arc is identical to the call phase 3 makes without one. `['number', value, fallback]` returns the fallback when the state is absent (`to-number` would give 0). MapLibre accepts the feature-property `interpolate` nested in arithmetic (only a zoom `interpolate` must be top level). Phase 3's `['in', …]` test now selects this branch. Update phase 3's two `maplibre-globe.test.tsx` assertions that read "the 3.5 branch" (P3.9 tests 1, "the news route has the hovered weight and the still glyph at rest", and 5, the same under reduced motion) to read the `emphasis` branch: the `case`'s third element equals `['+', routeWidth, ['*', ['number', ['feature-state', 'arc'], 1], ['-', 3.5, routeWidth]]]`, with `routeWidth` written out in the test as the literal `['interpolate', ['linear'], ['get', 'bucket'], 1, 1.25, 4, 2.5]` (`emphasis` and `routeWidth` are module-private).
2. `globe-routes` gets `promoteId: 'key'` (`map.addSource(sources[1], { type: 'geojson', data: empty(), promoteId: 'key' })`, the other two sources unchanged), so a route's feature state is addressed by its route key. Ghost features share their route's key and so its state; only `layers[2]` and `layers[6]` read `arc`, and both filter out `upcoming` features.
3. `GlobeLayers`, a new effect on `[map, land, props.active, props.arc, status, arcRoute?.key]` (after the layer effect, so the source exists): when `!map || !land || !map.getSource(sources[1]) || !props.active || !props.arc || !arcRoute` return. While `status` is `'waiting'` set `map.setFeatureState({ source: sources[1], id: arcRoute.key }, { arc: 0 })` once; while `'running'`, subscribe to `props.arc.subscribeFrame` with a listener that reads `line = props.arc.getFrame().line` and, only when it differs from the last value written, calls `setFeatureState(…, { arc: line })` while `line < 1` and `map.removeFeatureState({ source: sources[1], id: arcRoute.key }, 'arc')` once it reaches 1; on `'done'`, and in the cleanup, `removeFeatureState` as well. Every write, including the listener's, first checks `map.getSource(sources[1])` (a `finish()` from `OwnedGlobe`'s unmount cleanup can reach the listener while the layers are being torn down). The `useEffect` dependency list is `[map, land, props.active, props.arc, status, arcRoute]`. Per frame this is one main-thread paint-array update for one feature, for at most the first 200 ms; no source reload, no `setPaintProperty`. The state for `waiting` is written before the map's first `idle`, so the map first shows the news route at its ordinary weight.
4. `GlobeLayers`, a guard effect on `[map, ready, land, props.arc, props.newsRoute, arcRoute]` (with `arcRoute` from the snapshot below): when `map && ready && land` and `props.arc` has a route whose key differs from `props.newsRoute`, call `props.arc.finish()`. The plane only flies a route phase 3 marks (phase 3's `route` can be an older visible flight's when the newest is hidden, but then `arcCandidate` already gave null).
5. `GlobeLayers`: `const { status, route: arcRoute } = useSyncExternalStore(props.arc?.subscribe ?? noArc, props.arc?.getSnapshot ?? idleArc, props.arc?.getServerSnapshot ?? idleArc)` with module-level `const IDLE_ARC: ArcSnapshot = { status: 'idle', route: null }`, `const idleArc = () => IDLE_ARC`, `const noArc = () => () => {}` (`IDLE_ARC` is typed `ArcSnapshot` so both `getSnapshot` candidates have one type; the names stay apart from the layer effect's local `idle`). `const arcLive = (status === 'waiting' || status === 'running') && arcRoute?.key === props.newsRoute`.
6. `GlobeLayers`, planes (first branch only; the replay branch is unchanged because Play ends the arc). New component `ArcFlightPlane({ from, to, arc, part }: { from: [number, number]; to: [number, number]; arc: ArcHost | null; part: 'plane' | 'glyph' })` beside `ReplayFlightPlane`, rendering `FlightPlane` with `progress={part === 'plane' ? 0 : 0.5}` (the prop is required), `subscribe={arc?.subscribeFrame}` and two `useCallback`s over `[arc, part]` (stable, so the marker is created once, P4.3): `getProgress = () => (part === 'plane' ? arc!.getFrame().plane : 0.5)` and `getOpacity = () => (!arc ? 1 : part === 'plane' ? arc.getFrame().planeOpacity : glyph())`, where for the glyph `glyph()` returns `arc.getFrame().glyphOpacity` while the arc's snapshot is `waiting` or `running` and 1 otherwise.
   - The news glyph: when the first branch's route is `props.newsRoute`, render `ArcFlightPlane part="glyph"` with key `route.key` (the key `ReplayFlightPlane` uses today), `arc={arcLive ? props.arc : null}`, from and to the plane's `origin` and `destination`, which phase 3 already takes from `props.newsDirection` (`props.newsDirection?.[0] ?? route.a`, `props.newsDirection?.[1] ?? route.b`). It is the same component whether or not an arc exists, so the still state with and without an arc is one code path; the glyph keeps phase 3's direction (Decisions 12). Every other first-branch glyph stays `ReplayFlightPlane`. Phase 3's one-glyph rule is unchanged: hovering or focusing another route moves the glyph there; the news route keeps its weight.
   - When `status === 'running'` and `arcLive`, add `ArcFlightPlane part="plane"` from `arcRoute.origin` to `arcRoute.destination`, React key `arc:${arcRoute.flightId}`. It unmounts on `done`; by then `planeOpacity` is 0, written synchronously by `finish()` through the frame listener, with no CSS transition (P4.3).
   - Under reduced motion no arc is offered, so the glyph is drawn at opacity 1 through the same component.
7. Camera effect, `touch`: becomes `if (event.originalEvent) { moved = true; latest.current.arc?.finish() }`. `finish()` ends a running arc and cancels a waiting one; the arc itself never moves the camera, so every `movestart` with an `originalEvent` is the member's. A member turning or zooming the globe (drag, keyboard arrows through A3, a horizontal one-finger swipe on a coarse pointer through A2, Ctrl-wheel) before the start cancels the arc for good; a vertical swipe on the touch card does not move the camera (A2) and so does not cancel it (a pointer down on the card during a running arc still ends it, P4.4).
8. Nothing in the arc calls `jumpTo`, `flyTo`, `easeTo`, `fitBounds`, `setPaintProperty` or sets `line-opacity`.

### Copy

None.

### Tests

`OV/globe/maplibre-globe.test.tsx` (extend; reuse `makeProps()`, which by then has `facing: null` (phase 1), `newsRoute: null` and `newsDirection: null` (phase 3) and gains `arc: null` here; the `FlightPlane` mock gains `data-opacity={getOpacity?.() ?? ''}`). Map mock: the file's `fakeMap()` helper (its `map` records `setPaintProperty` calls in `paint`, keeps `state` behind `getFeatureState`/`setFeatureState`, stores handlers by event name in `handlers` and `once`, and has `getSource`, `getLayer`, `jumpTo`, `flyTo`), extended with `removeFeatureState: vi.fn()`; `setFeatureState` is already a `vi.fn`, so its calls carry their `source`. Fire the map's first `idle` with `once.get('idle')?.()` and a member move with `handlers.get('movestart')?.(…)`. Props: `newsRoute: 'CDG-LHR'`, `newsDirection: ['LHR', 'CDG']`, a real `createArcHost` with a fake clock and fake memory, offered `{ flightId: 1, key: 'CDG-LHR', origin: 'LHR', destination: 'CDG' }`.

- **End state equals the phase 3 still state (brief acceptance):** render once with `arc: null` and record the last `line-width` and `line-opacity` arguments for `globe-route-lines` and `globe-route-casing` and the rendered planes (`data-testid="plane"` texts and `data-opacity`); render a fresh tree with the arc, run it to `done`; the same last arguments are deep-equal, `removeFeatureState` was called for `CDG-LHR` on `globe-routes` after the last `setFeatureState` for it, and the same planes are rendered: one glyph `LHR → CDG` (as coordinates) at `data-opacity="1"`.
- **Waiting:** `setFeatureState({ source: 'globe-routes', id: 'CDG-LHR' }, { arc: 0 })` was called; the glyph renders with `data-opacity="0"`; no moving plane.
- **Running at 100 ms (linear fake easings):** the last `globe-routes` feature state for `CDG-LHR` is `{ arc: 0.5 }`; two planes render, the moving one with `data-opacity="0.5"` (fading in with the line), the glyph with `data-opacity="0"`.
- **No paint call per frame:** the number of `line-width` and `line-opacity` `setPaintProperty` calls is the same before the start and after `done` (regression for "no line ever dims" and for the per-frame source reload).
- **No camera moves:** after the first framing, `jumpTo` and `flyTo` are not called during the run.
- **Width writes stop at 200 ms:** no `setFeatureState` on `globe-routes` between 200 ms and 1300 ms of the run.
- **The routes source is addressable:** `addSource` was called with `'globe-routes'` and an object containing `promoteId: 'key'`.
- **Glyph direction without an arc:** `arc: null`, `newsRoute: 'CDG-LHR'`, `newsDirection: ['LHR', 'CDG']`: the one plane reads LHR's coordinates then CDG's (the existing route has `a: 'CDG'`, `b: 'LHR'`, so route-key order would draw it the other way). This is a regression test of phase 3's behaviour through the new `ArcFlightPlane` path, not new behaviour.
- **Mismatched route:** `newsRoute: 'JFK-LHR'` with the arc on `CDG-LHR`: `finish()` is called once the map is ready (status `done`), no moving plane ever renders.
- **Member move cancels:** with the arc `waiting`, call the recorded `movestart` handler with `{ originalEvent: {} }`: status `done`; with `{}` (programmatic): still `waiting`.
- **Hovered news route:** with `bus.setHoverRoute('CDG-LHR')` during the run, exactly one static glyph for `CDG-LHR` (no duplicate).

### Contract

P4.7.

### Acceptance

- At 1,300 ms the line-width and line-opacity paint and the rendered planes equal the phase 3 still state (unit test); the browser check "Arc end state" in P4.6 confirms it on screen.
- No line dims; the camera does not move.

### Edge states

- **Dark theme:** the plane keeps `.globe-plane` (`--plane-fill: var(--text)`, `--plane-halo: var(--background)` in `OV/globe/globe.css`) and the route keeps `--globe-route` and `--globe-route-casing`; no new colour.
- **About 5000 per-flight rows (several hundred routes):** per frame the arc does `arcFrame` (two cubic evaluations), at most one `setFeatureState` for one feature during the first 200 ms, and two marker updates (`interpolatePosition` binary search, two `map.project` calls for the rotation, `setLngLat`, `setRotation`, `setOpacity`); none of it depends on the number of routes, and no React render runs per frame. The 16 ms budget is checked in the browser on `/dev/overview?fixture=news` (the dev route offers no larger news fixture; `n500.json` has three distinct routes and no flight in its window, so it would not be a harder case): no frame over 16 ms in the Performance panel during the arc, at 1440 and at 4x CPU throttling. A frame-budget reading under `next dev` is indicative only (development React, Strict Mode, unminified MapLibre); the final pass repeats it on a signed-in news day in the production preview if one can be seeded.
- **Antimeridian routes:** `FlightPlane` already unwraps longitudes; the glyph and plane use the same path.
- **Occlusion:** a plane on the far side of the globe hides (`opacityWhenCovered` stays `'0'`). Phase 1 centres the route, so this happens only when the newest flight and the centred flight differ, which they do not on a news load.
- **Reduced motion, Ground, aggregate, zero result, 320px, 200% text, Russian:** no arc route; phase 3's treatment unchanged.

### Size and risk

M. Medium: the width expression is shared with hover, focus and phase 3; a wrong merge thickens the wrong route. The equality test against `arc: null` is the guard. `promoteId: 'key'` changes how the routes source assigns feature ids; nothing reads route feature ids today (the click handler reads `properties.key`), and the ghost layer's hover reads `['get', 'id']`, a property, so neither changes.

## P4.6 Dev fixtures and the browser checks

### Status

`apps/next/src/app/dev/overview/page.tsx` picks a fixture (`empty` → `n0.json`, `n1`, `aggregate` → `n5001.json`, else `board.json`; `zero` is `board.json` with a filter) and uses `structuredClone(DEFAULT_PREFS)`; `dev-overview.tsx` passes `ownerKey="dev"` and `live={false}`. `board.json` is generated `2026-10-07T09:00:00Z`; its newest counted flight is row 69 (TBS → IST, TK, awaiting, `2026-09-24`, `departureUtc` `2026-09-23T21:00:00.000Z`), 13 days earlier and so inside the 14-day window. Phase 3 (P3.11) adds `fixture === 'news'`: `board.json` unchanged with `prefs.seen = { through: { date: '2026-07-23', ids: [68] }, from: null, until: null }`, which makes row 69 the one new flight.

### Data

`board.json`; phase 3's `seen` prefs field and its `news` fixture.

### Change

1. In `apps/next/src/app/dev/overview/page.tsx`, beside phase 3's `news` line, add `fixture === 'news-seen'`: the same payload with `prefs.seen = { through: { date: '2026-09-24', ids: [69] }, from: { date: '2026-07-23', ids: [68] }, until: '2026-10-07T21:00:00.000Z' }`, the record a second device loads after the first device's news-day write (phase 3 still shows the lead and the marks, because `generatedAt` is before `until`; the arc must not play). The payload branch picks `board.json` for both, as it already does for any unknown fixture. The dev route never writes `seen`, so a reload of `news` is fresh again on the server side and only the tab's `sessionStorage` stops a replay, which is what Playwright case A4 checks.
2. The Playwright cases are listed in "Playwright cases (written in the final pass)" at the end of this spec; the phase implementer does not write them.

### Copy

None.

### Tests

Playwright cases A1 to A8 (final section). Named browser checks (manual, `/dev/overview?fixture=news` on localhost, both themes, EN and RU, 390 and 1440). Captures and recordings from these checks are evidence for the review, not repository content: phase 4 adds no sign-off note, so they stay under `<scratch>/proto/` (R3; the only committed screenshots, under `docs/user-journeys/2026-10-03/…/images/` and `docs/design/`, are a journey archive and a font specimen, not a precedent for motion captures).

- **Arc timing:** record the screen; the plane fades in at the origin and leaves 300 ms after the globe appears (at 1440) and lands 1.1 s later; the line thickens within the first 200 ms; total 1.3 s; nothing else on the page moves.
- **Arc end state:** a screenshot after `done` and a screenshot of the same viewport loaded with reduced motion emulated are the same (the glyph at mid-arc pointing TBS → IST, the thick route).
- **No dimming:** every other route keeps its strength throughout.
- **Phone:** the plane waits below the fold and flies once the globe is half visible.
- **Frame budget:** Performance panel during the arc at 1440, with and without 4x CPU throttling: no frame over 16 ms caused by the arc (P4.5 Edge states). Under `next dev` the reading is indicative only; the final pass repeats it in the production preview on a signed-in news day if one can be seeded.

### Contract

None.

### Acceptance

The `news-seen` fixture renders the lead and the still glyph with no arc; cases A1 to A8 are listed for the final pass.

### Edge states

`fixture=news&theme=dark`, `&locale=ru`: same behaviour, no new text.

### Size and risk

S. Low. The dev route is not shipped (`notFound()` in production).

## P4.7 Contract: DESIGN.md and ADR 0013

### Status

The current sentences, quoted from the working tree on 2026-12-02. The repairs' contract pass has already edited both files (`git status` shows `DESIGN.md` and `docs/adr/0013-overview-journal-and-maps-client-decisions.md` modified): the globe paragraph now carries the A8, T10a, T10c and Ground sentences, and the ADR's `OverviewGlobe` bullet the A8 and Ground sentences. Line numbers below are hints only (the base commit's `:302`, `:304`, `:310`, `:366`, `:543` are now 301, 303, 309, 365 and 542); every edit is anchored by its quoted text. Phases 1 and 3 edit some of the same sentences first; merge by sentence, in the order given under "Shared files".

### Data

None.

### Change

1. `DESIGN.md`, the globe paragraph (begins "Card corners hold Fullscreen, replay transport and legend;"). Phase 3 (P3.9 Contract) has replaced `Every visit opens on a still map with every route at full strength and no planes;` with `Every visit opens on a still map with every route at full strength and no moving planes;`. Replace that phase 3 text with `Every visit opens on a still map with every route at full strength and no moving planes, except for the one arrival arc below;` (if phase 3's edit is not there, apply it first). Then add, after phase 3's news-day route sentence ("…on a news day the newest new flight's route keeps the hovered-route weight and takes the glyph while no other route is highlighted."; at the end of the paragraph if it is elsewhere): `The arrival arc is Overview's one motion on load. On the first load that shows a new flight (see "Since the last visit"), 300ms after the card's map is ready and at least half of it is in view in a visible tab, one plane fades in at the origin and flies to the destination in 1,100ms (--ease-in-out) while the route grows to the hovered-route weight over the first 200ms (--ease-out); then the plane fades out over 200ms (--ease-out) as the mid-arc glyph fades in, pointing the way the flight flew: 1,300ms in all, after which the map is the news-day still state. It moves no camera and dims no line, and it plays on the card only. A key press, a pointer down or wheel on the globe, a filter or scope change, Play, Fullscreen, a hidden tab or the globe dropping below half in view ends it at its final state at once; a filter or scope change, Play, Fullscreen or turning the globe before it starts cancels it. It plays once per page load, for the newest new flight, and only on a load whose seen record does not yet cover that flight; a module set plus sessionStorage keyed by owner and flight id stops a remount, back navigation or reload in the same tab from replaying it. News that arrives by a later refresh plays it only if no key or pointer was pressed since the page opened. It never plays under reduced motion, in Ground scope, in an aggregate journal, for a flight outside the filters, or without a globe; then the still state is the first state.` (Write `--ease-out` and `--ease-in-out` in backticks, as the motion "Tokens:" sentence does.)
2. `DESIGN.md`, motion "Rules:" sentence. Replace `content present on first render does not animate in, except the one [flight scrub](#journal-redesign) intro;` with `content present on first render does not animate in, except the [flight scrub](#journal-redesign) intro and the Overview globe's [arrival arc](#overview-redesign);`.
3. `DESIGN.md`, the Overview delight paragraph. Replace `Overview delight moments are quiet text and marks, not animation:` with `Overview delight moments are quiet text and marks, with one animation, the globe's [arrival arc](#overview-redesign), once per new flight:` (merge with phase 3's addition to the same list). Replace `Delight moments use `--dur-moment`.` with `Delight moments use `--dur-moment`, except the arrival arc, which takes the 1,100ms flight duration.`
4. `DESIGN.md`, motion "Tokens:" sentence. After `` `--dur-horizon` 500ms (Horizon sun and theme crossfade).`` insert `One duration sits outside the scale: 1,100ms for a plane flying a whole route once, shared by the [flight scrub](#journal-redesign) intro and the Overview arrival arc.`
5. `DESIGN.md`, the "Built [Overview motion]" paragraph. Replace `Built [Overview motion](#overview-redesign): replay shares one clock;` with `Built [Overview motion](#overview-redesign): replay shares one clock; the arrival arc has its own, runs once on the card and never touches the replay;`. Replace `Reduced motion snaps charts and camera and shows static mid-arc planes.` with `Reduced motion snaps charts and camera, shows static mid-arc planes and skips the arrival arc, whose end state is then the first state.` (Phase 9's edits to the same sentence are in P9.2; apply this one first.)
6. `DESIGN.md:279` and `:352`: untouched (the arc is not a figure and moves nothing but the map).
7. `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, bullet "**`OverviewGlobe`**". Replace `Every visit opens on a still map; replay runs only after the member presses Play (under reduced motion, opens the month scrubber) and keeps its state across filters.` (the sentence as the contract pass left it) with `Every visit opens on a still map, except for the arrival arc; replay runs only after the member presses Play (under reduced motion, opens the month scrubber) and keeps its state across filters. Play and Fullscreen end the arc before they act.`
8. Same file, new bullet after the `OverviewGlobe` bullet: `- **Arrival arc** ([arrival-arc.ts](../../apps/next/src/client/overview/globe/arrival-arc.ts), [use-arrival-arc.ts](../../apps/next/src/client/overview/globe/use-arrival-arc.ts)) — "once" has two layers. The account's seen record decides eligibility: the arc is offered only when the newest new flight is after the record the page was loaded with (useNews().loaded, kept apart from the record the page updates after its own write, which would cover the flight before the map is ready), so a second device or a later visit never plays it and nothing about it is stored per device. A module set plus sessionStorage keyed by owner and flight id only stops a replay in the same tab (remount, back navigation from the router cache with the old prefs, reload before the seen write lands); it never decides what text or marks show. The host is an external store outside the page context: status changes re-render three times per arc (waiting, running, done), and each frame goes to one feature state and two markers without React. The 300ms wait starts when the map is ready, at least half of the card intersects and the tab is visible, restarts if any of them lapses, and never times out. finish() writes the end state synchronously so an input ends it in the same frame; the applied filter (useOverviewFilter) is read only to detect a change, in the layout effect of an empty child of the globe (so a filter click re-renders that child, not the map, in its urgent render), and the candidate is computed from the shown filter and scope. Effect cleanups never dispose the host: React's development Strict Mode runs them and the effects again on the same host. Easing comes from the --ease-out and --ease-in-out tokens through motion's cubicBezier because the plane's position is computed per frame along the great circle. The route weight is routeWidth plus the feature state arc (default 1) times the gap to the hovered weight: changing the width expression itself reloads the routes source in a worker (it is data-driven), while a feature state updates one feature's paint arrays on the main thread; with no state the expression is the news-day still state exactly, so the arc removes its state when it ends. The plane and glyph markers drop MapLibre's 200ms marker opacity transition so their opacity is the frame's. Without IntersectionObserver the arc ends at once: it cannot know the globe was seen.`
9. Same file, bullet "**`calculateMarkerRotation`, `FlightPlane`**": the sentence in P4.3.
10. `GLOSSARY.md`: no change (the brief names none for phase 4; "arrival arc" is a design term, not a domain term).

### Copy

None.

### Tests

Prose only: verify every quoted sentence still matches the file before replacing it (`grep -nF` each quoted string); verify the links resolve.

### Acceptance

Every replaced sentence is gone, every new sentence present, `DESIGN.md:279` and `:352` unchanged.

### Edge states

Not applicable.

### Size and risk

S. Low, but the globe paragraph (base `:543`) is edited by the contract pass (done), phase 3, phase 4 and phase 9: merge by sentence.

## Phase 9 gap check

Brief phase 9: "country fills follow the replay clock; under reduced motion the month scrubber is shown without Play. Accepted when: a country fills when its first route launches and the map equals rest at the end; under reduced motion each scrubber position is a still frame, arrow keys step months, and nothing plays; no figure, counter or text outside the globe follows the clock. `DESIGN.md`: `:543` (country fill; the scrubber under reduced motion; "Reduced motion never plays" stands), `:304`." Copy: "Scrubber name under reduced motion | Step through months | Листать по месяцам".

What A8 and T10c already built (`impl/p-globe-report.md`, read against the code):

| Phase 9 requirement | Built | Evidence |
| --- | --- | --- |
| Country fills follow the replay clock | Yes (T10c) | `OV/globe/replay.ts` `replayVisits(countries, timeline, arcs, airports)`; `OV/globe/maplibre-globe.tsx` fill effect: `const visits = totals ? new Map(…) : replayVisits(props.globe.countries, props.timeline, props.replay.arcs, props.airports)`, writing only changed feature state. |
| A country fills when its first route launches | Yes | `replayVisits` gives `min(visits, max(0, visits - total) + seen)` per country: a flights-only country is 0 until its first revealed item, then deepens per launch. |
| The map equals rest at the end | Yes | With every arc revealed `replayVisits` returns `visits`; the `replayVisits` test in `replay.test.ts` asserts it (`at('one', 'two', 'home', 'away', 'lost')` equals each country's full visits). The loop then restarts, as the replay always has. |
| Under reduced motion the scrubber is shown without Play | Yes, behind one button (A8) | `replay-transport.tsx`: reduced still state is the `replay-start` button "Month by month" / «По месяцам», named "Show routes month by month"; the started state has no `replay-play` button (`{reduced ? null : (<Button ref={play} className="replay-play" …`). |
| Each position a still frame; arrow keys step months; nothing plays | Yes | Every reduced seek goes to `monthEndMs(…)`; the slider's `onKeyDown` maps ArrowLeft/Right/Up/Down, Home, End; `useReplay` never runs its frame loop when `reduced`; `lit` and fills both follow the chosen month (deviation 4 of the report). |
| Ground scope unchanged | Yes | `globe.tsx`: `travelScope === 'ground' ? [] : buildTimeline(items, durationMs)`, and no transport in Ground. |
| No figure, counter or text outside the globe follows the clock | Yes by construction, untested | The clock lives in `OwnedGlobe` (`useReplay`); the only write outside the globe is `bus.setReplayStarted(!paused)` on Play and Pause, and nothing reads `replayStarted` (`grep -rn replayStarted apps/next/src` finds only `ui-bus.ts`). |
| Scrubber name "Step through months" / «Листать по месяцам» | No | The reduced slider is named "Month" / «Месяц» (`aria-label={reduced ? locale === 'ru' ? 'Месяц' : 'Month' : …}`). |
| Label in name (ruling R2) for the reduced button | No | Its visible text is "Month by month" / «По месяцам», its `aria-label` "Show routes month by month" / «Показать маршруты по месяцам»: the printed text ("Month by month", capital M) is not in the name as printed and not at its start. The Play button ("Replay", named "Replay routes month by month") already starts with its text. |
| `DESIGN.md:543` and `:304` | `:543` yes, `:304` no | The contract pass has applied the A8 sentence ("Reduced motion never plays: the transport is one labelled button (По месяцам / Month by month, named "Show routes month by month") that opens the month scrubber with no Play control; …"), the T10c sentences (ending "A still or finished map shows the totals.") and the Ground sentence to the globe paragraph. Nothing covers the "Built [Overview motion]" paragraph (base `:304`). |
| Playwright for A8 | Not yet | `apps/next/tests/overview-adapt.test.ts` does not exist; the report lists the cases as a request. |

What is still missing, as work items:

## P9.1 The reduced-motion scrubber's name

### Status

`OV/globe/replay-transport.tsx`, the range input: `aria-label={reduced ? (locale === 'ru' ? 'Месяц' : 'Month') : (locale === 'ru' ? 'Месяц повтора' : 'Replay month')}`. The reduced still state is a `Button` with `className="replay-start"`, `aria-label={locale === 'ru' ? 'Показать маршруты по месяцам' : 'Show routes month by month'}` and the text `{locale === 'ru' ? 'По месяцам' : 'Month by month'}`. Tests asserting the slider name: `OV/globe/globe.test.tsx` (`getByRole('slider', { name: 'Month' })`, four places) and `OV/globe/replay-transport.test.tsx` (three places: `'Month'` twice, `'Месяц'` once). Tests finding the button by `'Show routes month by month'`: `globe.test.tsx` (two places) and `replay-transport.test.tsx` (grep the RU form too). Strings in this file are inline `locale === 'ru' ? … : …` pairs, which DESIGN.md allows ("Every string is written in RU and EN together with real plural forms (inline `{en, ru}` pairs or `locale-en` / `locale-ru` spans, …)"), so the new strings stay inline (R5).

### Data

None.

### Change

1. `OV/globe/replay-transport.tsx`: under reduced motion the slider's `aria-label` becomes `Step through months` / `Листать по месяцам`. The non-reduced name ("Replay month" / «Месяц повтора») stays.
2. Same file, the reduced `replay-start` button (R2): remove its `aria-label`; its children become the visible text followed by `<span className="sr-only">{locale === 'ru' ? ': показать маршруты' : ': show routes'}</span>`, so the accessible name is "Month by month: show routes" / «По месяцам: показать маршруты», starting with the printed text. The visible text and the Play button (visible "Replay", named "Replay routes month by month", already compliant) are unchanged. `sr-only` is the class `MaplibreGlobe` already uses for the keyboard hint.
3. Update the slider and button queries in `globe.test.tsx` and `replay-transport.test.tsx` to the new names.

### Copy

| Where | EN | RU | Source |
| --- | --- | --- | --- |
| Month slider's accessible name under reduced motion (card and Fullscreen) | Step through months | Листать по месяцам | Brief 4.4 ("Scrubber name under reduced motion") |
| Month slider's accessible name with motion (unchanged) | Replay month | Месяц повтора | Exists |
| Reduced button text (unchanged) | Month by month | По месяцам | Exists (A8) |
| Reduced button name (was "Show routes month by month" / «Показать маршруты по месяцам») | Month by month: show routes | По месяцам: показать маршруты | R2; visible text plus a visually hidden ": show routes" |
| Slider value text (unchanged) | March 2020 | март 2020 г. | Exists (`formatMonthYear`) |

No plural forms. «Листать по месяцам» is the infinitive a Russian interface uses for such a control (as in «Листать вперёд»); «показать маршруты» likewise; no form of address is involved.

### Tests

`replay-transport.test.tsx`: with `reduced: true`, the still state's button is `getByRole('button', { name: 'Month by month: show routes' })` (RU `'По месяцам: показать маршруты'`) and has no `aria-label` attribute; with `reduced: true, started: true`, `getByRole('slider', { name: 'Step through months' })`, and in RU `{ name: 'Листать по месяцам' }`; with `reduced: false`, the slider name is still "Replay month" (regression). The A8 cases keep their other assertions.

Playwright: case B1 in the final section.

### Contract

`DESIGN.md`, globe paragraph, A8's sentence as the contract pass wrote it: replace `(По месяцам / Month by month, named "Show routes month by month")` with `(По месяцам / Month by month, whose name continues "show routes")`, and after `opens the month scrubber with no Play control` insert ` (a slider named Листать по месяцам / Step through months)`.

### Acceptance

A screen reader announces "Month by month: show routes, button", then "Step through months, slider, March 2020" (RU «По месяцам: показать маршруты, кнопка», «Листать по месяцам, ползунок, март 2020 г.») under reduced motion; nothing else changes.

### Edge states

Card and Fullscreen share the transport component, so both change. 320px and 200% text: the added words are not visible, so the button's box is unchanged. Without reduced motion: unchanged.

### Size and risk

S. Low.

## P9.2 DESIGN.md for the replay clock

### Status

`DESIGN.md:543` still says `Reduced motion never plays.` and nothing about fills; `:304` says `replay shares one clock;` and `Reduced motion snaps charts and camera and shows static mid-arc planes.`

### Data

None.

### Change

1. Globe paragraph (base `:543`): already done by the contract pass (verified 2026-12-02): the A8 sentence, the T10c sentences (`Country fills follow the replay: a country gains each visit as its flight launches and ends at its full bucket. Visits no replayed flight accounts for (ground trips, undated flights) are filled from the start. A still or finished map shows the totals.`) and the Ground sentence (`Ground scope has no replay; a replay started in another scope neither flies planes nor drives country fills there, and the map shows the totals.`) are in the file. Only P9.1's Contract edit remains here. The brief's "'Reduced motion never plays' stands" is met: A8 keeps those words and extends the sentence after a colon.
2. The "Built [Overview motion]" paragraph (now `:303`), after P4.7 step 5: replace `replay shares one clock;` (now followed by the arc clause) with `replay shares one clock, which drives route opacity and country fills;`, and append to the reduced-motion sentence `; under reduced motion the replay's month scrubber sets each month as a still frame by hand`.

### Copy

None.

### Tests

Prose only, as P4.7.

### Acceptance

The globe paragraph names the reduced slider and the reduced button's new name; the "Built [Overview motion]" paragraph describes fills following the clock and the reduced scrubber; "Reduced motion never plays" is still present.

### Edge states

Not applicable.

### Size and risk

S. Low.

## P9.3 Guard: nothing outside the globe follows the clock

### Status

Holds by construction (table above); no test proves it.

### Data

`OV/globe/use-replay.ts`, `useReplay` state; `OV/store/ui-bus.ts`.

### Change

1. `OV/globe/globe.test.tsx`: add one test. Render the page (`page(<><OverviewGlobe /><Probe /></>)`) where `Probe` calls `useOverview()`, `useOverviewUI()` and, once O1 has landed, `useOverviewFilter()`, and counts renders; `maps.motion.reduce = false`; click "Replay routes month by month"; record the probe count; advance animation frames over 3 s (stub `requestAnimationFrame` with fake timers) so several launches happen (the mock card's `replay.arcs.size` grows); the probe count is unchanged after the Play click's own render. This fails if a later change publishes replay frames through the page context or the bus.
2. Optional, same pass: remove the dead `bus.setReplayStarted` write and the `replayStarted` field if nothing reads it by then (`grep` first; today only `globe.tsx` writes it and `ui-bus.ts` defines it). If removed, update the expected snapshot string in `OV/store/overview-context.test.tsx`, test 'SSR and hydration begin with a stable null UI bus and no private requests', which spells `"replayStarted":false` (`requests-wave3.md` asks O1 to keep that string). Not required for acceptance.

### Copy

None.

### Tests

The test above.

### Contract

None beyond P9.2.

### Acceptance

The brief's "no figure, counter or text outside the globe follows the clock" is decided by a test.

### Edge states

Reduced motion: the clock never ticks; the scrubber's seeks are single renders of the globe only.

### Size and risk

S. Low.

## P9.4 Browser coverage for A8 and T10c

### Status

The Playwright cases for A8 and the review's Ground case are requested in `impl/p-globe-report.md` ("Playwright cases the specs ask for", "[tests]") and `impl/requests-wave3.md` ("Globe and country list", A8 and "T10c, Ground"), and not written (`apps/next/tests/overview-adapt.test.ts` does not exist).

### Change

1. None for the phase implementer. Cases B1 to B3 in the final section carry them, with P9.1's names.

### Copy, Contract

None.

### Tests

Cases B1 to B3 (final section).

### Acceptance

B1 to B3 are listed for the final pass with the new slider and button names.

### Edge states

Reduced motion, Ground, RU as in the report.

### Size and risk

S. Low.

## Shared files

| File | Also edited by | Order that avoids rework |
| --- | --- | --- |
| `OV/globe/maplibre-globe.tsx` | Wave 1 (A3, A6, A8, S11, T6, T10c: done); phase 1 (`facing`, `routeMiddle`, camera centre); phase 3 (`newsRoute`, `newsDirection`, the `['in', …]` width test, `highlightedRoute` fallback, the news glyph drawn from `newsDirection`) | Phase 1, then phase 3, then P4.5. P4.5 adds the `arc` prop, replaces the width's 3.5 literal with `emphasis`, adds `promoteId: 'key'` to `globe-routes`, routes the news glyph through `ArcFlightPlane` (keeping phase 3's direction), extends the `touch` handler and adds the arc's feature-state effect and plane. |
| `OV/globe/globe.tsx` | Wave 1 (A8, S11, T10c: done); O1 (`useOverview().filter` becomes the shown filter; `OverviewGlobe` memoised in the page); phase 1 (`facing` `useMemo`); phase 3 (`const { route, direction } = useNewsView()`, `newsRoute` and `newsDirection` props) | O1, phase 1, phase 3, then P4.4 (`useNews`, `useArrivalArc`, `ArcFilterEnd`, `data-arc`, `arc`, Play and Fullscreen finish; reuses phase 3's `newsDirection`). |
| `OV/globe/globe.css` | Wave 1 (A2, A3, T10a) | Any time: P4.3 adds one rule after `.globe-plane path`. |
| `OV/news/news-context.tsx`, `news-context.test.tsx` (phase 3's) | Phase 3 creates them, with `useNews().loaded`, `useNewsView().direction` and the test "loaded keeps the record the page was loaded with after a successful write" | Read only: phase 4 edits nothing here. |
| `OV/globe/globe.test.tsx` | Wave 1 (A8 tests); phase 3 (`NewsProvider` in the helper); P9.1 renames the slider and the reduced button | P4.4 tests, then P9.1's renames in one pass if both are built together; otherwise whichever comes second updates the other's queries. |
| `OV/globe/maplibre-globe.test.tsx` | Wave 1; phase 1 (`facing: null` in `makeProps()`); phase 3 (`newsRoute: null`, `newsDirection: null`; its P3.9 tests 1 and 5 assert the 3.5 branch, which P4.5 replaces with `emphasis`) | After phase 3; update phase 3's two width assertions (P3.9 tests 1 and 5). |
| `OV/globe/arrival-arc.ts`, `arrival-arc.test.ts`, `use-arrival-arc.ts`, `use-arrival-arc.test.tsx` (new) | None | Phase 4 creates them. |
| `OV/globe/replay-transport.tsx`, `replay-transport.test.tsx` | Wave 1 (A8, S12, C9: done) | P9.1 any time after wave 1. |
| `apps/next/src/client/maps/flightcn.tsx` | None | Any time. |
| `OV/page/overview-page.tsx` | O1, phases 1, 2, 3 | Phase 4 does not edit it. |
| `OV/store/overview-context.tsx` | O1 adds `useOverviewFilter` | Read only (imported by `use-arrival-arc.ts` for `useArcFilterEnd`). |
| `apps/next/src/app/dev/overview/page.tsx` | Phase 3 (`news` fixture); phase 6 | After phase 3; P4.6 adds `news-seen`. |
| `DESIGN.md`: globe paragraph, motion "Tokens:", "Built [Overview motion]", "Rules:", Overview delight paragraph (base `:543`, `:302`, `:304`, `:310`, `:366`) | Repairs' contract pass (done in the globe paragraph); phase 1 (globe paragraph, framing); phase 3 (delight paragraph, globe paragraph); phase 9 (`:304`, globe paragraph) | Phase 1, phase 3, P4.7, P9.1/P9.2. Merge by sentence. |
| `docs/adr/0013-…md` | Repairs (done: A8 and Ground sentences in the `OverviewGlobe` bullet); phase 1; phase 3 (`NewsProvider`, `MaplibreGlobe` list) | Any order; P4.7 touches only the `OverviewGlobe` and `FlightPlane` bullets and adds one. |

## Decisions taken

1. **How "once" is recorded.** The account's seen record (phase 3) decides whether the arc is offered: only when the newest new flight is not covered by the `seen.through` the page was loaded with. A module `Set` plus `sessionStorage` keyed by owner and flight id only stops a replay in the same tab. This agrees with brief 6.2 ("A device-only seen marker" is cut): the tab memory never decides what text, marks or still state show; first paint is still decided by the account record. Why: it is the brief's own rule (4.5, "Once per flight") and the stamp pattern (DESIGN.md, Overview delight paragraph).
2. **Freshness uses the loaded record, not the live one.** The brief does not say which `through` decides "first load". Phase 3 writes the record as soon as the lead renders, usually before the map is ready, and replaces its `basis` with the written record; comparing against that would never play. Phase 3's `News` cannot answer either: on a news day it uses `from` as its boundary, so the flight stays news on every load that day. Default: phase 3's `NewsProvider` keeps the record it was mounted with as `useNews().loaded` (phase 3 owns it and its test), and `arcCandidate` tests the newest new flight against `loaded.through` with phase 3's `seenAfter`.
3. **Replay machinery is kept apart.** The arc does not use `useReplay`, `createReplaySchedule`, `ReplayTransport` or the `still`/`started` state: the replay loops, seeks, caps 12 planes with 4 s tails and is driven by Play; the arc is a single fixed 1,300 ms run that must end at a state Replay knows nothing about. Shared: `FlightPlane` (with the new `getOpacity`), `interpolatePosition` and the route geometry. Play ends the arc before the replay starts, so they never draw together.
4. **Key press before the start.** The brief lists key presses among the inputs that end the arc and, separately, says a filter or scope change, Play or Fullscreen before the start cancel it. Default: a key press or a pointer down on the globe before the start does not cancel first-paint news (so a keyboard or touch user scrolling to the globe still sees it); for news that arrives by a later refresh, any key or pointer since the page mounted means no arc (brief 4.5).
5. **A member move before the start cancels.** Not in the brief. Default: a camera move with an `originalEvent` (drag, keyboard arrows, Ctrl-wheel zoom) while waiting cancels for good, because the plane would then fly where the owner is not looking. A vertical page swipe over the touch card does not move the camera (A2) and does not cancel.
6. **"The globe leaving view".** Default: the card's intersection ratio dropping below 0.5, the same threshold as the start condition.
7. **"A key press".** Default: any `keydown` on the window in the capture phase, modifiers included, wherever focus is.
8. **"Pointer down or wheel on the globe".** Default: capture listeners on `.globe-host`, so the card's corner controls (Replay, Fullscreen, legend) count as the globe.
9. **The 300 ms wait.** The brief says "300 ms after the globe is ready and at least half in view" and "waits for its conditions without a timer". Default: the 300 ms counts from the moment all of ready, half in view and a visible tab hold; it restarts if one lapses; nothing ever gives up on a waiting arc.
10. **The moving plane is an HTML marker, not a canvas layer.** The brief says "inside the map canvas only". The existing planes are MapLibre `Marker` elements inside the map container (`FlightPlane`), already `aria-hidden`; drawing a second plane implementation in WebGL would add a symbol layer and an icon. Default: reuse the marker; it stays inside the map's box and is hidden when covered. Its position is a `transform` MapLibre writes and its fade is `opacity`, so the only properties the arc animates outside WebGL are transform and opacity (R6); the route weight is a WebGL paint value inside the canvas.
11. **The plane fades with `--ease-out`.** The brief gives no easing for "plane out and still glyph in 200 ms". Default: `--ease-out`, the token the motion "Rules:" sentence requires for exits; the glyph's fade-in is the same crossfade, so it shares the curve and the 200 ms (`--dur-base`).
12. **Direction of the glyph.** Route-key order (`route.a` to `route.b`, sorted codes) would draw the `news` fixture's glyph IST → TBS while the flight flew TBS → IST, so a plane that lands at Tbilisi would be replaced by a glyph pointing back to Istanbul. Now: phase 3 draws the direction (`useNewsView().direction` and the `newsDirection` prop, `interfaces.md` conflict 8); phase 4 keeps it through `ArcFlightPlane`, so the reduced-motion still state, the second device's still state and the arc's end state are one and the same picture.
13. **The arc's route must be the route phase 3 marks.** If phase 3 marks a different route (or none, for example under a filter), the arc is finished without flying (P4.5 Change 4, the guard effect).
14. **No fallback to an older new flight.** When the newest new flight is outside the filters, no arc plays even if an older new flight is visible (brief 4.5, "the newest new flight"; brief section 5, "Filter hides the new flights: … no arc").
15. **Reduced motion is decided after the preference is read.** `OwnedGlobe` starts with `{ reduced: true, read: false }` (A8). Default: the arc is not offered until `read`; the map is never drawn before then, so nothing flashes.
16. **No IntersectionObserver.** Default: finish at once (still state). `useReplay` assumes "visible" in that case, but the arc must not play unseen.
17. **`useOverviewFilter()` in the globe.** O1 says only filter controls and the country list read it, to avoid pairing the applied filter with the shown scope. The spec first computed the candidate from the applied filter and the shown `travelScope`, which is exactly that pairing. Changed: the candidate uses `useOverview().filter` with the scope computed from it; the applied filter is read only to detect a change in a layout effect. Since any filter change finishes the arc for good, the candidate never needs the applied filter. Changed again (re-verification): the read moved from `OwnedGlobe` into `ArcFilterEnd`, an empty child (`useArcFilterEnd`). In `OwnedGlobe` it would have made the whole globe (card, transport, surface, map layers) re-render in the urgent render of every filter click, the work O1 moves to the deferred render; the child keeps that render to one component that returns null. ADR sentence in P4.7 step 8. O1 lands before phase 4 (`interfaces.md`); there is no fallback without it.
18. **The 1,100 ms duration has no token.** `--dur-*` stops at 500 ms. Default: a constant `ARC_FLIGHT_MS` in `arrival-arc.ts`, tested equal to the flight scrub's `INTRO_MS`, and named in the motion "Tokens:" sentence as the one duration outside the scale. Importing `INTRO_MS` at runtime would pull the flight-sky module into the Overview chunk. The two 200 ms constants equal `--dur-base` and a test pins them to `styles.css`.
19. **The delight paragraph's "Delight moments use `--dur-moment`" contradicts a 1,300 ms arc.** Default: the sentence gains an exception (P4.7 step 3).
20. **The arc is not announced and adds no string.** Brief section 5 ("The plane is not announced"). The `data-arc` attribute is a test hook only.
21. **Phase 9, scrubber name.** The brief's "Step through months / Листать по месяцам" (owner-approved with the brief) and A8's built "Month / Месяц" (listed in the report as copy awaiting approval) disagree. The built control has two parts: a button whose visible text is "Month by month", and a slider. Putting the brief's string on the button would break label-in-name (its visible text would not be part of its name); the slider has no visible label of its own. Default: the brief's string names the slider under reduced motion (P9.1). Changed: the button itself fails R2 as built ("Show routes month by month" does not contain "Month by month" as printed, nor start with it), so P9.1 drops its `aria-label` and names it "Month by month: show routes" / «По месяцам: показать маршруты» through visually hidden text.
22. **Phase 9, "the scrubber is shown".** The brief reads as a scrubber visible at rest; A8 shows it behind one "Month by month" button so that every visit still opens on the same still card. Default: A8's form satisfies phase 9 ("shown without Play"); no change.
23. **Phase 9, "the map equals rest at the end".** The replay loops. Default: met at the end of each pass (every arc revealed); the loop restart is the existing behaviour and stays.
24. **One flight after an empty baseline (Script C's variant).** Phase 3 writes an empty baseline as `{ date: null, ids: [] }` (not an empty string, as this spec first assumed). Default: P4.1 calls phase 3's `seenAfter`, which treats a null date as covering nothing, so the first flight is fresh and the arc plays, as Script C's last paragraph says.
25. **The route weight animates through a feature state, not the width expression.** The spec first rebuilt the `line-width` expression with `k` every frame. In MapLibre 6.13.0 that is a data-driven paint change, which reloads the whole `globe-routes` source through the worker on every call (P4.5 Status): about 13 reloads in 200 ms, landing asynchronously, so the thickening would step and `finish()` could not put the end weight on screen in the next frame. Changed: one fixed expression reads `['feature-state', 'arc']` (default 1), and the arc writes that state for one feature on the main thread. Cost per frame is independent of the number of routes.
26. **Driven markers drop MapLibre's opacity transition.** `maplibre-gl.css` gives every marker `transition: opacity .2s`. With it, the plane's and the glyph's per-frame opacity would trail by a CSS `ease` (not a project token) and an interrupted arc would fade the glyph in over 200 ms instead of ending at once. Changed: `FlightPlane` with `getOpacity` adds `globe-plane-driven`, which sets `transition: none` (P4.3).
27. **The plane fades in.** The spec had the plane appear at full opacity at the origin at 0 ms. A 20px glyph popping in over an airport dot reads as a glitch; fading it in with the line (200 ms, `--ease-out`) is the same enter the rest of the motion uses and costs nothing. Changed: `planeOpacity = min(line, 1 − fade)`.
28. **Easing from `motion`, not a hand-written solver.** The app already depends on `motion` 14.1.0, whose `cubicBezier` is the same CSS timing function (binary subdivision, exact endpoints). Changed: `tokenEasing` parses the token and calls it; `arrival-arc.ts` keeps no solver of its own.
29. **The candidate reads phase 3's `News`, not a news prop.** Phase 3 publishes news through `NewsProvider` (`useNews`, `useNewsView`), not as a prop of `OverviewGlobe`, and `News.newest` is already the newest new flight by `compareEntries`. Changed: `arcCandidate` takes `newest` and `through`, and `OverviewGlobe`'s props, the page and O1's memo are untouched.
30. **Effect cleanups do not dispose the host (added in re-verification).** The App Router runs React Strict Mode in development by default (`apps/next/next.config.ts` does not turn it off), which mounts, cleans up and re-runs every effect on the same `useState` host. A cleanup calling the terminal `dispose()` would make every later call a no-op, so the arc would never play under `next dev`, where the Playwright arc cases and the named browser checks run. Default: cleanups call `set('visible', false)` / `set('inView', false)` (cancel a pending wait, finish a running arc; undone by the re-run); `dispose()` is kept for `kuuki:identity-reset` only.

## Not in this phase

- The news sentence, "New" marks, the seen record and its write, the news-day still state on the globe, the outside-filters line: phase 3.
- The globe's first centre and any camera change: phase 1. The arc never moves the camera.
- Any count-up, odometer, stamper motion, figure motion or text motion on arrival: cut (brief 6.2).
- Replay driving figures or counters: cut (brief 6.2). Country fills following the replay are phase 9 and are built (T10c).
- A second arc for older new flights, or one arc per new flight: cut (brief 4.5, "One arc per page load").
- The arc in Fullscreen, or replaying it from a control: not built; there is no "play the arc again" affordance.
- Sound or haptics on arrival: cut (brief 6.2).
- Sharing one map instance between card and Fullscreen (T10b step 2): a separate issue.
- A D1 migration: none (the seen record is a prefs field, phase 3).
- GLOSSARY.md changes: none for phase 4.

## Playwright cases (written in the final pass)

Phase implementers write none of these (R9). Every case that opens `/dev/overview` (A1–A8, B1, B3) goes in `apps/next/tests/prototype/overview-arc.proto.ts` under `apps/next/tests/prototype/dev.config.ts` (`next dev` on localhost; the route is `notFound()` in a production build); B2 (signed in) goes in `apps/next/tests/overview-adapt.test.ts` in the default suite (A8's file, requested by `impl/requests-wave3.md`). `/dev/overview` hydrates only on localhost. Under `next dev` React runs in Strict Mode, so these cases also prove the arc survives double-run effects (Decisions 30); timings and frame readings there are indicative only. Unless stated: light theme, EN, no reduced motion; "the card" is `.globe-card:not(.globe-card-fullscreen)`; "ready" is `.globe-surface[data-webgl-ready="true"]` inside the card.

| Case | Fixture | Viewport | Steps | Expected |
| --- | --- | --- | --- | --- |
| A1 Plays once | `/dev/overview?fixture=news` | 1440 × 900 | Load; wait for ready; poll `.globe-host[data-arc]` every animation frame; record the card's `.globe-plane` count and computed opacities and the text of `main` outside `.globe-host` | `running` within 1 s of ready; `done` within 1,500 ms of the first `running`; two `.globe-plane.globe-plane-driven` markers while `running`, one after `done` with computed `opacity` `1`; the text outside `.globe-host` is identical before, during and after |
| A2 Waits below the fold | `?fixture=news` | 390 × 844, `hasTouch`, `isMobile` | Load; first assert that less than half of the card is inside the viewport (from its `boundingBox()`; if not, fail with "layout: the card is half in view at load", a layout change, not an arc bug); wait for ready without scrolling (the map loads off screen); wait 3 s; then `.globe-host` `scrollIntoView({ block: 'center' })` | `data-arc="waiting"` throughout the 3 s; `running` within 1 s of the scroll |
| A3 Every input ends it at once | `?fixture=news` | 1440 × 900 | For each input in a fresh page, wait for `running`, then: `keyboard.press('Shift')`; `mouse.down()` over `.globe-map-canvas`; `mouse.wheel(0, 100)` over it; Filter → Airline → the first option (a filter change); the button "Replay routes month by month"; the button "Fullscreen"; `window.scrollTo(0, document.body.scrollHeight)` so the card is under half in view | After one `requestAnimationFrame`: `data-arc="done"`, one `.globe-plane` in the card with computed opacity `1` (none moving); for Fullscreen the card's state is checked after closing the dialog |
| A4 Reload never replays | `?fixture=news` | 1440 × 900 | Run A1 to `done`; `page.reload()`; poll `data-arc` from the first frame after ready for 3 s | `done` at every observation, never `running` (sessionStorage) |
| A5 Back never replays | `?fixture=news` | 1440 × 900 | Run to `done`; `page.goto('/dev/overview?fixture=n1')`; `page.goBack()`; poll 3 s after ready | Never `running` (a client-side back through the router cache is covered by the unit test "Remount and back navigation never replay") |
| A6 Second device | `?fixture=news-seen`, new browser context | 1440 × 900 | Load; wait for ready; poll 3 s | No `data-arc` attribute, never `running`; one `.globe-plane` in the card at opacity `1`; the lead sentence is present |
| A7 Reduced motion | `?fixture=news`, `page.emulateMedia({ reducedMotion: 'reduce' })` | 1440 × 900 | Load; wait for ready; poll 3 s | Never `running`; one `.globe-plane` at opacity `1` from the first frame after ready |
| A8 Theme and language | `?fixture=news&theme=dark`, then `?fixture=news&locale=ru` | 1440 × 900 | As A1 | As A1 |
| B1 Reduced scrubber names (A8, P9.1) | `/dev/overview` (board), `reducedMotion: 'reduce'` | 1440 × 900 | `request.get('/dev/overview')` HTML; load the page; click the button named "Month by month: show routes"; press ArrowLeft; open Fullscreen | The HTML contains neither `replay-start` nor `replay-transport`; the button is visible and no button named Replay, Play or Pause exists; after the click a slider named "Step through months" has focus at its maximum; ArrowLeft lowers its value; the `.replay-month` label equals the one in the Fullscreen dialog. With `?locale=ru`: «По месяцам: показать маршруты» and «Листать по месяцам» |
| B2 Ground after a replay (T10c) | A signed-in account with ground trips (no dev fixture has any: `board.json` has `ground: []`) | 1440 × 900 | Start Replay under All; switch scope to Ground | No transport, no planes; country fills equal the still map's |
| B3 Fills follow the clock (T10c) | `/dev/overview` (board) | 1440 × 900 | Start Replay; screenshot the card at the first month; let the replay reach its last launch; screenshot again; compare with a still-map screenshot | The first-month capture shows fewer filled countries than the still map; the last-launch capture equals it (if pixel comparison is unreliable, this stays a named browser check and the captures stay under the scratchpad `proto/` folder, R3) |

## Verification

Date: 2026-12-02. Claims tested against the working tree, the base commit, MapLibre 6.13.0's package source, `motion` 14.1.0, the fixtures, DESIGN.md, ADR 0013, `optimize.md`, the wave reports and phase 3's spec: 84.

Corrections:

- Phase 3 does not pass news to `OverviewGlobe` as a page prop; it publishes `NewsProvider`/`useNews()`/`useNewsView()`. `arcCandidate` now takes `News.newest`; the page edit (P4.4 step 6) is now "no change" and the new `OverviewGlobe` prop is gone; O1's memo is untouched.
- Phase 3's empty baseline is `{ date: null, ids: [] }`, not `''`; coverage now calls phase 3's `seenAfter`. `SeenThrough` replaced by phase 3's `SeenMark`.
- Phase 3's `basis` changes after its own write; the arc needs the loaded record. (Superseded by `interfaces.md`: phase 3 owns `useNews().loaded`; P4.4 step 1 is removed.)
- Phase 3 joins hover, focus and news in one `['in', …]` test at 3.5, not a separate branch; its glyph is the `highlightedRoute` fallback (now drawn from `newsDirection` by phase 3, `interfaces.md` conflict 8).
- Phase 3 already adds the `news` dev fixture (board unchanged, seen through `2026-07-23`/[68]); P4.6 now adds only `news-seen`.
- "No fixture has a counted flight within 14 days": false; `board.json` row 69 is 13 days before `generatedAt`.
- Per-frame `setPaintProperty` of the width: in MapLibre 6.13.0 a data-driven paint change reloads the source through the worker; replaced by a feature state on a `promoteId: 'key'` routes source.
- `maplibre-gl.css` gives markers `transition: opacity .2s`; driven markers now get `transition: none`, or `finish()` could not end the glyph's fade at once.
- An inline `getOpacity` lambda in `FlightPlane`'s effect dependencies would re-create the marker on every render; callbacks are now memoised in `ArcFlightPlane`.
- A3's arrow keys call `panBy(offset, { duration: 300 }, { originalEvent: event })` in `gestures.ts`; A2's swipe calls `jumpTo(…, { originalEvent })`; both verified to reach `movestart` with `originalEvent`.
- `routeGeometry` takes `[lon, lat]` tuples, not `coordinates()` objects.
- A JS cubic-bezier exists in a dependency (`motion`'s `cubicBezier`); the hand-written solver is dropped.
- Status renders per arc are three (waiting, running, done), not two.
- `DESIGN.md` and ADR 0013 are no longer unmodified; base line numbers shifted (543 → 542, 302 → 301, 304 → 303, 310 → 309, 366 → 365); edits are anchored by text. Phase 3 rewrites "and no planes;" to "and no moving planes;"; P4.7 step 1 anchors on that. The ADR `OverviewGlobe` sentence now carries "(under reduced motion, opens the month scrubber)"; P4.7 step 7 quotes it.
- P9: the contract pass has applied the A8, T10c and Ground sentences; `replayVisits` is `min(visits, max(0, visits − total) + seen)`; the named test "everything revealed equals visits exactly" does not exist (the `replayVisits` test asserts it); `replay-transport.test.tsx` has three slider-name assertions, not two.
- The mock renderer must call `onReady` from an effect, not during render.
- The n500 performance check was unbuildable (the dev route has no n500 fixture; n500 has three routes and no flight in its window); replaced by a check on `?fixture=news`.
- Playwright cases moved to one final section (R9); P9.4 writes none.

Decisions changed: 2 (loaded record through `useNews().loaded`), 10, 11, 18 and 19 (reworded for the feature-state width, the glyph path and the text-anchored DESIGN.md edits), 12 (glyph follows the flight with or without an arc, via `newsDirection`), 17 (candidate from the shown filter and scope), 21 (reduced button renamed for R2), 24 (null-date baseline through `seenAfter`); added 25 (feature-state width), 26 (driven markers without CSS transition), 27 (plane fades in), 28 (`motion`'s `cubicBezier`), 29 (candidate from phase 3's `News`).

Rulings applied: R1 (no dates added; nothing to change), R2 (reduced replay button renamed), R3 (manual captures stay in the scratchpad), R4 (directions written "TBS → IST"; route keys stay data), R5 (P9.1's strings stay inline pairs, as DESIGN.md's "Every string is written in RU and EN together…" sentence allows and the file already does), R6 (only transform and opacity animate outside the canvas; tokens or named constants; no ease-in; the reduced form is the end state), R7 (no page-context state; `loaded` is in phase 3's news context; MapLibre after mount; no migration), R8 (nothing depends on phase 7), R9 (Playwright section).

Open:

- Settled in `interfaces.md` (conflicts 8 and 9): phase 3 creates `useNews().loaded`, `useNewsView().direction` and the `newsDirection` prop; phase 4 defines neither and edits nothing in `OV/news/`.
- The 0.5 intersection threshold can never be met if the card is taller than twice the viewport (a very short landscape window); the arc then waits forever and the still state never shows its glyph. Not handled; the card is shorter than the viewport at every width the brief names.
- B2 needs a signed-in account with ground trips; no dev fixture has ground data.

### Settlement pass and re-test (2026-12-03)

Applied from `interfaces.md` ("Edits per phase", phase-4.md items 1 to 7):

- Depends on 5: `compareEntries` named in `next.ts` (phase 1); `useNews(): { news, loaded, leadId, markShown }` and `useNewsView()` with `direction`, the `newsDirection` prop and the inert defaults stated as phase 3's; "What phase 4 adds" replaced with "phase 4 adds nothing to `news-context.tsx`", plus what to do if `loaded` or `direction` is missing (stop; phase 3 incomplete).
- P4.4: step 1 removed (number kept as a stub so "step 3" and "step 5" references hold); step 3 reads `useNews()` "(phase 3)", the `newsDirection` `useMemo` is gone and `newsDirection` stays as phase 3 passes it; step 5 adds only `arc`. The `news-context.test.tsx` extension is deleted (now phase 3's P3.6 test 12). Risk (c): inert defaults; the arc tests wrap the provider for news.
- P4.5: Status and the glyph bullet say the glyph is drawn from `props.newsDirection` (phase 3); the "Glyph direction without an arc" test stays as a regression of phase 3; Change 1 now updates phase 3's two "3.5 branch" assertions (P3.9 tests 1 and 5) to the `emphasis` branch.
- Summary "What stays" and Decision 12: phase 3 draws the direction; phase 4 keeps it through `ArcFlightPlane`.
- Open list: `loaded` and `newsDirection` are no longer phase 4's (see the list of what phase 4 defines below).
- Playwright: A1–A8, B1, B3 in `apps/next/tests/prototype/overview-arc.proto.ts` under `apps/next/tests/prototype/dev.config.ts`; B2 in `apps/next/tests/overview-adapt.test.ts`; frame readings under `next dev` indicative only (P4.5 Edge states and the P4.6 "Frame budget" check).
- Depends on 2 and 4 and the Shared files table: O1 and phase 1 names as `interfaces.md` gives them (`useOverviewFilter`, `facingRoute`, `MaplibreGlobeProps.facing`, `routeMiddle`), with "stop if missing" in place of the old no-O1 fallback. Build notes added at the top.

What phase 4 defines (and nothing else): `ARC_*` constants, `ArcFrame`, `ARC_START`, `ARC_END`, `Easing`, `parseCubicBezier`, `tokenEasing`, `arcFrame`, `ArcRoute`, `arcCandidate`, `arcMemory`, `ArcStatus`, `ArcSnapshot`, `ArcCondition`, `ArcHost`, `createArcHost` in `OV/globe/arrival-arc.ts`; `useArrivalArc`, `useArcFilterEnd` in `OV/globe/use-arrival-arc.ts`; module-private `ArcFilterEnd` in `globe.tsx`; `MaplibreGlobeProps.arc` and module-private `ArcFlightPlane`, `emphasis`, `IDLE_ARC` in `maplibre-globe.tsx`; `FlightPlane`'s optional `getOpacity` and the `globe-plane-driven` class; `.globe-host[data-arc]`; the `news-seen` dev fixture; the P9.1 names. It does not define `useNews().loaded`, `useNewsView().direction` or `newsDirection` (phase 3).

Re-tested against the working tree, MapLibre 6.13.0, `motion` 14.1.0, Vitest 5.0.3 and the app's config (ten claims with the highest build cost):

1. `cubicBezier` from `motion`: the root entry is `export * from 'framer-motion/dom'`, which is `export * from 'motion-utils'`; `cubicBezier(x1, y1, x2, y2)` returns `t` itself at 0 and 1, and for a linear curve returns `noop`, which is the identity. True; the `cubic-bezier(0, 0, 1, 1)` test holds.
2. MapLibre markers: `setOpacity(opacity, opacityWhenCovered)` stores strings and calls `_updateOpacity`, which returns early outside the viewport and writes `_opacityWhenCovered` when occluded; `/maps/maplibre-6.13.0/maplibre-gl.css` has `.maplibregl-marker{…;transition:opacity .2s}` and is a `<link>` rendered inside `MaplibreGlobe`, so the two-class `.globe-plane.globe-plane-driven` rule wins. True. (The "first call resets to 1/0.2" is the constructor's own call; passing both arguments stays correct.)
3. Feature-state width: `line-width` lists `feature-state` among its parameters; `setPaintProperty` returns true for a data-driven value (source reload); an absent state reads as `null` (`get`), so `['number', ['feature-state', 'arc'], 1]` falls back to 1; string ids with `promoteId` go through `getNumericId`, and `globe-countries` already uses `promoteId: 'id'`; `removeFeatureState(target, key)` exists. True.
4. `FlightPlane`'s props: `progress: number` is required. The spec's `ArcFlightPlane` passed no `progress` (a type error). Fixed: `progress={part === 'plane' ? 0 : 0.5}`.
5. Unbound host methods: `useSyncExternalStore(arc.subscribe, arc.getSnapshot, …)` and `subscribe={arc?.subscribeFrame}` call the functions detached; the spec did not forbid a `this`-based host. Fixed: the host is an object of closures (P4.2), with an "unbound use" test.
6. Strict Mode: Next 16.4.6 App Router with no `reactStrictMode` in `apps/next/next.config.ts` runs Strict Mode in development, which re-runs mount effects on the same `useState` host. The spec's once-effect cleanup called the terminal `dispose()`, so under `next dev` (the Playwright arc cases, the browser checks) the arc would never play while every unit test passed. Fixed: cleanups call `set('visible', false)` / `set('inView', false)`; `dispose()` only on `kuuki:identity-reset`; tests "Strict Mode plays" and "Unmount while waiting"; Decision 30.
7. O1 urgent render: `useOverviewFilter()` is `prefs.filter` (applied, stable identity); the data context is memoised on the deferred filter. Reading it in `OwnedGlobe` would re-render the whole globe in the urgent render of each filter click. Fixed: `useArcFilterEnd` in an empty `ArcFilterEnd` child; `useArrivalArc` lost its `filter` input; Decision 17 and the ADR sentence updated.
8. Test environments and timers: `apps/next/vitest.config.ts` defaults to `environment: 'node'`, so `arrival-arc.test.ts` ("node") could not host the `arcMemory` `sessionStorage` cases; now a jsdom file. `use-replay.test.tsx` captures the `requestAnimationFrame` callback and calls it with explicit times, it does not map it onto `setTimeout(…, 16)` as claimed; Vitest 5's default `vi.useFakeTimers()` fakes `requestAnimationFrame` (jsdom `pretendToBeVisual: true`) and `performance`, and Testing Library's `waitFor` does not advance Vitest fake timers. Fixed: wait for the lazily imported card with real timers, then fake timers.
9. "Without IntersectionObserver: `done` at once": false. The hook calls `finish()` on mount, before any offer, and `finish()` from `idle` only sets `spent`, so the status stays `idle` (no `data-arc`). Fixed the expectation. Also "Reload in the same tab" through `vi.resetModules()` and a fresh `globe.tsx` would load a fresh `overview-context` whose context the static `OverviewProvider` does not provide; replaced by the `arcMemory` storage case, the host's memory case and Playwright A4.
10. Lint gate: `apps/next/.oxlintrc.json` sets `react/exhaustive-deps` to `warn` and `lint` runs `oxlint --deny-warnings`. The offer effect (`[candidate?.flightId, reduced, motionRead]`, reading `arc` and `mountedWith`) and the guard effect (calling `props.arc.finish()` without `props.arc` in its list) would fail it. Fixed: complete lists in P4.4 step 2 and P4.5 Changes 3 and 4; `IDLE_ARC` typed `ArcSnapshot`.

Also re-read and true: every quoted DESIGN.md anchor in P4.7 and P9.1 occurs exactly once (`grep -cF`), as do the ADR 0013 `OverviewGlobe` sentence and the `FlightPlane` bullet; `replay-transport.tsx`'s reduced names and the test query counts (globe 2 + 4, replay-transport 2 + 3); the camera `touch` handler; `gestures.ts` passing `{ originalEvent: event }` to `panBy` and `jumpTo`; MapLibre's resize `movestart` carrying no `originalEvent` (`Event` copies the entries array), so a resize never cancels; the corner controls' React `stopPropagation` running after the host's capture listeners; `dev/overview/page.tsx` calling `notFound()` in production; `n10.json` and `board.json` facts used by the tests. A2 gained a precondition that the card starts less than half in view.

Two test expectations corrected on the final read: "Plays once" asserted `done` at exactly 1,600 ms, but Vitest's fake `requestAnimationFrame` fires on 16 ms boundaries, so the frame that reaches 1,300 ms of elapsed time can land up to 16 ms later (now: still `running` at 1,590 ms, `done` by 1,620 ms); "Globe unavailable" cannot wait for `maps.card`, because no renderer mounts (now: it waits for "Globe unavailable.").

Verdict: buildable from this file and `interfaces.md`, provided phase 3 lands as `interfaces.md` settles it (`loaded`, `direction`, `newsDirection`, inert defaults). Open items stay as listed above (tall-card threshold, B2's signed-in ground account).
