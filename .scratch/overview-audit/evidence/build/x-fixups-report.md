# x-fixups report

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Nothing committed or staged.

All five items are implemented and tested. One test outside this area now fails and needs a one-line edit by the integrator: `apps/next/src/client/welcome/ready/ready-step.test.tsx:31` still expects the Welcome route with an en dash (see Requests). `OV` = `apps/next/src/client/overview`.

## Done

### FX1 Focus loss in the filter panel, and the chosen mark

- `OV/filters/filter-panel.tsx`
  - A press that replaces the pressed button now moves focus itself. New state `landing` is set in the three handlers and one effect keyed on it focuses the target after the new view is in the DOM.
  - Facet row pressed: focus goes to the first option of that facet, by the S10 rule: "All time" for Period, otherwise the first option's checkbox.
  - "All filters" pressed (the back control of a facet view, and the forward button under Top picks or search results): focus goes to the row of the facet that was just left. Each row carries `data-facet` for this.
  - `firstOption` moved from the component body to module scope (it now takes the two elements), so the open handler and the new effect share one rule. Its result is unchanged.
  - The chosen mark of a search result is `<Check size={16} />`, the icon "All time" uses, in place of the text glyph.
- `OV/filters/filters.css`: `.ov-filter-check` gains `display: flex`, so the 16px icon is centred by the row and not hung on the text baseline. The 18px column is unchanged, so labels do not move.
- The same code runs in the phone sheet. No text field takes focus there.
- Tests added to `OV/filters/filter-panel.test.tsx` (19 tests, 15 before):
  1. "keeps focus in the panel through All filters, a facet row and the way back": pointer and Enter presses; asserts focus on Country, the first Airline checkbox, the Airline row, the first Family checkbox, the Family row, "All time", the Period row.
  2. "returns from a search to the row of the facet the panel was opened for".
  3. "moves focus the same way in the phone sheet and never into the search field".
  4. "draws the chosen mark of a search result as the check icon".
- Mutation check: with the `focus()` call in the effect disabled, tests 1 to 3 fail (focus on `<body>` on desktop, on the sheet container on phones); restored.

### FX2 Routes view removed from the narrator and the bus

- `OV/narrator/triggers.ts`: trigger `rankings:route-leader` deleted.
- `OV/narrator/corpus.ts`: its three lines deleted (listed under "Copy for the owner to approve").
- `OV/narrator/triggers.test.ts`: the `routes` assertion in "keeps the Rankings line on the view on screen" and the `rankings:route-leader` block in "writes route pairs with their arrow in one piece" are removed. The `routes:top-repeat` and `records:longest-distance` assertions stay.
- `OV/store/ui-bus.ts`: `rankingsView` is `'airlines' | 'airports'`. `RankingsView` in `triggers.ts` derives from it, so `pickLine` and `Trigger['view']` narrow with it.
- `OV/store/ui-bus.test.ts`: the `routes` case is removed; the notice counts are now 1 after the first change and 2 after the return to Airlines.
- Is a fact lost? Two points:
  - That a route's count adds both directions was said in the narrator only by the deleted lines ("both directions combined", «в обе стороны», «туда и обратно»). No other narrator line says it. On the page it is now carried only by the `↔` notation.
  - The most-flown route and its count are still said by `routes:top-repeat` in the Routes slot, but only when no higher Routes trigger fires (six of them outrank its priority 80). The Routes chapter itself always shows that route and count.
  - Nothing was moved to another slot.

### FX3 Welcome route notation

- `OV/narrator/welcome.ts`: the route is `noBreak('AAA → BBB')`, origin first, with U+00A0 on both sides of the arrow, as C8 gives for one flight and T3 for narrator pairs.
- `OV/narrator/welcome.test.ts`: the four expectations use the four-digit escape for U+00A0; the "single" test now checks EN and RU. The 90-character cap still holds with the route two characters longer.
- No changed file contains a literal U+00A0 (`grep -c -P "\x{00a0}"` prints 0 for each).

### FX4 flydubai survives a re-import

- `scripts/import-openflights.ts`: `'FZ'` added to `PRIORITY_AIRLINES`, after `'EY'`.
- The import was not run on the repository. Checked on a copy of the script in a scratch directory with its own fixture files (`<scratch>/fx4`): "Found 2 existing airlines", and the `FZ` row is written back unchanged. `packages/data/src/airlines.json` in the worktree was not touched.

### FX5 Region filter toggle in the drilled view

- `OV/globe/country-ranks.tsx`: the breadcrumb button is one toggle. While the region filter is not applied it reads "Add filter" / «Добавить фильтр» and adds it; while applied it reads "Remove filter" / «Убрать фильтр» and removes it. It is the same element in both states, so focus stays on it. The Unknown region still gets no button.
- Tests in `OV/globe/country-ranks.test.tsx` (12 tests, 10 before):
  1. "turns Add filter into Remove filter on the same button while the region filter applies": both directions, same element, focus kept, no `aria-pressed`.
  2. "offers Remove filter for a region whose filter was applied elsewhere": mounted with the filter already set.
  3. The Russian test also expects «Убрать фильтр» after the press and no «Добавить фильтр».
- Mutation check: with the label swap disabled, those three fail; restored.

### Coverage check

Searched all seven spec files for `filters/`, `narrator/`, `ui-bus`, `country-ranks`, `country-treemap` and `import-openflights`. Every described change is one that wave 1 did (S1, S5, S10, D9, C1, C2, C3, C6, C8, T3, D1, N1) or belongs to O1 (not in this run). Nothing was added to the list.

## Deviations from spec

There are no FX sections in the specs; these are the choices the task text left open.

- FX1, "All filters" with no facet open. Pressed under Top picks there is no "facet just left", so focus goes to the first row of the list. The same happens when the facet left has no row (a facet with no value in the journal is not listed).
- FX1, no search-field fallback inside the panel. S10's fallback to the search field applies when the panel opens. For a move inside the panel it is not used: every listed row has at least one option, and on phones the search field must not take focus.
- FX5, no shared copy key. `OV/copy.ts` has no key for either label and was not edited. The one existing "Add filter" helper is `filterLabel` in `OV/sections/rankings/display.tsx`. That module is loaded with the chapters and imports `below.css`; importing it from the globe, which is in the first load, would work against O2. The pair is inline beside the file's other strings, as D1 does (`distill.md:1032`).
- FX5, no `aria-pressed`. The label names the action and changes with the state; adding a pressed state would say it twice in conflicting ways.
- FX4, no test added. `scripts/import-openflights.test.ts` is not in this area (see Requests).
- FX2, no replacement line. The task forbids moving a deleted line to another slot.

## Exports other areas will consume

| Export | From | Signature | Usage |
| --- | --- | --- | --- |
| `OverviewUISnapshot['rankingsView']` (narrowed) | `apps/next/src/client/overview/store/ui-bus.ts` | `'airlines' \| 'airports'` | `bus.setRankingsView('airports')`; `'routes'` no longer compiles. |
| `RankingsView` (narrowed with it) | `apps/next/src/client/overview/narrator/triggers.ts` | `type RankingsView = OverviewUISnapshot['rankingsView']` | `pickLine('rankings', scope, all, ownerKey, locale, 'airports')` |
| `pickWelcomeLine` (output changed) | `apps/next/src/client/overview/narrator/welcome.ts` | unchanged | The `{route}` in a "single" line is `TBS`, U+00A0, `→`, U+00A0, `IST`. Match with `toHaveTextContent` or `\s`. |

No new export. `TRIGGERS` and `CORPUS` no longer contain `rankings:route-leader`.

## Requests

- [integrator] `apps/next/src/client/welcome/ready/ready-step.test.tsx:31`: change `expect(heading).toHaveTextContent(/TBS–IST/)` to `expect(heading).toHaveTextContent(/TBS → IST/)` (ordinary spaces: `toHaveTextContent` turns U+00A0 into a space). The test "renders the narrator line as the heading" fails until then, for this reason only.
- [integrator] `scripts/import-openflights.test.ts`, inside `describe('OpenFlights catalog preservation')`: add
  ```ts
  it('keeps a hand-added flydubai row on a re-import', () => {
    const { data, run } = fixture()
    const flydubai = {
      iata: 'FZ',
      icao: 'FDB',
      name: 'flydubai',
      country: 'United Arab Emirates',
      primaryColor: null,
      alliance: null,
      callsign: 'SKYDUBAI',
      logoUrl: null,
    }
    writeFileSync(join(data, 'airlines.json'), JSON.stringify([airline, flydubai]))
    const result = run()
    expect(result.status, result.stderr).toBe(0)
    expect(JSON.parse(readFileSync(join(data, 'airlines.json'), 'utf8'))).toContainEqual(flydubai)
  })
  ```
  It fails without `'FZ'` in `PRIORITY_AIRLINES`. Run with `pnpm exec vitest run --config functions/vitest.config.ts scripts/import-openflights.test.ts`.
- [perf] `apps/next/src/client/overview/globe/country-ranks.tsx`: when O1 step 2 moves the country rows and the region check to `useOverviewFilter()`, `regionApplied` (the toggle's label and action) must read the same applied filter, or the label lags behind the press.
- [perf] `apps/next/src/client/overview/filters/filter-panel.tsx`: the new `landing` effect reads only refs and its own state; the `useOverviewFilter()` change at the `useOverview()` call does not touch it.
- [playwright] FX1, 1440×900, keyboard only: open Filter, Tab to "All filters", Enter: the focused element is the "Country" row inside `.ov-filter-popover`; Enter: a checkbox inside the popover; focus "All filters", Enter: the "Country" row. After each press `document.activeElement` is inside the popover, never `<body>`.
- [playwright] FX5, in the D1 journey: after Enter on a region row and Tab to "Add filter", Enter leaves focus on the same button, now named "Remove filter"; Enter again names it "Add filter".
The four contract requests below amend sentences the specs plan to add (`state.md:676`, `distill.md:75`, `copy.md:712`, `copy.md:944`); none of that text is in DESIGN.md or the ADR yet.

- [contract] `DESIGN.md:539`, after the S10 sentence: "Moving inside the panel keeps focus in it: a facet row lands on that facet's first option, and All filters lands on the row of the facet just left (the first row when none was open)."
- [contract] `DESIGN.md:616`, in D1's replacement sentence: replace `"Add filter" in the breadcrumb applies the region` with `the breadcrumb button applies the region ("Add filter") and, once it applies, removes it ("Remove filter")`.
- [contract] `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, "Narrator triggers": the C6 bullet planned in `copy.md:712` says "(airlines, airports or routes)"; write "(airlines or airports)". Add one bullet: the filter panel moves focus itself when a press replaces the pressed button (`filter-panel.tsx`, `landing`), because the popover is not a focus trap and focus would fall to `<body>`.
- [contract] `DESIGN.md:618`, C8's rule as planned in `copy.md:944`: drop "Rankings' Routes view" from the list of `↔` sites (D3 removed it). The note at `copy.md:948` that the Welcome line stays a known en-dash exception no longer applies.
- [contract] The C7 statement that a hand-added airline row survives a re-import is now true for `FZ`. Rows with a code outside `PRIORITY_AIRLINES` are still dropped.
- [owner] Approve deleting the three `rankings:route-leader` lines, or ask for one of them in the `routes` slot (it would need a trigger there). The narrator no longer says anywhere that a route's count adds both directions.
- [owner] Approve "Remove filter" / «Убрать фильтр» (the orchestrator's wording) and the Welcome route written "TBS → IST".

## Playwright cases the specs ask for

None: the five items have no spec section. The two cases worth adding are under Requests.

## Browser checks

- FX1: after a mouse click on "All filters" or a facet row, the element that receives focus shows no focus ring; after Enter or Space it does. Checked in code only.
- FX1: in the phone sheet, tapping a row at the bottom of the list ("Departure hour") opens the facet scrolled to its top, and going back scrolls the row into view. No on-screen keyboard opens.
- FX1: a screen reader reads the newly focused control after each press.
- FX1: the check icon in search results is centred on the row's text, in both themes, and the option label starts where it did.
- FX5: at 320px in EN the breadcrumb ("All regions", the region name, "Remove filter") wraps cleanly; in RU «Убрать фильтр» is shorter than «Добавить фильтр».
- FX5: the button width changes with the label; nothing follows it in the row, so nothing else should move.
- FX3: the Welcome heading does not break inside "TBS → IST" at 320px.

## Copy for the owner to approve

Deleted narrator lines, `rankings:route-leader` (FX2):

1. EN: "A leading route here is {route}: flights {count}, both directions combined. A well-used line."
   RU: «{route}: перелётов {count} в обе стороны. Линия востребована.»
2. EN: "Your top route is {route}: flights {count} across both directions. Direction filed separately."
   RU: «Вверху списка — {route}: перелётов {count}. Направления сложены.»
3. EN: "{route} heads the route list: flights {count}, outbound and return counted together. A recurring connection."
   RU: «{route} возглавляет список: перелётов {count}, туда и обратно.»

Changed output, Welcome "single" lines (FX3): the strings in `WELCOME_CORPUS` are unchanged; only the `{route}` value changes from "TBS–IST" to "TBS → IST" (no-break spaces around the arrow). For example "One flight, TBS → IST. Every journal starts with one." / «Один перелёт, TBS → IST. Любой журнал с чего-то начинается.»

New interface string (FX5): "Remove filter" / «Убрать фильтр», beside the existing "Add filter" / «Добавить фильтр».

## Checks run

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/filters src/client/overview/narrator src/client/overview/store/ui-bus.test.ts src/client/overview/globe/country-ranks.test.tsx` | 11 files, 210 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/page src/client/overview/mobile src/client/overview/sections/rankings src/client/overview/store src/client/overview/hero src/client/welcome` (consumers of the changed modules) | 23 files; 182 passed, 1 failed: `welcome/ready/ready-step.test.tsx:31`, the en-dash expectation under Requests |
| `pnpm exec vitest run --config functions/vitest.config.ts scripts/import-openflights.test.ts` | 14 passed (the test copies the script into a temp directory; the repository's catalogs are not written) |
| Mutation checks (FX1 focus call disabled; FX5 label swap disabled) | 3 and 3 tests failed as intended; both restored |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors in any file |
| `pnpm exec oxfmt` on the 13 changed files, then `--check` | all formatted |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/narrator src/client/overview/store/ui-bus.ts src/client/overview/store/ui-bus.test.ts src/client/overview/globe/country-ranks.tsx src/client/overview/globe/country-ranks.test.tsx src/client/overview/filters` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |
| `grep -c -P "\x{00a0}"` on the nine changed narrator, globe and filter files | 0 in each |

Not run: build, Playwright, a browser, the real import. `scripts/import-openflights.ts` was formatted but not linted (the allowed lint command covers `apps/next` only).

## Open risks

- Same defect class as FX1, not on the list and not changed: in the Period view, "Clear range" removes itself when the range came from a saved filter (the picker is shown only while `custom` is set or a range applies), so focus falls to `<body>` after that press.
- The focus ring after a pointer press depends on the browser's `:focus-visible` rule for scripted focus; it is expected to stay hidden and was not seen in a browser.
- A screen reader may not announce the toggle's new name while focus stays on it. The page status region (S6) announces the filter change.
- `FT`, `FQ`, `FH`, `FA` and `FN` are still outside `PRIORITY_AIRLINES` and are dropped on a re-import, as before.
- `apps/next/src/client/welcome/ready/ready-step.test.tsx` fails until the integrator makes the one-line edit.
- The narrator under Rankings can no longer show a route line; with the Routes view gone that is intended.

## Review

Independent review of the five items. No partial earlier Review section was present; the area's files were read whole (`filter-panel.tsx`, `country-ranks.tsx` and its test, `ui-bus.test.ts`) or by diff against `f9c7bd31` (narrator, `ui-bus.ts`, `filters.css`, `import-openflights.ts`), and file times show no area file outside the five items touched in this pass (the 22:14 `chip-label.test.ts` edit is q-hero-page's C8 addition).

Verified, no change needed:

- FX1. The `landing` effect runs after the commit that mounts the new view (a discrete click flushes passive effects before Radix FocusScope's mutation observer, which only refocuses when focus sits on `<body>`), so focus lands on "All time" for Period, the first option checkbox otherwise, and the row of the facet just left (first row when none was open or the left facet has no row). Every listed row has at least one option (rows are filtered by `available`; Period always has All time), so the options landing never misses. The search result mark is the same `Check` at 16px; `.ov-filter-check` keeps its 18px column. The four new tests assert `toHaveFocus` / the drawn `svg` and would fail on the base code (focus on `<body>`, text glyph).
- FX2. `rankings:route-leader` and its triple are gone; no `routes` view remains in `ui-bus.ts`, `ui-bus.test.ts`, `pick.ts`, `narrator.tsx` or the narrator tests. `rankings/section.tsx` (q-rankings) passes only `airlines | airports` to `setRankingsView`; `tsc` is clean. The fact-loss note in the report is accurate.
- FX3. `noBreak('AAA → BBB')`, origin first, as C8 and T3 give; four expectations updated; no literal U+00A0 in the files.
- FX4. `'FZ'` is in `PRIORITY_AIRLINES`; the script's own test file still passes.
- FX5. One button toggles add/remove on `regionApplied`; same element, focus kept, Unknown region still has no button; EN and RU tested in both states. No existing copy key exists in `OV/copy.ts` for either label, so the inline pair is acceptable.

Fixed: nothing.

Remaining:

- `apps/next/src/client/welcome/ready/ready-step.test.tsx:31` fails (expects `TBS–IST`), outside this area; the implementer's integrator request covers it. Confirmed by running it.
- Browser-only: icon centring of the search-result check in both themes; the breadcrumb at 320px with "Remove filter"; the Welcome heading not breaking inside "TBS → IST"; whether a screen reader announces the toggle's new name while focus stays on it.

Checks run by the reviewer: vitest on `src/client/overview/filters`, `narrator`, `store/ui-bus.test.ts`, `globe/country-ranks.test.tsx`, `src/client/welcome` (275 passed, 1 failed: the ready-step line above); `scripts/import-openflights.test.ts` (14 passed); `tsc --noEmit` clean; `oxfmt --check` clean on all area files; `oxlint --deny-warnings` clean; `node scripts/comments.mjs check` "none above baseline".

No new requests beyond the implementer's.
