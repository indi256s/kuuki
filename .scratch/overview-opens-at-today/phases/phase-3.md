# Phase 3. Since and New

Implementation spec for phase 3 of `.scratch/overview-opens-at-today/spec.md` (the brief). Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Paths are relative to the worktree. `OV` = `apps/next/src/client/overview`. Code is located by quoted content; line numbers are given only as a hint and are those of the working tree on 2 December 2026. Names follow `redesign/interfaces.md` (the settlement); where this file and that one disagree, `interfaces.md` wins.

## Build notes

- **Must exist before this phase starts** (`interfaces.md`, "Build order": O1 and O2, then 1, 2, 3, 4, 5, 8, 6):
  - The audit repairs of waves 1 and 2 (in this checkout; open items in `impl/requests-wave3.md`).
  - O1 (`specs/optimize.md`, "## O1", steps 1 to 5): `useOverview()` (data, with `filter` the shown filter paired with `scope`), `useOverviewFilter()`, `useOverviewLayout()`, the module-scope `memo` wrappers in `overview-page.tsx`, `chaptersVisible = chaptersOut && chaptersMounted`. O2 (`specs/optimize.md`, "## O2"): no client runtime import of `packages/shared/src/overview/prefs.ts`.
  - Phase 1: `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo` in `packages/shared/src/overview/next.ts`; `formatDayMonth` in `apps/next/src/lib/format.ts`; `cityNames` in `OV/labels.ts`; `places`, `Places`, `directionText`, `filterLine` in `OV/hero/entries.ts`; `EntryList` and module-private `EntryRow` in `OV/hero/entry-list.tsx` (no `aria-label`; content pill, sr-only " · ", route, sr-only " · ", details, chevron); `JournalPage({ full })` in `OV/hero/journal-page.tsx` with the lead slot; `MaplibreGlobeProps.facing`; `const Journal = memo(JournalPage)` in `overview-page.tsx`.
  - Phase 2: `JournalEnding` in `overview-page.tsx`, `HiddenFooter` without `flights` / `since`, and `S.inJournal`, `S.since`, `S.sinceSecond` deleted from `OV/copy.ts`.
  - **If one is missing.** A missing pure helper (`compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo`, `formatDayMonth`, `cityNames`, `places`, `directionText`) means phase 1 is incomplete: add it in its owning module with the exact signature and rule of `interfaces.md` "Canonical names" and the cases `redesign/phase-1.md` lists for it, never as a private copy in a phase 3 file. A missing component (`EntryList`, `JournalPage` or its lead slot) means phase 1 is not built: stop and report; P3.7 and P3.8 cannot be built against `NextStrip`.
- **Items that need O1:** P3.2 (its `overview-context.test.tsx` edit lands on O1's rework of that file), P3.6, P3.7 and P3.8 (they edit `overview-page.tsx` and `journal-page.tsx` after O1's memo wrappers and phase 1's `Journal` wrapper). P3.1, P3.3, P3.4, P3.5, P3.9, P3.10 and P3.11 do not. No item adds a field to the objects returned by `useOverview()`, `useOverviewFilter()` or `useOverviewLayout()` (ruling R7).
- **Unit tests** (vitest only; ruling R9), run from the workspace root:
  - P3.1 to P3.4: `pnpm test:api packages/shared/src/overview/seen.test.ts packages/shared/src/overview/prefs.test.ts packages/shared/src/overview/news.test.ts functions/test/overview-prefs.test.ts functions/test/overview-seen.test.ts` (`functions/vitest.config.ts` also includes `packages/shared/src/**/*.test.ts`).
  - P3.2 and P3.5 to P3.9: `pnpm --filter @kuuki/next exec vitest run src/client/overview/news src/client/overview/page/overview-page.test.tsx src/client/overview/layout/section-frame.test.tsx src/client/overview/mobile/section-tile.test.tsx src/client/overview/globe/maplibre-globe.test.tsx src/client/overview/globe/globe.test.tsx src/client/overview/store/overview-context.test.tsx src/client/overview/hero` (`hero` keeps phase 1's entry and journal-page tests green after P3.7 and P3.8 edit those files).
  - Before handing over: `pnpm typecheck`, `pnpm typecheck:api`, `pnpm lint` (`no-unused-vars` is an error in `functions` and `packages`), and after P3.3 `node scripts/build-next.mjs --inventory-only` (a generator that writes `apps/next/api-routes.generated.ts`, not a build).
- Playwright cases are written in the final pass.

## Summary

After this phase, the morning after a flight, the owner opens Overview and the journal page begins with one sentence that says what changed, for example "Since Tuesday: 1 flight, 1,330 km. New by air: Georgia." It is in the server HTML, so it is there at first paint and does not change at hydration. It shows on every load, on any device, until the end of the owner's local day (the end of the next day when it is first shown after 18:00), then never again. The new flight's row in the entries carries a "New" pill. The Routes, Records and Continents chapters carry the same pill (in the card header above 700px, on the tile below) when the news contains a new route, a new longest flight or a new continent. On the globe the newest new flight's route is drawn at the hovered-route weight with the still mid-arc plane glyph, pointing the way that flight flew. When the current filters hide every new flight, the sentence still reports them, adds "The new flight is outside these filters." and a Clear filters button, and nothing is marked.

Behind it, the account's Overview preferences gain an optional `seen` record, written by a new compare-and-set endpoint `PUT /api/me/overview/seen`. The first visit after this phase ships writes a baseline and shows no news. The 800 ms preference saver never sends the record and the prefs PUT carries it over; the one exception is a blob that would exceed the column's 8,192-character check, where the owner's preferences win (P3.2).

What stays exactly as it is: every number, figure, chart and narrator line; the order and look of the page outside the lead slot, the entries' "New" pill, the three chapter marks and the one route on the globe; the camera (no new motion, the plane does not fly until phase 4); the prefs GET response for an account that has no record; Ground scope; aggregate journals (no news at all); the first-run page; D1 schema (no migration).

## Depends on

Build order is O1 and O2, then 1, 2, 3, 4, 5, 8, 6. This phase assumes O1, O2 and phases 1 and 2 are built under the names `interfaces.md` settles (see Build notes), and the audit repairs are in.

- **Audit repairs, wave 2 (built in this checkout; `impl/q-hero-page-report.md`, open items in `impl/requests-wave3.md`).** Browser fixes may still touch `OV/page/**`, `OV/hero/**`, `OV/sections/**` and `OV/copy.ts`. This spec edits `OV/page/overview-page.tsx` and reads `OV/copy.ts`; it anchors on the code as it stands (the `FlightsOnly` branch, `CountryRanks`, the page status region `ov3-layout-status` fed by `say(text)`, all present on 2 December), as O1 and phases 1 and 2 leave it (phase 2 removes `HiddenFooter`'s `flights`/`since` props and adds `JournalEnding`). Phase 3 adds no key to `OV/copy.ts` (its strings live in a new file) so it does not collide with wave 2's copy edits. It uses the existing keys `S.clearFilters` ("Clear filters" / «Сбросить фильтры», `OV/copy.ts`, `clearFilters: p('Clear filters', 'Сбросить фильтры')`) and `forms.flights`.
- **O1, store context split (`specs/optimize.md`, "## O1").** After it, `useOverview()` returns the data context (`payload`, `scope`, `all`, `filter` = the shown filter, `locale`, `ownerKey`, `bus`, `actions`, `isCurrent`, …), `useOverviewFilter()` the applied filter and `useOverviewLayout()` the layout. Phase 3 reads only `useOverview()` and adds **no field to any of these contexts**: news lives in its own `NewsContext` whose value changes only when the payload or the seen record changes. O1 lands before this phase (`interfaces.md`, "Build order"); `useOverview().filter` and `useOverview().scope` are then the shown pair, which is what `useNewsView` must read.
- **O2 (`specs/optimize.md`, "## O2").** Client code must not import a runtime value from `packages/shared/src/overview/prefs.ts` (full `zod`). Phase 3 keeps the record's types and pure helpers in a new zod-free module `packages/shared/src/overview/seen.ts`; the zod schema goes in `prefs.ts`, which only the server imports at runtime.
- **C8 (`specs/copy.md`, "## C8").** One undirected route notation: `routeArrow(key)` ("IST ↔ TBS", `packages/shared/src/overview/filter.ts`, `export const routeArrow = (key: string): string => key.replace('-', ' ↔ ')`). The news sentence uses it (see Decisions).
- **T3 (`specs/polish.md`, "## T3").** `noBreak(text)` from `apps/next/src/lib/format.ts` (`export const noBreak = (text: string) => text.replaceAll(' ', NBSP)`) keeps a route pair on one line.
- **Phase 1 (entries on the face), built first.** Phase 3 needs exactly these things from it, under the names of `interfaces.md` "Canonical names" (where `redesign/phase-1.md` differs, `interfaces.md` wins; Build notes say what to do if one is missing):
  1. The journal page with a **lead slot** at its top, rendered in the server HTML: `JournalPage({ full }: { full: boolean })` in `OV/hero/journal-page.tsx`, root `section.ov3-journal-page` named `S.journalPage` ("Latest in the journal"). The slot contract (`interfaces.md`, "lead slot"): the first children of `.ov3-journal-page` are, in this order, `<NewsLead clear={full} />` (phase 3; renders nothing without news), then the context line `<p className="ov3-journal-lead">{context}</p>` only when `full` and `context` is non-null, where today `context = filterLine(scope, all, locale)` ("These filters show 12 of your 69 flights."; phase 8 later adds a year branch). Phase 3 renders `NewsLead` before that paragraph in both `full` states and widens the `!full` render condition with `useNewsView().news !== null` (P3.7).
  2. The **entries list**: phase 1's `EntryList` and module-private `EntryRow` in `OV/hero/entry-list.tsx`; a row has no `aria-label` and its name is its visible text (pill, sr-only " · ", route, sr-only " · ", details). P3.8 inserts the mark into that content.
  3. The **entry order**: `compareEntries(a, b)` exported by phase 1 from `packages/shared/src/overview/next.ts` (the Journal's firsts order, exactly `compareFlights` in `functions/api/_services/firsts.ts`). Phase 3 imports it and adds no comparator.
  4. The **city-name helpers** of section 4.3 "City names": `cityNames(locale: Locale, refs: OverviewPayload['refs'] | undefined, codes: readonly string[]): string[] | null` in `OV/labels.ts` (the one copy of the rule: EN catalogue city; RU `airportAliases` city only when every listed code has one; any missing or blank city gives `null`), and `places(row: Pick<OverviewRow, 'origin' | 'destination'>, refs: OverviewPayload['refs'], locale: Locale): Places` with `type Places = { from: string; to: string; codes: boolean }` and `directionText(p: Places): string` (`` `${p.from}${noBreak(' →')} ${p.to}` ``) in `OV/hero/entries.ts`. P3.5 calls them and does not re-implement the rule.
  5. Today is `journalToday(payload)` and the window is `WINDOW_DAYS` and `daysAgo`, all from `packages/shared/src/overview/next.ts` (phase 1): `journalToday(payload: Pick<OverviewPayload, 'generatedAt'>): number | null` (the UTC day of `generatedAt`, the clock `nextFlights` uses), `WINDOW_DAYS = 14` (a day is in the window when `0 <= daysAgo < WINDOW_DAYS`), `daysAgo(today: number | null, date: string): number | null`. Phase 3's shared `news.ts` imports them from `./next`. Also `formatDayMonth(locale, value, month = 'long')` in `apps/next/src/lib/format.ts` (EN "November 24", RU «24 ноября»).
  6. The globe's first centre (`facing`, `routeMiddle`; newest counted flight in the window and in scope). Phase 3 does not change it.
- **Phase 2 (an ending).** Nothing used. Its `HiddenFooter`/ending edits in `overview-page.tsx` must be in before P3.8 edits the same file.

## P3.1 The seen record: types, schema and parsing

### Status

- `packages/shared/src/overview/prefs.ts` defines `export interface OverviewPrefs { version: 1; filter: OverviewFilter; layout: …; replayPaused: boolean; publicSections: { records: boolean; fleet: boolean } }`, `DEFAULT_PREFS`, and `export const overviewPrefsSchema = z.strictObject({ version: z.literal(1), filter: filterSchema, layout: …, replayPaused: z.boolean(), publicSections: z.strictObject({ records: z.boolean(), fleet: z.boolean() }), })`.
- `parsePrefs(raw)` returns a fresh object with exactly those five keys, each parsed tolerantly (the filter key by key through `filterSchema.shape[key].safeParse`, the layout through `normalizeLayout`, `replayPaused` and the two consent flags through `field(schema, value, fallback)`), and defaults for `null`, malformed JSON, non-objects and versions other than 0 or 1.
- The column has a database limit: `db/migrations/0008_flight_metrics.sql` adds `overview_prefs TEXT CHECK (overview_prefs IS NULL OR (json_valid(overview_prefs) AND length(overview_prefs) <= 8192))`. Whatever is stored, record included, must stay within 8,192 characters; no migration may raise it (brief 7.1).
- There is no `seen` anywhere (`grep -rn "seen" packages/shared/src/overview/prefs.ts` finds nothing).

### Data

The record, as the brief defines it (section 4.3 "Seen record"): `through` is a date and the ids seen on that date; `from` is the previous `through`; `until` is an instant.

New file `packages/shared/src/overview/seen.ts` (no `zod` import, no comparator; imports only `type OverviewRow` from `./model`. `interfaces.md`'s shared-files row expects a `calendarDay` import from `./next`, but none of the functions below uses it and an unused import fails `no-unused-vars` in `pnpm lint`, so leave it out; `calendarDay` is imported by `prefs.ts` for the schema):

```ts
export interface SeenMark { date: string | null; ids: number[] }
export interface SeenRecord { through: SeenMark; from: SeenMark | null; until: string | null }
export const SEEN_MAX_IDS = 64
export const SEEN_MAX_AHEAD_MS = 72 * 3_600_000
export function seenAfter(row: Pick<OverviewRow, 'date' | 'id'>, mark: SeenMark): boolean
export function canonicalSeen(record: SeenRecord): SeenRecord
export function sameSeen(a: SeenRecord | null | undefined, b: SeenRecord | null | undefined): boolean
export function endOfLocalDay(now: Date): string
```

Rules:

- `seenAfter(row, mark)`: `mark.date === null` → `true`; `row.date > mark.date` → `true`; `row.date === mark.date` → `!mark.ids.includes(row.id)`; otherwise `false`. The record keys on date and id, never on state or `departureUtc`, so an automatic confirmation or a corrected departure time never makes a flight new again.
- `canonicalSeen`: returns `{ through: { date, ids }, from: from && { date, ids }, until }` with keys in exactly that order and `ids` sorted ascending, so two equal records serialize to the same string.
- `sameSeen(a, b)`: both absent → `true`; one absent → `false`; else `JSON.stringify(canonicalSeen(a)) === JSON.stringify(canonicalSeen(b))`.
- `endOfLocalDay(now)`: the start of the next local day, or of the day after it when `now.getHours() >= 18`: `new Date(now.getFullYear(), now.getMonth(), now.getDate() + (now.getHours() >= 18 ? 2 : 1)).toISOString()`. Local time is the browser's; the function is only ever called in the browser.

Schema, in `packages/shared/src/overview/prefs.ts` (server-side runtime only):

```ts
const seenDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((day) => calendarDay(day) !== null)
const seenMark = z
  .strictObject({
    date: seenDay.nullable(),
    ids: z.array(z.number().int().positive().max(Number.MAX_SAFE_INTEGER)).max(SEEN_MAX_IDS)
      .refine((ids) => ids.every((id, i) => i === 0 || ids[i - 1] < id)),
  })
  .refine((mark) => mark.date !== null || mark.ids.length === 0)
export const seenSchema = z
  .strictObject({ through: seenMark, from: seenMark.nullable(), until: z.iso.datetime().nullable() })
  .refine((seen) => (seen.from === null) === (seen.until === null))
  .refine((seen) => seen.from === null || seen.from.date === null ||
    (seen.through.date !== null && seen.from.date <= seen.through.date))
```

`z.iso.datetime()` accepts only UTC instants ending in `Z` with optional fractional seconds, which is what `Date.prototype.toISOString()` produces. `ids` must be strictly ascending (sorted, no duplicates), so the stored form is already canonical.

### Change

1. Create `packages/shared/src/overview/seen.ts` with the types, constants and functions above.
2. `packages/shared/src/overview/prefs.ts`:
   1. Import `calendarDay` from `./next` and `SEEN_MAX_IDS`, `type SeenRecord` from `./seen`; re-export `type { SeenMark, SeenRecord } from './seen'`.
   2. In `export interface OverviewPrefs` add `seen?: SeenRecord` after `publicSections`. `DEFAULT_PREFS` keeps no `seen` key.
   3. Add `seenSchema` (above) before `overviewPrefsSchema`, and add `seen: seenSchema.optional(),` as the last key of `overviewPrefsSchema`.
   4. In `parsePrefs`, after the `publicSections` block of the returned object, add the record only when it parses: compute `const seen = seenSchema.safeParse(stored.seen)` before the `return`, and return `{ version: 1, filter, layout: …, replayPaused: …, publicSections: …, ...(seen.success ? { seen: seen.data } : {}) }`. An absent, malformed or invalid record yields no `seen` key and leaves every other field as it parses today.
3. No change to `packages/shared/package.json`: `./overview/*` is already exported, so `@kuuki/shared/overview/seen` resolves.

(The former Change 4, repointing phase 1's `newestFirst` at a comparator in `seen.ts`, is void: phase 1 already sorts with `compareEntries` from `next.ts`, and phase 3 does not edit `OV/hero/entries.ts`.)

### Copy

None.

### Tests

`packages/shared/src/overview/prefs.test.ts` (extend):

- "a stored seen record round-trips through parsePrefs": stored `{ ...DEFAULT_PREFS, seen: { through: { date: '2026-12-01', ids: [5] }, from: { date: '2026-11-14', ids: [4] }, until: '2026-12-02T21:00:00.000Z' } }` → `parsePrefs(JSON.stringify(stored)).seen` equals it.
- "an invalid seen record is dropped without resetting other fields": each of the following as `seen` beside `replayPaused: true` and a valid filter gives `'seen' in parsePrefs(...) === false`, `replayPaused === true` and the filter kept: `{ through: { date: '2026-02-30', ids: [] }, from: null, until: null }`; `{ through: { date: null, ids: [3] }, from: null, until: null }`; `{ through: { date: '2026-12-01', ids: [5, 4] }, … }`; `ids: [4, 4]`; `ids: [1.5]`; `ids: [0]`; 65 ids; `{ …, from: null, until: '2026-12-02T21:00:00.000Z' }`; `{ …, from: { date: '2026-11-14', ids: [] }, until: null }`; `until: '2026-12-02'`; `until: '2026-12-02T21:00:00+04:00'`; `from.date` later than `through.date`; an extra key `{ …, seenAt: 1 }`; `seen: 'yes'`.
- "no stored record means no seen key": `parsePrefs(null)` and `parsePrefs(JSON.stringify(DEFAULT_PREFS))` have no own property `seen`.
- `overviewPrefsSchema.safeParse({ ...DEFAULT_PREFS, seen: valid }).success === true` and `.safeParse({ ...DEFAULT_PREFS, seen: { …, ids: [5, 4] } }).success === false`.

New `packages/shared/src/overview/seen.test.ts`:

- `seenAfter`: with `{ date: null, ids: [] }` every row is after; with `{ date: '2026-12-01', ids: [5] }`: id 5 on 2026-12-01 → false, id 6 on 2026-12-01 → true, any id on 2026-11-30 → false, any id on 2026-12-02 → true. Regression: changing the row's `state` or `departureUtc` never changes the result (the function takes only `date` and `id`).
- `sameSeen`: equal records with ids in different order → true; different `until` → false; `null` vs `undefined` → true; `null` vs a record → false.
- `endOfLocalDay`: `new Date(2026, 11, 2, 8, 40)` → `new Date(2026, 11, 3).toISOString()`; `new Date(2026, 11, 2, 17, 59)` → `new Date(2026, 11, 3).toISOString()`; `new Date(2026, 11, 2, 18, 0)` → `new Date(2026, 11, 4).toISOString()`; `new Date(2026, 11, 31, 20, 0)` → `new Date(2027, 0, 2).toISOString()` (month and year roll). These expectations are built with the same local constructor, so they hold in any test time zone.
- No `compareEntries` case here: phase 1's `packages/shared/src/overview/next.test.ts` owns it.

Playwright: none for this item.

### Contract

Covered in P3.3 (ADR 0009) and P3.10 (GLOSSARY "Seen record").

### Acceptance

- `parsePrefs` returns a valid stored `seen` unchanged and drops an invalid one without touching other fields (unit tests above).
- `DEFAULT_PREFS` and `parsePrefs(null)` have no `seen` key, so the existing "defaults when unset" GET test in `functions/test/overview-prefs.test.ts` passes unchanged.
- `seen.ts` imports nothing from `zod` (checked by `grep -n "zod" packages/shared/src/overview/seen.ts` returning nothing).

### Edge states

No UI. A record whose dates are valid but far in the past or future is accepted by the schema; the write endpoint (P3.3) bounds `until` and keeps `through` monotonic. An aggregate journal never gets a record (P3.4). A stored blob of more than 8,192 characters cannot exist (the column check), so `parsePrefs` never sees one.

### Size and risk

S. Risk: the schema is strict and `overviewPrefsSchema` is reused by the PUT (`writeSchema = overviewPrefsSchema.extend(…)`), so adding `seen` there also admits it in PUT bodies; P3.2 decides what the PUT does with it.

## P3.2 The prefs PUT never writes or erases `seen`

### Status

`functions/api/me/overview/prefs.ts`:

```ts
const writeSchema = overviewPrefsSchema.extend({
  publicSections: overviewPrefsSchema.shape.publicSections.optional(),
})
```

The handler validates the body, then in a 3-attempt compare-and-set loop reads the stored blob and writes

```ts
      const prefs = {
        ...parsed.data,
        filter,
        publicSections:
          parsed.data.publicSections ?? parsePrefs(current.overview_prefs).publicSections,
      }
      const serialized = JSON.stringify(prefs)
      if (serialized.length > 8192) throw invalidPrefs()
```

with `'UPDATE profiles SET overview_prefs = ?, updated_at = ? WHERE id = ? AND overview_prefs IS ? RETURNING id'`, and answers `json(prefs)`. After three misses it throws `409 STATE_CONFLICT`.

The client saver (`OV/store/overview-context.tsx`, `const savePrefs: Saver = (prefs, signal) => api.put('/api/me/overview/prefs', { version: prefs.version, filter: persistentOverviewFilter(prefs.filter), layout: prefs.layout, replayPaused: prefs.replayPaused, }, { signal })`) sends four fields and never `seen`. Two Playwright tests round-trip a GET body into a PUT (`apps/next/tests/airport-models.test.ts`, `data: { ...preferences, filter }`; `apps/next/tests/capture.test.ts`, `data: { ...prefs, filter: … }`), so once a record exists their PUT bodies contain `seen`.

### Data

The stored record is `parsePrefs(current.overview_prefs).seen` (P3.1).

### Change

1. `functions/api/me/overview/prefs.ts`:
   1. Before the loop, the existing check `if (!parsed.success || JSON.stringify(body).length > 8192) throw invalidPrefs()` measures the body without its `seen`: `if (!parsed.success || JSON.stringify({ ...parsed.data, seen: undefined }).length > 8192) throw invalidPrefs()` (`JSON.stringify` drops an `undefined` key; with the strict schema the parsed body serializes to the same length as the raw one, so bodies without `seen` are measured exactly as today).
   2. In the loop, replace the `prefs` / `serialized` lines quoted above with:
      1. `const stored = parsePrefs(current.overview_prefs)`.
      2. `const base = { version: parsed.data.version, filter, layout: parsed.data.layout, replayPaused: parsed.data.replayPaused, publicSections: parsed.data.publicSections ?? stored.publicSections }` (the body's `seen`, if any, has passed `seenSchema` and is not read; picking the fields keeps today's key order and needs no unused destructured name, which `no-unused-vars` rejects in `functions`).
      3. `if (JSON.stringify(base).length > 8192) throw invalidPrefs()` (as today).
      4. `const kept = stored.seen ? { ...base, seen: stored.seen } : base`; `const prefs = JSON.stringify(kept).length <= 8192 ? kept : base`. The record is carried whenever the whole blob fits the column's 8,192-character check (Status of P3.1); only when the owner's own preferences leave no room is it dropped, and the next visit then writes a fresh baseline and shows no news (never a false one). Writing `kept` regardless would make D1 reject the `UPDATE` and the handler answer 500.
      5. `const serialized = JSON.stringify(prefs)`, then the unchanged `UPDATE … AND overview_prefs IS ?`.
      6. `return json(prefs)` as today: the response carries the stored record when it was kept.
2. `writeSchema` stays `overviewPrefsSchema.extend({ publicSections: … .optional() })`; since `seen` is already optional in `overviewPrefsSchema`, a body may include a valid `seen` (round-trips stay valid) and an invalid one fails with `400 INVALID_PREFS` like any other invalid field.
3. `OV/store/overview-context.tsx`: no code change. `savePrefs` already omits `seen`; the `send()` body `{ ...runtime.pending, version: …, publicSections: … }` passes through `savePrefs`, which picks its four fields.

### Copy

None.

### Tests

`functions/test/overview-prefs.test.ts` (extend; `valid`, `call`, `overviewAccount`, `csrfRequest`, `USER` as in the file):

- "PUT keeps a stored seen record when the body omits it": store `{ ...valid, seen: SEEN_A }` with `UPDATE profiles SET overview_prefs = ?`; PUT `valid` (no `seen`) → 200; response `toEqual({ ...valid, seen: SEEN_A })`; stored JSON `toEqual({ ...valid, seen: SEEN_A })`. Regression: fails on today's handler, which drops the key.
- "PUT ignores a body seen record and keeps the stored one": store `SEEN_A`; PUT `{ ...valid, seen: SEEN_B }` → 200; stored `seen` equals `SEEN_A`.
- "a GET round-trip PUT stays valid once a record exists": store `SEEN_A`; GET body, PUT `{ ...body, filter: { airlines: ['TK'] } }` → 200, stored filter `{ airlines: ['TK'] }`, stored `seen` `SEEN_A`.
- "PUT rejects an invalid body seen with INVALID_PREFS": `{ ...valid, seen: { through: { date: '2026-02-30', ids: [] }, from: null, until: null } }` → 400 `INVALID_PREFS`, stored unchanged. Add this body to the `invalid` list of the existing "rejects malformed, oversize and invalid-field writes" test.
- "a round-trip body with seen is measured without it": store `SEEN_A`; take the exactly-8192 body of the existing 8192 test (`'я'.repeat(8192 - base)`) and add `seen: SEEN_A` → 200 (not 400: the body's `seen` does not count), and the record is dropped by the next case's rule, because the owner's 8,192 characters leave no room for it. Regression: fails on a pre-loop check that measures the raw body.
- "a stored record is dropped only when the owner's preferences leave no room": store `SEEN_A`; PUT the exactly-8192 body → 200, response and stored JSON have no `seen`, and the stored length is 8192; PUT `valid` → 200 and, after storing `SEEN_A` again, `seen` is kept. The 8193 body → 400 `INVALID_PREFS` as today. Regression: writing the record regardless fails this case with a 500 from the column check.
- "a seen write that lands mid-save survives the save": wrap `db` so that `prepare(sql)` returns the real statement except for the first statement starting `UPDATE profiles SET overview_prefs = ?, updated_at`, whose bound `.first()` first awaits a direct `UPDATE profiles SET overview_prefs = ? WHERE id = ?` setting `{ ...valid, seen: SEEN_A }` and then delegates (`prepare` is synchronous, so the interfering write goes in the bound statement's `first`; `functions/test/db-hooks.ts` `instrumentDb` only hooks batches, so write this small wrapper in the test); PUT `{ ...valid, replayPaused: false }` → 200 after a second attempt; stored is `{ ...valid, replayPaused: false, seen: SEEN_A }`.
- The existing "PUT round-trips unknown facet values…" stays green: with no stored record the response has no `seen` key and the etag is unchanged.

Fixture facts: `SEEN_A = { through: { date: '2026-12-01', ids: [5] }, from: { date: '2026-11-14', ids: [4] }, until: '2026-12-02T21:00:00.000Z' }`, `SEEN_B = { through: { date: '2026-12-02', ids: [9] }, from: null, until: null }`.

`apps/next/src/client/overview/store/overview-context.test.tsx`, test 'default saver uses the existing API transport with an abortable private operation': the file's `mount(saver?, live = false)` helper hard-codes `prefs={DEFAULT_PREFS}`; give it a third parameter `prefs: OverviewPrefs = DEFAULT_PREFS`, mount this test with `{ ...DEFAULT_PREFS, seen: SEEN_A }` and add `expect(vi.mocked(api.put).mock.calls[0][1]).not.toHaveProperty('seen')`. Regression: fails if anyone adds `seen` to `savePrefs`.

Playwright: case 4 of "Playwright cases (written in the final pass)".

### Contract

ADR 0009, see P3.3.

### Acceptance

- The saver's PUT keeps `seen` on every write that fits the column, including a write that races a seen write (tests above).
- A PUT body never changes the stored record; the only loss is the drop when the owner's own preferences fill the 8,192 characters.
- The owner-controlled 8192-character limit is unchanged, and a body's own `seen` never counts toward it.

### Edge states

Account without a record: response and stored JSON are byte-for-byte what they are today. Malformed stored blob: `parsePrefs` gives defaults and no record; the PUT writes the body as today. A client that never loads this phase's code (a tab open across the deploy) sends the four saver fields; the stored record is carried. A rollback to the previous server code would drop the record on the next save (its PUT rebuilds from the body); the next visit after redeploy writes a baseline, so news is missed once, never invented.

### Size and risk

S. Risk: a later change that rebuilds `prefs` from `parsed.data` alone would silently erase the record 800 ms after any filter change (brief risk 4); the mid-save regression test is the guard.

## P3.3 `PUT /api/me/overview/seen`, the compare-and-set write

### Status

No endpoint exists. Routes are inventoried in `apps/next/api-routes.generated.ts` by `scripts/build-next.mjs` (`scan(apiDir)` over `export const onRequest<Method>`), which `apps/next/worker.ts` dispatches through `exactRoutes`. `CODING_STANDARDS.md`: "after changing API paths or exported HTTP methods, run `node scripts/build-next.mjs --inventory-only` and commit the output." The route table's check is `scripts/verify-cloudflare.sh` (`node scripts/build-next.mjs --inventory-only` then `git diff --exit-code apps/next/api-routes.generated.ts`), run by Workers Builds; no unit test copies the inventory, and `CODING_STANDARDS.md` asks for none ("Avoid tests that copy inventories").

Conventions of the existing handlers this one follows (`functions/api/me/overview/prefs.ts`, `functions/api/_lib/auth.ts`, `functions/api/_lib/http.ts`): `runHandler` wraps the body; `requireCsrf` then `requireUser` before any database read (CODING_STANDARDS "Gate before read"); `readJson` returns `null` for a body that is not JSON and throws `413 PAYLOAD_TOO_LARGE` over its `maxBytes`; an `HttpError`'s `details` are spread before the canonical `error` and `code`.

### Data

Stored prefs blob `profiles.overview_prefs` (TEXT, nullable, column check `json_valid` and `length <= 8192`), read through `parsePrefs`. No new column, no migration.

### Change

1. New file `functions/api/me/overview/seen.ts` exporting only `onRequestPut: PagesFunction<Env, string, RequestData>`. Imports, by the relative paths `prefs.ts` beside it uses: `z` from `zod`; `parsePrefs`, `seenSchema` from `../../../../packages/shared/src/overview/prefs`; `canonicalSeen`, `sameSeen`, `SEEN_MAX_AHEAD_MS` from `../../../../packages/shared/src/overview/seen`; `requireCsrf`, `requireUser`, `type RequestData` from `../../_lib/auth`; `HttpError`, `json`, `readJson`, `runHandler` from `../../_lib/http`. Steps:
   1. `requireCsrf(context.request)` then `const user = requireUser(context.data)` (same order as `prefs.ts`; both before any database access).
   2. `const body = await readJson<unknown>(context.request, { maxBytes: 8192 }).catch(…)`: a `413` becomes `invalidSeen()`; any other error rethrows. `invalidSeen = () => new HttpError(400, 'Invalid seen record', 'INVALID_SEEN')`. 8 KiB holds the largest valid body (four marks of 64 ids of up to 16 digits is about 4.4 KB); 4,096 bytes did not.
   3. `const parsed = writeSchema.safeParse(body)` with `const writeSchema = z.strictObject({ expected: seenSchema.nullable(), seen: seenSchema })` (`z` from `zod`, `seenSchema` from `packages/shared/src/overview/prefs.ts`, the server-side import path `prefs.ts` already uses); failure → `invalidSeen()`.
   4. Write rules (each failure → `invalidSeen()`):
      - `through` never moves back: when `expected` is not null and `expected.through.date !== null`, require `seen.through.date !== null && seen.through.date >= expected.through.date`.
      - `until` is ahead and near: when `seen.until !== null`, require `Date.now() < Date.parse(seen.until) && Date.parse(seen.until) <= Date.now() + SEEN_MAX_AHEAD_MS`. An `until` already past would end the news day before the page that wrote it re-renders, and the lead would vanish after a successful write (P3.6 relies on a write never changing what is shown); a browser clock far behind the server's gets 400 and the page halts silently instead.
   5. Loop `for (let attempt = 0; attempt < 3; attempt++)`:
      - `SELECT overview_prefs FROM profiles WHERE id = ?`; no row → `404 NOT_FOUND 'Profile not found'`.
      - `const stored = parsePrefs(current.overview_prefs)`, `const now = stored.seen ?? null`.
      - `if (sameSeen(now, parsed.data.seen)) return json({ seen: canonicalSeen(parsed.data.seen) })` (a replay after a lost answer, or another tab that wrote the same record; no write).
      - `if (!sameSeen(now, parsed.data.expected)) throw new HttpError(409, 'Seen record changed', 'STATE_CONFLICT', { seen: now })`.
      - `const serialized = JSON.stringify({ ...stored, seen: canonicalSeen(parsed.data.seen) })`; `if (serialized.length > 8192) throw invalidSeen()` (the column check would otherwise make D1 reject the `UPDATE` and the handler answer 500; the owner's preferences win the space, as in P3.2).
      - `UPDATE profiles SET overview_prefs = ? WHERE id = ? AND overview_prefs IS ? RETURNING id` bound to `(serialized, user.id, current.overview_prefs)`. **`updated_at` is not touched.** A row back → `return json({ seen: canonicalSeen(parsed.data.seen) })`.
   6. After three misses: `throw new HttpError(409, 'Seen record changed', 'STATE_CONFLICT', { seen: <the last read record or null> })`.
2. Run `node scripts/build-next.mjs --inventory-only` (a generator, not a build: it exits after writing the inventory); `apps/next/api-routes.generated.ts` gains `{ "route": "/api/me/overview/seen", "methods": ["PUT"] }` between `/api/me/overview/prefs` and `/api/me/overview/share.png`. Commit the generated file; `scripts/verify-cloudflare.sh` checks it.

Request and response shapes:

| Case | Status | Body |
| --- | --- | --- |
| Written, or already equal to `seen` | 200 | `{ "seen": SeenRecord }` (canonical: keys `through`, `from`, `until`; ids ascending) |
| Body not JSON, over 8,192 bytes, missing or extra keys, invalid record, `through` moving back, `until` past or more than 72 h ahead, a stored blob that would exceed 8,192 characters with the record | 400 | `{ "error": "Invalid seen record", "code": "INVALID_SEEN" }` |
| No CSRF token, mismatched token, cross-origin `Origin` | 403 | `{ "error": "Invalid CSRF token" \| "Cross-origin request rejected" \| "Bad origin", "code": "CSRF" }` (from `requireCsrf` and `requireSameOrigin`; tests match `code` only) |
| No session | 401 | `{ "error": "Authentication required", "code": "UNAUTHENTICATED" }` |
| No profile row | 404 | `{ "error": "Profile not found", "code": "NOT_FOUND" }` |
| Stored record differs from `expected` (and from `seen`), or three CAS misses | 409 | `{ "seen": SeenRecord \| null, "error": "Seen record changed", "code": "STATE_CONFLICT" }` (details spread first, canonical fields after, as `runHandler` does) |
| GET, POST, … | 405 | from `apps/next/worker.ts` (`METHOD_NOT_ALLOWED`, `Allow: PUT`) |

Request body: `{ "expected": SeenRecord | null, "seen": SeenRecord }`.

Concurrency: the prefs PUT (P3.2) and this endpoint both compare-and-set the whole blob on `overview_prefs IS ?`, each re-reading on a miss; the prefs PUT carries the latest stored record and this endpoint carries the latest filter, layout, `replayPaused` and `publicSections`, so neither loses the other's write. Two writers of the record are ordered by `expected`: the second gets 409 unless it is writing the identical record.

### Copy

None (API messages are not shown to the owner).

### Tests

New `functions/test/overview-seen.test.ts` (imports as in `overview-prefs.test.ts`: `apiContext`, `csrfRequest` from `./harness`; `overviewAccount`, `USER` from `./overview-fixture`; `readOverviewData`; `DEFAULT_PREFS`, `parsePrefs`):

1. "writes a baseline into empty preferences": `overview_prefs` NULL; PUT `{ expected: null, seen: BASE }` → 200 `{ seen: BASE }`; stored JSON `toEqual({ ...DEFAULT_PREFS, seen: BASE })`; `updated_at` unchanged; `readOverviewData(db, USER.id).etag` unchanged; GET `/api/me/overview/prefs` returns the record.
2. "keeps filter, layout, replayPaused and consent exactly": stored `{ …valid prefs with publicSections { records: true, fleet: false } }`; PUT `{ expected: null, seen: BASE }` → stored is the same object plus `seen`, filter keys in the same order.
3. "rejects a stale expected record with 409 and the current record": stored `SEEN_A`; PUT `{ expected: BASE, seen: SEEN_B }` → 409, body `{ seen: SEEN_A, code: 'STATE_CONFLICT' }`; stored unchanged.
4. "expected null while a record exists is a conflict": stored `BASE`; PUT `{ expected: null, seen: BASE2 }` → 409.
5. "a replay of the same write succeeds without writing": stored `SEEN_A`; PUT `{ expected: BASE, seen: SEEN_A }` → 200; a spy on `prepare` sees no `UPDATE`.
6. "invalid bodies answer INVALID_SEEN and change nothing": `'{'`, `null`, `[]`, `{}`, `{ seen: BASE }` (missing `expected`), `{ expected: null }`, `{ expected: null, seen: BASE, extra: 1 }`, every invalid record of P3.1 as `seen`, `{ expected: SEEN_A, seen: { through: { date: '2026-11-30', ids: [] }, from: null, until: null } }` (moves back), `seen.until` = now + 73 h, `seen.until` = now − 1 min (with a matching `from`), an 8,193-byte body → each 400 `INVALID_SEEN`; stored unchanged.
6a. "a record that does not fit beside the owner's preferences is refused": stored prefs whose JSON is 8,150 characters (a long `airlines` filter) and no record; PUT `{ expected: null, seen: BASE }` → 400 `INVALID_SEEN`; stored unchanged. Regression: without the length check D1's column check fails the `UPDATE` and the answer is 500.
7. "PUT rejects missing token and cross-origin before database access" (as `overview-prefs.test.ts`, `prepare` spy not called, 403 `CSRF`).
8. "authenticates before database access": no user → 401, `prepare` not called.
9. "missing profile answers 404".
10. "a prefs save that lands mid-write survives": the same `db` wrapper as P3.2's mid-save test (the interfering write runs inside the bound `.first()` of the first `UPDATE profiles SET overview_prefs`), setting the stored filter to `{ airlines: ['TK'] }` directly; PUT `{ expected: null, seen: BASE }` → 200; stored has `filter: { airlines: ['TK'] }` and `seen: BASE`.
11. "three CAS misses answer 409": a wrapper that changes `replayPaused` directly before every `UPDATE`; → 409 `STATE_CONFLICT`, body `seen` equal to the last record read (`null` here).
12. "a malformed stored blob is treated as defaults": stored `'{'` (insert it with the column check in mind: `'{'` fails `json_valid`, so this case can only be reached by `parsePrefs` unit tests; instead store `'[]'`, which is valid JSON that `parsePrefs` reads as defaults); PUT `{ expected: null, seen: BASE }` → 200; stored `{ ...DEFAULT_PREFS, seen: BASE }`.

The route inventory is not unit-tested (see Status); the 405 row is answered by `apps/next/worker.ts` before any handler runs and is covered by Playwright case 12.

Fixture facts: `BASE = { through: { date: '2026-11-14', ids: [4] }, from: null, until: null }`, `BASE2 = { through: { date: '2026-11-15', ids: [7] }, from: null, until: null }`, `SEEN_A` and `SEEN_B` as in P3.2 with `SEEN_A.until` set by the test to `new Date(Date.now() + 3_600_000).toISOString()`.

Playwright: cases 1 to 3 and 12 of "Playwright cases (written in the final pass)" cover the endpoint end to end.

### Contract

`docs/adr/0009-server-code-decisions.md`, section "### Receipts, fencing and idempotency" (the bullet that today reads):

> - **`onRequestPut`** ([me/overview/prefs.ts](../../functions/api/me/overview/prefs.ts)) — validation stays strict, but the validated body is parsed tolerantly to retain facet insertion order. Background saves omit consent, so the write is compare-and-set to preserve a concurrent consent withdrawal.

Replace with:

> - **`onRequestPut`** ([me/overview/prefs.ts](../../functions/api/me/overview/prefs.ts)) — validation stays strict, but the validated body is parsed tolerantly to retain facet insertion order. Background saves omit consent and the seen record, so the write is compare-and-set to preserve a concurrent consent withdrawal or seen write. The stored `seen` is carried over; a `seen` in the body is validated, not counted toward the 8,192-character limit and ignored, so a stale tab or a GET round-trip can never move it back. The column's own check caps the whole blob at 8,192 characters, so when the owner's preferences leave no room the record is dropped rather than the save refused: the next visit writes a fresh baseline and shows no news, which is never false.
> - **`onRequestPut`** ([me/overview/seen.ts](../../functions/api/me/overview/seen.ts)) — the only writer of `seen`: compare-and-set on the record (`expected`), then on the whole blob, so a concurrent preference save is kept. Writing the record already stored answers 200 without a write, which makes a retried write safe; a different stored record answers 409 with it. `through` never moves back, `until` lies between now and 72 hours ahead, and a record that would push the blob past 8,192 characters is refused. `updated_at` is not touched: recording a visit is not a profile edit, and `updated_at` would otherwise say when the member last looked.

### Acceptance

- Every row of the response table above except 405 is covered by a test in `functions/test/overview-seen.test.ts`; 405 by Playwright case 12.
- No D1 migration file is added (`git status --short db/migrations/` shows nothing new; the only schema touched is the JSON in `overview_prefs`, within its existing column check).
- The implementer runs `pnpm typecheck:api`, `pnpm test:api` and `pnpm lint`. The Worker checks CODING_STANDARDS lists for a dispatch change (`pnpm next:build`, `pnpm --filter @kuuki/next typecheck:worker`, `pnpm next:smoke`) need a production build and run in the final pass (ruling R9).

### Edge states

Aggregate: the client never calls it (`nextSeen` is `null`). Ground scope: only the baseline write, when there is no record (no lead renders, so no news-day write; Decision 11). A second device that wrote first: 409, nothing shown. A deleted account mid-visit: 401/404, nothing shown.

### Size and risk

M. Risk: the 409 body discloses only the owner's own record. Privacy: the record holds exactly the brief's three fields (two dates with flight ids, one instant); `until` encodes the owner's local midnight, which only the owner's own reads return (`GET /api/me/overview/prefs` and the server-rendered page); `readPublicOverview` and the share card read `filter` and `publicSections` only. A remote agent acting with the owner's session (ADR 0006) that opens Overview writes the record too; the news still shows for the rest of that local day on every device, so the owner does not lose it.

## P3.4 The news model: new flights, firsts, the next record

### Status

- `packages/shared/src/overview/filter.ts`: `rowCountries(row, refs)` (unsuppressed endpoint countries), `routeKey(a, b)` (sorted pair, "IST-TBS"), `matches(row, filter, refs)`, `isEmptyFilter(filter)`.
- `packages/shared/src/overview/continents.ts`: `export function continentOf(refs: Refs, code: string): ContinentId | null` and a private `function rowContinents(row: OverviewRow, refs: Refs): ContinentId[]` (skips suppressed endpoints).
- `packages/shared/src/overview/records.ts`: `export function records(rows, refs, mode): Gate<Records>` whose `longest` carries `flightId` and `previousBestKm` (the longest distance among rows dated strictly before the record's date, or `null`).
- `packages/shared/src/overview/next.ts`: `export function calendarDay(label: string): number | null`; after phase 1 also `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo` (Depends on, items 3 and 5).
- `computeOverview` (`packages/shared/src/overview/compute.ts`) counts `row.state === 'logged' || row.state === 'awaiting'`.
- Nothing computes news, firsts against a seen record, or the next record.

### Data

New file `packages/shared/src/overview/news.ts` (imports `rowCountries`, `routeKey` from `./filter`; `continentOf`, `rowContinents`, `type ContinentId` from `./continents`; `records` from `./records`; `seenAfter`, `endOfLocalDay`, `SEEN_MAX_IDS`, types from `./seen`; `calendarDay`, `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo` from `./next`; no `zod`):

```ts
export interface News {
  flights: OverviewRow[]
  newest: OverviewRow
  since: string
  daysAgo: number
  count: number
  km: number | null
  countries: string[]
  longest: { flightId: number; origin: string; destination: string } | null
  continents: ContinentId[]
  airports: string[]
  routes: string[]
}
export type NewsFact =
  | { kind: 'countries' | 'continents' | 'airports' | 'routes'; items: string[]; more: number }
  | { kind: 'longest'; flight: { origin: string; destination: string } }
export function computeNews(payload: OverviewPayload, seen: SeenRecord | null): News | null
export function leadFacts(news: News, refs: OverviewPayload['refs']): NewsFact[]
export function nextSeen(
  payload: OverviewPayload,
  seen: SeenRecord | null,
  options: { shown: boolean; now: Date },
): SeenRecord | null
```

Shared definitions (all private helpers in `news.ts`):

- `today = journalToday(payload)` (phase 1, `./next`; the same day `nextFlights` uses, `null` when `generatedAt` does not parse). No `newsToday` is exported.
- `counted(payload, today)`: rows with `state` `logged` or `awaiting`, `calendarDay(row.date) !== null` and `calendarDay(row.date) <= today`, sorted by `compareEntries`. Future-dated counted rows are excluded from news and from `through`.
- `inWindow(row)`: `daysAgo(today, row.date) < WINDOW_DAYS`. `daysAgo` returns `number | null` and `null < 14` is `true` in JavaScript (and a type error under `strict`), so write it as `const ago = daysAgo(today, row.date); return ago !== null && ago < WINDOW_DAYS` (`counted` already guarantees `ago >= 0`).
- `active(seen)`: `seen.until !== null && Date.parse(payload.generatedAt) < Date.parse(seen.until)`.
- `boundary(seen)`: `active(seen) ? seen.from! : seen.through`.
- `mark(rows, date)`: `{ date, ids: rows.filter((row) => row.date === date).map((row) => row.id).sort((a, b) => a - b) }`; `null` when there are more than `SEEN_MAX_IDS` ids.

`computeNews(payload, seen)` rules, in order:

1. `payload.mode !== 'flights'` → `null` (aggregate journals have no news). `seen === null` → `null` (no record, no news). `today === null` → `null`.
2. `const all = counted(payload, today)`; `const flights = all.filter((row) => inWindow(row) && seenAfter(row, boundary(seen)))`. Empty → `null`.
3. `newest = flights.at(-1)`, `since = flights[0].date`, and the field `daysAgo = daysAgo(today, since)` (0 to 13; non-null here because `today` and `since` are valid days). Compute it through a differently named local (`const ago = daysAgo(today, since)!`, then `daysAgo: ago` in the returned object): `const daysAgo = daysAgo(…)` would read the binding before it is initialised and throw.
4. `count = Σ row.weight` over `flights`; `km = Σ row.distanceKm` rounded to an integer when every row has a finite, non-negative `distanceKm`, otherwise `null`.
5. `earlier = all.filter((row) => !flights.includes(row))`. When `earlier.length === 0`, the five firsts below are empty and `longest` is `null` (a first needs at least one earlier flight).
6. Firsts, each as set membership against `earlier`, items in order of first appearance walking `flights` in entry order and, within a row, origin before destination:
   - `countries`: `rowCountries(row, payload.refs)` codes not in the set of `earlier`'s `rowCountries`.
   - `airports`: `row.origin`, `row.destination` not among `earlier`'s endpoints (suppression bits do not matter for airports).
   - `routes`: `routeKey(row.origin, row.destination)` not among `earlier`'s route keys.
   - `continents`: `rowContinents(row, payload.refs)` not among `earlier`'s.
   - `longest`: `const result = records(all, payload.refs, 'flights')`; when `result.status === 'ready'`, `result.value.longest` is not null, its `previousBestKm !== null` and its `flightId` is the id of a row in `flights` → `{ flightId, origin, destination }`; else `null`.

`leadFacts(news, refs)` (suppression and order, brief section 4.3 "Suppression"):

1. `airportsShown = news.airports.filter((code) => !news.countries.includes(refs.airports[code]?.country ?? ''))`.
2. `routesShown = news.routes.filter((key) => !key.split('-').some((code) => news.airports.includes(code)))` (a route touching any new airport, including one hidden by its country, is hidden; a route into a new country always touches a new airport).
3. Candidates in this order, skipping empty ones: countries, longest, continents, `airportsShown`, `routesShown`. Return the first two. A list kind gives `items` = its first two entries and `more` = the rest.

`nextSeen(payload, seen, { shown, now })` (when the page writes, brief section 4.3 "Baseline" and "News day"):

1. `payload.mode !== 'flights'` or `today === null` → `null`.
2. `all = counted(payload, today)`; `newestDate = all.at(-1)?.date ?? null`; `through = newestDate === null ? { date: null, ids: [] } : mark(all, newestDate)`; `through === null` (over 64 ids) → `null`.
3. `seen === null` → baseline `{ through, from: null, until: null }`.
4. `!shown` → `null`. No new flight (the private `newFlights(payload, seen, today)` helper, which is steps 1 and 2 of `computeNews` without the firsts or `records()`, returns `[]`) → `null`. `nextSeen` never calls `computeNews`: the firsts pass, `records()` included, runs once per payload and record through the client cache (P3.6), and `nextSeen` runs on every write attempt.
5. `active(seen)`: when some row of `all` is `seenAfter(row, seen.through)` → `{ through, from: seen.from, until: seen.until }`; else `null` (nothing new since the last write today).
6. Otherwise a news day starts: `{ through, from: seen.through, until: endOfLocalDay(now) }`.

`nextSeen` never returns a record equal to `seen`.

Also: export `rowContinents` from `continents.ts` (change `function rowContinents` to `export function rowContinents`); no behaviour change.

### Change

1. `packages/shared/src/overview/continents.ts`: `export` on `function rowContinents(row: OverviewRow, refs: Refs): ContinentId[] {`.
2. Create `packages/shared/src/overview/news.ts` as above.
3. Nothing in `compute.ts`: the news is not part of `OverviewScope` (it ignores filters and is computed once per payload, not per filter).

### Copy

None in this item (P3.5).

### Tests

New `packages/shared/src/overview/news.test.ts`. Fixture built in the file (no JSON): `generatedAt: '2026-12-02T06:40:00.000Z'` (Wednesday), `mode: 'flights'`, `ground: []`, rows built by `row(id, date, origin, destination, km, state = 'logged', departureUtc = null)` with `weight: 1`, `suppressed: 0`, other fields null. `refs.airports`: SVO (RU, Moscow, 55.97, 37.41), IST (TR, Istanbul, 41.26, 28.75), TBS (GE, Tbilisi, 41.67, 44.95), BUS (GE, Batumi, 41.61, 41.60), EVN (AM, Yerevan, 40.15, 44.40), GYD (AZ, Baku, 40.47, 50.05), DXB (AE, Dubai, 25.25, 55.36), DOH (QA, Doha, 25.27, 51.61), AKL (NZ, Auckland, -37.01, 174.79), OVB (RU, Novosibirsk, 55.01, 82.65), JFK (US, New York, 40.64, -73.78). `refs.regions`: RU, TR, GE, AM, AZ, AE, QA → `asia`; NZ → `oceania`; US → `americas` (as `COUNTRY_REGION`). Continents this gives: SVO, IST → Europe (the RU and TR special cases in `continentOf`); TBS, BUS, EVN, GYD, DXB, DOH, OVB → Asia; AKL → Oceania; JFK → North America.

Base journal `J`: 1 `2019-03-14` SVO→IST 1750; 2 `2025-06-01` IST→DXB 3000; 3 `2025-06-08` DXB→IST 3000; 4 `2026-11-14` SVO→IST 1750; 5 `2026-12-01` IST→TBS 1330 `awaiting`, `departureUtc '2026-12-01T08:00:00.000Z'`; 6 `2026-12-11` TBS→DXB `upcoming`. `SEEN0 = { through: { date: '2026-11-14', ids: [4] }, from: null, until: null }`.

1. No record, no news: `computeNews(J, null) === null`.
2. Baseline: `nextSeen(J, null, { shown: false, now })` → `{ through: { date: '2026-12-01', ids: [5] }, from: null, until: null }` (the upcoming row 6 is not counted).
3. Empty baseline: rows `[]` → `{ through: { date: null, ids: [] }, from: null, until: null }`.
4. Script A: `computeNews(J, SEEN0)` → `flights` ids `[5]`, `since '2026-12-01'`, `daysAgo 1`, `count 1`, `km 1330`, `countries ['GE']`, `airports ['TBS']`, `routes ['IST-TBS']`, `continents []` (Asia is known through DXB), `longest null`; `leadFacts` → `[{ kind: 'countries', items: ['GE'], more: 0 }]`.
5. **New by air:** case 4 (Georgia hides TBS and IST-TBS).
Cases 6, 7, 9, 10 and 11 use `J` **without row 5** plus the rows they name, with `SEEN0`.

6. **New airport (no new country):** earlier 7 `2026-10-01` IST→TBS 1330; news 8 `2026-12-01` TBS→BUS 300 → `countries []`, `airports ['BUS']`, `routes ['BUS-TBS']`, facts `[{ kind: 'airports', items: ['BUS'], more: 0 }]` (the route is hidden by its new airport).
7. **New route (known airports):** earlier IST→TBS (7) and IST→DXB (2); news 8 `2026-12-01` TBS→DXB 1900 → `routes ['DXB-TBS']`, facts `[{ kind: 'routes', items: ['DXB-TBS'], more: 0 }]`.
8. **New continent without a new country:** journal 1 `2019-03-14` SVO→IST, 4 `2026-11-14` SVO→IST; news 9 `2026-11-30` SVO→OVB with `distanceKm` 1500 (below the earlier 1750, so no longest) → `countries []`, `continents ['asia']`, `airports ['OVB']`, `routes ['OVB-SVO']`; facts `[{ kind: 'continents', … }, { kind: 'airports', items: ['OVB'] }]`.
9. **New longest flight:** `J` plus earlier 7 `2026-10-01` IST→DOH 2800; news 10 `2026-12-01` DOH→AKL 14535 → `longest { flightId: 10, origin: 'DOH', destination: 'AKL' }`, `countries ['NZ']`, `continents ['oceania']`; facts `[countries ['NZ'], longest]` (continent dropped by the two-fact limit). Regression for the limit: `leadFacts(...).length === 2`.
10. **Longest with nothing else:** earlier as `J`; news 11 `2026-12-01` DXB→SVO 3700 → facts `[{ kind: 'longest' }, { kind: 'routes', items: ['DXB-SVO'] }]`.
11. **"+N":** news flights 12 IST→TBS, 13 TBS→EVN, 14 EVN→GYD, 15 GYD→JFK, all on `2026-11-30`, `distanceKm` 1000 each, increasing `departureUtc` → `countries ['GE', 'AM', 'AZ', 'US']`; facts[0] `{ kind: 'countries', items: ['GE', 'AM'], more: 2 }`.
12. **A first needs an earlier flight:** rows only 5; seen `{ through: { date: null, ids: [] }, from: null, until: null }` → news `[5]`, all five firsts empty, `longest null`, `leadFacts` `[]`.
13. **Distance unknown:** news rows 5 and a second `2026-12-01` row with `distanceKm: null` → `count 2`, `km null`.
14. **Window:** a counted row dated `2026-11-19` (13 days) after `SEEN0` → news; dated `2026-11-18` (14 days) → not news.
15. **Same date order:** `J` without row 5, with `SEEN0`, plus rows 21 `2026-12-01` `departureUtc 18:00Z` and 22 `2026-12-01` `08:00Z` → `flights` order `[22, 21]`, `newest.id === 21`; `nextSeen(…, { shown: true, now })` `through.ids` `[21, 22]`.
16. **Never news, automatic confirmation:** seen `{ through: { date: '2026-12-01', ids: [5] }, from: null, until: null }`, row 5 changed to `logged` → `computeNews` `null`, `nextSeen` `null`.
17. **Never news, late old flight:** `J` without row 5 plus row 40 `2026-11-30` IST→DXB, seen `{ through: { date: '2026-11-30', ids: [40] }, from: null, until: null }`, then a new row 30 dated `2026-11-25` (7 days ago: inside the window, before `through`) → `computeNews` `null`. (With `SEEN0` every date before `through` is already outside the window, so `SEEN0` cannot test this rule.)
18. **Never news, history import:** rows 1 to 3 of `J` only, seen `{ through: { date: '2026-06-01', ids: [99] }, from: null, until: null }`, plus 30 rows dated `2026-09-01` to `2026-09-30` with ids 100 to 129 and nothing in the window → `computeNews` `null`, `nextSeen(…, { shown: true, now })` `null` (no write either). (Rows 4 and 5 of `J` would themselves be after that record, and row 5 is in the window.)
19. **Never news, aggregate:** `mode: 'aggregate'` with `SEEN0` → `computeNews` `null`; `nextSeen` `null` (no baseline).
20. **Never news, future-dated counted row:** a `logged` row dated `2026-12-05` → not news and not `through`.
21. **News day, same day:** `SEEN1 = { through: { date: '2026-12-01', ids: [5] }, from: SEEN0.through, until: '2026-12-02T21:00:00.000Z' }` → `computeNews` flights `[5]`; `nextSeen(…, shown true)` `null`.
22. **News day, over:** `generatedAt '2026-12-02T21:00:00.000Z'` with `SEEN1` → `computeNews` `null`.
23. **A flight arriving during the news day:** `SEEN1` plus row 8 `2026-12-02` IST→TBS → flights `[5, 8]`; `nextSeen` → `{ through: { date: '2026-12-02', ids: [8] }, from: SEEN0.through, until: SEEN1.until }`.
24. **News day starts:** `nextSeen(J, SEEN0, { shown: true, now: new Date(2026, 11, 2, 8, 40) })` → `{ through: { date: '2026-12-01', ids: [5] }, from: SEEN0.through, until: new Date(2026, 11, 3).toISOString() }`; with `shown: false` → `null`.
25. **Over 64 flights on the newest date:** 65 counted rows dated `2026-12-01` → `nextSeen(…, null, …)` `null`.
26. **Invalid `generatedAt`:** `'not a date'` → both `null`.
27. **Determinism:** `computeNews(J, SEEN0)` twice gives deep-equal results (no clock read inside).

Every rule has a regression case: window 14, order 15, suppression 4, 6, 8, limit 9, "+N" 11, earlier-flight rule 12, never-news 16 to 20, news day 21 to 24.

Playwright: none for the model itself.

### Contract

`docs/adr/0013-overview-journal-and-maps-client-decisions.md`, section "### Overview data, filters and page layout", add after the `journalLinkFor` bullet:

> - **`computeNews`, `leadFacts`, `nextSeen`** ([news.ts](../../packages/shared/src/overview/news.ts), [seen.ts](../../packages/shared/src/overview/seen.ts)) — news is derived from the payload and the account's seen record only: counted flights (logged or awaiting, dated no later than the day of `generatedAt`) in the 14 days ending that day and after the record's boundary (`through`, or `from` while `generatedAt` is before `until`). The record keys on date and id, never on state or departure time, so an automatic confirmation or a corrected time is never news; a flight dated before `through` or outside the window (a late entry, a history import) is never news. Firsts are set membership against every other counted flight and need at least one; the lead takes the first two of new by air, longest, new continent, new airports, new routes, where a new country hides its airports and a new airport hides its routes. With no record the page writes a baseline and shows nothing. A news day starts when the lead first renders in a visible tab and lasts to the end of the browser's local day (the next day after 18:00); a flight arriving during it advances only `through`. Over 64 counted flights on one date the record is not written, so news repeats rather than lies. Aggregate journals have no news and no record.

### Acceptance

- "A unit test covers each kind of first": cases 5 (country), 6 (airport), 7 (route), 8 (continent), 9 and 10 (longest).
- "Facts follow the order and suppression rules": cases 4, 6, 8, 9, 11.
- "An automatic confirmation, a late old flight and a history import produce no news": cases 16, 17, 18.
- "An account with no record shows no news and gets a baseline": cases 1, 2, 3.
- `news.ts` imports nothing from `zod`.

### Edge states

- No flights: `computeNews` `null`; baseline `{ date: null, ids: [] }`.
- One flight: no firsts (case 12); the sentence is the totals only.
- About 5,000 per-flight rows: one sort, one pass for the sets and one `records()` call per payload and record (`records` is already run by every `computeOverview`; its cost at 5,000 rows has not been measured for this phase, so the final pass records it with the performance-audit script); never per filter (P3.6).
- Aggregate (over 5,000): `null` everywhere.
- Zero-result filter, Ground scope, dark theme, reduced motion, Russian, 320px, 200% text: the model ignores filters and has no presentation.

### Size and risk

M. Risk: `records()` decides the longest flight with its own tie and witness rules; using it (rather than re-deriving) keeps the Records chapter and the news agreeing, at the cost of one more full pass per payload.

## P3.5 News copy

### Status

`OV/copy.ts` has `forms.flights` (EN one/other; RU one/few/many/other: "{count} перелёт", "{count} перелёта", "{count} перелётов", "{count} перелёта"), `S.today`, `S.clearFilters`, `S.since`/`S.sinceSecond` («со {date}» for the 2nd; phase 2 deletes both, and phase 3 does not read them). After phase 1, `apps/next/src/lib/format.ts` also has `formatDayMonth(locale, value, month = 'long')` and `OV/labels.ts` has `cityNames`. `apps/next/src/lib/format.ts` has `formatCount`, `formatNumber`, `formatDistanceKm` (`${formatNumber(locale, km)}${NBSP}${locale === 'ru' ? 'км' : 'km'}`), `noBreak`, and `formatDateOnly(locale, value, style)`, which formats with `new Intl.DateTimeFormat(locale, …)` for `'en'` or `'ru'` (month before day in English: "Nov 24, 2026") and always prints the year. `OV/labels.ts` `referenceLabels(locale, refs).country(code)` names a country through `Intl.DisplayNames`. `OV/sections/crossings/continents.ts` exports `continentName(id, locale)` (Europe / Европа …).

Where the strings live (ruling R5): `DESIGN.md` says "Every string is written in RU and EN together with real plural forms (inline `{en, ru}` pairs or `locale-en` / `locale-ru` spans, plurals through the shared formatter)", and other Overview modules already hold their own inline pairs (`OV/sections/crossings/continents.ts`, `OV/filters/chip-label.ts`, `OV/page/scope-title.ts`), so a new `news-copy.ts` with inline pairs is allowed.

### Data

`News`, `NewsFact` (P3.4); phase 1's `places`, `directionText`, `cityNames`, `formatDayMonth` (Depends on, items 4 and 5); `routeArrow` (C8).

### Change

1. New file `OV/news/news-copy.ts` (imports `forms`, `t` from `../copy`; `formatCount`, `formatDayMonth`, `formatNumber`, `formatDistanceKm`, `noBreak`, `type Locale` from `../../../lib/format`; `cityNames`, `referenceLabels` from `../labels`; `continentName` from `../sections/crossings/continents`; `directionText`, `places` from `../hero/entries`; `routeArrow` from `@kuuki/shared/overview/filter`; `calendarDay` from `@kuuki/shared/overview/next`; types `News`, `NewsFact` from `@kuuki/shared/overview/news`, `OverviewPayload` from `@kuuki/shared/overview/model`). Exports:
   - `newsSentence(news: News, facts: NewsFact[], refs: OverviewPayload['refs'], locale: Locale): string` = `[prefix, totals, ...facts.map(fact)].join(' ')`.
   - `outsideSentence(count: number, locale: Locale): string`.
   - `NEW_MARK: { en: 'New'; ru: 'Новое' }` and `markReason(kind: 'routes' | 'records' | 'crossings', count: number, locale: Locale): string`.
   - `rowNamePrefix(locale)` is not added: the entry row has no `aria-label`, and its name already contains the `NewMark` text where P3.8 prints it.
2. Prefix by `news.daysAgo`: 0 → `Today:`; 1 to 6 → the weekday of `news.since` (UTC weekday of `calendarDay(since)`) from two fixed arrays (no `Intl` for weekdays, so server and browser agree); 7 to 13 → the date in the app's shared order (ruling R1: locale `'en'` or `'ru'`, month before day in English, no `'en-GB'`), without the year: `formatDayMonth(locale, news.since)` (phase 1, `'long'`): "November 24" / «24 ноября». No private `Intl.DateTimeFormat` in this file. It goes inside `Since {date}:` / `С {date}:`, with `Со {date}:` when the UTC day of the month of `since` is 2 (read from the date, not from the formatted string).
3. Totals: `formatCount(locale, news.count, forms.flights)` then `, ${formatDistanceKm(locale, news.km)}` when `km !== null`, then `.`.
4. Facts:
   - countries: names from `referenceLabels(locale, refs).country(code)`.
   - longest: `directionText(places({ origin, destination }, refs, locale))` (phase 1; C8: a no-break space before the arrow, an ordinary space after it, for cities and codes alike): `Doha\u00a0→ Auckland`, or `DOH\u00a0→ AKL` when either city is missing. No other `noBreak` on this pair.
   - continents: `continentName(id, locale)`.
   - airports (at most two listed, `items`): `const names = cityNames(locale, refs, items)`, which applies the section 4.3 rule to the listed places exactly (one script for the line; `null` when any listed code lacks a city); with names, `${names[i]} (${items[i]})` per item; with `null`, the codes alone.
   - routes: `noBreak(routeArrow(key))` ("IST ↔ TBS" with no-break spaces).
   - list: `items.join(', ')` plus `` ` +${formatNumber(locale, more)}` `` when `more > 0`. Plural label when `items.length + more > 1`.
5. No change to `OV/copy.ts`.

### Copy

All strings, with where they show. "Brief" = taken from the brief's section 4.4; "drafted" = written here.

| Use | EN | RU | Source | Shown |
| --- | --- | --- | --- | --- |
| Prefix, earliest new flight today | Today: | Сегодня: | brief | lead |
| Prefix, Monday | Since Monday: | С понедельника: | brief | lead |
| Prefix, Tuesday | Since Tuesday: | Со вторника: | brief | lead |
| Prefix, Wednesday | Since Wednesday: | Со среды: | brief | lead |
| Prefix, Thursday | Since Thursday: | С четверга: | brief | lead |
| Prefix, Friday | Since Friday: | С пятницы: | brief | lead |
| Prefix, Saturday | Since Saturday: | С субботы: | brief | lead |
| Prefix, Sunday | Since Sunday: | С воскресенья: | brief | lead |
| Prefix, 7 to 13 days | Since November 24: | С 24 ноября: | brief, EN order per ruling R1 | lead |
| Prefix, 7 to 13 days, the 2nd | Since November 2: | Со 2 ноября: | drafted (RU preposition) | lead |
| Totals, 1 / 2 / 5 / 11 / 21 flights | 1 flight, 1,330 km. · 2 flights, … · 5 flights, … · 11 flights, … · 21 flights, … | 1 перелёт, 1 330 км. · 2 перелёта, … · 5 перелётов, … · 11 перелётов, … · 21 перелёт, … | brief (forms exist) | lead |
| Totals, a distance unknown | 3 flights. | 3 перелёта. | brief | lead |
| New by air | New by air: Georgia. | Впервые по воздуху: Грузия. | brief | lead |
| New by air, several | New by air: Georgia, Armenia +2. | Впервые по воздуху: Грузия, Армения +2. | brief | lead |
| Longest | A new longest flight: Doha → Auckland. | Новый самый длинный перелёт: Doha → Auckland. | brief | lead |
| Continent, one | New continent: Asia. | Новый континент: Азия. | brief | lead |
| Continents, several | New continents: Asia, Oceania. | Новые континенты: Азия, Океания. | drafted | lead |
| Airport, one | New airport: Tbilisi (TBS). | Новый аэропорт: Тбилиси (TBS). | brief | lead |
| Airports, several | New airports: Tbilisi (TBS), Batumi (BUS). | Новые аэропорты: Tbilisi (TBS), Batumi (BUS). | brief | lead |
| Airport, no city in the catalogue | New airport: XYZ. | Новый аэропорт: XYZ. | drafted | lead |
| Route, one | New route: IST ↔ TBS. | Новый маршрут: IST ↔ TBS. | brief, notation per C8 | lead |
| Routes, several | New routes: IST ↔ TBS, DXB ↔ TBS +1. | Новые маршруты: IST ↔ TBS, DXB ↔ TBS +1. | brief, notation per C8 | lead |
| Example | Since Tuesday: 1 flight, 1,330 km. New by air: Georgia. | Со вторника: 1 перелёт, 1 330 км. Впервые по воздуху: Грузия. | brief | lead |
| Outside the filters, one | The new flight is outside these filters. | Новый перелёт не попадает в выборку. | brief (EN); RU rewritten | lead, second sentence |
| Outside the filters, several | The new flights are outside these filters. | Новые перелёты не попадают в выборку. | brief (EN); RU rewritten | lead, second sentence |
| Its button (exists) | Clear filters | Сбросить фильтры | exists (`S.clearFilters`) | after the lead |
| Mark (capitals by CSS) | New | Новое | brief ("New" / «Новое»); shown as NEW / НОВОЕ through `text-transform: uppercase` | entries, card headers, tiles |
| Mark's reason, Routes, one | New route | Новый маршрут | brief | description of the Routes card / tile |
| Mark's reason, Routes, several | New routes | Новые маршруты | drafted | same |
| Mark's reason, Records | New longest flight | Новый самый длинный перелёт | brief | Records card / tile |
| Mark's reason, Continents, one | New continent | Новый континент | brief | Continents card / tile |
| Mark's reason, Continents, several | New continents | Новые континенты | drafted | same |
| Entry row name when marked | Yesterday · Istanbul → Tbilisi · New · Tue, Dec 1 · … | Вчера · Стамбул → Тбилиси · Новое · вт, 1 дек. · … | visible text in printed order (ruling R2); no `aria-label`, no "Open flight" prefix | entry button's accessible name |

The RU outside sentence: «не попадает под эти фильтры» is a calque of "outside these filters"; phase 1's filter line already calls the filtered set «выборка» («В выборке 9 из 27 перелётов.»), so the two lines that sit together in the lead use one word.

Russian notes: the country, continent and city names stay in the nominative after the colon («Впервые по воздуху: Грузия»); the weekday prepositions use the genitive («со вторника», «со среды», «с воскресенья») and «со» before «вторника», «среды» and the 2nd («со 2 ноября»), as a speaker says them. «+2» needs no plural. No sentence addresses the owner, so «вы» does not arise; nothing uses «ты».

### Tests

New `OV/news/news-copy.test.ts` (node environment; `News` objects built inline; refs as in P3.4):

- The example sentence: EN `'Since Tuesday: 1 flight, 1,330\u00a0km. New by air: Georgia.'` (`formatDistanceKm` puts a no-break space before the unit in both languages); RU `'Со вторника: 1 перелёт, 1\u00a0330\u00a0км. Впервые по воздуху: Грузия.'` (write the no-break spaces as escapes in the source, per `impl/requests-wave2.md`).
- Seven RU and seven EN weekday prefixes for `since` 2026-11-30 (Monday) to 2026-12-06 (Sunday) with `daysAgo` 1 to 6 and a matching `generatedAt`.
- `daysAgo` 0 → `Today:` / `Сегодня:`; `daysAgo` 7, since `2026-11-25` → `Since November 25:` / `С 25 ноября:`; since `2026-11-02` with `daysAgo` 10 → `Since November 2:` / `Со 2 ноября:`; since `2026-11-12` → `С 12 ноября:` (only the 2nd takes «Со»). Regression for ruling R1: the EN prefix never reads `Since 25 November:`.
- Totals plural forms for counts 1, 2, 5, 11, 21 in both languages (RU: перелёт, перелёта, перелётов, перелётов, перелёт); `km: null` → `3 flights.` / `3 перелёта.`.
- Each fact kind's EN and RU sentence, singular and plural, and `+2`.
- Airports RU fallback: codes TBS and BUS → `Tbilisi (TBS), Batumi (BUS)` (BUS has no entry in `airportAliases`, `packages/shared/src/airportSearch.ts`, so the line is Latin); TBS alone → `Тбилиси (TBS)` (TBS has one).
- Airport without a city (refs city `null`) → `XYZ`.
- Route notation: `IST\u00a0↔\u00a0TBS`.
- Longest flight, one direction (C8 through `directionText`): EN `A new longest flight: Doha\u00a0→ Auckland.`; with AKL's city `null` in refs, `A new longest flight: DOH\u00a0→ AKL.`; RU `Новый самый длинный перелёт: Doha\u00a0→ Auckland.` (neither airport has an alias). Regression: the space after the arrow is an ordinary space.
- `outsideSentence(1)` / `outsideSentence(2)` both languages.
- `markReason('routes', 1 | 2)`, `markReason('records', 1)`, `markReason('crossings', 1 | 2)` both languages.

Playwright: cases 1 and 9 of "Playwright cases (written in the final pass)" assert the rendered EN and RU sentences.

### Contract

None beyond P3.10.

### Acceptance

- Every row of the copy table renders as written in both languages (unit tests).
- No weekday, prefix or plural form depends on the runtime's `Intl` weekday data.

### Edge states

Russian at 320px and 200% text: the sentence is plain text and wraps freely (styling is phase 1's lead). Mixed script in RU for cities without aliases is expected (brief risk 2).

### Size and risk

S. Risk: `Intl.DisplayNames` country names and `Intl.DateTimeFormat` month names come from the runtime's ICU. The Worker's V8 and current browsers agree for these locales today; if they ever differ, hydration patches the text (see Risks).

## P3.6 The news provider: once per payload, the write, every failure path

### Status

- `OV/page/overview-page.tsx`: `export function OverviewPage({ name: _name, ...provider }: Props)` renders `<OverviewProvider {...provider}><PageContent /><OverviewFlightSheet /></OverviewProvider>`. `type Props = Omit<ComponentProps<typeof OverviewProvider>, 'children'> & { name: string }`.
- `apps/next/src/app/(member)/overview/page.tsx` passes `prefs={{ ...preferences.prefs, filter }}`; after P3.1 `preferences.prefs` carries `seen` when stored, so the record reaches `OverviewPage` with no server change.
- `OV/store/overview-context.tsx` provides `isCurrent` (lifetime and auth generation), `payload` (server snapshot on the server and during hydration, then the store), `live` (false on `/dev/overview` and in tests), `ownerKey` (`'dev'` on the fixture route). `trackPrivateOperation` (`apps/next/src/client/activity.tsx`) aborts a request on identity reset.
- `OV/page/overview-page.tsx` has one polite status region: `<div className="ov3-layout-status" role="status" aria-live="polite" aria-atomic="true">` fed by `say(text)`.

### Data

`computeNews`, `nextSeen` (P3.4); `SeenRecord`, `sameSeen` (P3.1); `useOverview()` fields `payload`, `scope`, `filter`, `isCurrent`, `ownerKey`.

New:

```ts
// OV/news/news-store.ts
export function newsFor(payload: OverviewPayload | null, seen: SeenRecord | null): News | null
// OV/news/news-context.tsx
export type SeenWriter = (
  body: { expected: SeenRecord | null; seen: SeenRecord },
  signal: AbortSignal,
) => Promise<{ seen: SeenRecord }>
export function NewsProvider(props: { seen: SeenRecord | null; live: boolean; writer?: SeenWriter; children: ReactNode }) // return type inferred: @types/react 19 has no global JSX namespace
export function useNews(): {
  news: News | null
  loaded: SeenRecord | null
  leadId: string
  markShown: () => () => void
}
export function useNewsLeadText(): { key: string; text: string }
export function useNewsView(): {
  news: News | null
  facts: NewsFact[]
  visible: OverviewRow[]
  hidden: boolean
  route: string | null
  direction: readonly [string, string] | null
  marks: { routes: number; records: boolean; crossings: number }
}
```

- `loaded` is the `seen` prop exactly as the page was loaded (the server-rendered record), never replaced by this page's own write. Phase 4 needs it ("the `seen.through` as the page was loaded", `redesign/phase-4.md` Depends on 5) and should read `useNews().loaded?.through` and test freshness with `seenAfter` from `@kuuki/shared/overview/seen` rather than re-implementing it. An empty baseline is `{ date: null, ids: [] }`, not phase 4's assumed `{ date: '' }`; `seenAfter` treats `date: null` as "every flight is after".
- Without a `NewsProvider` above them, `useNews()` returns `{ news: null, loaded: null, leadId: '', markShown: () => () => {} }`, `useNewsView()` the empty view (`news: null`, `facts: []`, `visible: []`, `hidden: false`, `route: null`, `direction: null`, marks `{ routes: 0, records: false, crossings: 0 }`) and `useNewsLeadText()` `{ key: '', text: '' }`, instead of throwing: phase 1's entry tests, `globe.test.tsx` and any other test that renders a consumer inside `OverviewProvider` alone keep working, and the dev route needs nothing extra.
- `newsFor`: module `WeakMap<OverviewPayload, Map<string, News | null>>` keyed by the payload object, then by `JSON.stringify(seen ? canonicalSeen(seen) : null)`; misses call `computeNews` once. This is the "firsts pass": once per payload (and per record), never on a filter change, because the filter is not a key.
- `useNewsView` (filter-dependent, cheap, recomputed with `useMemo` on `[news, payload, scope, filter]`): when `news` is null or `scope.figures.scope === 'ground'` → `visible []`, `hidden false`, `route null`, no marks, `facts []`. Otherwise `facts = leadFacts(news, payload.refs)`; `visible = news.flights.filter((row) => matches(row, filter, payload.refs))`; `hidden = visible.length === 0 && !isEmptyFilter(filter)`; `route = visible.at(-1) ? routeKey(visible.at(-1).origin, visible.at(-1).destination) : null`; `direction = visible.at(-1) ? [visible.at(-1).origin, visible.at(-1).destination] : null`, `null` whenever `route` is `null` (same `useMemo`, so its identity changes only with `route`'s inputs; phase 3's globe glyph and phase 4's arc read it); `marks.routes` = count of `news.routes` keys equal to some visible row's `routeKey`; `marks.records` = `news.longest !== null` and the longest flight is in `visible` and `scope.records.status === 'ready'` and `scope.records.value.longest?.flightId === news.longest.flightId`; `marks.crossings` = count of `news.continents` reached by some visible row (`rowContinents`).

### Change

1. New `OV/news/news-store.ts` with `newsFor`.
2. New `OV/news/news-context.tsx` (`'use client'`):
   1. `const NewsContext = createContext<… | null>(null)`.
   2. `NewsProvider({ seen, live, writer = writeSeen, children })`:
      - `const { payload, isCurrent, ownerKey } = useOverview()`.
      - `const [basis, setBasis] = useState(seen)`: the record the page last knows to be stored. It changes only after this page's own successful write, and by construction a successful write never changes `computeNews`'s flights (the news-day record keeps the same boundary, a baseline adds nothing), so nothing visible changes when it does.
      - `const news = newsFor(payload, basis)`; `const [loaded] = useState(seen)` (never set); `const leadId = useId()`.
      - Runtime box `const box = useRef({ shown: 0, inFlight: false, halted: false, controller: null as AbortController | null, timer: undefined as ReturnType<typeof setTimeout> | undefined, attempt: undefined as (() => void) | undefined, onVisible: undefined as (() => void) | undefined })`, read and written only inside callbacks and effects (`box.current.…`). A ref, not a `useState` box: `react/immutability` is an error in `apps/next/.oxlintrc.json` and flags writes to a state value, while unused suppression comments are warnings that `--deny-warnings` fails, so a ref needs no suppression at all.
      - Effect order: React runs a child's effects before its parent's, and `isCurrent()` (`() => currentLifetime() !== null`) only turns true when `OverviewProvider`'s own mount effect sets `runtime.lifetime`. `NewsProvider` and `NewsLead` sit inside it, so an `attempt()` called synchronously from their mount effects would always see `isCurrent() === false` and the baseline would never be written. Every call therefore goes through `schedule` (a `useCallback(…, [])`): `clearTimeout(box.current.timer); box.current.timer = setTimeout(() => box.current.attempt?.(), 0)`. The timer calls the **latest** `attempt` through the box, never a closure captured by an earlier render: a stale `attempt` would send a stale `expected`, get 409 and halt the page's writing. By the time the timer fires, every effect of that commit has run.
      - `attempt()` (a `useCallback` over `payload`, `basis`, `writer`, `live`, `ownerKey`, `isCurrent`): return when `!live || ownerKey === 'dev' || box.current.halted || box.current.inFlight || !payload || !isCurrent()`. `const next = nextSeen(payload, basis, { shown: box.current.shown > 0, now: new Date() })`; return when `null`. If `document.visibilityState !== 'visible'`: when `box.current.onVisible` is unset, set it to a listener that runs once on `visibilitychange` to `'visible'`, removes itself, clears `box.current.onVisible` and calls `schedule()`, add it to `document`, and return (one listener at most). Otherwise set `box.current.inFlight = true`, `const controller = new AbortController()`, `box.current.controller = controller`, `const release = trackPrivateOperation(controller)`, call `writer({ expected: basis, seen: next }, controller.signal)`; on success, when `isCurrent() && !controller.signal.aborted && result?.seen`, `setBasis(result.seen)`; on any failure (network, timeout, 400, 401, 404, 409, 5xx, a response without `seen`) set `box.current.halted = true` and do nothing else: no notice, no retry, no console output; `finally` release, clear `inFlight` and `controller`.
      - `useEffect(() => { box.current.attempt = attempt; schedule() }, [attempt, schedule])`: runs on mount (the baseline write) and after every payload or `basis` change (news that arrived by refresh, a flight that arrived during the news day).
      - `useEffect(() => () => { clearTimeout(box.current.timer); box.current.controller?.abort(); if (box.current.onVisible) document.removeEventListener('visibilitychange', box.current.onVisible) }, [])` on unmount.
      - `markShown` (`useCallback(…, [schedule])`, so stable): `box.current.shown += 1; schedule(); return () => { box.current.shown -= 1 }`. Called by the lead's effect (P3.7).
      - The context value is `useMemo(() => ({ news, loaded, leadId, markShown }), [news, loaded, leadId, markShown])`, so consumers re-render only when the payload or `basis` changes.
      - Default `writeSeen: SeenWriter = (body, signal) => api.put<{ seen: SeenRecord }>('/api/me/overview/seen', body, { signal })` (`api` from `@kuuki/client/apiClient`).
   3. `useNews()`, `useNewsView()` and `useNewsLeadText()` return the inert defaults under Data when no provider is above them; they never throw. `useNewsView()` otherwise as defined under Data (it reads `useNews().news` and `useOverview()`'s `payload`, `scope`, `filter`).
3. `OV/page/overview-page.tsx`:
   1. `type Props = Omit<ComponentProps<typeof OverviewProvider>, 'children'> & { name: string; seenWriter?: SeenWriter }`.
   2. `export function OverviewPage({ name: _name, seenWriter, ...provider }: Props)` renders `<OverviewProvider {...provider}><NewsProvider seen={provider.prefs.seen ?? null} live={provider.live ?? true} writer={seenWriter}><PageContent /></NewsProvider><OverviewFlightSheet /></OverviewProvider>`.
   3. In `PageContent`, announce news that arrives after the first render, once, as the lead sentence. `useNewsLeadText()` (in `news-context.tsx`) returns `{ key, text }`: `key` is `''` without news, else `` `${news.since}|${news.flights.map((row) => row.id).join(',')}` ``; `text` is `newsSentence(news, leadFacts(news, refs), refs, locale)`. Both ignore filters and scope (the facts already do), so a filter or scope change, a Ground round trip, a locale switch or this page's own write (which keeps the same flights) never changes `key`. In `PageContent`: `const lead = useNewsLeadText()`; `const [leadKey, setLeadKey] = useState(lead.key)`; during render, `if (lead.key !== leadKey) { setLeadKey(lead.key); if (lead.key && !groundOnly) say(lead.text) }`. The first render records the server's key without announcing it (nothing is announced on load). Keying on the text of the current view instead would re-announce the sentence on every return from Ground scope, on top of the scope announcement.
4. `apps/next/src/app/(member)/overview/page.tsx`: no change.
5. `OV/store/overview-context.tsx`: no change (the record is not put in any context; `structuredClone(initialPrefs)` carries it inertly in `prefs` state and `savePrefs` never sends it).

### Copy

None new (the announcement is the lead sentence).

### Tests

New `OV/news/news-context.test.tsx` (jsdom; render `OverviewPage` as `overview-page.test.tsx` does, with `vi.mock('next/navigation', …)`, `saver`, `live`, and a `seenWriter` mock; payload = `board.json` with `generatedAt` and rows adjusted to the P3.4 `J` facts, or the P3.4 fixture wrapped as a full payload):

1. "an account without a record writes a baseline once and shows no lead": `prefs={{ ...DEFAULT_PREFS }}` (no `seen`), `live` true, owner `'owner'` → after `await act(() => vi.advanceTimersByTimeAsync(0))`, `seenWriter` called once with `{ expected: null, seen: { through: { date: '2026-12-01', ids: [5] }, from: null, until: null } }`; no element with the lead text. Regression for the effect order: calling `attempt()` synchronously from the mount effect makes this test fail (no call), because `isCurrent()` is still false then.
2. "a news load renders the lead and records it with the local end of day": `seen: SEEN0`, `vi.setSystemTime(new Date(2026, 11, 2, 8, 40))` → lead visible; `seenWriter` called once with `{ expected: SEEN0, seen: { through: { date: '2026-12-01', ids: [5] }, from: SEEN0.through, until: new Date(2026, 11, 3).toISOString() } }`.
3. "a hidden tab waits": `Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })` → no call; set `'visible'` and dispatch `visibilitychange` → one call.
4. "a failed write shows nothing": `seenWriter` rejects with `new ApiError(500, 'x')` → lead still rendered, no `role="alert"`, `announceShellNotice` (spy on `../../shell-notices`) not called; a later `revalidate` that publishes a new payload causes no second call (halted).
5. "a conflict halts writing for the page": writer rejects with `ApiError(409, …, 'STATE_CONFLICT', { seen: … })` → no further calls after a payload refresh.
6. "the fixture route and tests never write": `ownerKey="dev"` and `live={false}` → no calls.
7. "the firsts pass runs once per payload, not on filter changes": `vi.mock('@kuuki/shared/overview/news', async (importOriginal) => { const actual = await importOriginal<typeof import('@kuuki/shared/overview/news')>(); return { ...actual, computeNews: vi.fn(actual.computeNews) } })`; render, then apply three filters through the filter bar (or `useOverview().actions.add`) → `computeNews` called exactly once (with the second `basis` after the write it may be called once more: assert `toHaveBeenCalledTimes(2)` when the write succeeded and `1` with `live={false}`; the filter changes add zero calls in both).
8. "news that arrives by refresh is announced once": `seen: SEEN0` but initial payload without row 5; revalidate publishes a payload with row 5 → the status region's text equals the lead sentence; a second revalidate with the same payload announces nothing; switching to Ground scope and back announces the scope lines only, never the lead again.
9. "identity reset aborts an in-flight write": writer returns a pending promise; dispatch `kuuki:identity-reset` on `window` inside `act` → the signal passed to the writer is aborted and `setBasis` is not called. (In a unit test nothing calls `activity.tsx`'s `dropPrivateState`; the abort comes from `OverviewProvider`'s own `reset` listener, which sets `retired`, so `OwnerProvider` renders `null`, `NewsProvider` unmounts and its unmount effect aborts `box.current.controller`. `trackPrivateOperation` covers the real sign-out path.)
10. "a write that succeeds changes nothing visible": capture the lead's `textContent` and the marks before and after the writer resolves → identical.
12. "loaded keeps the record the page was loaded with after a successful write": `live` true, `seen: SEEN0`, a `seenWriter` that resolves with the news-day record (`{ seen: { through: { date: '2026-12-01', ids: [5] }, from: SEEN0.through, until: … } }`); after the write a probe's `useNews().loaded` still equals `SEEN0`. (Moved from phase 4, which reads `useNews().loaded?.through` and adds nothing to `news-context.tsx`.)
13. "hooks without a provider return inert defaults": render a probe calling `useNews()`, `useNewsView()` and `useNewsLeadText()` inside `OverviewProvider` alone → `news: null`, `loaded: null`, `leadId: ''`, `visible: []`, `route: null`, `direction: null`, `{ key: '', text: '' }`; nothing throws.
14. "the write uses the latest record": with `seen: null` and news arriving by a later revalidate, the baseline write resolves, then the lead renders and `markShown` schedules a write → its `expected` is the baseline the first write stored, not `null`. Regression for a timer that calls an `attempt` captured by an earlier render.

`OV/page/overview-page.test.tsx` (extend), the server-HTML acceptance:

11. "the lead is in the server HTML and unchanged at hydration": `const html = renderToString(<OverviewPage … prefs={{ ...DEFAULT_PREFS, seen: SEEN0 }} live={false} />)`; `html` contains `Since Tuesday: 1 flight, 1,330\u00a0km. New by air: Georgia.` (the no-break space from `formatDistanceKm`, written as an escape); put it in a container and `hydrateRoot(container, sameElement, { onRecoverableError })` inside `act` → `onRecoverableError` not called and the lead's `textContent` unchanged. The pattern is `OV/charts/kuuki-chart.test.tsx`'s server-markup test (`renderToString` from `react-dom/server`, `hydrateRoot` from `react-dom/client`, unmount in `finally`). The lead is inside the region "Latest in the journal". If the whole page reports a recoverable error that does not come from the lead (a lazy panel, the flight sheet), narrow the element to `<OverviewProvider …><NewsProvider seen={SEEN0} live={false}><JournalPage full /></NewsProvider></OverviewProvider>` rather than weakening the assertion.

Tests 1 to 10, 12 and 14 use fake timers and advance by 0 ms after each render or event that should write (the `schedule()` timer).

Playwright: cases 1 to 6 of "Playwright cases (written in the final pass)".

### Contract

`docs/adr/0013-overview-journal-and-maps-client-decisions.md`, "### Overview data, filters and page layout", add:

> - **`NewsProvider`, `newsFor`** ([news-context.tsx](../../apps/next/src/client/overview/news/news-context.tsx), [news-store.ts](../../apps/next/src/client/overview/news/news-store.ts)) — news has its own context so the page context gains no state; `newsFor` caches per payload object and record, so firsts are computed once per payload and never on a filter change. The record the page holds changes only after its own write succeeds, and a successful write never changes which flights are news. The baseline is written on mount; the news-day write waits for the lead to render in a visible tab. Any failed write, a 409 included, stops writing for that page and shows nothing: the next load repeats the news, which is true twice and never false. `/dev/overview` and `live={false}` never write.

### Acceptance

- "The sentence is in the server HTML, with no change at hydration": test 11.
- "The firsts pass runs once per payload and not on a filter change": test 7.
- "A failed write shows nothing": tests 4 and 5.
- "An account with no record shows no news and gets a baseline": test 1.
- `useNews().loaded` is the record as loaded, after any write (test 12); the hooks never throw without a provider (test 13); a write never sends a stale `expected` (test 14).
- No field is added to the objects returned by `useOverview()`, `useOverviewFilter()` or `useOverviewLayout()` (review check against `OV/store/overview-context.tsx`).

### Edge states

- No flights (first run): `NewsProvider` writes the empty baseline on mount; the first-run page is unchanged.
- One flight: baseline, no lead (Script C).
- About 5,000 per-flight rows: one `computeNews` per payload.
- Aggregate: `nextSeen` and `computeNews` are `null`; nothing is written or shown.
- Zero-result filter: the lead still renders (P3.7), so the news-day write happens.
- Ground scope: no lead, so no news-day write; the baseline is still written when there is no record.
- Back navigation with a stale record from the router cache: the write's `expected` is stale, the server answers 409, nothing is shown, the next load is right.
- Two tabs at once: the second write either matches the first (200, no write) or conflicts (409, halted).

### Size and risk

M. Risk: `useNewsLeadText` and the lead must use the same view; build the sentence in one place (`newsSentence` via `useNewsView`) and use it in both.

## P3.7 The lead: the news sentence and the outside-filters line

### Status

Phase 1 adds the journal page's lead slot (Depends on, item 1). Today the closest code is `OV/page/overview-page.tsx` `<div data-region="figures" …><NextStrip />{firstRun ? <FirstRun /> : zero ? <ZeroResult /> : <HeroPanel />}</div>`; after phase 1 the region's children are `JournalPage` (`full={!firstRun && !zero}`, through O1-style `const Journal = memo(JournalPage)`) and one of `FirstRun` / `ZeroResult` / `HeroPanel` (Ground), and phase 1's 2176px grid rule handles at most two children (`:has(> .ov3-journal-page + *)`). The zero branch is `ZeroResult` (`OV/page/page-states.tsx`), which already has `<Button variant="ghost" onClick={actions.clear}>{t(S.clearFilters, locale)}</Button>`.

### Data

`useNews()` (`news`, `leadId`, `markShown`), `useNewsView()` (`facts`, `visible`, `hidden`), `newsSentence`, `outsideSentence` (P3.5), `useOverview().actions.clear`, `useOverview().payload.refs`.

### Change

1. New `OV/news/news-lead.tsx` (`'use client'`), `export function NewsLead({ clear = true }: { clear?: boolean })`:
   - Returns `null` when `useNewsView().news` is null (this covers no record, no news, aggregate, Ground).
   - Renders a fragment: `<p id={leadId} ref={lead} tabIndex={-1} className="ov3-journal-lead ov3-news-lead">{sentence}{hidden ? ` ${outsideSentence(news.count, locale)}` : ''}</p>` with `sentence = newsSentence(news, facts, payload.refs, locale)` (the same call `useNewsLeadText` makes), and, when `hidden && clear`, `<Button variant="ghost" onClick={…}>{t(S.clearFilters, locale)}</Button>` right after it. The button's visible text is its name (ruling R2); no `aria-label`. It imports `./news.css`.
   - The lead's Clear filters button animates only its press transform (ruling R6): in `OV/news/news.css`, `.ov3-news-lead + .ui-button { align-self: start; transition-property: transform; }` (the journal page is a flex column, so without `align-self` the ghost button stretches to the card's width; the primitive's background and colour fades are dropped).
   - Focus after Clear filters: the button disappears with the outside sentence, so its handler sets a `refocus` ref and calls `actions.clear()`; an effect on `[hidden]` focuses the paragraph (`lead.current?.focus()`) when `refocus` is set and `hidden` turned false, then clears the ref. Screen readers then read the news sentence that the press just made true for the view; without it focus falls to `body`. (`ZeroResult` solves the same loss with its `onAct` hook; this is the lead's equivalent.) After O1, `hidden` follows the shown (deferred) filter, so the button stays for one deferred render after the press; a second press calls the idempotent `actions.clear()` again, and the focus still moves when `hidden` turns false.
   - All hooks (`useNews`, `useNewsView`, `useOverview`, the effects) run before the `null` return.
   - `useEffect(() => markShown(), [markShown, news])` so the record is written when the lead has rendered (and the effect only runs in the browser, after commit; `markShown` defers its write attempt, P3.6).
   - The paragraph takes phase 1's lead type through `ov3-journal-lead` (20/26 600 below 1024px, 22/28 from 1024px, `--text`, `text-wrap: balance`). `.ov3-news-lead` only sets `margin: 0`; the programmatic focus shows whatever the app's global `:focus-visible` rule shows after a keyboard press (the 2px ring) and nothing after a pointer press, and the paragraph is not in the tab order.
2. Phase 1's `JournalPage` (`OV/hero/journal-page.tsx`): render `<NewsLead clear={full} />` immediately before `{lead ? <p className="ov3-journal-lead">{lead}</p> : null}` in both states (the lead slot contract of `interfaces.md`), and in the `!full` branch render the card when `useNewsView().news !== null` as well as when Next or the question would render (phase 1's condition `all.next.length > 0 && !aggregate || all.figures.awaiting > 0` gains `|| news !== null`; call `useNewsView()` before any early return). The news paragraph comes first, then the context line; each is its own paragraph, and the slot is still "only when there is something to say" because both render `null` otherwise.
3. Zero-result branch: nothing in `OV/page/overview-page.tsx`. `JournalPage full={false}` sits above `ZeroResult` and carries the news and its outside sentence without a second Clear filters button (`clear={false}`; `ZeroResult` already has one, `t(S.clearFilters, locale)`), so the figures region never holds more than two children (phase 1's 2176px rule).
4. First run and Ground: nothing (the view is null in Ground; first run has no news).

### Copy

From P3.5: the sentence, the two outside sentences, Clear filters (exists).

### Tests

`OV/page/overview-page.test.tsx` (extend; P3.4 fixture as a payload; `seen: SEEN0`; `live={false}` unless stated):

1. "the lead leads the journal page": in the region "Latest in the journal" (`getByRole('region', { name: 'Latest in the journal' })`), the first paragraph is the news sentence (class `ov3-news-lead`); it comes before the entries list in DOM order, and with a filter that shows a filter line, that line is the next paragraph.
2. "filters that hide every new flight add the outside sentence and Clear filters": filter `{ period: { years: [2025] } }` → lead text ends with `The new flight is outside these filters.`; a button named "Clear filters" follows; clicking it empties the filter, removes the sentence's second part and leaves focus on the lead paragraph (`document.activeElement` is the `p`, not `body`).
3. "a filter that keeps a new flight shows no outside sentence": filter `{ countries: ['GE'] }` → no outside sentence.
4. "the zero state carries the lead without a second button": filter `{ airlines: ['QR'], period: { years: [2016] } }` (zero result) → the lead and its outside sentence render inside the region "Latest in the journal" (`JournalPage full={false}`, above the zero card); exactly one "Clear filters" button on the page (the zero card's); the figures region (`[data-region="figures"]`) has exactly two element children.
4a. "the zero state shows the journal page for the news alone": the same filter on the P3.4 fixture without the upcoming row 6 and with no awaiting row (row 5 `logged`) → the region "Latest in the journal" still renders, holding only the lead. Regression for the widened `!full` condition.
5. "Ground scope has no lead": with ground data and `filter: { scope: 'ground' }` → no lead.
6. "aggregate journals have no lead": `aggregateRows` payload with `SEEN0` → no lead.
7. "the lead is gone after the news day": `generatedAt` after `SEEN1.until` with `seen: SEEN1` → no lead.
8. RU: `locale: 'ru'` → `Со вторника: 1 перелёт, 1\u00a0330\u00a0км. Впервые по воздуху: Грузия.`

Playwright: cases 1, 4, 8 and 10 of "Playwright cases (written in the final pass)".

### Contract

`DESIGN.md`, new paragraph after the page's Next / entries paragraph (today the line beginning "The visible greeting is removed. Next is one full-width mobile button…"; phase 1 rewrites it, so insert after phase 1's version):

> **Since the last visit.** The account keeps a seen record in its Overview preferences. With no record a visit writes a baseline and shows no news. When counted flights in the 14 days ending today are later than the record, the journal page's lead starts with one fact line: "Since Tuesday: 1 flight, 1,330 km. New by air: Georgia." "Since" names the earliest new flight's day (Today; a weekday within six days; a date within thirteen), so the line is true wherever it is read. It states at most two firsts, in the order new by air, longest flight, new continent, new airports, new routes; a new country hides its airports and routes, a new airport hides its routes, and a kind names two things, then +N. Firsts ignore filters and need an earlier flight. The line is in the server HTML. The first time it renders in a visible tab the record is written, and the line, its New marks and the news-day route stay on every load and every device until the end of that local day (the next day when first shown after 18:00), then never return. An automatic confirmation, a flight dated before the record, flights older than 14 days (a history import), ground trips and aggregate journals are never news, and Ground scope shows none. When the filters hide every new flight the line adds "The new flight is outside these filters." and Clear filters, and nothing is marked. A failed write shows nothing; the news repeats on the next load. News that arrives by a later refresh is announced once, as the line itself, in the page's polite status region. Nothing moves.

And replace, in the paragraph that today starts "Overview has no milestone or automatic goal band.", that first sentence with:

> Overview has no milestone or automatic goal band; the news after a flight is one fact line in the journal page's lead (see Since the last visit), not a band.

### Acceptance

- "The sentence is in the server HTML, with no change at hydration" (P3.6 test 11).
- "It shows on every load, on any device, until the end of the local day, then never again": unit cases 21 to 24 (P3.4), page test 7 here, Playwright case 3 (a second browser context).
- The outside-filters line and its button appear exactly when every new flight is hidden (tests 2 to 4).

### Edge states

- No flights, one flight: no lead.
- About 5,000 flights: one sentence; the sentence never grows with the journal (at most two facts, two items each).
- Zero-result filter: lead with the outside sentence, no second button (test 4).
- Ground scope: none. All scope with ground data: the lead shows (news is about flights).
- Dark theme: inherits `--text`.
- Reduced motion: nothing moves anyway.
- Russian: test 8.
- 320px and 200% text: plain paragraph, no line cap, no truncation, wraps freely; the Clear filters button wraps below it.
- Screen reader: the lead is ordinary text at the top of the first region; nothing announced on load.

### Size and risk

S. Risk: the zero state depends on change 2 widening `JournalPage`'s `!full` condition; without it a zero result with no booking and no awaiting flight would drop the news (test 4a).

## P3.8 "New" marks: entries, Routes, Records, Continents

### Status

- Card header: `OV/layout/section-frame.tsx` renders `<header className="ov3-section-header" …><GripVertical …/><div className="ov3-section-title"><h2 id={heading}>{title}</h2>{hint ? <p>{hint}</p> : null}</div>…<Menu …/></header>` inside `<section … aria-labelledby={heading}>`. `layout.css`: `.ov3-section-header { … display: flex; align-items: center; gap: 8px; height: 44px; … }`, `.ov3-section-title { flex: 1; min-width: 0; }`.
- Tile: `OV/mobile/section-tile.tsx` renders `<button … aria-label={title} aria-describedby={preview} …><span className="ov3-tile-heading"><span className="ov3-tile-title">{title}</span><ChevronRight …/></span><span id={preview} className="ov3-tile-preview">{children}</span></button>`. `mobile.css`: `.ov3-tile { display: flex; flex-direction: column; … }`.
- Page: `OV/page/overview-page.tsx` builds cards in `const frame = (id: SectionId) => { … <SectionFrame key={id} id={id} title={t(title, locale)} … narrator={…}> … }` and tiles in `packTiles(visible).map(({ id, span }) => … <SectionTile key={id} id={id} span={span} drag={…} onOpen={…}>`.
- Entries: phase 1's `EntryRow` (Depends on, item 2). Its content, inside the `Button` (or the dev `div`): `<span className="ov3-entry-head">` holding the pill `.ov3-entry-pill`, `<span className="sr-only">{' · '}</span>` and the route `<span className="ov3-entry-route">`; then, when there are details, another sr-only `" · "` and `.ov3-entry-details`; then the chevron. `.ov3-entry-head` is `display: flex; flex-wrap: wrap; align-items: baseline`.
- The pill look today: `OV/hero/hero.css` `.ov3-next-pill { background: var(--accent-tint); color: var(--accent-on-tint); border-radius: var(--radius-full); padding: 3px 8px; font-size: 0.75rem; letter-spacing: 0.06em; font-weight: 600; white-space: nowrap; }`. Phase 1 deletes it and adds `.ov3-entry-pill` (12/16 600 +0.06em, `text-transform: uppercase`, `padding: 2px var(--space-2)`, `[data-near]` on `--accent-tint` / `--accent-on-tint`); the New mark matches that type.
- Continents keeps the SectionId `crossings` (DESIGN.md "Continents takes Crossings' slot and keeps the SectionId `crossings`").

### Data

`useNewsView().marks` (`routes` count, `records` boolean, `crossings` count), `useNewsView().visible` (ids of marked entries), `useNews().leadId`; `NEW_MARK`, `markReason` (P3.5).

### Change

1. New `OV/news/new-mark.tsx`: `export function NewMark({ id }: { id?: string })` → `<span className="ov3-new-mark" id={id}>{t(NEW_MARK, locale)}</span>` (locale from `useOverview()`; DOM text "New" / «Новое», capitals by CSS, so the entry row's name reads the word as printed, ruling R2). New `OV/news/news.css` imported by it (and by `news-lead.tsx`):
   ```css
   .ov3-new-mark {
     display: inline-flex;
     align-items: center;
     flex: none;
     padding: 2px var(--space-2);
     border: 1px solid transparent;
     border-radius: var(--radius-full);
     background: var(--accent-tint);
     color: var(--accent-on-tint);
     font-size: 0.75rem;
     line-height: 1rem;
     font-weight: 600;
     letter-spacing: 0.06em;
     text-transform: uppercase;
     white-space: nowrap;
   }
   .ov3-news-lead {
     margin: 0;
   }
   .ov3-news-lead + .ui-button {
     align-self: start;
     transition-property: transform;
   }
   ```
   The type is the pills' 12/16 600 +0.06em (`interfaces.md`, "Capitals"); the box is 22px tall (16 + 2 × 2 padding + 2 × 1 border). The `.ov3-page` root carries `lang={locale}`, so Russian capitals come out right. No shadow, no glow, no transition, no animation. The transparent border becomes visible under forced colours, so the pill keeps a boundary there.
2. `OV/layout/section-frame.tsx`: add prop `mark?: string` (the reason). Call `const reason = useId()` unconditionally beside `heading` (a hook cannot sit behind `mark`) and use it only when `mark` is set: `<section … aria-labelledby={heading} aria-describedby={mark ? reason : undefined}>`; inside `.ov3-section-title` wrap the heading: `<div className="ov3-section-heading"><h2 id={heading}>{title}</h2>{mark ? <NewMark /> : null}</div>`; add `{mark ? <span id={reason} hidden>{mark}</span> : null}` after the header. `layout.css`: `.ov3-section-heading { display: flex; align-items: center; gap: var(--space-2); min-width: 0; }`. The header stays 44px: the pill is 22px tall.
3. `OV/mobile/section-tile.tsx`: add prop `mark?: string`. Call `const reason = useId()` unconditionally beside `preview`; `aria-describedby={mark ? `${preview} ${reason}` : preview}` (the reason follows the preview: brief section 5, "the description is the sentence headline plus the mark's reason", and the order the tile prints them); after the preview span add `<span className="ov3-tile-mark"><NewMark /><span id={reason} hidden>{mark}</span></span>`. The tile keeps its existing `aria-label={title}` in this phase (phase 5 replaces it with `aria-labelledby` on the visible `.ov3-tile-title` and keeps this description order): the title is the visible label at the start of the button, and the New mark is a status whose word is in the description's reason. `mobile.css`: `.ov3-tile-mark { display: flex; margin-block-start: auto; padding-block-start: var(--space-2); }`. The mark sits at the tile's foot so the title row and the figure keep their places and neighbouring figures stay aligned.
4. `OV/page/overview-page.tsx`, in `PageContent`: `const view = useNewsView()`; `const markFor = (id: SectionId) => id === 'routes' && view.marks.routes ? markReason('routes', view.marks.routes, locale) : id === 'records' && view.marks.records ? markReason('records', 1, locale) : id === 'crossings' && view.marks.crossings ? markReason('crossings', view.marks.crossings, locale) : undefined`; pass `mark={markFor(id)}` to `SectionFrame` in `frame` and to `SectionTile` in the tiles map. No other chapter gets a mark.
5. Phase 1's entry row (`EntryRow` in `OV/hero/entry-list.tsx`): `EntryList` reads `useNewsView().visible` once (before its early returns) and passes `marked` to each past row whose `row.id` is among them. A marked row renders `<span className="sr-only">{' · '}</span><NewMark />` immediately after the `.ov3-entry-route` span inside `.ov3-entry-head`, and adds `aria-describedby={leadId}` (from `useNews()`) to the button (and to the dev `div`, which has the same content), so the reason is the lead sentence itself. The row has no `aria-label`; its name reads the word where the pill is printed: "Yesterday · Istanbul → Tbilisi · New · Tue, Dec 1 · …" (the space before the arrow is U+00A0). The sr-only separator keeps the name from running "TbilisiNew"; `.sr-only` is absolutely positioned, so it adds no flex item to the head. The Next row is never marked (upcoming flights are not counted).
6. Sheet (phone chapter sheet) and Rankings, Rhythm, Clock, Aircraft: unchanged.

### Copy

From P3.5: New / Новое (shown in capitals by CSS); the reasons; the marked row name.

### Tests

`OV/layout/section-frame.test.tsx` (new, jsdom; mock `useOverview` with `locale`):

1. With `mark="New route"`: the `region` named "Routes" has accessible description "New route" (`toHaveAccessibleDescription`); the header contains a `.ov3-new-mark` whose text is `New` (capitals by CSS; jsdom applies no `text-transform`); the `h2` text is still exactly "Routes" (the mark is not in the heading's name).
2. Without `mark`: no description, no `.ov3-new-mark`.

`OV/mobile/section-tile.test.tsx` (new):

3. With `mark="New route"` and a preview child "14 routes": the button's name is "Routes", its description is "14 routes New route" (preview, then reason). The test mocks `useOverview` with `locale` and renders `SectionTile` with a stub `drag` (`{ ref: () => {}, onPointerDown: () => {}, onClickCapture: () => {}, active: false }`), since `drag` is a required prop.
4. RU: the pill's text is «Новое».

`OV/page/overview-page.test.tsx` (extend; P3.4 fixture extended to pass the chapter gates: at least 5 counted flights, as the base journal plus earlier rows; `seen` as stated):

5. Script A at desktop (`viewport(false)`): Routes card has the mark with description "New route"; Records and Continents have none; no other card has `.ov3-new-mark`.
6. News with a new longest flight (P3.4 case 9 rows) → Records card described "New longest flight", Continents "New continent", Routes "New route".
7. Phone (`viewport(true)`): the Routes tile has the mark and its description ends with "New route".
8. Filters that hide the news (`{ period: { years: [2025] } }`) → no `.ov3-new-mark` anywhere.
9. A filter that keeps the new flight (`{ countries: ['GE'] }`) → the entry and Routes keep their marks.
10. Records mark only when the view shows that flight: `J` with row 5, plus the P3.4 case 9 rows 7 (`2026-10-01` IST→DOH) and 10 (`2026-12-01` DOH→AKL, the new longest), `seen: SEEN0`, so the news flights are 5 and 10; filter `{ countries: ['GE'] }` keeps 5 and hides 10 → Routes described "New route", no Records mark, no Continents mark (Oceania is reached only by 10). (A filter that hides every new flight would prove nothing here: it hides every mark.)
11. Entry row: the row for flight 5 has a name containing `Tbilisi · New ·` (the mark after the route, as printed) and a description equal to the lead sentence; the row for flight 4 has neither.
12. After the news day (`SEEN1`, `generatedAt` past `until`) → no marks anywhere.

Regression cases: 8 (hidden by filters), 10 (record not in scope), 12 (news over), 5 (only the three chapters).

Playwright: cases 7, 8 and 10 of "Playwright cases (written in the final pass)".

### Contract

`DESIGN.md`:

- In the paragraph that begins "Navigation stays available while private data streams in.", append: "A **New mark** is the word New / Новое, set in capitals by CSS (its text and accessible name stay New), in a flat `--accent-tint` pill with `--accent-on-tint` text and a transparent border that shows under forced colours; its reason ("New route") is in the accessible description. It is never colour alone and never a dot, stripe, glow or animation."
- In the paragraph that begins "Use semantic CSS variables from", replace "No glow on UI: controls, cards, text, badges, focus and status marks stay flat." with "No glow on UI: controls, cards, text, badges, New marks, focus and status marks stay flat."
- In the paragraph that begins "Overview delight moments are quiet text and marks, not animation:", replace "Overview delight moments are quiet text and marks, not animation: equator-lap ticks and a next-landmark line on Rhythm's Over time view." with "Overview delight moments are quiet text and marks, not animation: equator-lap ticks and a next-landmark line on Rhythm's Over time view, and on a news day the Since line, its New marks and the news-day route."
- In the "**Bento and sheets.**" paragraph, after "A tile's accessible name is its title and its visible preview ("14,535 km · Longest · DOH → AKL") is its description.", add: "On a news day the Routes (a new route), Records (a new longest flight) and Continents (a new continent) tiles carry a New mark at their foot, and its reason ends the description; no other chapter is marked."
- In the "**Desktop.**" paragraph, replace "with a 44px header (the H2 and the ⋯ button)" with "with a 44px header (the H2, a New mark after it on a news day for Routes, Records or Continents, and the ⋯ button)".
- In the "**Chart and data contract.**" paragraph, replace "Aggregate mode (more than 5,000 rows) carries null private IDs and hides Open flight." with "Aggregate mode (more than 5,000 rows) carries null private IDs and hides Open flight; it has no news, New marks or seen record."

### Acceptance

- "Every mark is text with a reason in the accessible description": tests 1, 3, 5 to 7, 11.
- Marks appear only on new flights shown in the entries and on Routes, Records, Continents (test 5), never when filters hide the news (test 8), and last as long as the news (test 12).
- Nothing is colour-only: each mark contains the word (tests 1, 4).

### Edge states

- No flights, one flight: no marks (no news; one flight has no firsts).
- About 5,000 flights: at most three entries can be marked; chapter marks are three booleans.
- Aggregate: none. Zero-result filter: no chapters, so no chapter marks; entries absent per phase 1.
- Ground scope: none.
- Dark theme: `--accent-tint` #4f3e3a with `--accent-on-tint` #e2a193 (both theme pairs are the Next pill's, already in use).
- Reduced motion: static.
- Russian: «Новое», shown as НОВОЕ by CSS (five capitals at 12px 600 with 0.06em tracking plus 16px padding: roughly 60 to 70px, not measured; Playwright case 10 checks the box); fits the 44px header beside «Континенты».
- 320px: tiles stack the mark at the foot; entries let the mark wrap with the route line (`.ov3-entry-head` wraps).
- 200% text: the card header is a fixed 44px; at 200% the pill (32px line, 4px padding, 2px border: 38px) still fits, the title row may wrap inside `.ov3-section-heading` only if the title itself is long, and nothing is truncated or clipped; tiles grow at the foot.

### Size and risk

M. Risk: phase 5 rewrites tile descriptions (sentence headlines inside the preview span, `redesign/phase-5.md` P5.7), which with this order reads sentence, then reason, as phase 5 and the brief expect. Phase 7 is not built (ruling R8); nothing here depends on it.

## P3.9 The news-day route on the globe

### Status

`OV/globe/maplibre-globe.tsx`:

- `export type MaplibreGlobeProps = { globe: GlobeData; all: GlobeData; … still: boolean; onReady: () => void; onError: () => void }`.
- The hovered-route weight, in the bus-driven `update()` effect: ``const width: ExpressionSpecification = [ 'case', ['==', ['get', 'key'], snapshot.hoverRoute ?? snapshot.focusRoute ?? ''], 3.5, routeWidth, ]`` applied to `layers[2]` and, through `casingWidth`, to `layers[6]`; that effect's dependencies are `[map, land, props.bus, props.active]`.
- The still glyph: `const highlightedRoute = selectedRoute ?? hoverRoute ?? focusRoute` and, when `props.reduced || props.replay.planes.length === 0`, one plane at `progress: 0.5` for the scoped route whose key equals it.
- `OV/globe/globe.tsx` `OwnedGlobe` passes props to `GlobeSurface` (`…, timeline={timeline}, still={!started}`), which forwards them to `MaplibreGlobe`.

### Data

`useNewsView().route` (the newest visible new flight's `routeKey`, `null` when there is no news, in Ground, or when filters hide every new flight) and `useNewsView().direction` (that flight's `[origin, destination]`, `null` exactly when `route` is). `GlobeData.routes` entries carry `a` and `b` in route-key order (`packages/shared/src/overview/globe.ts`, `a: key.split('-')[0]`), so the glyph needs `direction` to point the way the flight flew. It ignores the replay state: during Replay the replay planes replace the still glyph as they already replace the hovered one.

### Change

1. `OV/globe/maplibre-globe.tsx`:
   1. Add `newsRoute: string | null` to `MaplibreGlobeProps`.
   2. In `update()`, replace the width expression's test with `['in', ['get', 'key'], ['literal', [snapshot.hoverRoute ?? snapshot.focusRoute, latest.current.newsRoute].filter((key): key is string => !!key)]]` (same 3.5 and `routeWidth` branches), and add `props.newsRoute` to that effect's dependency list so the paint updates when the news route changes.
   3. `const highlightedRoute = selectedRoute ?? hoverRoute ?? focusRoute ?? props.newsRoute`: one still glyph at a time; hovering or focusing another route moves the glyph there and the news route keeps its weight.
   4. Add `newsDirection: readonly [string, string] | null` to `MaplibreGlobeProps`. In the first `planes` branch (`props.reduced || props.replay.planes.length === 0`), the plane for the route whose key is `props.newsRoute` uses `origin: props.newsDirection?.[0] ?? route.a`, `destination: props.newsDirection?.[1] ?? route.b`; every other route keeps `route.a` → `route.b`. The still glyph then points the way the newest visible new flight flew, before and after phase 4 (which swaps only the glyph's component to `ArcFlightPlane` and reuses this prop).
2. `OV/globe/globe.tsx`: in `OwnedGlobe`, `const { route: newsRoute, direction: newsDirection } = useNewsView()` and pass both (`newsRoute={newsRoute}`, `newsDirection={newsDirection}`) to `GlobeSurface` (which spreads its props to the renderer). `GlobeSurface`'s prop type is `Omit<MaplibreGlobeProps, 'onReady' | 'onError'>`, so both props are required there too. O1's `memo(OverviewGlobe)` in the page needs no new prop: the values come from the news context.
3. Nothing waits for MapLibre: the prop is a string computed before mount; the globe still loads after mount.
4. No camera code changes. The first centre is phase 1's; this phase moves nothing.

### Copy

None. The plane is not announced; the route weight is decorative and the news is in the lead.

### Tests

`OV/globe/maplibre-globe.test.tsx` (extend; `makeProps()` gains `newsRoute: null` and `newsDirection: null`, beside phase 1's `facing: null`):

1. "the news route has the hovered weight and the still glyph at rest": props with `globe.routes` containing `CDG-JFK`, `newsRoute: 'CDG-JFK'`, `newsDirection: ['CDG', 'JFK']`, `active: true` → one `plane` test id reading `2.55,49.01 → -73.78,40.64`; the last `setPaintProperty('globe-route-lines', 'line-width', …)` value contains `['literal', ['CDG-JFK']]` and the 3.5 branch.
1a. "the glyph points the way the flight flew": the same with `newsDirection: ['JFK', 'CDG']` → the plane reads `-73.78,40.64 → 2.55,49.01` (JFK's coordinates first). Regression for a glyph drawn in route-key order.
2. "focus moves the glyph and keeps the news weight": `props.bus.setFocusRoute('CDG-LHR')` → one plane, on CDG-LHR; the width literal contains both keys.
3. "no news route, nothing extra": `newsRoute: null` → zero planes at rest (the existing test 'keeps idle routes free of aircraft…' stays green).
4. "a news route outside the scoped routes draws no glyph": `newsRoute: 'XXX-YYY'` → zero planes.
5. Reduced motion: same as test 1 with `reduced: true`.

`OV/globe/globe.test.tsx` (extend): its `page()` helper renders `OverviewGlobe` inside `OverviewProvider` only; add a `seen` argument that, when given, wraps the children in `<NewsProvider seen={seen} live={false}>`. With the P3.4 fixture and `seen: SEEN0` the `MaplibreGlobe` mock (the file's existing `vi.mock('./maplibre-globe', …)`) receives `newsRoute: 'IST-TBS'` and `newsDirection: ['IST', 'TBS']` (row 5 flew IST→TBS); with `{ period: { years: [2025] } }` it receives `null` for both; in Ground scope `null`; without a `NewsProvider` (the existing tests) `null`.

Playwright: case 6 of "Playwright cases (written in the final pass)".

### Contract

`DESIGN.md`, globe paragraph (begins "Card corners hold Fullscreen, replay transport and legend;"):

- Replace "Every visit opens on a still map with every route at full strength and no planes;" with "Every visit opens on a still map with every route at full strength and no moving planes;".
- Replace "When replay has no active planes, only the selected, hovered or keyboard-focused route has a static mid-arc plane glyph; the other routes retain their arcs and airport dots." with "When replay has no active planes, only the selected, hovered or keyboard-focused route has a static mid-arc plane glyph; on a news day the newest new flight's route keeps the hovered-route weight and takes the glyph while no other route is highlighted. The other routes retain their arcs and airport dots."

`docs/adr/0013-overview-journal-and-maps-client-decisions.md`, "### Globe and MapLibre", under the `MaplibreGlobe` bullet's list add:

> - `newsRoute` is the newest new flight the current filters show; it takes the hovered-route weight and the still glyph only while nothing else is highlighted, so a hover never shows two glyphs, and the glyph points the way that flight flew (`newsDirection`). Replay planes replace it as they replace the hovered glyph. It never moves the camera.

### Acceptance

- On a news day the newest visible new flight's route is drawn at 3.5 px with a still mid-arc glyph pointing from its origin to its destination (tests 1, 1a, 5); no line dims and the camera does not move (no camera code changed; existing camera tests stay green).
- Filters that hide the news remove it (globe test).

### Edge states

- No flights / one flight: no news, nothing. Aggregate, Ground: `null`. Zero-result filter: hidden → `null`.
- Globe unavailable: nothing to draw; the lead and marks still show.
- Dark theme: the existing route ink and casing tokens. Reduced motion: still glyph only (test 5).
- Russian, 320px, 200% text: no text on the map.

### Size and risk

S. Risk: phase 4 adds the arc on the same route; it must start from this still state and end on it.

## P3.10 Contract documents

### Status

`DESIGN.md`, `GLOSSARY.md`, `docs/adr/0009-server-code-decisions.md`, `docs/adr/0013-overview-journal-and-maps-client-decisions.md` describe none of this. Other phases and the repairs' contract agent edit the same files; every edit here is anchored by quoted text, not line number.

### Data

None.

### Change

1. Apply the `DESIGN.md` edits listed under P3.7, P3.8 and P3.9.
2. Apply the ADR 0009 edit under P3.3 and the ADR 0013 bullets under P3.4, P3.6 and P3.9.
3. `GLOSSARY.md`, "## Overview vocabulary", after phase 1's Entries and Lead entries (or after "### Bento" if they are not there yet), add:

> ### Seen record
>
> The account's note of which counted flights the owner has been shown on
> Overview: the newest date seen with the flight ids on it (`through`), the
> previous one (`from`) and the end of the current news day (`until`). It keys
> on dates and ids, never on a flight's state. Kept in the Overview preferences;
> not a device setting.
>
> ### New by air
>
> A country that a new counted flight touches and no earlier counted flight
> touched, counting a flight's unsuppressed endpoints (`rowCountries`). Unlike
> Next's "a new country", it ignores the passport, so a country already
> stamped or visited by ground can still be new by air. It is a fact about
> flights only: it says nothing about stamps, ground visits or owner
> confirmation. _Avoid_: "new country" or "first time in" in news copy.

### Copy

None.

### Tests

Prose only: check every quoted sentence still exists before replacing it (`grep -nF` on each), and that links resolve.

### Contract

This item is the contract.

### Acceptance

Every "replace" anchor matched exactly once; GLOSSARY has "New by air" (brief: "`GLOSSARY.md`: New by air").

### Edge states

Not applicable.

### Size and risk

S. Risk: phases 1, 2, 4, 5 and the repairs' contract pass edit the same paragraphs; apply after them and re-anchor on their text.

## P3.11 Fixture and browser checks

### Status

`apps/next/src/app/dev/overview/page.tsx` picks a fixture (`empty`, `n1`, `aggregate`, default `board`) and builds `const prefs = structuredClone(DEFAULT_PREFS)` with `if (fixture === 'zero') prefs.filter = { period: { years: [2016] }, airlines: ['QR'] }`. `board.json` has `generatedAt: '2026-10-07T09:00:00Z'` and its newest counted rows 67 (`2026-07-08`, TBS→IST), 68 (`2026-07-23`, TBS→IST), 69 (`2026-09-24`, TBS→IST, awaiting). `/dev/overview` never writes (ownerKey `dev`, `live={false}`).

### Data

`board.json` as above.

### Change

1. `apps/next/src/app/dev/overview/page.tsx`: add `if (fixture === 'news') prefs.seen = { through: { date: '2026-07-23', ids: [68] }, from: null, until: null }` beside the `zero` line (payload stays `board.json`). It renders "Since September 24: 1 flight, 1,324 km." (row 69, 13 days before `generatedAt` `2026-10-07T09:00:00Z`; IST ↔ TBS, Georgia and Turkey are already in earlier rows, so there is no fact and no chapter mark; the entry for flight 69 is marked and the globe draws IST-TBS at the news weight with the glyph pointing TBS → IST, `newsDirection` `['TBS', 'IST']`). Facts re-checked on `board.json`: 71 rows, 69 counted; 69 is the only counted row in the window (2026-09-24 to 2026-10-07), weight 1, 1,324 km; 67 and 68 fly the same route. Phase 4 adds `fixture === 'news-seen'` and phase 6 the `board` parameter beside this line; keep the `notFound()` gate. The dev route renders `ownerKey="dev"` and `live={false}` (`dev-overview.tsx`), so it never writes. Chapter marks are not visible on this fixture; Playwright case 7 covers them on a real account.

### Copy

None new.

### Tests

No unit test (one added line in a dev-only page). Browser checks: see "Playwright cases (written in the final pass)" at the end of this spec, which holds every Playwright case of this phase (ruling R9); case 11 covers this fixture, in `apps/next/tests/prototype/overview-news.proto.ts` under the dev-server config `apps/next/tests/prototype/dev.config.ts` (the fixture route is `notFound()` in the production preview the default suite runs).

### Contract

None.

### Acceptance

The dev fixture renders the news without writing (Playwright case 11, `prototype/overview-news.proto.ts`).

### Edge states

Covered by the Playwright cases.

### Size and risk

S.

## Shared files

| File | Also edited by | Order that avoids rework |
| --- | --- | --- |
| `OV/page/overview-page.tsx` | wave 2 (q-hero-page: S2, S6, S11, T9 items, now listed in `impl/requests-wave3.md`), O1 step 3 (memo wrappers, `useOverviewLayout`), phase 1 (journal page), phase 2 (ending), phase 4 (arc trigger) | Order O1 → 1 → 2 → 3 → 5 → 8 (`interfaces.md`). Phase 3 adds the `NewsProvider` wrap, `seenWriter` prop, `markFor` (passed as `mark` to `SectionFrame` and `SectionTile`) and the `useNewsLeadText` / `leadKey` announcement; no `NewsLead` in this file (it lives inside `JournalPage`). Phase 4 builds on `useNewsView().route`, `useNewsView().direction` and `useNews().loaded`; all are context reads, so O1's `memo(OverviewGlobe)` needs no new prop. Phase 6 copies `PageContent` with these additions. |
| `OV/layout/section-frame.tsx`, `OV/layout/layout.css` | phase 5 (narrator slot moves into `ChapterCard`; phase 5 edits the body and foot, phase 3 the header) | After the repairs (p-layout is done); before phase 5. Phase 7 is not built (ruling R8). |
| `OV/mobile/section-tile.tsx`, `OV/mobile/mobile.css` | phase 5 (the sentence headline goes inside the preview span) | Phase 3 first; `aria-describedby` stays `${preview} ${reason}`, so the description reads sentence, then reason, as phase 5 and the brief expect. |
| Phase 1's `journal-page.tsx` (`JournalPage`), `entry-list.tsx` (`EntryList`, `EntryRow`) | phase 1 (creates them), phase 8 (year line in the lead) | After phase 1. Phase 3 adds `<NewsLead clear={full} />` to `JournalPage` before the context line in both states, widens its `!full` condition with `news !== null`, and adds the mark (`<span className="sr-only">{' · '}</span><NewMark />` after the route) and `aria-describedby={leadId}` to marked rows; phase 8 puts its year line in the context paragraph after `NewsLead`. Phase 3 does not edit `OV/hero/entries.ts` (reads `places`, `directionText` only). |
| `packages/shared/src/overview/next.ts`, `apps/next/src/lib/format.ts`, `OV/labels.ts` | phase 1 (adds `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo`; `formatDayMonth`; `cityNames`) | Read only here. |
| `OV/news/*` (new) | phase 4 (reads `useNews().loaded`, `useNews().news`, `useNewsView().route` / `.direction`; edits nothing here), phase 6 (`BoardOverview` wraps `NewsProvider` with `live={false}`) | Phase 3 creates them, including `useNews().loaded`, `useNewsView().direction` and the test "loaded keeps the record the page was loaded with after a successful write". |
| `OV/globe/maplibre-globe.tsx`, `maplibre-globe.test.tsx`, `OV/globe/globe.tsx`, `globe.test.tsx` | phase 1 (`facing`, `routeMiddle`), phase 4 (arc: `emphasis` expression, `ArcFlightPlane`, `arc` prop; it updates this phase's two "3.5 branch" assertions), phase 9 (replay fills); O1 step 3 memoises `OverviewGlobe` in the page | Order 1 → 3 → 4. Phase 3 adds `newsRoute`, `newsDirection`, the `['in', …]` width test and the news glyph drawn from `newsDirection`; `makeProps()` gains `newsRoute: null`, `newsDirection: null`. |
| `packages/shared/src/overview/prefs.ts` | none known | Any time. |
| `functions/api/me/overview/prefs.ts`, `functions/test/overview-prefs.test.ts` | none known | Any time. |
| `packages/shared/src/overview/continents.ts` | none known (adds `export` only) | Any time. |
| `apps/next/api-routes.generated.ts` | any change that adds an API route | Regenerate with `node scripts/build-next.mjs --inventory-only` after rebasing; never hand-edit. |
| `apps/next/src/app/dev/overview/page.tsx` | phase 4 (`fixture === 'news-seen'`), phase 6 (`board` param, `DevShell`) | Order 3 → 4 → 6; one added line here, and the later phases keep it. |
| `OV/store/overview-context.test.tsx` | O1 (reworks the file) | After O1; add the one `not.toHaveProperty('seen')` assertion. |
| `DESIGN.md`, `GLOSSARY.md`, ADR 0009, ADR 0013 | the repairs' contract pass, phases 1, 2, 4, 5, 8, 6 (ADR 0013 only); phase 7 is not built (ruling R8) | Order contract pass → 1 → 2 → 3 → 4 → 5 → 8. After phases 1 and 2's contract edits; anchors are quoted text. Phase 4 later replaces only "quiet text and marks, not animation:" in the delight paragraph and keeps this phase's appended clause; phase 5 keeps this phase's tile sentence. |
| `OV/copy.ts` | wave 2 | Not edited by this phase (strings live in `OV/news/news-copy.ts`). |

## Decisions taken

1. **Endpoint.** The brief says "its own small compare-and-swap call" and names no route. Taken: `PUT /api/me/overview/seen` in a new file, body `{ expected, seen }`, because the prefs file's PUT semantics (whole-object replace with carried consent) differ, and a separate route keeps the saver and the record from sharing a validation path.
2. **The prefs PUT ignores a body `seen` (brief: carried "when the client omits it").** The code's Playwright tests round-trip GET bodies into PUTs, and any client value could move the record back. Taken: the PUT validates a body `seen` and always keeps the stored one. Stricter than the brief, never less safe.
3. **The 8,192-character limit and the record (changed in verification).** Was: "the limit excludes the record", writing the record on top of an 8,192-character body. False against the code: the column itself has `CHECK (… length(overview_prefs) <= 8192)` (`db/migrations/0008_flight_metrics.sql`), so that write fails in D1 and the handler answers 500, and the brief forbids a migration. Now: a body's own `seen` never counts toward the owner's 8,192 characters; the stored record is carried whenever the whole blob fits; when the owner's preferences leave no room, the prefs PUT drops the record (the next visit writes a baseline, so news is missed once and never invented) and the seen endpoint refuses a record that would not fit. This departs from the brief's "never erases" only in a state no personal filter reaches (8,192 characters is hundreds of facet values); refusing the owner's save there instead was rejected because it would show "Settings were not saved" for a choice the owner made.
4. **`updated_at` is not touched by the record write.** `profiles.updated_at` is in the profile DTO (`functions/api/_lib/profiles.ts`) and ADR 0009 keeps it out of public stats because it "would reveal when the member was last active"; a visit is not an edit.
5. **Who computes the record.** The brief says "The server can decide all of this." The server cannot know the owner's local end of day, so the browser computes the next record (`nextSeen`) and the server validates its shape, monotonic `through`, `until` between now and 72 hours ahead, the blob's size and the compare-and-set. Rendering the news is decided entirely from the stored record and the payload, so it is in the server HTML as the brief requires.
6. **`through` stores at most 64 ids.** The brief gives no bound; the blob is stored JSON. Over 64 counted flights on one date the write is skipped (news repeats, never lies). Not reachable in a personal journal; aggregate journals have no record.
7. **`from` and `until` are set together.** The schema requires both null or both set; `from` may be the empty mark (`date: null`), which is what an empty baseline produces.
8. **Future-dated counted rows** (a logged flight dated after today) are excluded from news and from `through`. The brief's window ends today.
9. **Every failure halts writing for the page.** The brief: "A failed seen write shows nothing; the news repeats on the next load." Taken: no retry, no notice, including 409, which means another device or tab already wrote.
10. **Visible tab.** The news-day write waits for `document.visibilityState === 'visible'`; the baseline write does not need it (it shows nothing).
11. **Ground scope** shows no news and writes no news day (nothing is shown), but still writes a baseline when there is no record.
12. **Zero-result filter** shows the lead with the outside sentence and no second Clear filters button (the zero state has one). The brief's states table is silent about the lead there; the brief's rule "the lead still reports them" applies. Changed by the settlement (`interfaces.md`, conflict 11): the lead renders inside `JournalPage full={false}` above the zero card, not as a third child of the figures region, whose 2176px grid rule handles at most two.
13. **Route notation in the lead: "IST ↔ TBS", not the brief's "IST–TBS".** The C8 repair unified undirected pairs on `routeArrow` ("DOH ↔ TBS", also the globe popover). The code wins. Directed pairs (the longest flight) keep "→".
14. **Codes in the lead are plain text, not mono.** The brief's "IATA codes in mono" is a rule for route lines in entries; the lead is one paragraph in one face.
15. **Plural fact labels** ("New continents", "New routes" as reasons, "New continents:" in the lead) are drafted; the brief gives singular forms only for continents and the reasons.
16. **RU "Со 2 ноября:".** The brief gives "С 24 ноября:"; the existing `S.sinceSecond` («со {date}») shows the code base already uses «со» before the 2nd.
17. **Entry mark position and reason.** The brief places a "New" mark on the entry but not where. Taken: after the route text, so it is not read as a second day pill beside YESTERDAY; its accessible description is the lead sentence (no extra string; the sentence is the reason). Changed in verification: the word "New" goes into the row's name where the pill is printed, after the route, not after "Open flight" as the brief's row-name example has it, so the name follows the visible order (ruling R2). Settled (`interfaces.md`, conflict 6): the row has no `aria-label` at all; an sr-only " · " before the mark makes the name read "Yesterday · Istanbul → Tbilisi · New · Tue, Dec 1 · …".
18. **Tile mark at the tile's foot.** The tiles are about 173px wide at 390px; "Continents" at 22px plus a pill and the chevron does not fit one line, and wrapping the title row would push one tile's figure below its neighbour's. The foot keeps figures aligned.
19. **Mark visibility follows the filters.** Marks show only for what the current view shows: entries for visible new flights; Routes when a visible new flight has a new route; Records only when the scoped Records chapter's longest is the new record flight; Continents when a visible new flight reaches a new continent.
20. **One news route on the globe**: the newest new flight the filters show. One still glyph at a time: a hover or focus takes the glyph, the news route keeps its weight. Replay planes replace it. Settled (`interfaces.md`, conflict 8): the glyph points the way that flight flew (`newsDirection`), from this phase on, so the still state is the same before and after phase 4.
21. **The mark is set in capitals by CSS** (`text-transform: uppercase`), as phase 1's pills; the DOM keeps "New" / «Новое» for the row's name (ruling R2).
22. **`computeNews` lives in `packages/shared`, the cache in the client.** The cache must not be inside the pure function, so a test can count passes.
23. **Firsts use every other counted flight as "earlier".** Every non-new counted flight dated up to today is ordered before every new flight (new flights are the latest in the window after the boundary), so "other" equals "earlier" except for counted rows dated in the future, which are excluded from both.
24. **Airports ignore suppression bits; countries and continents keep them** (`rowCountries`, `rowContinents`). Countries use the endpoint rule Next's "a new country" uses, but not its passport: `nextFlights` also counts `payload.passport.countryCodes` as visited, and "New by air" deliberately does not (GLOSSARY entry, P3.10).
25. **Announcement.** News that arrives by a later refresh is announced as the news sentence alone (without the outside sentence), once, through the existing page status region. Changed in verification: the announcement is keyed on the set of new flights, not on the text of the current view, so a Ground round trip, a filter change, a locale switch or the page's own write never repeats it, and nothing is said in Ground scope.
26. **Phase 1 names (changed by the settlement).** Phase 1 exports `places`, `cityNames`, `directionText`, `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo`; phase 3 adds none of them.
27. **Write attempts are deferred one task (added in verification).** `isCurrent()` turns true only in `OverviewProvider`'s own mount effect, which React runs after the effects of its children; a synchronous attempt from `NewsProvider`'s mount effect would never write the baseline.
28. **Consumers without a provider get an empty view (added in verification).** `useNews`, `useNewsView` and `useNewsLeadText` return inert values outside a `NewsProvider` rather than throwing, so the existing globe tests and phase 1's entry tests need no wrapper.
29. **`useNews().loaded` (added in verification).** Phase 4 needs the record as loaded, before this visit's write; exposing the `seen` prop through the context costs one field and keeps O1's memoised globe prop-free.
30. **Clear filters in the lead moves focus to the lead (added in verification).** The button disappears when pressed; without a target focus falls to `body`.
31. **English dates in the lead follow the app's order (ruling R1).** "Since November 24:", built with locale `'en'`, never `'en-GB'`; the brief's "Since 24 November:" was a draft. Russian is unchanged. The RU outside sentence became «Новый перелёт не попадает в выборку.» to match phase 1's filter line («В выборке …»).
32. **The tile's reason follows its preview (changed in verification).** Was: reason first. The brief's states table says "the description is the sentence headline plus the mark's reason", phase 5 builds its sentence inside the preview, and the mark is printed after the preview.
33. **Write attempts read the latest state through a ref (added in the settlement pass).** The deferred timer calls `box.current.attempt`, refreshed by the `[attempt]` effect, so a write never sends an `expected` captured by an earlier render; the runtime box is a `useRef`, because `react/immutability` (an error in `apps/next/.oxlintrc.json`) flags writes to a `useState` box and an unneeded suppression comment fails `--deny-warnings`.
34. **The lead's Clear filters animates only its press (ruling R6).** `.ov3-news-lead + .ui-button` sets `transition-property: transform` and `align-self: start`.

## Not in this phase

- The plane that flies the new route, its timing, its guards and its `sessionStorage` once-per-flight set: phase 4.
- The globe's first centre facing the newest flight: phase 1.
- Entries, pills, the "Did you arrive?" question, the filter line, the lead slot's styling: phase 1.
- The ending and the Passport door: phase 2.
- Sentence headlines and tile descriptions as sentences: phase 5 (its sentence leads the description and the mark's reason ends it; decision 32).
- The shelf and spreads above 700px; marks on shelf tiles: phase 7 (not being built now).
- Year arrows and the year line in the lead: phase 8.
- "New" marks for a changed leader (airline, month, maker); any stamp wording ("first time in Georgia", "waiting for a stamp"); a device-only seen marker; a resting lead sentence when there is no news; new narrator lines for arrivals: cut by the brief (section 6.2).
- A D1 migration, a new column, or any change to `readOverviewData` or the payload: none needed.
- A Russian city-name catalogue: brief risk 2.
- Confirming flights from Overview: the question links to the Journal (phase 1).

## Playwright cases (written in the final pass)

Written by the final-pass agent, never by the phase implementer (ruling R9), in two files: cases 1 to 10 and 12 in `apps/next/tests/overview-news.test.ts` (new; default suite, production preview after `pnpm next:build`, signed in), and case 11 in `apps/next/tests/prototype/overview-news.proto.ts` (new) under the one dev-server config `apps/next/tests/prototype/dev.config.ts` (`next dev` on `http://localhost:<port>`, `testDir` `apps/next/tests/prototype`, `testMatch '**/*.proto.ts'`, written in the final pass; `interfaces.md` "dev Playwright config"), because `/dev/overview` is `notFound()` in a production build. Captures from any case stay under `<scratch>/proto/` (ruling R3; `interfaces.md` conflict 20 commits only phase 6's and phase 8's); a sign-off note, if any, carries numbers and file names only. Each signed-in case uses a fresh account built as `apps/next/tests/capture.test.ts` builds one, with `fixtureHeaders` from `apps/next/tests/helpers.ts` for sign-in. Unless stated, viewport 1440×900, EN, light theme. Dates come from the server's UTC day: read `generatedAt` from a first `GET /api/me/overview/data` and derive "yesterday" from it, not from the test machine's clock. A flight posted with a past date is created `logged` (`lifecycleForCreate` in `functions/api/_services/lifecycle.ts`), so no lifecycle run is needed.

1. **Baseline, then news, in the server HTML.** Add a flight `2025-05-10` BOS→JFK through `POST /api/flights`. Open `/overview`: no element matching `/^(Today|Since) /`. Poll `GET /api/me/overview/prefs` until `seen.through.date === '2025-05-10'`. Add a flight dated UTC yesterday JFK→LHR. `page.request.get('/overview')` HTML contains `Since <weekday>: 1 flight,` and `New by air: United Kingdom.`. Open `/overview`: the first paragraph of the journal page has that text; `GET` prefs shows `seen.from.date === '2025-05-10'` and `seen.until` set.
2. **No hydration change.** Collect the lead's `textContent` from the HTML response and from the hydrated page after `networkidle`; equal; no console error containing "Hydration".
3. **Any device, all day.** A second browser context signed in as the same user opens `/overview`: same lead; reload in the first context: same lead.
4. **Saver keeps the record.** After case 1, add a filter chip; wait for the PUT to `/api/me/overview/prefs`; `GET` prefs: `seen` deep-equals the value before.
5. **A failed write shows nothing.** New account with a news day pending (case 1's setup up to the second flight); `page.route('**/api/me/overview/seen', (route) => route.fulfill({ status: 500, body: '{}' }))`; open `/overview`: lead shown, no `role="alert"`, no text "Settings were not saved"; unroute and reload: lead shown again and the record is written.
6. **Globe.** At 1440×900, wait for `data-webgl-ready="true"`; no camera move after ready (centre unchanged over 1 s); a screenshot of the canvas differs from the same page with `{ period: { years: [2025] } }` applied only along the news route (visual check; no pixel assertion required).
7. **Marks.** Seed five earlier flights BOS→JFK dated in 2025 (enough for the Routes, Records and Continents gates; check `SECTION_GATES` in `packages/shared/src/overview/goals.ts` and add flights if one is higher), open `/overview` once for the baseline, then add JFK→LHR dated yesterday. At 1440×900 the Routes card header shows a `.ov3-new-mark` whose text is "New" and whose computed `text-transform` is `uppercase`, and the region's accessible description is "New route"; Records is described "New longest flight" and Continents "New continent" (JFK→LHR is the longest flight and the first to reach Europe); Rankings, Rhythm, Clock and Aircraft have no mark. At 390×844 the Routes tile's foot shows a `.ov3-new-mark` whose text is "New" and whose computed `text-transform` is `uppercase`, and its button description ends "New route". The entry row for yesterday's flight is a button with no `aria-label` whose accessible name has " · New · " directly after its route text (for example "Yesterday · New York → London · New · …") and whose description is the lead sentence.
8. **Hidden by filters.** Apply a year that excludes yesterday: the lead ends "The new flight is outside these filters.", a "Clear filters" button follows with computed `transition-property` `transform`, no `.ov3-new-mark` anywhere, and the globe's news route is at normal weight. Press it with the keyboard (Enter): marks return and focus is on the lead paragraph.
9. **Russian.** `locale=ru`: the lead starts with one of the seven «С…/Со…» weekday prefixes and contains «Впервые по воздуху: Великобритания.»; with the year filter of case 8 it ends «Новый перелёт не попадает в выборку.».
10. **Narrow and large text.** At 320×640 and with the root font size at 200%, EN and RU: the lead's `scrollWidth <= clientWidth`, no `text-overflow: ellipsis` on it, the pill's bounding box inside its tile and inside its card header (1440×900 at 200% for the card).
11. **Fixture route.** `/dev/overview?fixture=news` at 1440×900 and 390×844, light and dark, EN and RU: the lead reads "Since September 24: 1 flight, 1,324 km." (RU «С 24 сентября: 1 перелёт, 1 324 км.», matched with `\s` for the no-break spaces); no request to `/api/me/overview/seen` is made; the entry for flight 69 has a `.ov3-new-mark` after its route; the globe receives the news route IST-TBS (the WebGL check is optional under `next dev`). File: `apps/next/tests/prototype/overview-news.proto.ts`, run by `apps/next/tests/prototype/dev.config.ts` (not the default suite, where the route is `notFound()`); no sign-in, the dev route renders `ownerKey="dev"`. Captures for the owner's review stay under `<scratch>/proto/` and are not committed (ruling R3 as settled in `interfaces.md` conflict 20: only phase 6's and phase 8's captures are committed); the sign-off note carries file names only.
12. **Method and route table.** `GET /api/me/overview/seen` with a session answers 405 `METHOD_NOT_ALLOWED` with `Allow: PUT` (dispatched by `apps/next/worker.ts`); `pnpm --filter @kuuki/next typecheck:worker` and `pnpm next:smoke` pass after the build.

## Verification

Date: 2026-12-02. Checked against the working tree at base `f9c7bd31`, the brief (`.scratch/overview-opens-at-today/spec.md`), CODING_STANDARDS.md, DESIGN.md (searched for exact phrases only), GLOSSARY.md, ADR 0009, the phase 1 spec and the synthetic fixtures (board, aggregate, zero, empty, n1). Nothing in the repository was changed or run.

Claims tested: 121.

### Corrections

- Depends on 1 to 4: phase 1 exports `places(row, refs, locale)`, `JournalPage({full})`, `EntryRow` with `aria-label={view.name}` and `newestFirst`; there is no `cityLine` and no ascending comparator. The items now use those names, and `compareEntries` lives in `seen.ts`, with phase 1's `newestFirst` pointed at it (P3.1 change 4).
- Wave 2 bullet: the requests it named are built; it now points at the requests for wave 3.
- P3.1 status: `parsePrefs` parses the filter key by key and the layout through `normalizeLayout`, not as one schema. The column also has a D1 `CHECK` limiting `overview_prefs` to valid JSON of at most 8,192 characters (migration 0008), which the spec had missed.
- P3.2: the prefs PUT's size check now measures the body without `seen`, picks fields explicitly (an unused destructure fails `no-unused-vars` in `functions`), and keeps the stored record only when the whole blob still fits 8,192 characters; otherwise it drops it. New tests: a round-trip measure, a drop when there is no room, and a write in the middle of a save through the bound `.first()`, because `instrumentDb` only hooks batches. The test helper `mount()` takes prefs. Rollback and stale-client states were added.
- P3.3: `readJson` uses `maxBytes: 8192` (was 4096); `until` must be strictly in the future and at most 72 hours ahead; a blob that would not fit returns 400 `INVALID_SEEN` (new test 6a); the 403 messages match `requireCsrf`; the inventory test was removed because `scripts/verify-cloudflare.sh` already checks the route inventory and CODING_STANDARDS discourages inventory tests; test 12 stores `'[]'` because the `CHECK` rejects `'{'`; the migrations path is `db/migrations`; the smoke and worker typecheck runs moved to the final pass; the ADR 0009 text and a privacy note (the public overview reads only `publicSections`) were added; the Ground state was fixed.
- P3.4: `nextSeen` uses a private `newFlights` helper instead of `computeNews`. Cases 15, 17 and 18 had fixtures that could not produce their stated results and were rebuilt. "Measured" was softened, because nothing was measured.
- P3.5: copy stays in inline `{en, ru}` pairs, justified by DESIGN.md and the other Overview modules (R5). The English date is "Since November 24", built with locale `'en'` through `formatToParts` (R1). Places come from `places`, including the airport pair. The Russian outside sentence was changed (see decision 31). "New" goes after the route in the row name (R2). The tests write no-break spaces as escapes (R4).
- P3.6: `useNews` returns `{news, loaded, leadId, markShown}` and gives inert defaults without a provider. Each write attempt waits for `setTimeout(0)`, because child effects run before `OverviewProvider` sets its lifetime. The timer is cleared on unmount. `useNewsLeadText()` returns `{key, text}` keyed on the date and flight ids, and stays silent in Ground scope. The tests use fake timers.
- P3.7: the lead is `<p className="ov3-journal-lead ov-news-lead" tabIndex={-1}>`, rendered only for the full page before phase 1's filter line, with focus returning to it after Clear filters; `<NewsLead clear={false}/>` goes before `ZeroResult`.
- P3.8: the tile's `aria-describedby` lists the preview, then the reason; the entry name puts "New" after the route; the tests stub the drag prop; the DESIGN.md sentence says the reason ends the description; the Russian pill width is marked as not measured; there is no dependency on phase 7 (R8).
- P3.9: the globe test's `page()` helper wraps a `NewsProvider`.
- P3.10: the GLOSSARY "New by air" entry was corrected: Next's `newCountry` also counts the passport country.
- P3.11: the dev fixture text is "Since September 24: 1 flight, 1,324 km." (from board.json: `generatedAt` 2026-10-07, row 69 awaiting on 2026-09-24, 1,324 km).
- Playwright: every case moved into the final section (R9). Case 7 seeds BOS→JFK explicitly, case 11 names where captures may be committed (R3), and case 12 covers the 405 and the worker checks.
- The summary, the Shared files table and "Not in this phase" were brought in line with the items above.

### Decisions changed

- 3: the seen record is dropped, not kept, when it would push the prefs blob past the 8,192-character check.
- 4 and 5: amended for the size check and the `until` bound.
- 17: "New" moves after the route in the accessible name, so the name still starts with the visible text (R2).
- 24: amended for the deferred write.
- 25: announcements are keyed on the date and the flight ids, not on the sentence text.
- 26: uses phase 1's real names.
- 27 to 32 are new: a deferred write attempt, inert defaults without a provider, the `loaded` flag, focus after Clear filters, English dates and the Russian wording (R1), and the tile's reason after its preview.

### Still open

- The brief says the seen record is never erased, but the D1 `CHECK` caps the prefs blob at 8,192 characters. This spec drops the record in the prefs PUT and refuses it in the seen endpoint when it does not fit; the owner may prefer a dedicated column, which would need a migration and is outside this phase (R7).
- The Russian pill's width at 200% text size has not been measured; Playwright case 10 checks it.
- Phase 5 must keep its sentence first in the tile description and the mark's reason last.

### Settlement pass (2026-12-03)

Brought into agreement with `redesign/interfaces.md` ("Edits per phase", phase-3.md items 1 to 19) and re-tested against the working tree (read only; nothing in the repository was changed, built or run). Where the Corrections above name `compareEntries` in `seen.ts`, `aria-label={view.name}`, `ov-` classes or `<NewsLead clear={false} />` before `ZeroResult`, this pass supersedes them.

Applied from the settlement:

- Build notes added at the top: prerequisites by canonical name, what to do when one is missing, the O1 items (P3.2, P3.6, P3.7, P3.8), the unit test commands, "Playwright cases are written in the final pass".
- Depends on 1 to 5: lead slot contract (`<NewsLead clear={full} />` first, then the context line); rows without `aria-label`; `compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo` from `packages/shared/src/overview/next.ts`; `cityNames`, `places`, `directionText`, `formatDayMonth` from phase 1. O1 is a prerequisite, not optional.
- P3.1: `compareEntries`, its rule and its test removed from `seen.ts`; Change 4 (the `newestFirst` swap) void.
- P3.4: imports from `./next`; `newsToday` deleted; `today = journalToday(payload)`; `inWindow` and the `daysAgo` field use phase 1's `daysAgo` and `WINDOW_DAYS`.
- P3.5: `formatDayMonth` for "Since November 24"; longest via `directionText(places(…))` (`Doha\u00a0→ Auckland`, `DOH\u00a0→ AKL`); airports via `cityNames`; copy table rows for the mark ("New", capitals by CSS) and the marked row name ("Yesterday · Istanbul → Tbilisi · New · Tue, Dec 1 · …").
- P3.6: `useNewsView().direction`; `useNewsLeadText()` default `{ key: '', text: '' }`; inert defaults, never throw; test 12 (moved from phase 4) and test 13.
- P3.7: `NewsLead` inside `JournalPage` in both states, `!full` widened with `news !== null`, nothing in `overview-page.tsx`; `.ov3-news-lead`; Clear filters `transition-property: transform`; tests 1, 4 and new 4a.
- P3.8: `.ov3-new-mark` with DOM text `t(NEW_MARK, locale)` and `text-transform: uppercase`; marked row `<span className="sr-only">{' · '}</span><NewMark />` after `.ov3-entry-route`, `aria-describedby={leadId}`, no `aria-label`; tests 1, 2, 4, 5, 8, 11 and Playwright case 7 assert "New" / «Новое» and computed uppercase; DESIGN.md sentence and decisions 21, 26 rewritten.
- P3.9: `newsDirection` prop; the still glyph uses it; `globe.tsx` passes `route` and `direction`; tests 1, 1a and the globe-test `newsDirection` expectations; ADR text mentions the direction.
- P3.11 and case 11: `apps/next/tests/prototype/overview-news.proto.ts` under `apps/next/tests/prototype/dev.config.ts`; captures stay in the scratchpad `proto/` folder.
- Shared files: `overview-page.tsx` row without `NewsLead`; the phase 1 row adds `NewsLead` to `JournalPage` and the mark to rows; new rows for `next.ts` / `format.ts` / `labels.ts` (read only) and `OV/news/*`; phase 7 dropped from the docs row (ruling R8).

Re-tested (claims whose failure costs most at build time):

1. `seen.ts` needs `calendarDay`: false. No function in it uses it, and `no-unused-vars` is an error in `.oxlintrc.json` (`pnpm lint:server` covers `packages`). Fixed: `seen.ts` imports only `type OverviewRow`; the note records the difference from `interfaces.md`'s shared-files row.
2. `news.ts` can write `daysAgo = daysAgo(today, since)` and `daysAgo(…) < WINDOW_DAYS`: false as written. `const daysAgo = daysAgo(…)` reads the binding before initialisation, and `daysAgo` returns `number | null` (`null < 14` is `true`, and a strict-mode type error). Fixed: a local `ago`, an explicit null check.
3. `news.ts` imports cover `nextSeen`: false. Rule 6 calls `endOfLocalDay`, which was missing from the `./seen` import. Fixed.
4. The deferred write uses the current record: false as specified. `markShown` was a "stable" callback calling a `schedule` that closed over the first render's `attempt`, so a lead remounted after a Ground round trip would write with a stale `expected`, get 409 and halt. Fixed: the timer calls `box.current.attempt`, refreshed by the `[attempt]` effect; test 14 added. The runtime box is a `useRef`: `react/immutability` is an error in `apps/next/.oxlintrc.json` and `reportUnusedDisableDirectives` warns under `--deny-warnings`, so a `useState` box would need exactly-placed suppressions. `box.current.controller` is now assigned, so the unmount abort has something to abort; the visibility listener is held in the box and removed on unmount.
5. Test 9 (identity reset aborts the write): true, by a different path than implied. In a unit test nothing calls `dropPrivateState`; `OverviewProvider`'s own `kuuki:identity-reset` listener (`stop()`, `setRetired(true)`) unmounts `NewsProvider`, whose cleanup aborts. Clarified.
6. `NewsProvider(…): JSX.Element` compiles: false. `@types/react` is ^19.3.0, which has no global `JSX` namespace, and no Overview file annotates `JSX.Element`. Fixed: inferred return type.
7. `SectionFrame` / `SectionTile` "When set: `const reason = useId()`": read literally, a conditional hook. Fixed: called unconditionally. `Button` forwards and merges `aria-describedby` (`ui/button.tsx`), and `dom-accessibility-api` 0.6.3 includes a `hidden` element referenced by `aria-describedby` (description roots are `isReferenced`), so the `toHaveAccessibleDescription` tests hold.
8. The lead's Clear filters sits after the paragraph like a link: false. `.ov3-journal-page` inherits the hero card's `display: flex; flex-direction: column`, so the ghost button would stretch to full width, and `.ui-button` fades background and colour. Fixed: `.ov3-news-lead + .ui-button { align-self: start; transition-property: transform; }`.
9. P3.8 test 10 proves the Records rule: false. `{ airlines: ['XX'] }` matches no row in the fixture, so the page is in the zero state and shows no chapters at all. Rebuilt: news flights 5 and 10 with `{ countries: ['GE'] }` (Routes marked, Records and Continents not).
10. The zero-state test "exactly one Clear filters": true. `ZeroResult` has the only `S.clearFilters` button outside chapters (which the zero state does not render); the filter bar's buttons are "Clear all" and "Clear" (`S.clearAll`, `S.periodClear`). The figures region holds two children after the settlement (test 4 asserts it).
11. Globe direction: `GlobeData.routes` carry `a`, `b` in route-key order (`packages/shared/src/overview/globe.ts`), so the glyph needed `newsDirection`; `['in', ['get', 'key'], ['literal', …]]` is already used in `maplibre-globe.tsx` (maplibre-gl 6.13.0); the test coordinates (CDG 2.55,49.01; JFK -73.78,40.64) match the existing test file.
12. Fixture `?fixture=news`: true. `board.json`: `generatedAt` 2026-10-07T09:00:00Z, 71 rows, 69 counted; only row 69 (2026-09-24, TBS→IST, 1,324 km, weight 1, awaiting) is in the window; 67 and 68 fly the same route; GE and TR are known. "Since September 24: 1 flight, 1,324 km." holds (13 days ago, the date form).
13. Prefs PUT and schema: true. The handler, `writeSchema`, the 8192 check on `JSON.stringify(body)` and the CAS loop are as quoted; zod is ^4.6.7 (`z.strictObject`, `z.iso.datetime()` exist); `overviewFilterSchema` has no transforms, so the parsed body serialises to the raw body's length; `readJson` throws 413 over `maxBytes`; `runHandler` spreads `details` before `error` and `code`; the worker answers 405 with `Allow`; the inventory puts `/api/me/overview/seen` between `prefs` and `share.png`.
14. Every DESIGN.md anchor this spec replaces or appends to (12 phrases, P3.7 to P3.9) matches exactly once (`grep -o -F`); the R5 sentence "Every string is written in RU and EN together …" exists.
15. Test commands: `functions/vitest.config.ts` includes `packages/shared/src/**/*.test.ts`; `apps/next` runs `vitest run` with `src/**/*.test.{ts,tsx}` and jest-dom matchers from `vitest.setup.ts`; the package is `@kuuki/next`.

Also aligned with `interfaces.md` "Capitals" (12/16 600 +0.06em): the mark's line height is 1rem with 2px padding (22px box, 38px at 200% text), matching phase 1's `.ov3-entry-pill`.

Still open after this pass: the three items above; and `interfaces.md` says `seen.ts` imports `calendarDay` from `./next`, which this spec declines for lint (item 1) and the settlement owner may want to correct.
