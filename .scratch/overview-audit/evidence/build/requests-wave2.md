# Requests forwarded from wave 1

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Collected by the wave-1 integrator from the eight `*-report.md` files in this directory. `OV` = `apps/next/src/client/overview`. Line numbers in wave-2 files are those of the base commit; no wave-2 source file was edited in wave 1 except the two mechanical updates listed at the end.

Each entry names the wave-1 area that asked, the finding, and what to do. The exports named here exist in the checkout now.

Two facts every receiver needs:

- Narrator and caption route pairs made with `noBreak` contain U+00A0 on both sides of the arrow. Match them with `toHaveTextContent` or `\s`, or write the expectation with the four-digit escape for U+00A0 (never the pasted character, never an ordinary space in a regex on `textContent`). The edit tools turn a typed four-digit escape into the real character: type a doubled backslash and run `sed -i 's/\\\\u00a0/\\u00a0/g' <file>`, then check `grep -c -P "\x{00a0}" <file>` prints 0.
- Accessible names, chart point labels, "Only …" labels, table cells and chart row names keep ordinary spaces.

## q-rankings

Files: `OV/sections/rankings/**` except `display.tsx`, `apps/next/src/client/airport-models/return-session.ts`.

1. **C6 step 4, publish the view (from f0-foundations and q-narrator).** `OV/sections/rankings/section.tsx`: take `bus` from `useOverview()` and add two effects, not one:
   ```ts
   useEffect(() => {
     bus.setRankingsView(category)
   }, [bus, category])
   useEffect(() => () => bus.setRankingsView('airlines'), [bus])
   ```
   `setRankingsView: (value: 'airlines' | 'airports' | 'routes') => void` is on the object `createUIBus()` returns (`OV/store/ui-bus.ts`); a write of the current value notifies nobody. Until this lands the narrator under Rankings shows an Airlines line under every view.
2. **C6 tests.** `OV/sections/rankings/section.test.tsx`: add `bus: { setRankingsView: vi.fn() }` to the mocked context in `admit()` (required once the section reads `bus`, or every test in the file throws). Add C6 test 3: `view('Airports')` calls `setRankingsView` last with `'airports'`, and unmounting calls it with `'airlines'`.
3. **N5 (from f0-foundations).** `section.tsx`: use `shareBase(locale, scoped)` from `./display` for the airline and route share captions: `` `${share} ${shareBase(locale, scoped)}` `` with `scoped = !isEmptyFilter(scope.filter)`. It returns "of flights in this selection" / «перелётов в выборке» when scoped, else "of your flights" / «ваших перелётов». The section tests N5.1 to N5.7 assert the wording; `display.tsx` has no test of its own for it.
4. **S8 step 4 (from p-layout).** Pass `onClear={r.clear}` on the `ChapterCard`, beside `rollValue={r.picked}`. `useReading` now returns `{ reading, isHeadline, picked, pick, next, clear }`; `reset` no longer exists; `pick(key)` on the current non-headline key returns to the headline.
5. **C5 (from p-layout).** For name heroes pass `hero={{ value: name, caption, text: true, mono: category === 'routes' }}` (`text: true` renders plain text and sets `data-text` on `.ov3-card-value`). Put the class `.ov3-cookie-name` (two-line clamp, in `OV/sections/cookie.css`) on the tile name.
6. **D7 (from p-charts).** `OV/sections/rankings/airline-ring.tsx` needs three edits, not one: `const size = dotRingSize(plan.span, true)` (240 becomes 280 on desktop; the sheet stays 168 either way), `code: row.key` on each top-five segment, and the `labelled` prop on `<ArcDotRing>`. `labelled` without the padded size puts the ring 20px off-centre and no unit test notices. Then the legend code span and its CSS as the D7 spec gives them.
7. **D7 tests (from p-charts).** The four chart-level D7 cases already exist in `OV/charts/arc-dot-ring.test.tsx`; do not duplicate them in `airline-ring.test.tsx`. Any render added there needs `labelled`. The card-level legend test in `section.test.tsx` is still to write.
8. **S12 step 6 (from p-charts).** `OV/sections/rankings/ranking-bars.tsx` and `ranking-bars.css`: on the sheet span `<StageRows {...props} preview={cutName} />` (`cutName` from `OV/charts/stage-rows.tsx`, `(row: SVGGElement) => boolean`, always false under jsdom); on the full span the `.ov3-ranking-hit` rect with `rx={6}`, the hover and `:focus-visible` tint rules, and the height-based `preview`.
9. **C3 change 2 (from p-filters).** `section.tsx:122`: replace `copy(locale, 'Clear filter', 'Сбросить фильтр')` with `t(S.clearFilters, locale)` ("Clear filters" / «Сбросить фильтры»). The key exists in `OV/copy.ts`.
10. **D3 follow-up (from the q-narrator review).** If D3 removes the Routes view from Rankings, the bus never carries `'routes'` and `rankings:route-leader` can no longer be shown. Those files are not yours; report it so the item under "Orchestrator" below is done in the same pass.

## q-routes-records

Files: `OV/sections/routes/**`, `OV/sections/records/**`.

1. **N6 section edits, three failing tests (from f0-foundations).** `OV/sections/records/section.test.tsx` fails in three tests because `longestRoutes` now merges both directions of a pair and the row `NRT → DOH` no longer exists ("Unable to find an accessible element with the role "button" and name `/^NRT → DOH,/`"). See `wave1-pending.md`. The cure is the N6 section change plus the spec's test edits:
   - `OV/sections/records/section.tsx`: import `routeArrow` beside `routeKey`; add `const pair = (route: Pick<Route, 'origin' | 'destination'>) => routeArrow(routeKey(route.origin, route.destination))`; use `pair` for the chart row name (`:520`), the point label (`:191`), the table cell (`:505`), the "Only …" label (`:486`) and the picked caption (`:184-185`). Headline caption (`:177-181`): `arrow(lead)` when `lead` exists and its `routeKey` equals the reading's, otherwise `arrow(reading)`. `arrow` stays for the Record cabinet.
   - `section.test.tsx`: `:44`, `:55`, `:71` `pick('NRT → DOH')` becomes `pick('DOH ↔ NRT')`; `:46-48` caption becomes '2nd longest · DOH ↔ NRT · 3 flights' (value "8,207" stays); `:56` button becomes 'Only DOH ↔ NRT' (`add('routes', 'DOH-NRT')` stays); `:74` `pick('JFK → LHR')` becomes `pick('JFK ↔ LHR')`. Pin expectations `['DOH', 'AKL']` and `['JFK', 'LHR']` stay.
   - New tests 1 and 2 of N6: no row named `/^NRT/`, exactly five rows, the fifth `/^DOH ↔ MLE, 3,236 km/`; the headline caption still reads "Longest flight · DOH → AKL · 36% of the equator".
   - Model output on `board.json`, in order: `DOH → AKL` 14,535 km ×1, `DOH → NRT` 8,207 km ×3, `JFK → LHR` 5,408 km ×1, `BKK → HND` 4,504 km ×1, `DOH → MLE` 3,236 km ×1. `Records['longest5']` keeps its type; `origin` / `destination` are the more-flown direction (tie: smaller origin), `km` the longest flight either way, `flights` both directions. Chart keys are `DOH-AKL`, `DOH-NRT`, `JFK-LHR`, `BKK-HND`, `DOH-MLE`.
2. **T3 in Records (from the f0-foundations review).** The spec writes the T3 test with `pick('NRT → DOH')`; N6 removes that row. Write it as: after `pick('DOH ↔ NRT')`, `container.querySelector('.ov3-card-caption')!.textContent` contains `DOH`, U+00A0, `↔`, U+00A0, `NRT` (four-digit escape in the source). In `section.tsx`: `noBreak(pair(reading))` in the two picked captions (`:184-185`) and `noBreak(arrow(...))` on the witness direction in the two headline captions (`:179-180`). The point label (`:191`), the "Only …" label, the table cell and the chart row name keep ordinary spaces.
3. **T3 and C7 call sites (from f0-foundations).** `records/tile.tsx:27`, `routes/tile.tsx:38`, `routes/section.tsx:357` and `:238`, plus `white-space: nowrap` on `.ov3-routes-code` and `.ov3-record-route`, as T3 gives them. `noBreak(text: string): string` and `monthTitle(locale: Locale, month: number): string` are exported from `apps/next/src/lib/format.ts`.
4. **S8 step 4 (from p-layout and p-charts).** `routes/section.tsx` and `records/section.tsx`: `onClear={r.clear}` on the `ChapterCard`. Add S8 tests 2 and 5 to `routes/section.test.tsx`, and one more case (p-layout review): with focus on the "Only …" button, Escape returns to the headline and the first row (the picked mark) has focus, not `<body>`.
5. **S12 step 5 (from p-charts).** `routes/section.tsx`: `preview={cutName}` on `StageRows`, with the test "focusing a row renders no tooltip". `records/section.tsx` keeps its preview; add the guard test that focusing a row still shows the flight count.
6. **Value column (from p-charts).** Without `valueWidth`, `StageRows` now sizes the value column for plain grouped numbers (48px minimum). A `format` that adds letters or a unit must pass `valueWidth`. The N6 `format={(point) => number(locale, point.datum.count)}` in Routes is plain and needs nothing.
7. **C3 change 2 (from p-filters).** `routes/section.tsx:392` and `records/section.tsx:96`: `t(S.clearFilters, locale)` in place of the inline 'Clear filter' pair.

## q-rhythm-clock

Files: `OV/sections/rhythm/**`, `OV/sections/clock/**`.

1. **N5 and C7 (from f0-foundations).** `rhythm/section.tsx` and `rhythm/tile.tsx`: `shareBase(locale, scoped)` (from `OV/sections/rankings/display.tsx`) in the three share captions; `monthTitle(locale, busiest.month)` at the Details value and the tile headline («Июль» / "July"; `monthName` stays for mid-sentence use and for filter chips).
2. **T3 (from f0-foundations).** `clock/section.tsx:156` and `clock/tile.tsx:25`: `noBreak` on the pair.
3. **S8 step 4 (from p-layout and p-charts).** `rhythm/section.tsx`, `clock/section.tsx`: `onClear={r.clear}`. The programmatic `r.pick(next)` in `clock/section.tsx:199-203` was checked in the p-layout review: `step()` cannot call it with the current key, because the figure button exists only when `cycle` has more than one entry, so the new pick toggle needs no change there.
4. **C3 change 2 (from p-filters).** `rhythm/section.tsx:375` and `clock/section.tsx:343`: `t(S.clearFilters, locale)`.

## q-crossings-aircraft

Files: `OV/sections/crossings/**`, `aircraft/**`, `timeline/**`, `fleet/**`, `manufacturers/**`, `OV/iso/**`.

1. **T3 (from f0-foundations).** `crossings/section.tsx:149`: `noBreak` on the pair.
2. **S8 step 4 (from p-layout and p-charts).** `crossings/section.tsx`, `aircraft/section.tsx`: `onClear={r.clear}`. Timeline has no reading and needs nothing.
3. **S12 (from p-charts).** `aircraft/section.tsx`: `preview={cutName}`. `crossings/section.tsx`: `preview={firsts ? undefined : cutName}`.
4. **D5 (from p-charts).** `crossings/section.tsx`, Firsts view, the new `StageRows` props: `start={(point) => point.datum.firstYear! - from}` (value units before the bar begins; ignored for a zero value), `domain={year - from + 1}`, `axis={[{ at: 0, text: String(from) }, { at: domain, text: String(year) }]}`, `rowHeight`, and the Firsts `ariaDescription`. `axis` adds 20px to the chart, so size the `LazyChart` as `rows * rowHeight + 20`. On a track too narrow for both labels `stageTicks` centres them, and below about 35px of track it drops the later one.
5. **C9 step 3 (from p-charts).** `timeline/section.tsx`: `formatValue={date}` on `<ArcBrush>` (`formatValue?: (epoch: number) => string`, default the ISO day). In `timeline/section.test.tsx` the two value-text literals become 'Feb 29, 2020' and 'Jan 1, 2020'. Both tests pass unchanged until the prop is passed.
6. **C3 change 2 (from p-filters).** `crossings/section.tsx:307` and `aircraft/section.tsx:404`: `t(S.clearFilters, locale)`.

## q-hero-page

Files: `OV/hero/**`, `OV/page/**`, `OV/copy.ts`, `OV/labels.ts`.

1. **S11 (from p-globe).** `OV/page/overview-page.tsx:280`: pass `blank={firstRun}` to `<OverviewGlobe>`. Without it the first-run globe keeps its legend and Fullscreen. `OV/page/overview-page.test.tsx`, the first-run-after-revalidation test (S11 test 4): before the revalidation a button named "Fullscreen" and the list named "Visits per country" exist; after it, once "Import flights" is visible, neither does.
2. **S11 against A3, settled.** A3's edge state ("First run and zero-result filter: the globe still turns; the canvas stays focusable", `specs/adapt.md:294`) stands; S11's acceptance sentence "Tab order goes from Import / Add straight past the map" (`specs/state.md:783`) is read as "no legend or Fullscreen stop". On an empty account the canvas named "Globe" / «Глобус» is one tab stop. Do not assert that Tab skips the map.
3. **T10a (from p-globe).** `OV/page/page.css:78-80`: delete `.ov3-globe-region .globe-top-left { inline-size: calc(100% - 2 * var(--space-5) - var(--ov-filter-reserve, 120px)); }`. It can never match: the page passes `topLeft` only for the Fullscreen surface, which is portalled out of `.ov3-globe-region`. The rule that does the job is now `.globe-card-fullscreen .globe-top-left` in `OV/globe/globe.css`. The phone override of the same selector at `page.css:265-268` is dead for the same reason.
4. **S2 (from p-layout).** `OV/page/page.css`: add `.ov3-flights-only[data-scope='ground'] { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; font-size: 0.9375rem; line-height: 1.5rem; margin: 0; padding-inline: 0; }` and `.ov3-flights-only[data-scope='ground'] p { margin: 0; }` (`margin: 0; padding-inline: 0` resets the T7 margin). `OV/page/overview-page.tsx`: after the `chaptersOut` branch render `groundOnly && !zero ? <FlightsOnly onShowAll={…} /> : null`; the handler checks `isCurrent()`, focuses the first `.ov-filter-bar [role="radio"]` (falling back to the `h1`) and calls `actions.setScope(null)`. `FlightsOnly({ onShowAll?: () => void })` renders the button only when the handler is passed.
5. **T9 step 3 (from p-layout).** `overview-page.tsx:350`: pass `flights={all.figures.flights}` and `since={all.figures.firstDate}` to `HiddenFooter` (`{ hidden, onShow, flights?: number, since?: string | null }`). Until then the footer shows no ending line.
6. **S6 step 2 and page tests (from p-layout).** The page status region for filter changes in `overview-page.tsx`, and the page tests the specs name for S2, S6, T9 (ending absent on first run, in Ground and at zero), C9 (the sheet dialog is named like "Rankings, 1 of 2") and S5.
7. **C8 (from p-filters).** `OV/page/scope-title.ts`: `case 'routes': return routeArrow(code)`. With it, add C8 test 1 to `OV/filters/chip-label.test.ts` (a wave-1 file; this one addition belongs with your change): `expect(chipLabel('routes', ['DOH-TBS'], {} as OverviewLabels, 'en')).toEqual({ name: 'Route', values: 'DOH ↔ TBS', more: 0 })`. Today the value is 'DOH-TBS'.
8. **C3 change 3 (from p-filters).** `OV/page/page-states.tsx:72`: replace the inline `t({ en: 'Clear filters', ru: 'Сбросить фильтры' }, locale)` with `t(S.clearFilters, locale)`.
9. **Facet renames reach the hero (from p-filters).** No code change in `OV/hero/hero-panel.tsx` (`JournalLink`): through `facetName` the line now reads "Journal omits time of day" / «В журнале без фильтров «время суток»» and "aircraft type" / «тип самолёта». A new hero test should expect the new names; the zero-result line in `page-states.tsx` changes the same way.
10. **C7 test 3 (from f0-foundations).** New `OV/labels.test.ts`: every distinct airline in `board.json` gets a name that is not its code. It passes now that the `FZ` (flydubai) row exists in `packages/data/src/airlines.json`.
11. **C6 test 4 (from q-narrator).** `OV/page/overview-page.test.tsx`: inside `[data-section="rankings"]` the `.narrator` text does not match `/airport/i` on first render, and does not match `/airline/i` after the 'Airports' radio. It can pass only after q-rankings publishes the view. On the board the first line is a spread line ("Airlines on file: 12. …", "Airlines flown: 12. …" or "Carriers tried: 12. …").
12. **C1 change 7 (from the q-narrator review).** `OV/copy.ts:233`: delete `archivedIncluded`; nothing in `apps/next/src` or `packages` references it.
13. **Copy keys added to `OV/copy.ts` in wave 1, keep them.** From p-filters: `periodFiltered`, `periodClear`, `periodClearName`, `clearAll`, `clearFilters`. From p-layout: `groundChapters`, `showAllTravel`, `inJournal`, `since`, `sinceSecond` («со {date}», used when the first date is the 2nd of a month), and `scopeShownGround` reworded to "Showing ground trips; flight sections are hidden" / «Показаны поездки по земле, разделы о перелётах скрыты».
14. **Already done in your files, mechanical.** `overview-page.tsx` imports and mounts `CountryRanks` (was `CountryTreemap`); `key={ownerKey}` and the `!firstRun` guard are unchanged.

## Performance work (O1, O2)

1. **Already applied by the integrator.** `OV/store/overview-context.test.tsx:785`, test 'SSR and hydration begin with a stable null UI bus and no private requests': the expected string is now `'{"hoverRoute":null,"hoverGhost":null,"focusRoute":null,"replayStarted":false,"rankingsView":"airlines"}'` (C6 adds the key to the bus snapshot). Keep it when you rework that file.
2. **From p-filters.** When `OV/filters/filter-bar.tsx` and `filter-panel.tsx` switch to `useOverviewFilter()`, the same applied filter must feed `isPeriodActive(filter)` (`OV/filters/use-applied-facets.tsx`) in both files, or the period tint and "All time" will lag behind the chips.
3. **From p-country.** `optimize.md` step 3 memoises `CountryTreemap` in `overview-page.tsx`; the component is now `CountryRanks` (`OV/globe/country-ranks.tsx`). Step 2's `useOverviewFilter()` change for `country-list.tsx:26, 55` applies equally to the country rows in `country-ranks.tsx` (`active`, `aria-pressed`, the check) and to the region check. `optimize.md:50` and `:139` cite `country-treemap.test.tsx` and `country-treemap.tsx:70`; both are now `country-ranks.*`. Region rows carry `.globe-country-row` without `aria-pressed`, render only while the disclosure is open and come after the "Visits per country" rows, so the measurement script's "first `.globe-country-row`" is still a toggle row.
4. **From p-layout.** `OV/mobile/section-sheet.test.tsx` mocks `../store/overview-context` with `useOverview` only; if the sheet's filter row starts reading another hook from that module, the mock needs it. `lazy` on the two Disclosures in `OV/layout/chapter-card.tsx` is O1's and is not done.
5. **From p-ui.** The `lazy` prop on `apps/next/src/client/ui/disclosure.tsx` (O1) is not done.
6. **From q-narrator.** `Narrator` now reads `bus` from `useOverview()` through `useSyncExternalStore` (the Rankings slot only). Wrapping it in `memo` is not hindered. A test that mocks `useOverview()` and renders a `Narrator` must supply `bus: createUIBus()`.
7. **From f0-foundations.** A view switch in Rankings notifies every bus subscriber, including the globe, which re-applies three paint values (accepted in the C6 spec).

## Playwright agent (`apps/next/tests/**`, needs a build)

Nothing under `apps/next/tests` was written, edited or run in wave 1. A search of the existing files finds no string or selector that wave 1 removed.

From p-ui:

- **S4**, signed-in suite: on Settings (standard control) and on one dense Overview control (Rankings), the checked radio has computed `font-weight: 600` and a `box-shadow` other than `none`; an unchecked radio has `font-weight: 500` and `box-shadow: none`; after choosing another option the bounding boxes of all radios are unchanged. The ring fades over 150ms: emulate reduced motion or let `toHaveCSS` retry.
- **S7**, `navigation.test.ts`: with `reducedMotion: 'reduce'`, at 1440×900 on Overview scroll to the bottom and press Shift+Tab 40 times; after each press, unless focus is inside `.site-header` or a dialog, the focused element's top is at or below the header's bottom. At 390×844 with Tab, the focused element's bottom is above the tab bar's top (skip elements inside `.tab-bar`).
- **T1**, `overview-polish.test.ts`: at 1440 `body` has no `tabular-nums`; a time or date input is `tabular-nums`; `.ui-action-bar-count` in the Journal bulk bar is `tabular-nums`.
- **A4**, `overview-adapt.test.ts`: with `hasTouch: true, isMobile: true` at 390×844, `matchMedia('(pointer: coarse)').matches`; for `.replay-start`, `clientHeight - parseFloat(top) - parseFloat(bottom)` from `getComputedStyle(el, '::after')` is at least 44; at 1440×900 without touch at least 40.
- Query segmented options by role (`getByRole('radio', { name })`); `getByText(label)` now returns the inner `<span>`.

From p-filters:

- **S1**: with a year picked, the computed `background-color` of `.ov-filter-period` differs from that of `.ov-filter-add`; after the button named "Clear period" is clicked the two are equal. `capture.test.ts:44` ("Period: All time") still holds.

From p-country:

- **D1**, 1440px and 375px, EN and RU, both themes: the opened disclosure "Countries from completed flights" shows stacked rows and no SVG; three regions take about 132px and sit in one column no wider than 24rem; more than 12 countries flow into columns read top to bottom. Keyboard: Tab reaches every row; Enter on a region row leaves focus on "All regions"; Enter on "All regions" returns focus to that region's row.
- **T7**: the top of `.globe-country-evidence` sits 4px under the globe card (selector unchanged; the unit test the spec cites is now `country-ranks.test.tsx`).
- **C8**: the globe route popover is named "DOH ↔ TBS".
- **A6**: country-list swatches for buckets 1 to 3 show the contour at 2176px and wider; bucket 4 does not.

From p-globe:

- **A2**, `map.test.ts`, `hasTouch: true, isMobile: true`, 390×844: computed `touch-action` of `.maplibregl-canvas`, `.maplibregl-canvas-container`, `.globe-map-canvas` and `.maplibre-globe` inside `.globe-card:not(.globe-card-fullscreen)` is `pan-y`; a one-finger vertical swipe from the globe grows `window.scrollY` by at least 100; a horizontal swipe leaves it unchanged; in Fullscreen the canvas `touch-action` is `none`.
- **A3**, `map.test.ts`, 1440×900: Tab reaches role `application` named "Globe"; ArrowRight, ArrowUp and `Equal` each change a screenshot of the canvas; the canvas matches `:focus-visible` with a 2px outline; Tab moves on to Fullscreen. The existing waits on `data-webgl-ready="true"` must still pass with the layer at `visibility: hidden` while loading.
- **A8**, `overview-adapt.test.ts`: the HTML of `GET /overview` contains neither `replay-start` nor `replay-transport`; with reduced motion a button "Show routes month by month" is visible and no Replay, Play or Pause exists; clicking it focuses a slider "Month" at its maximum; ArrowLeft lowers it; the `.replay-month` label is the one the Fullscreen dialog shows.
- **T10a**: no new case; `map.test.ts:78-96` must keep passing (the Fullscreen dialog has no header close button now; Close is a button in the map's top-right corner, named "Close").
- **S11**: assert that legend and Fullscreen are absent on an empty account (after q-hero-page passes `blank`); do not assert that Tab skips the map.
- **T10c, Ground**: start Replay under All, switch to Ground: no transport, no planes, country fills equal the still map.

From p-layout:

- **A1**, `overview-adapt.test.ts`: with WCAG text-spacing overrides and at 200% text size, the hero caption does not overlap the value and the chart does not overlap the caption, on the sheet, a full card and a wide card; default geometry: sheet hero 100px with the chart 112px below the hero top, full value line 52px, wide value line 60px and hero 112px. Check `.ov3-card-chart-header { height: 32px }` in that run.
- **A7**: `.ov3-section-header` computed `touch-action` is `pan-y`; a vertical swipe starting on a section header scrolls the page; `[data-section-options]` computed cursor is `auto`.
- **T1**, `overview-polish.test.ts`: the hero value and tile value are not tabular.
- **T5**: at 1280 a wide card's figure is flush with the card's end edge; at 1440 the bento has `data-lanes="2"`. `airport-models.test.ts:77-100` and `navigation.test.ts:142-150` run Overview at 1440 and now see two lanes; re-check any selector or geometry that assumed one.
- **T8**: a full card without a plot has no chart band (gap between hero and Details under 200px); the sheet keeps its 216px chart.
- **S12d**: the reorder grip is visible at rest.
- **S8**: Escape on "Only …" in Routes leaves focus on the first row, not on `<body>` (after wave 2 passes `onClear`).

From p-charts (optional, computed style only):

- **S12a**, desktop Routes: hovering a row gives `.stage-hit` a `fill` that is not transparent and opens no `role="tooltip"`; right-click opens the pinned dialog whose left edge is at or right of the bar's left edge.
- **T1 guard**, 1440: `.stage-value` and `.kc` stay `tabular-nums`; `.dot-ring-value` is not.
- **T4**, 1440, Records: the right edge of the first `.stage-bar` is at least 8px left of its row's `.stage-value`.

## Contract agent (`DESIGN.md`, `GLOSSARY.md`, `docs/**`, `.scratch/**`)

From p-ui:

- `DESIGN.md:478` and ADR 0011 (S4): "Each option reserves its weight-600 width" becomes "Each option reserves its weight-600 label box (width, and height when the label wraps)". ADR bullet: "the weight-600 label box is reserved by a hidden pseudo-element stacked on the label in one grid cell". If the reason is given: the measured difference between the two weights is under 1px per label.
- `DESIGN.md:213` (T1): add "and date, time and numeric fields" to the places that keep tabular figures.
- `DESIGN.md:388` and ADR 0011 (S7): the airport screen, which hides the header, resets the top scroll padding.

From p-filters:

- `DESIGN.md:539` (S10): "on desktop focus starts in its options; on phones the sheet takes focus"; the S1 and S5 sentences as the spec words them. `DESIGN.md:537` (D9): add "Period is always listed".
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, one bullet each: a filter trigger reads expanded only while its own element is still in the bar, so a re-created chip reads collapsed (`filter-bar.tsx`, `openFrom`); the popover leaves a press or focus on its own anchor to the anchor's click handler (`filter-panel.tsx`, `onInteractOutside`); the two second-row variants are keyed so React does not reuse +N as Clear; `.globe-card button.ov-filter-reset` is written to lose to the shared hover rule; All time drops the button border so its label and contour line up with the checkbox rows.

From p-country:

- `DESIGN.md:616`: D1's replacement sentence matches what was built. N1's addition, reworded for a list: "Its values are country visits: one per completed flight in each country, transit excluded, and a region is the sum of its countries. Every row's accessible name carries that unit and the note above the list explains the sum."
- ADR 0013:160 and :161: D1's rewrites, in the variant with `regionKey` deleted. Line 95 and the provenance row at 188 go (`arc-treemap.tsx` is deleted). N1's ADR bullet names `CountryRanks` and "a region row".
- `docs/research/2026-10-08-arc-source-inventory.md` still lists `arc-treemap.tsx`.
- The empty line is C1's "No countries from completed flights." / «По завершённым перелётам стран нет.», not N1's "No country visits from completed flights." (see "Conflicts settled" below).

From p-globe:

- `DESIGN.md:541`: replace the one-finger-drag sentence (A2, `specs/adapt.md:196`); add the named tab stop sentence (A3, `adapt.md:275`); add the framing centre sentence (T6, `specs/polish.md:323`).
- `DESIGN.md:543`: replace "Reduced motion never plays." (A8, `adapt.md:594`); replace the camera sentence (T6, `polish.md:324`); add the Close-in-corner sentence (T10a, `polish.md:582`); add the country-fill sentences (T10c, `polish.md:647`) with the last one as "A still or finished map shows the totals."; add: Ground scope has no replay; a replay started in another scope neither flies planes nor drives country fills there, and the map shows the totals.
- `DESIGN.md:555`: replace the coarse-pointer sentence (A2, `adapt.md:195`). `DESIGN.md:155` and `:184`: the two A6 edits (`adapt.md:443-444`).
- `DESIGN.md:622` (S11, `specs/state.md:763`): the first-run sentence, and settle it with A3: the first-run globe is one tab stop named Globe / «Глобус».
- ADR 0013 lines 142, 148 and 157: the A3, A2 and T6 edits (`adapt.md:274`, `adapt.md:197`, `polish.md:325`).
- `.scratch/` issues, one each: A2 carried gap (touch laptop: a one-finger touch on the card neither scrolls nor turns); A3 carried gap (the route card opens only from a pointer click); T10b step 2 (one map instance shared by the card and Fullscreen; "Loading globe…" still shows on every open).

From p-layout:

- `DESIGN.md` and ADR 0013: the contract edits the specs give for A1, T1, T5 (two lanes from 1360), T8, T9 (page ending), A7, C5, S2, S6, S8 (`DESIGN.md:592` and `:364`) and S12.
- ADR 0013:76: "Applying "Only ...", or pressing Escape on it, removes the button, which would drop focus to <body>, so focus goes to the picked mark (or the figure button)."

From p-charts:

- `DESIGN.md:564` (D5): if the narrow-track rule belongs in the contract, add "; on a track too narrow for both labels they centre on the track ends". ADR 0013, D7 bullet: ring labels are switched on by the caller (`labelled`), not by the span alone. `DESIGN.md:608` (S12): the built behaviour matches the replacement sentence.

From q-narrator:

- ADR 0013, "Narrator triggers": the two C6 bullets (triggers carry their view; `rankings:airline-spread`: three or more airlines and no airline above half of the flights with a known airline).
- `docs/skills/glados-copy/PHRASES.md:206`: replace the first "Continent majority" line with the new C2 pair. If the `rankings:airline-spread` lines join the bank, the third says "above" / «выше». Lines 196-198 may take the new `crossings:zones` triple.
- `DESIGN.md`: the C8 sentence at line 618 and the C1 replacement at line 564, as the specs give them.

From f0-foundations:

- `DESIGN.md:563` and ADR 0010 beside the `records.ts` bullet (line 141): the N6 text as `specs/numbers.md:648-652` gives it; the built model matches.
- The C7 spec says a hand-added airline row survives a re-import. It does not (see "Orchestrator" below).

## Orchestrator (unowned files, follow-ups and owner decisions)

- **`scripts/import-openflights.ts` (no area owns it; from f0-foundations).** `loadExistingAirlines` keeps only rows whose code is in `PRIORITY_AIRLINES`, and `FZ` is not in that set, so a re-import drops the new flydubai row (and already drops `FT`, `FQ`, `FH`, `FA`, `FN`). Add `'FZ'` to `PRIORITY_AIRLINES`, or accept the loss.
- **After D3 in wave 2 (from the q-narrator review).** If the Routes view leaves Rankings: delete `rankings:route-leader` in `OV/narrator/triggers.ts:774-785` and its triple in `OV/narrator/corpus.ts:888-901` (or move the line to the `routes` slot, an owner decision), drop the `routes` assertions from `OV/narrator/triggers.test.ts` ("keeps the Rankings line on the view on screen", "writes route pairs with their arrow in one piece"), and remove `'routes'` from `rankingsView` in `OV/store/ui-bus.ts:6` with its case in `OV/store/ui-bus.test.ts`. These are wave-1 files; q-rankings cannot make the change.
- **`OV/narrator/welcome.ts:139` (from q-narrator).** Still builds the Welcome route with an en dash. C8 defers it; it needs `→` and four expectation edits in `welcome.test.ts`.
- **`OV/narrator/corpus.ts`, `aircraft:sample`, first line (from q-narrator).** "The fleet below is a sample." / «Ниже — выборка. …»: the fleet is above the narrator line. Owner-approved copy, no finding names it, unchanged.
- **`apps/next/src/client/airport-models/airport-screen.css`, `.airport-history-total` (from the p-ui review).** A 28px display value that changes only with the scope button: leave it proportional, no rule to add.
- **`apps/next/src/client/journal/ledger.css:53-60` (from p-ui).** The ledger's own sticky column header can still cover a focused row. S7 records it as existing and out of scope; it needs its own issue.
- **Browser passes nobody has done.** Every report's "Browser checks" section lists what was only reasoned from code. Extra for S7 (p-ui review): the Capture route popover (`capture/route-card.tsx:108`), the Import airport picker (`import/airport-picker.tsx:54`) and the Import unconfirmed-saves jump (`import/unconfirmed-saves.tsx:14`) now honour the scroll padding; look at each on a phone and at 1440px. T1: a visual pass over routes outside Overview whose stylesheets set no `font-variant-numeric`.
- **Owner decisions left open.**
  - Country ranks, drilled view (p-country): nothing shows that the region filter is applied, and "Add filter" stays after it is applied. D1 keeps the breadcrumb unchanged.
  - Stage rows (p-charts): the hover tint is flush with the label and value; drop the two `.stage-hit` rules in `OV/charts/stage.css` if it reads cramped. A keyboard-focused zero row loses its stub under the tint (`--zero` equals `--hover-surface`).
  - Narrator drafts (q-narrator, "Copy for the owner to approve"), including "The list above keeps the receipts." / «Список выше всё помнит.» where the spec said "below" / «ниже».
  - Copy listed under "Copy for the owner to approve" in the p-filters, p-country, p-globe and p-layout reports.
- **Untracked `.scratch/overview-opens-at-today/`** is in the checkout; no wave-1 area created it.

## Conflicts settled in wave 1

- **S11 against A3 (first-run tab order).** A3 wins; see q-hero-page item 2. No code change.
- **N1 against C1 (empty line of the country disclosure).** C1's wording is kept: "No countries from completed flights." / «По завершённым перелётам стран нет.» It is the copy spec's sentence for this label and mirrors the disclosure title; N1's aim of one vocabulary is met by the row names and the note, which carry "visits". No code change.
- **Note width in the country disclosure (p-country review to p-globe).** Applied: `.globe-country-evidence p { max-inline-size: 60ch; }` in `OV/globe/globe.css`.
