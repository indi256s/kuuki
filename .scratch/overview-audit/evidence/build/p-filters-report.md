# p-filters report

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Nothing committed or staged.

Every part on this area's list is implemented and tested, except the C8 chip-label test, which cannot pass from this area's files and is requested from q-hero-page. All 34 tests in `apps/next/src/client/overview/filters` pass, and the Next typecheck is clean.

## Done

### S1 Active period signal and its reset

- `filters/use-applied-facets.tsx`: new export `isPeriodActive(filter)`, the predicate the hook already used; the hook now calls it.
- `filters/filter-bar.tsx`:
  - `periodActive` drives `data-active` on the period button and the condition count, so `{ years: [] }` no longer counts as a period.
  - With a period and no facet, the second row holds the note "Filtered by period" and a ghost button "Clear" (accessible name "Clear period"). It returns the period to All time, keeps the scope and moves focus to the period button.
  - The focus effect has the new key `'period'`.
- `filters/filters.css`: the tint on the active period button (`--accent-tint`, `--accent-on-tint`), `.ov-filter-note`, and in Fullscreen the note is hidden and Clear / Clear all sit on the floating surface.
- `copy.ts`: `periodFiltered`, `periodClear`, `periodClearName`.
- Tests in `filters/filter-bar.test.tsx`: lone period (note, reset, focus, scope kept, custom range), empty year list, facet with and without a period, Russian.

### S5 aria-expanded and aria-haspopup on the triggers

- `filters/filter-bar.tsx`: the panel state carries its `source` (`'period' | 'add' | 'overflow' | 'chip'`). Period, Filter and +N have `aria-haspopup="dialog"` and `aria-expanded`; chips pass `popup="dialog"` and `expanded` to `Chip` (p-ui has already added those props).
- An expanded trigger now collapses its panel: `open()` closes when the same anchor is activated again.
- `filters/filter-panel.tsx`: `onInteractOutside` on the desktop popover leaves a press or focus on the panel's own anchor to the anchor's click handler. A press anywhere else dismisses as before.
- Tests in `filter-bar.test.tsx`: attributes before, during and after (Escape); only the opened chip expands; second click and Enter on the trigger close the panel and keep focus on it; Filter replaces the Period panel in one click.
- Mutation check: with the `onInteractOutside` guard disabled, the collapse test fails because the panel reopens, which is the old behaviour.

### S10 Panel title, initial focus and All time

- `filters/filter-panel.tsx`:
  - The title is the facet name when one facet is shown and no search is typed, otherwise "Filters". The `<h3>` that repeated the facet name is removed.
  - "All time" is a ghost button with a check icon and `aria-current="true"` while no period applies; it clears the period.
  - Desktop: opened for a facet, focus goes to "All time" (period) or the first option's checkbox, and falls back to the search field if the facet has no option. Opened from Filter or +N, the search field is focused as before.
  - Phone: `initialFocusRef` is removed, so the sheet focuses itself and no keyboard opens.
- `filters/filters.css`: the four `.ov-filter-all-time` rules from the spec.
- Tests in `filters/filter-panel.test.tsx`: title, focus and no "All time" checkbox; `aria-current` and clearing; custom range; Filter entry; first option of a single facet; both phone entry points; Russian.
- Mutation check: with `initialFocusRef={input}` restored, both phone tests fail.

### D9 Grouped facet list and the two renames

- `filters/facet-index.ts`: new export `FACET_GROUPS` (Where, Who, Aircraft, When). `FACET_ORDER` is unchanged, so chip order and search order are unchanged.
- `filters/chip-label.ts`: `aircraft` is "Aircraft type" / «Тип самолёта», `departureBands` is "Time of day" / «Время суток»; new `FacetGroupKey` and `facetGroupName`.
- `filters/filter-panel.tsx`: "All filters" renders one `role="group"` per group, named by its `<h3>`. A facet with no value in the journal is not listed; Period always is.
- `filters/filters.css`: `.ov-filter-facet-group`, and the row rule so the chevron trails.
- Tests: every facet in exactly one group (`facet-index.test.ts`); group order, each group's rows, "Arrival hour" absent in the fixture, drill-in title, Russian names, and a journal with no flights listing only Period (`filter-panel.test.tsx`); both renames (`chip-label.test.ts`).

### C3 Clearing labels (filter bar part)

- `copy.ts`: `clearAll` and `clearFilters`.
- `filters/filter-bar.tsx`: "Clear all" reads `t(S.clearAll, locale)`. The existing tests cover it.

### C1 Airline sublabel (facet-index part)

- `filters/facet-index.ts`: the sublabel ends with "last flight Sep 24, 2026" / «последний перелёт 24 сент. 2026 г.» through `formatDateOnly`, instead of "as of flight 2026-09-24" (Turkish Airlines on the board fixture).
- Test in `facet-index.test.ts`, on the board fixture in both locales: every airline sublabel ends with the worded date and contains no ISO date and no "as of flight" / «на дату рейса».

### Coverage check

Searched all seven spec files for the owned file names and class names. Two mentions outside the list:

- S4 names `filters.css:60-73` and its phone block as CSS to re-check after the segmented-control change. No edit is described and none was needed; it is under Browser checks.
- O1 (not in this run) will change where `filter` is read in `filter-bar.tsx` and `filter-panel.tsx` and give `useAppliedFacets` a filter argument. Nothing here works against that; see Requests.

## Deviations from spec

- **S1, Fullscreen surface for Clear.** The selector is `.globe-card button.ov-filter-reset`, not `.globe-card .ov-filter-bar .ov-filter-reset`. The spec's selector ties with the shared hover rule, so hover would depend on stylesheet order. This one beats the ghost background and loses to hover in any order, like Period, Filter and +N beside it.
- **S1, row markup.** The facet row and the period-only row are two keyed `div.ov-filter-chips` (both with `ref={chips}`), not one row with conditional children. Without the keys React reuses the +N button as the Clear button.
- **S5, `open` signature.** It is `open(anchor, source, facet?)`; the spec wrote `open(anchor, facet, source)`.
- **S10, phones.** The Contract text says focus "starts in its options" for one facet. On phones it starts on the sheet itself for every entry point, as the spec's Change step 3 says. The Contract sentence is true for desktop only.
- **D9, row glyph.** The "›" character is replaced by the `ChevronRight` icon the "All filters" button already uses, placed at the trailing edge of the row. The button's accessible name is now the facet name alone ("Country", not "Country ›"). For this, `.ov-filter-facets .ui-button` lost `justify-content: space-between` and its inner span gained `inline-size: 100%; justify-content: space-between`.
- **D9, type.** `FACET_GROUPS` is checked against `key: FacetGroupKey` (exported from `chip-label.ts`), not `key: string`.
- **C3, extra key.** `S.clearFilters` is added now although nothing in this run uses it; wave 2 and `page-states.tsx` need it.
- **Tests, fixture years.** The S1 and S10 tests use 2020, the year in `n10.json`, where the spec wrote 2025 and 2024. S1 test 4 ("one facet, no note; period plus facet, Clear all and no note") cannot fail on the old code, which never rendered a note; it guards the new note.
- **Tests added beyond the spec:** custom range in the bar and the panel, first option of a non-period facet, a journal with no flights.
- **C8 test not written** (see Requests).

## Exports other areas will consume

| Export | From | Signature | Usage |
| --- | --- | --- | --- |
| `isPeriodActive` | `apps/next/src/client/overview/filters/use-applied-facets.tsx` | `(filter: OverviewFilter) => boolean` | `isPeriodActive(filter)` is false for no period and for `{ years: [] }`, true for years or a range. |
| `FACET_GROUPS` | `apps/next/src/client/overview/filters/facet-index.ts` | `readonly { key: FacetGroupKey; facets: readonly FilterFacet[] }[]` (const tuple) | `FACET_GROUPS.map((group) => facetGroupName(group.key, locale))` |
| `facetGroupName` | `apps/next/src/client/overview/filters/chip-label.ts` | `(group: FacetGroupKey, locale: Locale) => string` | `facetGroupName('who', 'ru')` returns «С кем». |
| `FacetGroupKey` | `apps/next/src/client/overview/filters/chip-label.ts` | `'where' \| 'who' \| 'aircraft' \| 'when'` | type only |
| `facetName` (values changed) | `apps/next/src/client/overview/filters/chip-label.ts` | unchanged | `facetName('aircraft', 'en')` is "Aircraft type"; `facetName('departureBands', 'ru')` is «Время суток». |
| `S.clearAll`, `S.clearFilters` | `apps/next/src/client/overview/copy.ts` | `Pair` | `t(S.clearFilters, locale)` gives "Clear filters" / «Сбросить фильтры». |
| `S.periodFiltered`, `S.periodClear`, `S.periodClearName` | `apps/next/src/client/overview/copy.ts` | `Pair` | used by the filter bar only |

## Requests for other areas

- [q-hero-page] `apps/next/src/client/overview/page/scope-title.ts` and `apps/next/src/client/overview/filters/chip-label.test.ts`: with C8 change 1 (`case 'routes': return routeArrow(code)`), add C8 test 1 to `chip-label.test.ts`: `expect(chipLabel('routes', ['DOH-TBS'], {} as OverviewLabels, 'en')).toEqual({ name: 'Route', values: 'DOH ↔ TBS', more: 0 })`. Today the value is 'DOH-TBS', and the label comes from `scopeTitle`, so the test cannot pass from `filters/` alone. Route chips are otherwise untouched by this area's changes.
- [q-hero-page] `apps/next/src/client/overview/page/page-states.tsx`: replace the inline 'Clear filters' pair with `t(S.clearFilters, locale)` (C3 change 3). The key exists.
- [q-hero-page] `apps/next/src/client/overview/hero/hero-panel.tsx` (`JournalLink`): no code change. Through `facetName` the line now reads "Journal omits time of day" / «В журнале без фильтров «время суток»» and "aircraft type" / «тип самолёта». No test asserts the old names; a new hero test should expect the new ones. The zero-result line in `page-states.tsx` changes the same way.
- [q-rankings] [q-routes-records] [q-rhythm-clock] [q-crossings-aircraft] the seven chapter empty states (`sections/*/section.tsx`): `t(S.clearFilters, locale)` in place of the inline 'Clear filter' pair (C3 change 2). The key exists.
- [orchestrator] for the O1 agent: when `filter-bar.tsx` and `filter-panel.tsx` switch to `useOverviewFilter()`, the same applied filter must feed `isPeriodActive(filter)` in both files, or the tint and "All time" will lag behind the chips.
- [orchestrator] for the docs agent, `DESIGN.md:539`: the S10 sentence should read "on desktop focus starts in its options; on phones the sheet takes focus", and the S1 and S5 sentences apply as the spec words them. `DESIGN.md:537` (D9): add "Period is always listed".

## Playwright cases the specs ask for

- S1, in a signed-in Overview journey under `apps/next/tests`: with a year picked, the computed `background-color` of `.ov-filter-period` differs from that of `.ov-filter-add`; after the button named "Clear period" is clicked the two are equal again.
- S5, S10, D9, C1 and C3 ask for no Playwright case in this area. `apps/next/tests/capture.test.ts:44` ("Period: All time") still holds.
- S5's phone-row test ("All flights" chip and one facet chip in the mobile branch) belongs to `mobile/` and the page test, not to this area.

## Browser checks

- Period button: tinted in light and dark for each accent, reads the period, stays tinted on hover; outlined again after Clear.
- Period-only row at 320px in EN and RU: note and Clear on one line.
- Fullscreen with a period only: tinted button, Clear on a floating surface with a working hover, no note over the map.
- Click Period twice: the panel opens and closes with no flash and focus stays on the button. Click Period, then Filter: the Filter panel shows after one click. Repeat with a touch pointer on a tablet width above 700px.
- Screen reader: Period announces collapsed / expanded and "has popup dialog"; the dialog is named "Period".
- All time row: its label lines up with the year labels; ticking a year hides the check without moving the label; the contour shows in both themes; the focus ring shows when the panel was opened from the keyboard.
- All filters: four headed groups, chevrons at the row's trailing edge, the list scrolls inside the popover with all 17 rows; the same body in the phone sheet.
- Phone (390 × 844): tapping Period or Filter opens the sheet without the on-screen keyboard.
- RU airline option: the longer sublabel wraps to a second line and nothing clips.
- S4 re-check: the scope control in the filter bar and in Fullscreen with the new selected ring, including RU at 320px.

## Copy for the owner to approve

No narrator or other owner-approved copy was changed. New or renamed strings, all from the specs:

| Where | EN | RU |
| --- | --- | --- |
| Period-only note | Filtered by period | Фильтр по периоду |
| Its button, visible | Clear | Сбросить |
| Its button, accessible name | Clear period | Сбросить период |
| Facet groups | Where / Who / Aircraft / When | Где / С кем / Самолёт / Когда |
| Facet `departureBands` (was Departure time / Время вылета) | Time of day | Время суток |
| Facet `aircraft` (was Aircraft / Самолёт) | Aircraft type | Тип самолёта |
| Airline option sublabel | … · last flight Sep 24, 2026 | … · последний перелёт 24 сент. 2026 г. |

The spec's two wording risks stand: "Time of day" filters by departure only, and «С кем» can be read as travel companions.

## Checks run

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/filters` | 5 files, 34 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/filters src/client/overview/mobile src/client/overview/page src/client/overview/hero src/client/ui/chip.test.tsx` | 11 files, 55 tests passed (run to see that neighbours rendering the bar or panel still pass) |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors (an earlier run showed errors only in `globe/replay-transport.test.tsx`, another area's work in progress, since fixed) |
| `pnpm exec oxfmt --check apps/next/src/client/overview/filters apps/next/src/client/overview/copy.ts` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings <the ten filter files and copy.ts>` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |

Not run: build, Playwright, a browser. Nothing visual was seen rendered.

## Open risks

- A chip that is removed and re-added while its own panel is open is a new element, so the first click on it closes and reopens the panel instead of collapsing it. The collapse compares the anchor element, as the spec describes.
- Not changed, already so before: in the desktop popover, opening a facet from "All filters" or going back unmounts the button that was clicked, and keyboard focus falls to the page body.
- The active period button has no hover change and no press scale; the spec accepts both.
- The dialog's name changes as the reader moves between "Filters" and a facet inside the open panel; a screen reader may not announce the change.
- `filters.css` still relies on loading after `ui/ui.css` for its older single-class rules (`.ov-filter-reset`, `.ov-filter-overflow`); the new rules do not.
- The chevron placement and the All time alignment are reasoned from the CSS, not seen in a browser.

## Review

Independent review of S1, S5, S10, D9, C3 (filter-bar part) and C1 (facet-index part). Verdict: `issues_remain`. No defect is known to be left in the code; what remains can only be decided in a browser.

Every item of each spec's Change list that falls in `filters/**` and the named `copy.ts` keys is present, and each acceptance bullet a unit test can decide holds. The deviations listed above are sound and stay. The area now has 36 tests (34 before the review).

### Fixed in review

- **S5, a chip that replaces the one its panel was opened from read as expanded.** Open the "Airline · BA" chip, untick BA in the panel, tick TK: the chip is a new element, yet it had `aria-expanded="true"`, and pressing it closed and reopened the panel instead of collapsing it. `filters/filter-bar.tsx` now derives every trigger's `aria-expanded` from `openFrom = panel?.anchor.isConnected ? panel : null`, so a trigger reads expanded only while it is the element the open panel belongs to. The replaced chip reads collapsed and one click opens its panel. This closes the first open risk above. New test in `filter-bar.test.tsx` ("calls a chip collapsed when the open panel belonged to the chip it replaced"); it fails with `openFrom = panel`.
- **S10, the All time label sat 1px right of the year labels.** A ghost `.ui-button` keeps its 1px transparent border, so border 1 + padding 8 + icon 24 + gap 8 put the label at 41px against 40px for the checkbox rows, and the current contour was drawn 1px inside the row edge. `filters/filters.css` adds `border: 0` to `.ov-filter-content .ov-filter-all-time.ui-button`. This is one declaration more than the spec's four rules.
- **S10 tests.** Added the spec's edge state `{ years: [] }` (All time is current) and the first half of the acceptance bullet "Tick 2024: All time loses the check" to `filter-panel.test.tsx`.

### Remains

Browser checks only; none is a known defect.

- S1: the tint on the active period button in light and dark for each accent, kept on hover; the Playwright case listed above is not written yet.
- S1: the period-only row at 320px in EN and RU fits one line; in Fullscreen the note is hidden and Clear sits on a floating surface with a working hover.
- S5: clicking Period twice closes the panel with no flash; the same with a touch pointer above 700px.
- S10: the focus ring on All time when the panel is opened from the keyboard; the label and check line up with the year rows; the sheet opens on a phone without the on-screen keyboard.
- D9: the chevrons sit at the trailing edge of each row; 17 rows and four headings scroll inside the popover; the same body in the phone sheet, EN and RU.
- C1: the longer RU airline sublabel wraps without clipping.

Not changed because they predate this pass and no finding names them:

- Inside the open panel, "All filters" and each facet row unmount the button that was pressed, so keyboard focus falls to the page body.
- The search results still mark a chosen option with the text glyph "✓", while All time uses the drawn `Check` icon. The two never show in the same view.

### Requests after review

The six requests above stand; each was checked against the current files. One is added:

- [orchestrator] for the docs agent, `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, one bullet each for the decisions that carry no code comment: a filter trigger reads expanded only while its own element is still in the bar, so a re-created chip reads collapsed (`filter-bar.tsx`, `openFrom`); the popover leaves a press or focus on its own anchor to the anchor's click handler (`filter-panel.tsx`, `onInteractOutside`); the two second-row variants are keyed so React does not reuse +N as Clear; `.globe-card button.ov-filter-reset` is written to lose to the shared hover rule; All time drops the button border so its label and contour line up with the checkbox rows.

### Checks run in review

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/filters src/client/overview/mobile src/client/overview/page src/client/overview/hero src/client/ui/chip.test.tsx` | 11 files, 57 tests passed (filters alone: 5 files, 36 tests) |
| `pnpm --filter @kuuki/next exec vitest run src/app/side-stripes.test.ts src/app/floating-layers.test.ts src/client/ui/breakpoints.test.ts` | 3 passed |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors |
| `pnpm exec oxfmt <the ten filter files>` | no change |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings <the filter files and copy.ts>` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |
