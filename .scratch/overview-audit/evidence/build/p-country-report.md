# p-country report

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Nothing committed or staged.

Every part on this area's list is implemented and tested, except one expectation that lives in another area's test file: `globe/maplibre-globe.test.tsx` still names the route dialog with the en dash and fails until p-globe renames it (see Requests).

## Done

### D1 Region treemap replaced by a ranked list

- New `apps/next/src/client/overview/globe/country-ranks.tsx` (`CountryRanks`) replaces `country-treemap.tsx`, which is deleted with its test.
  - Kept as they were: the `open` and `region` state, `countryEvidence(payload, filter)`, `regionName`, `canFilterRegion`, the Ground-scope `return null`, the wrapper `div.globe-country-evidence`, the `Disclosure`, the breadcrumb `nav` and the title "Countries from completed flights".
  - The chart, its hidden data table and the region legend are gone. In their place is one `ol.globe-country-list`, rendered only while the disclosure is open, with `data-long` when the shown level has more than 12 rows.
  - Top level, named "Regions by visits" / «Регионы по посещениям»: one button per region with the name, a check when that region's filter is applied, the count and a chevron. Its accessible name is "Asia, 9 visits. Show countries", or "Asia, 9 visits, filter applied. Show countries". A click drills in and changes no filter.
  - Drilled level, named "Countries: Asia" / «Страны: Азия»: the "Visits per country" row without the swatch. `aria-pressed`, name "Japan, 3 visits", a click adds or removes the country filter, a check when active. Each `li` is keyed by its code.
  - Focus: after a drill in, focus moves to "All regions"; after "All regions", it moves to the row of the region just left. One effect keyed on `region` does both and does nothing on first mount.
- `apps/next/src/client/overview/charts/arc-treemap.tsx` is deleted. It had no other consumer.
- `apps/next/src/client/overview/globe/country-evidence.ts`: `regionKey`, `RegionRole`, `AMERICAS` and the `@kuuki/shared/theme/palette` import are removed. `country-evidence.test.ts` loses the `regionKey` case.
- `apps/next/src/client/overview/globe/globe.css` (shared): the four treemap rules are removed (`.globe-country-evidence .kc-svg text`, `.country-treemap-chart > div`, `.country-treemap-legend`, `.country-treemap-check`) and the three list rules are added exactly as the spec gives them. Nothing else in the file was touched.
- `apps/next/src/client/overview/page/overview-page.tsx` (shared): the import and the mount are renamed. `key={ownerKey}` and the `!firstRun` guard stay.
- New `apps/next/src/client/overview/globe/country-ranks.test.tsx`, ten tests:
  1. regions listed by visits, most first, no chart SVG and no table;
  2. the note says a region adds up its countries' visits (N1);
  3. a region row drills in without filtering, focus lands on "All regions", "Add filter" applies the region, "All regions" returns focus to the Asia row, which then carries the check and no `aria-pressed`;
  4. a country row toggles its filter, `aria-pressed` and check;
  5. the Unknown region drills in and offers no "Add filter";
  6. three rows have no `data-long`, thirteen have it;
  7. aggregate mode (`n5001`): "Asia, 3,795 visits. Show countries";
  8. Ground scope renders nothing;
  9. the empty state (C1);
  10. Russian: «Азия, 9 посещений», «Европа, 2 посещения», «Страны: Азия», «…, фильтр применён».
- No `--cat-region-*` token is used anywhere under `apps/next/src/client`.

### N1 Regions disagree (carried into the list)

- The unit is in every row's accessible name through `forms.visits` (tests 1, 7, 10).
- The note is N1's text: "One visit per completed flight in each country, transit excluded. Regions group countries and add up their visits, so a region can exceed your flight count." and its Russian pair (tests 2, 10).
- Skipped, because D1 removes their subject: the `short` prop on `ArcTreemap`, `arc-treemap.test.tsx`, the tile label, and the "Visits" column header of the hidden table.

### C1 Auditor language (the part that survives D1)

- The empty line is "No countries from completed flights." / «По завершённым перелётам стран нет.» (test 9, which uses the one-flight fixture whose only row is awaiting).
- The column header "Country evidence" no longer exists: the table went with the chart.

### C8 Route notation (route card only)

- `apps/next/src/client/overview/globe/route-card.tsx`: `const label = routeArrow(route.key)`. The popover title and its accessible name now read "CDG ↔ LHR".

### A6 First-bucket countries (country list only)

- `apps/next/src/client/overview/globe/country-list.tsx`: the swatch carries `data-weak={bucketIsWeak(bucket) || undefined}`.
- New `apps/next/src/client/overview/globe/country-list.test.tsx`: swatches for 1, 3 and 9 visits carry `data-weak`; the one for 10 visits does not.
- The contour rule itself, `.globe-country-swatch[data-weak]`, is already in `globe.css`, added by p-globe.

### Coverage check

Searched all seven spec files for the owned file names. Two mentions outside the listed findings, neither needing an edit here:

- T7 (`polish.md`) targets `.globe-country-evidence` from `page/page.css`. The wrapper class is kept, so that rule still matches.
- O1 (`optimize.md`, not part of this run) names `country-list.tsx:26, 55` and `CountryTreemap`. See Requests.

## Deviations from spec

- Empty line: N1 and C1 each give a different sentence. C1's is used ("No countries from completed flights."), because it is the copy spec's wording for this label, it mirrors the title, and it is the only part of C1 that survives D1. N1's "No country visits from completed flights." is not used.
- N1's tests are written against the list, not the treemap: names read "Asia, 9 visits. Show countries" (comma, D1's format), not "Asia: 9 visits". N1 tests 3 (column header) and the `arc-treemap.test.tsx` case have no subject and were not written. C1 test 4 (column header "Flights") likewise; the empty-state test replaces it.
- D1 says seven logged rows in `n10`; there are eight. The expected numbers (9, 5, 2) are right.
- D1 step 5 also deletes `RegionSwatch` in `ui/category-mark.tsx`, and step 7 deletes the region palette. Both belong to p-ui. `RegionSwatch` is already gone from the checkout; the palette tokens were still in `styles.css` and `tokens.test.ts` when this area finished.
- The optional `isCurrent()` guard on the row actions was not added, to match `CountryList`.
- The optional "implementation string" assertion (no `--cat-region` fill) was not added.
- Tests beyond the spec: `data-long` (6), aggregate mode (7), Ground scope (8).
- C8's test edit is in `maplibre-globe.test.tsx`, which this area does not own. No duplicate route-card test was added.

Contract text, for the docs agent:

- `DESIGN.md:616`: D1's replacement sentence matches what was built. N1's addition must be reworded for a list, for example: "Its values are country visits: one per completed flight in each country, transit excluded, and a region is the sum of its countries. Every row's accessible name carries that unit and the note above the list explains the sum."
- ADR 0013:160 and :161: D1's rewrites apply, in the variant with `regionKey` deleted. Line 95 and the provenance row at 188 go, since `arc-treemap.tsx` is deleted.
- N1's ADR bullet should name `CountryRanks` and "a region row", not `CountryTreemap` and "a region tile".
- `docs/research/2026-10-08-arc-source-inventory.md` still lists `arc-treemap.tsx`.

## Exports other areas will consume

| Export | From | Signature | Usage |
| --- | --- | --- | --- |
| `CountryRanks` | `apps/next/src/client/overview/globe/country-ranks.tsx` | `() => JSX.Element \| null` (reads `useOverview()`; null in Ground scope) | `{!firstRun ? <CountryRanks key={ownerKey} /> : null}` |
| `countryEvidence`, `UNKNOWN_REGION`, `CountryEvidence`, `RegionEvidence` | `apps/next/src/client/overview/globe/country-evidence.ts` | unchanged | `countryEvidence(payload, filter)` |

Removed exports: `CountryTreemap` (`globe/country-treemap.tsx`), `ArcTreemap` and `TreemapPaint` (`charts/arc-treemap.tsx`), `regionKey` and `RegionRole` (`globe/country-evidence.ts`). Nothing in the checkout imports them.

## Requests for other areas

- [p-globe] `apps/next/src/client/overview/globe/maplibre-globe.test.tsx`, lines 220 and 224: change both dialog names from `'CDG–LHR'` to `'CDG ↔ LHR'`. The test 'releases a removed route selection so the current focused route keeps its aircraft' fails at line 220 until then, for that reason only.
- [orchestrator] O1, when it runs: `optimize.md` step 3 memoises `CountryTreemap` in `overview-page.tsx`; the component is now `CountryRanks`. Step 2's `useOverviewFilter()` change for `country-list.tsx:26, 55` applies equally to the country rows in `country-ranks.tsx` (`active`, `aria-pressed`, the check) and to the region check.
- [orchestrator] T7's Playwright note cites `country-treemap.test.tsx:31,62`; the file is now `country-ranks.test.tsx`, and the disclosure is still opened by the same name.
- [docs] The contract edits listed under Deviations.

## Playwright cases the specs ask for

- D1 acceptance, at 1440px and 375px, EN and RU, both themes: the opened disclosure shows stacked rows with no SVG; three regions take about 132px of height and sit in one column no wider than 24rem; a region with more than 12 countries flows into columns read top to bottom.
- D1 keyboard: Tab reaches every row; Enter on a region row leaves focus on "All regions"; Enter on "All regions" returns focus to that region's row.
- T7: the top of `.globe-country-evidence` sits 4px under the globe card (the selector is unchanged).
- C8: the globe route popover is named "DOH ↔ TBS".
- A6: country-list swatches for buckets 1 to 3 show the contour at 2176px and wider; bucket 4 does not.

## Browser checks

- Row alignment: row names start 8px in from the list edge (the row's own padding), while the note and the breadcrumb start at the edge. Check that this reads as a list and not as a misalignment.
- The chevron on region rows is drawn in the text colour beside a muted count. No rule dims it, because this area could add only the three list rules to `globe.css`.
- Long list at 1370px: about four columns, no row split across columns, the focus ring not clipped at column edges by the disclosure's `overflow: hidden`.
- 320px: one column; long Russian country names end in an ellipsis and the count stays visible; the Russian note wraps to about five lines.
- Focus: with a mouse click on a region row, "All regions" should not show a focus ring; with the keyboard it should. A screen reader should announce "All regions" after a drill in.
- Dark theme: rows, hover and check use neutral tokens only.
- Route card: "CDG ↔ LHR" in the mono face fits the 280px popover heading beside the close button, and the arrow glyph renders in that face.
- Closing the disclosure: the list unmounts at once while the panel fades, as the chart did.

## Copy for the owner to approve

No owner-approved narrator copy was changed. New or changed interface strings, all taken from the specs:

| Where | EN | RU |
| --- | --- | --- |
| Note (N1) | One visit per completed flight in each country, transit excluded. Regions group countries and add up their visits, so a region can exceed your flight count. | Одно посещение на завершённый перелёт в каждой стране, транзит не учитывается. Регионы объединяют страны и суммируют их посещения, поэтому число у региона может быть больше числа перелётов. |
| Empty line (C1) | No countries from completed flights. | По завершённым перелётам стран нет. |
| List name, top level (D1) | Regions by visits | Регионы по посещениям |
| List name, drilled (D1) | Countries: {region} | Страны: {region} |
| Region row name (D1) | {region}, {n} visits. Show countries | {region}, {n} посещений. Показать страны |
| Applied suffix (D1) | , filter applied | , фильтр применён |
| Route card title (C8) | CDG ↔ LHR (was CDG–LHR) | the same |

## Checks run

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/globe/country-ranks.test.tsx src/client/overview/globe/country-list.test.tsx src/client/overview/globe/country-evidence.test.ts` | 3 files, 12 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/globe src/client/overview/page --reporter=dot` | 12 files; 46 passed, 1 failed: `maplibre-globe.test.tsx:220`, the dialog name under Requests |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/page/overview-page.test.tsx` | 9 passed. In one earlier combined run 'loads the last desktop card without scrolling it into view' timed out waiting for the Aircraft chapter while other agents' checks were running; it passed alone |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors in this area's files. Errors in other areas' files at the last run: `src/client/maps/mapcn.test.tsx(15)`, `src/client/overview/globe/gestures.test.ts(10-12)`, `src/client/overview/globe/replay-transport.test.tsx(27, 43, 45, 47, 53, 60, 65)`; an earlier run also showed `filters/filter-bar.tsx(176)` and `globe/maplibre-globe.tsx(538)`, since fixed by their owners |
| `pnpm exec oxfmt` on the seven changed source and test files, then `--check` on those plus `globe.css` and `overview-page.tsx` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings` on the seven files | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |

## Open risks

- Not seen in a browser. The list reuses the unscoped "Visits per country" row rules, so its look depends on rules p-globe owns and may still change.
- In the drilled view nothing in the disclosure shows that the region filter is applied; the check appears on the region row at the top level only. The old legend showed it at both levels. "Add filter" also stays after the filter is applied, as before. The breadcrumb was kept unchanged as D1 asks.
- At the top level the breadcrumb is a lone "All regions" button that does nothing, also in the empty state. Unchanged from before.
- `region` state can outlive its region: if a filter removes the drilled region, the top level shows, and the drilled view returns when the region reappears. Unchanged from before.
- Region rows carry the class `.globe-country-row` without `aria-pressed`. They render only while the disclosure is open and come after the "Visits per country" rows in the document, so the O1 measurement script's "first `.globe-country-row`" is still a toggle row.
- The comment baseline in `scripts/comment-baseline.json` was not changed; the deleted `arc-treemap.tsx` held only a copyright line, which the check does not count.

## Review

Independent review of D1, N1, C1, C8 and A6 in this area. The code matches the specs; one test was strengthened, and one layout problem needs a rule in a file this area may not edit.

### Checked and found correct

- D1 change list, items 1 to 6: rename and mount, kept state and breadcrumb, the `ol` with `data-long` above 12 rows, region and country rows with the names the spec gives, focus on drill in and out, `arc-treemap.tsx` and `regionKey` / `RegionRole` / `AMERICAS` deleted with their test, the three list rules in `globe.css` exactly as specified. Item 7 and `RegionSwatch` belong to p-ui and are done: `cat-region`, `RegionSwatch`, `REGION_KEYS` and "treemap" no longer appear anywhere under `apps/next/src` or `packages/shared/src`.
- N1 as carried into the list: the unit in every row name through `forms.visits`, the note text, Russian forms for 9 and 2 in the tests (1, 5, 11 and 21 follow from `Intl.PluralRules` in `formatCount`).
- C1: the empty line; no "evidence" / «свидетельства» string is left in this area's interface copy.
- C8: `routeArrow(route.key)`. p-globe has since renamed both dialog names in `maplibre-globe.test.tsx` (lines 221 and 225), so the implementer's request to p-globe is closed and that test passes.
- A6: `data-weak` on the swatch; `country-list.test.tsx` covers buckets 1, 2, 3 and 4 (1, 3, 9 and 10 visits) and fails against the old code.
- Consumers: no importer of `CountryTreemap`, `ArcTreemap`, `TreemapPaint`, `regionKey` or `RegionRole` remains. No Playwright test names the disclosure, its rows or the old classes. `overview-page.tsx` differs from HEAD only by the import and the mount.
- Focus when a country row reorders: React moves a keyed `li` with `insertBefore`, and React DOM puts focus back on the element that held it after the commit, so the keyed row keeps focus in a browser as the spec says.

### Fixed

- `country-ranks.test.tsx`, the country-row test: it did not cover the spec's reason for keying each `li` by its code. It now focuses the Japan row, toggles the filter on (the Asia list shrinks to Japan alone) and off (three rows again), and expects the row to keep focus both times. Checked by mutation: with index keys the test fails; with `key={code}` it passes.

### Remains

- The note is one very long line on desktop. N1's note is 156 characters in English and 189 in Russian (the old one was 59). It is a bare `<p>` across the full disclosure, so at 1440px it runs about 1,200px wide above a list capped at 24rem. Needs one rule in `globe.css`, which this area may change only for the three list rules: see Requests.
- In the drilled view nothing shows that the region filter is applied, and "Add filter" stays and does nothing on a second click. At HEAD the legend showed a check beside the region at both levels. D1 says to keep the breadcrumb unchanged and puts the check on the top-level row, so this was left as specified. It is the owner's call whether to add a check beside the region name in the breadcrumb or hide "Add filter" once applied.
- Not decidable without a browser: whether "All regions" shows a focus ring after a mouse click on a region row (it should not); the column flow of a list longer than 12 rows at 1370px and its single column at 375px; the "↔" glyph in the mono face of the route popover heading.

### Requests

- [p-globe] `apps/next/src/client/overview/globe/globe.css`, after the `.globe-country-evidence nav` rule: add `.globe-country-evidence p { max-inline-size: 60ch; }`. It bounds the note and the empty line; 60ch is the measure `.ov3-page .narrator` already uses in `page/page.css`.

### Checks run in the review

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run` on `country-ranks.test.tsx`, `country-list.test.tsx`, `country-evidence.test.ts`, `maplibre-globe.test.tsx`, `page/overview-page.test.tsx` | 5 files, 32 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/globe src/client/overview/page` (before the test edit) | 12 files, 59 tests passed |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors in any file |
| `pnpm exec oxfmt --check` on the seven source and test files, `globe.css` and `overview-page.tsx` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings` on the seven files | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |
