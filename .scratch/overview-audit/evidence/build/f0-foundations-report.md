# f0-foundations report

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Nothing committed or staged.

Every part on this area's list is implemented. Four tests outside this area now fail, all expected: three in the Records section (wave 2 renames the rows) and one snapshot string in the store test (see Requests).

## Done

### N6 Records route duplicates (shared model only)

- `packages/shared/src/overview/records.ts`: `longestRoutes` now groups by the undirected `routeKey(origin, destination)`. Each pair keeps the longest known per-flight distance in either direction, the summed weights of both directions, and the weight flown from the alphabetically first code.
- The emitted `origin` / `destination` are the more-flown direction; on a tie the direction whose origin sorts first. The sort (km descending, then origin, then destination) and the slice to five are as before.
- The type `Records['longest5']` is unchanged.
- `packages/shared/src/overview/records.test.ts`: the directed test is renamed and its two-row expectation becomes one row (`AAA → BBB`, 100 km, 3 flights). Added: the result does not depend on row order, the more-flown direction with the longest distance either way (`BBB → AAA`, 120 km, 3), the tie (smaller origin), weights rather than row counts deciding the direction in aggregate mode, and the board fixture's five rows.
- On `board.json` the model returns, in order: `DOH → AKL` 14,535 km ×1, `DOH → NRT` 8,207 km ×3, `JFK → LHR` 5,408 km ×1, `BKK → HND` 4,504 km ×1, `DOH → MLE` 3,236 km ×1. This matches the spec's fixture facts.

### N5 Shares under a filter (helper only)

- `apps/next/src/client/overview/sections/rankings/display.tsx`: added `shareBase`, exactly as the spec gives it.
- No colocated test: the wording is asserted by the section tests N5.1 to N5.7 that wave 2 writes, and a unit test here would only repeat the four strings.

### C6 Rankings narrator follows the view (bus key only)

- `apps/next/src/client/overview/store/ui-bus.ts`: `OverviewUISnapshot` gains `rankingsView: 'airlines' | 'airports' | 'routes'` (initial `'airlines'`), and the bus gains `setRankingsView`.
- New `apps/next/src/client/overview/store/ui-bus.test.ts`: starts on Airlines, one notice per change, no notice for a write of the same view, and the server snapshot stays on Airlines.

### C7 Russian month headline and the bare code "FZ"

- `apps/next/src/lib/format.ts`: added `monthTitle`, exactly as the spec gives it.
- `apps/next/src/lib/format.test.ts`: `monthTitle('ru', 7)` is «Июль», `monthTitle('en', 7)` is "July", `monthTitle('ru', 13)` is "13"; `monthName('ru', 7)` is still «июль».
- `packages/data/src/airlines.json`: added the flydubai row (`FZ`, `FDB`, no colour, no logo) between `FV` and `G3`. Every airline in `board.json` now has a catalog row.

### T3 Route pairs wrap mid-pair (export only)

- `apps/next/src/lib/format.ts`: added `noBreak` beside the private `NBSP`.
- `apps/next/src/lib/format.test.ts`: `noBreak('DOH → AKL')` returns the pair joined by U+00A0 on both sides of the arrow (the expectation is written with the four-digit escape, not the character); a pair with its count stays in one piece; a string with no space is unchanged.

### A6 First-bucket countries (helper only)

- `apps/next/src/lib/map-buckets.ts`: added `bucketIsWeak`.
- `apps/next/src/lib/map-buckets.test.ts`: true for 1, 2, 3; false for 0 and 4.

### Coverage check

Searched all seven spec files for the owned file names. No change to these files is described under any other finding. `adapt.md` A8 mentions `ui-bus.ts` only to say that nothing reads `replayStarted`; no change.

## Deviations from spec

None in what was built. Three spec statements are inaccurate:

- C6 lists the tests that need a `bus` but misses `apps/next/src/client/overview/store/overview-context.test.tsx:784-786`, which compares the serialized snapshot with a fixed string. It fails now.
- C7 says a hand-added airline row survives a re-import. It does not: `loadExistingAirlines` in `scripts/import-openflights.ts` keeps only rows whose code is in `PRIORITY_AIRLINES`, and `FZ` is not in that set. The same is true today for other catalog rows (`FT`, `FQ`, `FH`, `FA`, `FN` are in the catalog and not in the set), so the script would already shrink the catalog.
- N6's Contract and ADR text match what was built; no difference to record.

Additions beyond the spec: the extra `records.test.ts` cases listed above and the new `ui-bus.test.ts`.

## Exports other areas will consume

| Export | From | Signature | Usage |
| --- | --- | --- | --- |
| `shareBase` | `apps/next/src/client/overview/sections/rankings/display.tsx` | `(locale: Locale, scoped: boolean) => string` | `` `${share} ${shareBase(locale, scoped)}` `` gives "33% of flights in this selection" / «33% перелётов в выборке» when `scoped`, else "of your flights" / «ваших перелётов». `scoped` is `!isEmptyFilter(scope.filter)`. |
| `noBreak` | `apps/next/src/lib/format.ts` | `(text: string) => string` | `noBreak(arrow(reading))` replaces every ordinary space with U+00A0, so "DOH → AKL" cannot wrap. Use it on visible prose only, never on accessible names, chart point labels or "Only …" labels. |
| `monthTitle` | `apps/next/src/lib/format.ts` | `(locale: Locale, month: number) => string` | `monthTitle(locale, busiest.month)` gives «Июль» / "July"; an invalid month returns its number as text. `monthName` is unchanged for mid-sentence use. |
| `bucketIsWeak` | `apps/next/src/lib/map-buckets.ts` | `(bucket: number) => boolean` | `data-weak={bucketIsWeak(bucket) \|\| undefined}`; true for buckets 1 to 3. |
| `OverviewUISnapshot['rankingsView']` | `apps/next/src/client/overview/store/ui-bus.ts` | `'airlines' \| 'airports' \| 'routes'`, initial `'airlines'` | `bus.getSnapshot().rankingsView` and `bus.getServerSnapshot().rankingsView` (always `'airlines'` on the server). |
| `setRankingsView` | the object `createUIBus()` returns, reached as `useOverview().bus` | `(value: OverviewUISnapshot['rankingsView']) => void` | `bus.setRankingsView(category)`; a write of the current value notifies nobody. |
| `Records['longest5']` | `packages/shared/src/overview/records.ts` | type unchanged: `{ origin: string; destination: string; km: number; flights: number }[]` | One row per undirected pair. `origin` / `destination` are the more-flown direction (tie: smaller origin); `km` is the longest flight either way; `flights` counts both directions. Name the row with `routeArrow(routeKey(route.origin, route.destination))`. |
| flydubai row | `packages/data/src/airlines.json` | `{ iata: 'FZ', icao: 'FDB', name: 'flydubai', primaryColor: null, logoUrl: null, … }` | `referenceLabels(locale, refs).airline('FZ')` returns "flydubai"; `airlineColor('FZ')` returns `var(--brand-neutral)`. |

Writing the no-break escape: the edit and shell tools turn a typed backslash-u-00a0 into the real character, which the T3 spec forbids in source. `'\xa0'` and `'\u{a0}'` pass through unchanged and mean the same thing. To get the four-digit form, type two backslashes and then run `sed -i 's/\\\\u00a0/\\u00a0/g' <file>`. Check with `grep -c -P "\x{00a0}" <file>`: it must print 0.

## Requests for other areas

- [orchestrator] `apps/next/src/client/overview/store/overview-context.test.tsx:785` (the store is reserved for the O1 agent): the expected string in 'SSR and hydration begin with a stable null UI bus and no private requests' must become `'{"hoverRoute":null,"hoverGhost":null,"focusRoute":null,"replayStarted":false,"rankingsView":"airlines"}'`. It fails until then.
- [orchestrator] `scripts/import-openflights.ts` (no area owns it): add `'FZ'` to `PRIORITY_AIRLINES`, or accept that a re-import drops the flydubai row along with the other rows outside that set.
- [q-routes-records] `apps/next/src/client/overview/sections/records/section.test.tsx`: three tests fail until the N6 section edits land ('a pick moves the hero to that route and does not filter', '"Only …" filters by the undirected route of the picked record', 're-pins the map on a pick: the old pins sink, the route swaps, the new pins rise'). All three call `pick('NRT → DOH')`, a row that no longer exists; the spec's replacements (`pick('DOH ↔ NRT')`, caption '2nd longest · DOH ↔ NRT · 3 flights', 'Only DOH ↔ NRT') apply once `section.tsx` names rows with `pair`. The chart keys on the board are now `DOH-AKL`, `DOH-NRT`, `JFK-LHR`, `BKK-HND`, `DOH-MLE`.
- [q-routes-records] `apps/next/src/client/overview/sections/records/section.tsx`, `records/tile.tsx`, `routes/section.tsx`, `routes/tile.tsx`: call `noBreak` and `monthTitle` as T3 and C7 specify.
- [q-rankings] `apps/next/src/client/overview/sections/rankings/section.tsx`: use `shareBase(locale, scoped)` for airlines and routes, and publish the view with `bus.setRankingsView(category)` in the two effects C6 gives. `section.test.tsx` needs `bus: { setRankingsView: vi.fn() }` in its mocked context or every test in the file throws.
- [q-rhythm-clock] `apps/next/src/client/overview/sections/rhythm/section.tsx` and `rhythm/tile.tsx`: `shareBase(locale, scoped)` in the three share captions, `monthTitle` at the Details value and the tile headline; `clock/section.tsx` and `clock/tile.tsx`: `noBreak` on the pair.
- [q-crossings-aircraft] `apps/next/src/client/overview/sections/crossings/section.tsx`: `noBreak` on the pair (T3).
- [q-narrator] `apps/next/src/client/overview/narrator/narrator.tsx`: read `bus.getSnapshot().rankingsView` as C6 gives it. In `triggers.ts`, define `RankingsView` as `OverviewUISnapshot['rankingsView']` (import the type from `../store/ui-bus`) so the union has one source. `triggers.ts`: `noBreak(routeArrow(top.key))` for the route param (T3).
- [q-hero-page] new `apps/next/src/client/overview/labels.test.ts` (C7 test 3): every distinct airline in `board.json` gets a name that is not its code. It passes now that the FZ row exists.
- [p-globe] `apps/next/src/client/overview/globe/globe-card.tsx` and [p-country] `globe/country-list.tsx`: `data-weak={bucketIsWeak(bucket) || undefined}` on the swatches (A6).

## Playwright cases the specs ask for

None for the parts in this area. The specs place every test for N5, N6, C6, C7 and T3 in vitest, and A6's browser work belongs to the globe area.

## Browser checks

- T3: at 390px, RU and EN, no tile, caption or narrator line breaks between a code and its arrow once the callers use `noBreak`.
- C7: "flydubai" replaces "FZ" in the Rankings chart rows, legend, airline chips and the picker, drawn in the neutral brand colour with no logo; the gate sign and "Only FZ" still show the code.
- C7: RU Rhythm tile reads «Июль», filter chips still read «Месяц · март».
- N6: on an account that flew a top-five pair both ways, Records shows the pair once and the map pins it the way it is mostly flown.
- C6: the narrator under Rankings changes with the view and returns to the Airlines line when the sheet is reopened.
- A6: the contour on bucket 1 to 3 swatches and countries (drawn by the globe area).

## Copy for the owner to approve

No owner-approved copy was changed. New strings, both from the specs: "of flights in this selection" / «перелётов в выборке» (`shareBase`), and the catalog name "flydubai".

## Checks run

| Command | Result |
| --- | --- |
| `pnpm exec vitest run --config functions/vitest.config.ts packages/shared/src/overview packages/data` | 14 files, 99 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/lib/format.test.ts src/lib/map-buckets.test.ts src/client/overview/store/ui-bus.test.ts src/client/overview/sections/rankings` | 9 files, 20 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src --reporter=dot` (whole Next unit suite, run once to list what the shared changes break) | 240 files passed, 2 failed: the four tests named under Requests |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors |
| `pnpm exec oxfmt <the ten changed files>` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings <the seven changed Next files>` | no findings |
| `pnpm exec oxlint -c .oxlintrc.json --deny-warnings packages/shared/src/overview/records.ts packages/shared/src/overview/records.test.ts` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |

Not run: the `packages/shared` typecheck and the API tests under `functions/` (neither is on this area's allowed list). `records.test.ts` casts `board.json` to `OverviewPayload` the same way `narrator/triggers.test.ts` does under the Next typecheck, which passes.

## Open risks

- Records numbers change for any member who flew a top-five pair both ways: one row with the combined count, and a sixth route moves up. Until wave 2 lands, the Records chart still labels rows with "→" in the more-flown direction.
- The flydubai row is additive for the API code that reads the catalog (`functions/api/_services/journal.ts`, `flightyRefs.ts`, `import/_text.ts`): a text import naming "flydubai" or a Flighty row with ICAO `FDB` now resolves to `FZ`. No test or fixture depends on `FZ` being unknown, but the API tests were not run here.
- A view switch in Rankings notifies every bus subscriber, including the globe, which re-applies three paint values (accepted in the C6 spec).
- An untracked directory `.scratch/overview-opens-at-today/` is in the checkout. This area did not create it.

## Review

Independent review of the diff against N6, N5, C6, C7, T3 and A6. Verdict: clean. No file of this area needed a change.

### What was checked

- Completeness: every Change item that names a file of this area is present and matches the spec text (`longestRoutes`, `shareBase`, `rankingsView` and `setRankingsView`, `monthTitle`, `noBreak`, `bucketIsWeak`, the flydubai row). A search of all seven spec files for the owned file names and for the other helpers in `display.tsx` found no further change filed under another finding.
- N6 logic, traced by hand and recomputed from `board.json` with a separate script: directed top rows today are DOH>AKL 14,535 x1, NRT>DOH 8,207 x1, DOH>NRT 8,151 x2, JFK>LHR 5,408, BKK>HND 4,504, DOH>MLE 3,236. The merged model returns the five rows the spec states. Direction is decided by weight, not row count; a tie gives the smaller origin; the distance may come from the less-flown direction (covered by the aggregate case and the board case); the result does not depend on row order. Aggregate rows are keyed by directed origin and destination (`aggregate.ts:31-34`), so direction survives aggregation. `keyOf` in `records/section.tsx:28` stays unique per row.
- Tests: each new or changed test asserts behaviour and fails against `HEAD` (two rows instead of one in `records.test.ts`; missing exports in the other three files). No literal U+00A0 in any test file; `format.ts` holds the one literal it already had.
- Consumers: `longest5` is read only by `records/section.tsx`. Nothing but `createUIBus` builds an `OverviewUISnapshot`. The catalog readers (`lib/airline.ts`, `overview/labels.ts`, `capture/reference-choices.ts`, `import/reference.ts`, `packages/client/src/export.ts`, `functions/api/_services/journal.ts`, `flightyRefs.ts`, `import/_text.ts`) take the new row as one more entry: no other row has ICAO `FDB`, the catalog stays sorted by `iata` with no duplicates (322 rows), and 34 other rows already have a null `logoUrl`. All twelve airlines in `board.json` now have a name.
- The implementer's two spec corrections are right: `overview-context.test.tsx:785` compares the serialized snapshot, and `loadExistingAirlines` (`scripts/import-openflights.ts:830`) keeps only `PRIORITY_AIRLINES` rows.
- Language: «33% перелётов в выборке» and «35% ваших перелётов» are correct after a percentage for any number; formal address. No other new string.
- Standards: no comments, no tokens or CSS touched, nothing unused except the new exports that other areas consume, no accidental edits (`git diff --stat`: the nine listed files plus the new `ui-bus.test.ts`).

### Checks run by the reviewer

| Command | Result |
| --- | --- |
| `pnpm exec vitest run --config functions/vitest.config.ts packages/shared/src/overview packages/data` | 14 files, 99 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/lib/format.test.ts src/lib/map-buckets.test.ts src/client/overview/store/ui-bus.test.ts src/client/overview/sections/rankings` | 9 files, 20 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/lib src/client/capture/reference-choices src/client/import/reference src/client/overview/labels` | 9 files, 47 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/sections/records src/client/overview/store/overview-context.test.tsx` | 4 failed, exactly the four named under Requests |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors |
| `pnpm --filter @kuuki/next exec tsc --noEmit -p ../../packages/shared/tsconfig.json` | no errors (the Next typecheck does not reach `records.test.ts`; this one does, and writes nothing) |
| `pnpm exec oxfmt --check <the ten files>` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings <the seven Next files>` | no findings |
| `pnpm exec oxlint -c .oxlintrc.json --deny-warnings packages/shared/src/overview/records.ts packages/shared/src/overview/records.test.ts` | no findings (oxlint refuses `..` paths from `apps/next`, so the root config was used for these two files) |
| `pnpm exec vitest run --config functions/vitest.config.ts functions/test/import-text.test.ts` | 26 tests passed (the parser that matches airlines by catalog name) |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |

### Fixed

Nothing.

### Remains

- Four unit tests outside this area fail until their owners act: three in `sections/records/section.test.tsx` (wave 2) and one in `store/overview-context.test.tsx` (reserved for the O1 agent). Both are expected and are under Requests.
- `functions/test/import-drafts.test.ts` also reads the catalog and was not run here; nothing in `functions/` names `FZ`, `FDB` or flydubai.

### New requests

- [q-routes-records] `apps/next/src/client/overview/sections/records/section.test.tsx`, the T3 test: the spec writes it as `pick('NRT → DOH')` with a caption containing `'NRT → DOH'`, but N6 removes that row and names the picked caption with `pair`. Write it as: after `pick('DOH ↔ NRT')`, `.ov3-card-caption` text contains `'DOH ↔ NRT'`. In `section.tsx` that means `noBreak(pair(reading))` in the two picked captions (`:184-185`) and `noBreak(arrow(...))` on the witness direction in the two headline captions (`:179-180`); the point label (`:191`), the "Only …" label, the table cell and the chart row name keep ordinary spaces.
