# Requests for the agents after wave 2

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, branch `worktree-overview-audit-fixes`, base `f9c7bd31`, nothing committed. Collected by the wave-2 integrator from the six wave-2 reports (`q-rankings`, `q-routes-records`, `q-rhythm-clock`, `q-crossings-aircraft`, `q-hero-page`, `x-fixups`) and the still-open items of `requests-wave2.md`. This file replaces `requests-wave2.md`; you do not need it.

`OV` = `apps/next/src/client/overview`. Report files named below live in `<scratch>/impl/`. Specs live in `<scratch>/specs/`. `DESIGN.md` line numbers are those of the base commit (nobody has edited `DESIGN.md` or `docs/` yet).

State at hand-off: `tsc --noEmit`, `pnpm typecheck`, `pnpm lint`, `pnpm --filter @kuuki/next test` (261 files, 2322 tests), `pnpm test:api` (91 files, 1143 tests) and `oxfmt --check` on all 159 changed files pass. No build, Playwright run or browser pass has been made.

Facts every receiver needs:

- Route pairs made with `noBreak` (narrator lines, Records and Clock hero captions, Records and Routes tiles, the Equator and Arctic labels in Continents Details, the Welcome line, the Aircraft "A320 ×27" prefix) contain U+00A0. Match them with `toHaveTextContent`, `\s`, or the four-digit escape in source; never paste the character and never use an ordinary space in a regex on `textContent`. Accessible names, chart point labels, "Only …" labels, table cells and chart row names keep ordinary spaces.
- Route notation: an undirected pair (a route key, a filter, a chip, a Records row, the Routes chapter) is `AAA ↔ BBB` (`routeArrow` from `packages/shared/src/overview/filter.ts`); a single flight's direction is `AAA → BBB`. The Rankings Routes view no longer exists (D3), so no `AAA–BBB` en-dash pair remains anywhere in `apps/next/src`.
- The Rankings section publishes its view on the UI bus: `OverviewUISnapshot['rankingsView']` is `'airlines' | 'airports'` (`OV/store/ui-bus.ts`); the section writes it on change and resets it to `'airlines'` on unmount. The narrator trigger `rankings:route-leader` and its three lines are deleted.

Done by the wave-2 integrator (no further action, recorded so nobody redoes it):

- `apps/next/src/client/welcome/ready/ready-step.test.tsx:31` expects `/TBS → IST/` (the Welcome route now reads "TBS → IST").
- `scripts/import-openflights.test.ts`: new test "keeps a hand-added flydubai row on a re-import"; it fails with `'FZ'` removed from `PRIORITY_AIRLINES` (checked) and passes with it.
- `OV/copy.ts`: 57 keys with no reader anywhere in `apps/next/src` deleted (52 in `S`, 5 count-form sets in `forms` with their constants: `routesShown`, `unplaced`, `waiting`, `earth`, `durationKnown`). All were already unread at the base commit except `S.airports` and `S.archivedIncluded`, which q-hero-page deleted. No key is duplicated; every pair has EN and RU. `S.legend`, `S.legendAll`, `S.legendFlights`, `S.legendGround` stay (read through `legendFor`). The wave-1 keys `periodFiltered`, `periodClear`, `periodClearName`, `clearAll`, `clearFilters`, `groundChapters`, `showAllTravel`, `inJournal`, `since`, `sinceSecond`, `scopeShownGround` and the wave-2 keys `zeroTitle`, `forms.shownFlights`, `forms.shownGround`, `forms.groundTrips` are kept.
- `OV/page/page.css`: deleted the rules with no markup: `.ov3-page-heading`, `.ov3-scope`, `.ov3-globe` (its card-list entry, its own rule, its dark-theme entry and its phone override), `.ov3-blank-globe` (with the ghost and phone rules), `.ov3-pending-label`, and `.ov3-actions a` / `.ov3-actions a:focus-visible` (the zero card's actions are `Button`s, not links). `.ov3-actions` and `.ov3-zero .ov3-actions` stay.

## Performance work (O1, O2)

Owner: the O1 and O2 agents (`OV/store/**` except `ui-bus.ts`, `next.config.ts`, `overview-entry.tsx` and what they name). Spec: `specs/optimize.md`.

1. **Keep the bus snapshot expectation.** `OV/store/overview-context.test.tsx:785`, test 'SSR and hydration begin with a stable null UI bus and no private requests', expects `'{"hoverRoute":null,"hoverGhost":null,"focusRoute":null,"replayStarted":false,"rankingsView":"airlines"}'`. Keep it when you rework that file. The union is now two values; nothing sends `'routes'`.
2. **Filters read one applied filter.** When `OV/filters/filter-bar.tsx` and `filter-panel.tsx` switch to `useOverviewFilter()`, the same applied filter must feed `isPeriodActive(filter)` (`OV/filters/use-applied-facets.tsx`) in both files, or the period tint and "All time" lag behind the chips. The new `landing` effect in `filter-panel.tsx` (focus after a press replaces the pressed button) reads only refs and its own state; the `useOverviewFilter()` change does not touch it.
3. **Country ranks, not the treemap.** `optimize.md` step 3 memoises `CountryTreemap` in `overview-page.tsx`; the component is now `CountryRanks` (`OV/globe/country-ranks.tsx`). Step 2's `useOverviewFilter()` change for `country-list.tsx:26, 55` applies equally to the country rows in `country-ranks.tsx` (`active`, `aria-pressed`, the check), to the region check, and to `regionApplied`, which now drives the breadcrumb toggle's label and action ("Add filter" / "Remove filter"); if it reads another filter the label lags behind the press. `optimize.md:50` and `:139` cite `country-treemap.test.tsx` and `country-treemap.tsx:70`; both are now `country-ranks.*`. Region rows carry `.globe-country-row` without `aria-pressed`, render only while the disclosure is open and come after the "Visits per country" rows, so the measurement script's "first `.globe-country-row`" is still a toggle row.
4. **Mocks.** `OV/mobile/section-sheet.test.tsx` mocks `../store/overview-context` with `useOverview` only; if the sheet's filter row starts reading another hook from that module, the mock needs it. A test that mocks `useOverview()` and renders a `Narrator` must supply `bus: createUIBus()` (the narrator reads `bus` through `useSyncExternalStore` for the Rankings slot). `OV/sections/rankings/section.test.tsx` mocks the context with `bus: { setRankingsView }`.
5. **`lazy` not done.** The `lazy` prop on `apps/next/src/client/ui/disclosure.tsx` and its use on the two Disclosures in `OV/layout/chapter-card.tsx` are O1's and not built.
6. **Details names changed (C4).** `optimize.md:57-58` and `:75` quote the old Details headings. Use the new names and do not add a click that the tests already make (a second click closes the band):
   - Aircraft: 'Makers and fleet' is now 'Distance, time and all types' / «Расстояние, время и все типы». `aircraft/section.test.tsx` ('shows time in the air…' and the new Details tests) already opens it.
   - Continents: 'Lines you crossed' is now 'Time zones, equator, Arctic Circle' / «Пояса, экватор, полярный круг». Both tests in `crossings/geometry-display.test.tsx` already open it.
   - Routes: 'Route habits' is now 'Profile, home share, new routes' / «Профиль, доля дома, новые маршруты».
   - Records: 'Record cabinet' is now 'Shortest flight and busiest year' / «Короткий перелёт, активный год». The move `optimize.md:59` asks for in `records/section.test.tsx` is done ('No distance range in this selection.' and the `.ov3-record-months` check sit after the Details click). The three nested Disclosures in `records/section.tsx` are now named 'About this flight', `About ${busy.year}` and 'Time in the air' (line numbers moved).
   - Rankings: the native `<details>` is gone; Details is "By distance, time of day and year" / «По дальности, времени суток и годам» and the inner panels are shared `Disclosure`s ("Filter by flight length", "How day and night are counted", "Compare with the whole journal").
   - Rhythm: "Peaks, gaps and daily activity" / «Пики, перерывы и активность по дням». Clock keeps "Time of day".
7. **O2-1.** The "Add times" link in `OV/sections/rankings/travel-patterns.tsx` is still `next/link` and is to become `NavigationLink` from `'../../../navigation-link'`. It now sits outside the disclosure, directly after the departure legend, with `className="ui-button" data-variant="secondary" data-dense="true" href="/journal?missing=times"`; keep those attributes. `travel-patterns.test.tsx` asserts the `href`, the variant and that it is not inside `.ui-disclosure`.
8. **O2-3.** `apps/next/src/client/airport-models/return-session.ts` still uses `zod/mini`; the `category` enum is now `'airlines' | 'airports'`. Whatever replaces the schema must keep rejecting `category: 'routes'`; the test "drops a stored snapshot of the retired Routes view and still restores an Airports one" must stay green.
9. **Page status region (S6).** `OV/page/overview-page.tsx` now derives two more pieces of state during render, `announcement { text, tick }` and `announced { scope, filter }`, keyed on `JSON.stringify(filter)`. When the store reads are split, the status region needs the applied filter and the scope from the same render, or the spoken count goes stale. `HeroPanel` no longer reads `filter` (only `JournalLink` does).
10. **O1 page test not written.** "a hide does not re-render the other chapters" (`optimize.md:69`) is left for you.
11. **Bus notifications.** A view switch in Rankings notifies every bus subscriber, including the globe, which re-applies three paint values (accepted in the C6 spec).
12. **Rhythm stamper.** History now feeds the stamper every scoped month (N3), not only the six years shown. If O1/O2 measure the Rhythm card, include a long journal.
13. **Flaky unit test under load (not yours unless you touch it).** `OV/missing-aircraft.test.tsx`, "opens the retained review in a sheet for the period…", timed out once in q-hero-page's parallel run of all Overview tests and passed alone; it passed in the integrator's full run. If it flakes again, give its first `findByRole` a longer wait.

## Playwright agent

Owner: `apps/next/tests/**`. Needs a build. Nothing under `apps/next/tests` was written, edited or run in waves 1 and 2. A search finds no string or selector there that either wave removed, except the T2 assertion named below. Query segmented options by role (`getByRole('radio', { name })`); `getByText(label)` now returns the inner `<span>`.

Shared controls and shell (p-ui):

- **S4**, signed-in suite: on Settings (standard control) and on one dense Overview control (Rankings, which now has two radios, Airlines and Airports), the checked radio has computed `font-weight: 600` and a `box-shadow` other than `none`; an unchecked radio has `font-weight: 500` and `box-shadow: none`; after choosing another option the bounding boxes of all radios are unchanged. The ring fades over 150ms: emulate reduced motion or let `toHaveCSS` retry. `apps/next/tests/performance.bench.ts:408` ("Routes" radio) is the Passport map-layer control and is unaffected.
- **S7**, `navigation.test.ts`: with `reducedMotion: 'reduce'`, at 1440×900 on Overview scroll to the bottom and press Shift+Tab 40 times; after each press, unless focus is inside `.site-header` or a dialog, the focused element's top is at or below the header's bottom. At 390×844 with Tab, the focused element's bottom is above the tab bar's top (skip elements inside `.tab-bar`).
- **T1**, `overview-polish.test.ts`: at 1440 `body` has no `tabular-nums`; a time or date input is `tabular-nums`; `.ui-action-bar-count` in the Journal bulk bar is `tabular-nums`; the hero value and tile value are not tabular; `.ov3-hero-lead dd` and `.ov3-hero-row dd` have no `tabular-nums`; `.stage-value` and `.kc` stay `tabular-nums`; `.dot-ring-value` is not.
- **A4**, `overview-adapt.test.ts`: with `hasTouch: true, isMobile: true` at 390×844, `matchMedia('(pointer: coarse)').matches`; for `.replay-start`, `clientHeight - parseFloat(top) - parseFloat(bottom)` from `getComputedStyle(el, '::after')` is at least 44; at 1440×900 without touch at least 40.

Filters (p-filters, x-fixups):

- **S1**: with a year picked, the computed `background-color` of `.ov-filter-period` differs from that of `.ov-filter-add`; after the button named "Clear period" is clicked the two are equal. `capture.test.ts:44` ("Period: All time") still holds.
- **FX1**, 1440×900, keyboard only: open Filter, Tab to "All filters", Enter: the focused element is the "Country" row inside `.ov-filter-popover`; Enter: a checkbox inside the popover; focus "All filters", Enter: the "Country" row. After each press `document.activeElement` is inside the popover, never `<body>`.

Globe and country list (p-country, p-globe, x-fixups, q-hero-page):

- **D1**, 1440px and 375px, EN and RU, both themes: the opened disclosure "Countries from completed flights" shows stacked rows and no SVG; three regions take about 132px and sit in one column no wider than 24rem; more than 12 countries flow into columns read top to bottom. Keyboard: Tab reaches every row; Enter on a region row leaves focus on "All regions"; Enter on "All regions" returns focus to that region's row.
- **FX5**, in the D1 journey: after Enter on a region row and Tab to "Add filter", Enter leaves focus on the same button, now named "Remove filter"; Enter again names it "Add filter".
- **T7**, `overview-polish.test.ts` at 1440 and 390: top of `.globe-country-evidence` minus bottom of `.globe-card:not(.globe-card-fullscreen)` is 4px within 1px (unit test counterpart: `country-ranks.test.tsx`).
- **C8**: the globe route popover is named "DOH ↔ TBS".
- **A6**: country-list swatches for buckets 1 to 3 show the contour at 2176px and wider; bucket 4 does not.
- **A2**, `map.test.ts`, `hasTouch: true, isMobile: true`, 390×844: computed `touch-action` of `.maplibregl-canvas`, `.maplibregl-canvas-container`, `.globe-map-canvas` and `.maplibre-globe` inside `.globe-card:not(.globe-card-fullscreen)` is `pan-y`; a one-finger vertical swipe from the globe grows `window.scrollY` by at least 100; a horizontal swipe leaves it unchanged; in Fullscreen the canvas `touch-action` is `none`.
- **A3**, `map.test.ts`, 1440×900: Tab reaches role `application` named "Globe"; ArrowRight, ArrowUp and `Equal` each change a screenshot of the canvas; the canvas matches `:focus-visible` with a 2px outline; Tab moves on to Fullscreen. The existing waits on `data-webgl-ready="true"` must still pass with the layer at `visibility: hidden` while loading.
- **A8**, `overview-adapt.test.ts`: the HTML of `GET /overview` contains neither `replay-start` nor `replay-transport`; with reduced motion a button "Show routes month by month" is visible and no Replay, Play or Pause exists; clicking it focuses a slider "Month" at its maximum; ArrowLeft lowers it; the `.replay-month` label is the one the Fullscreen dialog shows.
- **T10a**: no new case; `map.test.ts:78-96` must keep passing (the Fullscreen dialog has no header close button; Close is a button in the map's top-right corner, named "Close").
- **S11**, `/dev/overview?fixture=empty`: no legend and no "Fullscreen" button on the globe (the page now passes `blank={firstRun}`). Do not assert that Tab skips the map: the first-run canvas named "Globe" / «Глобус» is one tab stop (A3 wins over S11's tab-order sentence).
- **T10c, Ground**: start Replay under All, switch to Ground: no transport, no planes, country fills equal the still map.

Page and cards (p-layout, q-hero-page):

- **A1**, `overview-adapt.test.ts`: with WCAG text-spacing overrides and at 200% text size, the hero caption does not overlap the value and the chart does not overlap the caption, on the sheet, a full card and a wide card; default geometry: sheet hero 100px with the chart 112px below the hero top, full value line 52px, wide value line 60px and hero 112px. Check `.ov3-card-chart-header { height: 32px }` in that run. Rankings now has a text hero (the airline name), so include it.
- **A5**, `overview-adapt.test.ts` at 1440×900: `CSS.supports('reading-flow', 'grid-rows')` is true and `getComputedStyle(document.querySelector('.ov3-globe-band')).readingFlow === 'grid-rows'`; Tab from the last filter control enters `.ov3-globe-region` before `[data-region='figures']`. At 390×844 the first focused element is inside `[data-region='figures']`.
- **A7**: `.ov3-section-header` computed `touch-action` is `pan-y`; a vertical swipe starting on a section header scrolls the page; `[data-section-options]` computed cursor is `auto`.
- **T5**: at 1280 a wide card's figure is flush with the card's end edge; at 1440 the bento has `data-lanes="2"`. `airport-models.test.ts:77-100` and `navigation.test.ts:142-150` run Overview at 1440 and now see two lanes; re-check any selector or geometry that assumed one.
- **T8**: a full card without a plot has no chart band (gap between hero and Details under 200px); the sheet keeps its 216px chart.
- **S12d**: the reorder grip is visible at rest.
- **S3**, `/dev/overview?fixture=zero`: at 1440×900 the right column holds a card titled "Nothing matches" with the conditions line, the narrator and both buttons ("Remove last filter", "Clear filters"), and nothing but country evidence below the globe band; at 390×844 the card starts under the filter bar with both buttons in the first viewport; at 2560×1440 the card is as tall as its content, not as tall as the globe.
- **C8, Next strip** at 320px wide: `.ov3-next-route` ("AAA → BBB", 28px mono) stays on one line and does not overflow the Next card.
- **S8**: Escape with focus on "Only …" in Routes leaves focus on the first row, not on `<body>` (wired now: every chapter card passes `onClear`).

Chapters:

- **D3 regression** (q-rankings): run `apps/next/tests/airport-models.test.ts:98-164` unchanged: Rankings, "Airports" radio, `[data-chart-key="TBS"]`, airport page, back restores the Airports radio and the picked row.
- **T2 drop** (q-rhythm-clock): in `apps/next/tests/overview-polish.test.ts` remove the assertion "at 1440 the Rhythm metric radiogroup above the History grid is under 400px wide"; D4 removed that control. Optional replacement at 1440 inside `section[data-section="rhythm"]`: `getByRole('combobox', { name: 'Scale' })` is at least 44px tall and narrower than 400px; with more than six years the button `/^Show all years/` has `data-variant="secondary"` and is 32px tall.
- **S12a** (optional, computed style only), desktop Routes: hovering a row gives `.stage-hit` a `fill` that is not transparent and opens no `role="tooltip"`; right-click opens the pinned dialog whose left edge is at or right of the bar's left edge.
- **T4**, 1440, Records: the right edge of the first `.stage-bar` is at least 8px left of its row's `.stage-value`.
- **T3** (optional, q-routes-records): at 390px in Russian the Records half tile's label breaks after «Самый длинный ·» and `DOH → AKL` is on one line; `.ov3-routes-code` and `.ov3-record-route` compute `white-space: nowrap`.
- No suite references "Travel patterns", "Top airline", "Clear filter", "Add times", `.ov3-ranking-*`, `.ov3-pattern`, "UTC offsets", "Lines you crossed", "Makers and fleet", `.ov3-sample`, `.stage-tick`, "Rhythm metric", "Peaks and gaps" or the Clock "Earliest departure" tile (searched by the wave-2 areas), so nothing else needs an edit.

## Contract agent

Owner: `DESIGN.md`, `GLOSSARY.md`, `docs/**`, `.scratch/**`. Where a spec's planned sentence names something wave 2 removed, the amendment below wins over the spec text.

Shared controls and shell (p-ui):

- `DESIGN.md:478` and ADR 0011 (S4): "Each option reserves its weight-600 width" becomes "Each option reserves its weight-600 label box (width, and height when the label wraps)". ADR bullet: "the weight-600 label box is reserved by a hidden pseudo-element stacked on the label in one grid cell". If the reason is given: the measured difference between the two weights is under 1px per label.
- `DESIGN.md:213` (T1): add "and date, time and numeric fields" to the places that keep tabular figures.
- `DESIGN.md:388` and ADR 0011 (S7): the airport screen, which hides the header, resets the top scroll padding.

Filters (p-filters, x-fixups):

- `DESIGN.md:539` (S10): "on desktop focus starts in its options; on phones the sheet takes focus"; the S1 and S5 sentences as the spec words them; then (FX1): "Moving inside the panel keeps focus in it: a facet row lands on that facet's first option, and All filters lands on the row of the facet just left (the first row when none was open)." `DESIGN.md:537` (D9): add "Period is always listed".
- ADR 0013 (`docs/adr/0013-overview-journal-and-maps-client-decisions.md`), one bullet each: a filter trigger reads expanded only while its own element is still in the bar, so a re-created chip reads collapsed (`filter-bar.tsx`, `openFrom`); the popover leaves a press or focus on its own anchor to the anchor's click handler (`filter-panel.tsx`, `onInteractOutside`); the two second-row variants are keyed so React does not reuse +N as Clear; `.globe-card button.ov-filter-reset` is written to lose to the shared hover rule; All time drops the button border so its label and contour line up with the checkbox rows; the filter panel moves focus itself when a press replaces the pressed button (`filter-panel.tsx`, `landing`), because the popover is not a focus trap and focus would fall to `<body>`.

Country list (p-country, x-fixups):

- `DESIGN.md:616`: D1's replacement sentence as built, with FX5: replace `"Add filter" in the breadcrumb applies the region` with `the breadcrumb button applies the region ("Add filter") and, once it applies, removes it ("Remove filter")`. N1's addition, reworded for a list: "Its values are country visits: one per completed flight in each country, transit excluded, and a region is the sum of its countries. Every row's accessible name carries that unit and the note above the list explains the sum."
- ADR 0013:160 and :161: D1's rewrites, in the variant with `regionKey` deleted. Line 95 and the provenance row at 188 go (`arc-treemap.tsx` is deleted). N1's ADR bullet names `CountryRanks` and "a region row".
- `docs/research/2026-10-08-arc-source-inventory.md` still lists `arc-treemap.tsx`.
- The empty line is C1's "No countries from completed flights." / «По завершённым перелётам стран нет.», not N1's "No country visits from completed flights." (settled in wave 1).

Globe (p-globe, q-hero-page):

- `DESIGN.md:541`: replace the one-finger-drag sentence (A2, `specs/adapt.md:196`); add the named tab stop sentence (A3, `adapt.md:275`); add the framing centre sentence (T6, `specs/polish.md:323`).
- `DESIGN.md:543`: replace "Reduced motion never plays." (A8, `adapt.md:594`); replace the camera sentence (T6, `polish.md:324`); add the Close-in-corner sentence (T10a, `polish.md:582`); add the country-fill sentences (T10c, `polish.md:647`) with the last one as "A still or finished map shows the totals."; add: Ground scope has no replay; a replay started in another scope neither flies planes nor drives country fills there, and the map shows the totals.
- `DESIGN.md:555`: replace the coarse-pointer sentence (A2, `adapt.md:195`). `DESIGN.md:155` and `:184`: the two A6 edits (`adapt.md:443-444`).
- `DESIGN.md:622`, first sentence (S11, `specs/state.md:763`, settled with A3): "First run retains a still globe, without legend or Fullscreen and turned to the visitor's own longitude (from the browser's time zone), and Import/Add CTA with a narrator, without figures, filters or sections." The first-run globe is one tab stop named Globe / «Глобус».
- ADR 0013 lines 142, 148 and 157: the A3, A2 and T6 edits (`adapt.md:274`, `adapt.md:197`, `polish.md:325`).
- `.scratch/` issues, one each: A2 carried gap (touch laptop: a one-finger touch on the card neither scrolls nor turns); A3 carried gap (the route card opens only from a pointer click); T10b step 2 (one map instance shared by the card and Fullscreen; "Loading globe…" still shows on every open).

Page, hero and cards (p-layout, q-hero-page):

- `DESIGN.md` and ADR 0013: the contract edits the specs give for A1, T1, T5 (two lanes from 1360), T8, A7, C5, S12, and S8 (`DESIGN.md:592` and `:364`, as in `specs/state.md:570-579`, plus the ADR 0013 S8 bullet).
- ADR 0013:76: "Applying "Only ...", or pressing Escape on it, removes the button, which would drop focus to <body>, so focus goes to the picked mark (or the figure button)."
- `DESIGN.md:535` (S2): append after "Ground leads with distance and retains geography, without flight-only facts.": "Sections describe flights only: with ground data under All a muted line above them says "Below: flights only", and under Ground one line in their place says so and offers Show all travel / Показать все поездки."
- `DESIGN.md:535` (A5): add after "…the figures (right).": "The DOM order stays filters, figures, globe at every width, so the server's first paint is final; from 1024px the band sets reading-flow: grid-rows, so keyboard focus and the accessibility tree follow the visual order (globe, then figures) in browsers that support it."
- `DESIGN.md:622` (S3): replace the filtered-zero sentence with "Filtered zero keeps chips and ghost context. One card takes the place of the figures card (after the filters and before the globe on phones): the title Nothing matches / Ничего не нашлось, one line naming the conditions ("Перелёты · Период · 2024 · …"), the narrator and its actions (Remove last filter and Clear filters). There are no em-dash figures and no sections." `DESIGN.md:551`: "Country source and last-published/pending labels remain tied to real scoped data." `DESIGN.md:590`: "page-level line" becomes "page-level card".
- `DESIGN.md:549` (N2): replace the countries sentence with the spec's text (source always named; "includes N km by ground" in All scope as a composition label). ADR 0013 near line 86: the `HeroPanel` bullet from `specs/numbers.md:183`.
- ADR 0013 under `OverviewPage` (S6): "One status region announces a filter change (scope sentence, or the scoped count, or the zero line); chapter cards announce only picks, through their own status node."
- `DESIGN.md:553` (T7): "The disclosure sits 4px under the globe card; with ground data in All scope the line Below: flights only / Ниже — только перелёты sits 8px above the first chapter, 24px below what precedes it."
- `DESIGN.md:624` (T9): the page-ending sentence from `specs/polish.md:531`.
- `DESIGN.md:576` (C5): add "(a text headline such as a Rankings name sets 28/44 as plain text and ends in an ellipsis when it cannot fit)" to the sheet cell of the Hero row.

Route notation and copy rules (C1, C3, C8, q-narrator, x-fixups):

- `DESIGN.md:618` (C8): the route notation rule from `specs/copy.md:944`, placed after the T1 rewording of "and numbers are tabular", with two clauses dropped: "Rankings' Routes view" (D3 removed it) and "The gate-sign drawing keeps its compact 'AAA–BBB'" (gone with the view). The note at `copy.md:948` that the Welcome line stays an en-dash exception no longer applies: Welcome reads "TBS → IST".
- `DESIGN.md:588` (C3): "usually Clear filter" becomes "usually Clear filters".
- `DESIGN.md:564`: the C1 replacement sentence (`copy.md:99`), with the D5 addition below.
- ADR 0013, "Narrator triggers": the two C6 bullets, written "(airlines or airports)" where `copy.md:712` says "(airlines, airports or routes)": triggers carry their view, and the Rankings view is published on the UI bus and reset to Airlines when the section unmounts; `rankings:airline-spread` fires with three or more airlines and no airline above half of the flights with a known airline.
- `docs/skills/glados-copy/PHRASES.md:206`: replace the first "Continent majority" line with the new C2 pair. If the `rankings:airline-spread` lines join the bank, the third says "above" / «выше». Lines 196-198 may take the new `crossings:zones` triple. The three `rankings:route-leader` lines are deleted from the corpus; remove them from the bank too if they are there.

Rankings (q-rankings):

- D3: `DESIGN.md:64` "Rankings airport and route bumps use slots" becomes "The Rankings airport bump uses slots"; `:561` as worded in `specs/distill.md:277`; `:596` "An airline or an airport … `airlines` or `airports`, by view"; `:362` "For Airlines and Routes" becomes "For Airlines".
- `DESIGN.md:561`, hero (C5, N5, N7 together): "the hero is the leader's name, with its flights and share in the caption (a tie names the other; a sole airline or airport says so instead of showing a 100% share). A share names its base: 'of your flights' or 'of all visits', and 'of flights in this selection' or 'of visits in this selection' once a filter narrows it." Do not paste N5's own replacement sentence (it still says "the leader's flights with its name", "airline, airport or route" and has no airports base). Also the ring sentence in the same row, as in `specs/copy.md:561`.
- `DESIGN.md:561` (C4): `Details "By distance, time of day and year": Travel patterns with …`.
- `DESIGN.md:561` (D7): the addition in `specs/distill.md:574` (codes outside the ring on desktop; the legend repeats the code before the name). ADR 0013: one bullet that the wedge labels are switched on by the caller through the `labelled` prop with the padded `dotRingSize(span, true)`, not by the span alone; and the A9.2 sentence (`specs/adapt.md:654-656`: the airline legend is `aria-hidden` and a pointer-only shortcut; the ring is the keyboard and assistive path and the chapter table carries name, flights and share).
- `DESIGN.md:608` (S12a): the replacement clause in `specs/state.md:816-818`. Rankings on desktop previews only when the name runs past two lines and has no `data-kc-tip` anchor; Routes, Continents Flights and Aircraft rows preview only when the name is cut; Continents Firsts always; Records keeps its preview.
- ADR 0013 (N5): "A share caption names the filtered base … the travel-scope segment is not a filter for this purpose" (`numbers.md:546-548`); Aircraft Makers follows the same rule and adds the scoped chart title.
- `DESIGN.md:582` stays as it is for Rankings (D10 merge 2 was not done; desktop Airports keeps `RankingBars`), but see the Rhythm edit to the same line below. S9 needs no contract edit.

Routes and Records (q-routes-records, f0-foundations):

- `DESIGN.md:563` and ADR 0010 beside the `records.ts` bullet (line 141): the N6 text as `specs/numbers.md:648-652` gives it ("the chart the five longest distinct routes" replaced); the built model matches.
- `DESIGN.md:562` and `:563` (C4): `Details "Route habits":` becomes `Details "Profile, home share, new routes":`; `Details "Record cabinet":` becomes `Details "Shortest flight and busiest year":`.

Rhythm and Clock (q-rhythm-clock):

- `DESIGN.md:71`: replace the Monthly grid row with: "0, then up to four ranges in the metric's own unit (flights: whole-number ranges such as 1–2, 3–4, 5–6, 7–9; km and hours: upper bounds, ≤N) | Quarters of the whole-journal busiest month for the selected metric; the scale name beside the legend gives the metric and unit; a quarter that no whole number of flights can fall into is left out".
- `DESIGN.md:74`: after "Numerals in cells use `--heat-N-text` at 4.5:1." add: "On the monthly grid a known zero prints no numeral: the quiet fill is the zero, and the cell's accessible name and the table row still say 0."
- `DESIGN.md:565`: (a) D4: "Year by month" becomes "(year/month heat grid; a Scale select in its legend switches flights, distance and hours, and the legend is in that unit, scaled to the whole-journal busiest month)"; (b) N3: replace the Calendar / Over time sentences with "Calendar: twelve month columns summed over every year; the reading starts at the busiest month, labelled "all years" (as on the phone tile and in Details) whenever the scope spans more than one year. Over time: one column per year, starting at the busiest year (the latest of a tie). A tied headline names the other month or year, or counts them when there are several."
- `DESIGN.md:582`: "The matrix initially shows the latest six scoped years, names the years on screen in its caption, offers all years in a bounded scroll area, and retains its legend, missing-measurement outlines and accessible table. The view control is the card's only segmented control; the metric is a Scale select in the legend, because it changes the heat scale and nothing else. Its hero is the record month across every scoped year, not only the years on screen: the latest of a tie, with the tie named, and a note when that month is outside the years shown. Hero and illustration remain flight-based while the metric changes the heat scale; under a filter the legend keeps the whole-journal scale and the hero caption says "in this selection"." N3's clause "under a filter the legend names its whole-journal base" was not built (D2 removed the sentence); do not write it.
- `DESIGN.md:241`: "| Alarm clock | Clock | The lit segments of the picked time, the busiest departure hour at rest; unlit 8s stay as `--iso-ghost`. |".
- `DESIGN.md:566`: first sentence becomes "Alarm-clock figure showing the picked time, the busiest departure hour at rest; its button steps busiest hour, earliest departure, then latest departure." and after "the night band (22:00–06:00) spans both halves." add "When no flight in scope has an arrival time the chart draws departures only at full height, readings name departures only, and the coverage line says "No arrival times recorded"."
- ADR 0013, N3 bullet: "Rhythm History reads its headline from every scoped month up to today, while the pick cycle and the grid stay on the years shown; the stamper's marks cover the same full list so the headline can sit outside the visible years. The month-of-year sum (tile, Seasonality, Details) is a different measure and says 'all years'."

Continents and Aircraft (q-crossings-aircraft, p-charts):

- `DESIGN.md:567` (N4): replace 'A dense Makers / Fleet control (default Makers) with a "Based on N of M flights with an aircraft" line.' with the sentence at `numbers.md:451`. (D11): add "At rest the Makers caption leads with the most-flown type…" (`distill.md:971`). (C4): `Details "Makers and fleet":` becomes `Details "Distance, time and all types":`.
- `DESIGN.md:234` (D11): add the "keeps its unlit counterpart neutral" sentence (`distill.md:970`).
- `DESIGN.md:564` (D5): add the "Firsts is a year timeline…" sentence (`distill.md:430`); if the narrow-track rule belongs in the contract, add "; on a track too narrow for both labels they centre on the track ends". `DESIGN.md:604` (C4): "Lines you crossed" becomes "Time zones, equator, Arctic Circle".
- `DESIGN.md:178` documents dark `--iso-glass` as `#262423` while `apps/next/src/app/styles.css` has `#4f3e3a` (side note in `distill.md:945`; not part of D11, not changed). Decide which is right.

Catalog (f0-foundations, x-fixups):

- The C7 statement that a hand-added airline row survives a re-import is now true for `FZ` (in `PRIORITY_AIRLINES`, with a test). Rows whose code is outside `PRIORITY_AIRLINES` (`FT`, `FQ`, `FH`, `FA`, `FN` among them) are still dropped on a re-import; word the sentence so it does not promise more.

## Owner decisions and copy to approve

Decisions:

1. **D3, the Rankings Routes view is gone** with its per-year route bump (the recommended default). Moving that bump to the Routes chapter would be a separate item.
2. **`rankings:route-leader` lines deleted** (x-fixups). Approve, or ask for one of them in the `routes` slot (it would need a new trigger there). Nothing in the narrator now says that a route's count adds both directions; on the page only the `↔` notation carries it. Deleted lines: "A leading route here is {route}: flights {count}, both directions combined. A well-used line." / «{route}: перелётов {count} в обе стороны. Линия востребована.»; "Your top route is {route}: flights {count} across both directions. Direction filed separately." / «Вверху списка — {route}: перелётов {count}. Направления сложены.»; "{route} heads the route list: flights {count}, outbound and return counted together. A recurring connection." / «{route} возглавляет список: перелётов {count}, туда и обратно.»
3. **Records row naming (N6).** Rows read in key order (`AKL ↔ DOH`) under a headline that reads the flight's own direction (`DOH → AKL`), the spec's default. Alternative: origin-first of the more-flown direction (`DOH ↔ AKL`), matching the map pins and the headline; a one-line change in `pair` in `OV/sections/records/section.tsx`.
4. **Rhythm legend under a filter (N3 against D2).** Built: the legend is a unit scale with no sentence, so under a filter nothing in the legend says it is the whole journal's scale, while the hero says "Record month in this selection". Smallest fix if wanted: a filtered select label such as "Scale · whole journal" / «Шкала · весь журнал». Not built.
5. **Clock headline (D8).** The headline is now the busiest departure hour (owner default), not the earliest departure; the button cycles busiest, earliest, latest. `DESIGN.md:241` and `:566` contradict the code until the contract pass.
6. **Country ranks, drilled view (p-country, partly settled by FX5).** The breadcrumb button now toggles "Add filter" / "Remove filter", so the applied state is visible on that button. Nothing else in the drilled view shows that the region filter applies. Approve "Remove filter" / «Убрать фильтр».
7. **Stage rows (p-charts).** The hover tint is flush with the label and value; drop the two `.stage-hit` rules in `OV/charts/stage.css` if it reads cramped. A keyboard-focused zero row loses its stub under the tint (`--zero` equals `--hover-surface`). Rankings Airports rows copy the same tint on `.ov3-ranking-hit`.
8. **Zero card focus (q-hero-page note).** Pressing "Remove last filter" or "Clear filters" on the zero card unmounts it when the result becomes non-empty, so focus falls to `<body>` (true before S3 too). A follow-up could focus the hero region or the filter bar.
9. **S6 wording under All with ground data.** A result that keeps no ground trip is spoken "Showing 4 flights, 0 ground trips". Approve or ask to drop the zero half.
10. **"Clear range" focus (x-fixups open risk).** In the Period view, "Clear range" removes itself when the range came from a saved filter, so focus falls to `<body>`. Same class as FX1, not fixed.
11. **Aircraft scoped Makers title.** If the RU phone-sheet check shows «Все перелёты в выборке по производителям» pushing the Makers / Fleet control, the spec's fallback is to keep the scoped title on `span === 'full'` only.
12. **`aircraft:sample` first line** (owner-approved copy, unchanged): "The fleet below is a sample." / «Ниже — выборка. …» while the fleet sits above the narrator line.
13. **`apps/next/src/client/journal/ledger.css:53-60`.** The ledger's own sticky column header can still cover a focused row (S7 records it as out of scope); it needs its own issue.
14. **`apps/next/src/client/airport-models/airport-screen.css`, `.airport-history-total`.** Left proportional (a 28px display value); no rule to add. Recorded only.
15. **Files outside this pass in the checkout.** Untracked `.scratch/overview-opens-at-today/spec.md` (no area created it) and a modified `docs/skills/deploy-kuuki/SKILL.md` (no wave-2 area touched it; origin not established). Decide before committing.

Copy to approve (EN / RU). Wave-1 copy is in the "Copy for the owner to approve" sections of `p-filters-report.md`, `p-country-report.md`, `p-globe-report.md`, `p-layout-report.md` and `q-narrator-report.md` (narrator drafts, including "The list above keeps the receipts." / «Список выше всё помнит.» where the spec said "below"). Wave 2:

Rankings:

| Where | EN | RU |
| --- | --- | --- |
| Details heading (C4; decision 3 offers "Flight length, day and night, by year" / «Дальность, день и ночь, по годам») | By distance, time of day and year | По дальности, времени суток и годам |
| Inner disclosure, filtered | Compare with the whole journal | Сравнение со всем журналом |
| Inner disclosure, departure schedule | How day and night are counted | Как считаются день и ночь |
| Inner disclosure, flight length | Filter by flight length | Фильтр по дальности |
| Baseline name (table header, total line, bump legend) | Whole journal | Весь журнал |
| Airline caption, leader | 24 flights · 35% of your flights | 24 перелёта · 35% ваших перелётов |
| Airline caption, picked row | 2nd airline · 12 flights · 17% of your flights | 2-я авиакомпания · 12 перелётов · 17% ваших перелётов |
| Airline share base, filtered | of flights in this selection | перелётов в выборке |
| Airport share base, unfiltered | of all visits | всех посещений |
| Airport share base, filtered | of visits in this selection | посещений в выборке |
| Sole airline / filtered | your only airline / the only airline in this selection | единственная авиакомпания / единственная авиакомпания в выборке |
| Sole airport / filtered | your only airport / the only airport in this selection | единственный аэропорт / единственный аэропорт в выборке |
| Tile, full label | Most flown airline | Самая частая авиакомпания |
| Tile, half label | Most flown · 24 flights | Чаще всего · 24 перелёта |

Removed from Rankings: "Routes" view, "Top routes", "Travel patterns" heading, "Details", "Lifetime comparison", "Whole lifetime journal", «Вся история», "of airport visits", "Top airline", "Top", "Clear filter".

Routes and Records:

| Where | EN | RU |
| --- | --- | --- |
| Routes Details heading | Profile, home share, new routes | Профиль, доля дома, новые маршруты |
| Records Details heading | Shortest flight and busiest year | Короткий перелёт, активный год |
| Records, shortest flight disclosure | About this flight | Об этом перелёте |
| Records, busiest year disclosure | About 2019 | О 2019 годе |
| Records, duration disclosure | Time in the air | Время в воздухе |
| Records, longest flight disclosure | About the longest flight | О самом длинном перелёте |
| Records "Only …" | Only DOH ↔ NRT | Только DOH ↔ NRT |

Rhythm and Clock:

| Where | EN | RU |
| --- | --- | --- |
| Rhythm legend, select label | Scale | Шкала |
| Select options | Flights per month; Distance per month, km; Hours per month | Перелётов в месяц; Расстояние за месяц, км; Часов в месяц |
| History headline caption / filtered | Record month / Record month in this selection | Рекордный месяц / Рекордный месяц в выборке |
| History headline, other metric shown | by flights | по перелётам |
| Tie with one | tied with March 2020 | март 2020 — столько же |
| Tie with several | tied with 11 other months; tied with 2 other years | ещё 11 месяцев — столько же; ещё 2 года — столько же |
| Record outside the visible years | outside the years shown | вне показанных лет |
| Tile, Seasonality caption, Details label (multi-year) | Busiest month · all years | Самый активный месяц · все годы |
| History chart caption | Year by month · 2021–2026 | Год по месяцам · 2021–2026 |
| Rhythm Details heading | Peaks, gaps and daily activity | Пики, перерывы и активность по дням |
| Clock chart name without arrival times | Departures by hour · local time | Вылеты по часам · по местному времени |
| Clock coverage without arrival times | No arrival times recorded | Время прилёта не указано |
| Clock tile | Busiest hour; N departures | Самый частый час; N вылет / вылета / вылетов |

Removed: "Rhythm metric" with Flights / Distance / Hours; "Share of your record month…"; "Record month on the chart"; the Clock tile's "Earliest departure", "Earliest · route" and the date.

Continents and Aircraft:

| Where | EN | RU |
| --- | --- | --- |
| Continents Details heading | Time zones, equator, Arctic Circle | Пояса, экватор, полярный круг |
| Continents counter label | Time zones at your airports | Часовых поясов в ваших аэропортах |
| Continents Firsts description (assistive) | Each bar runs from the first year on that continent to 2026. | Каждая полоса идёт от года первого перелёта на континент до 2026 года. |
| Aircraft Details heading | Distance, time and all types | Расстояние, время и все типы |
| Aircraft tile and Makers Details | Share of all 69 flights, 5 with an unknown maker | Доля от всех 69 перелётов, из них 5 с неизвестным производителем |
| Same, filtered | Share of all 12 flights in this selection, 1 with an unknown maker | Доля от всех 12 перелётов в выборке, из них 1 с неизвестным производителем |
| Unknown reading, filtered | 8% of all flights in this selection have an unknown maker | 8% всех перелётов в выборке с неизвестным производителем |
| Headline with one known maker, filtered | 92% of all flights in this selection | 92% всех перелётов в выборке |
| Makers chart title, filtered | All flights in this selection by maker | Все перелёты в выборке по производителям |
| Makers caption prefix | Most-flown type: A320 ×27 | Самый частый тип: A320 ×27 |
| Waffle note | 1 cell ≈ 1% of flights · exact counts in legend | 1 ячейка ≈ 1% перелётов · точные числа в легенде |

Page, hero and narrator:

| Where | EN | RU |
| --- | --- | --- |
| Zero card title and announcement | Nothing matches | Ничего не нашлось |
| Filter announcement, flights (screen reader) | Showing {count} flight(s) | Показан {count} перелёт; Показано {count} перелёта / перелётов |
| Filter announcement, ground | Showing {count} ground trip(s) | Показана {count} поездка по земле; Показано {count} поездки / поездок по земле |
| Filter announcement, All with ground data | Showing 69 flights, 1 ground trip | Показано 69 перелётов, 1 поездка по земле |
| Hero country source | in your Passport; by air and ground (replaces "in total") | в паспорте; по воздуху и по земле |
| Hero distance note | includes {km} km by ground | включая {km} км по земле |
| Next strip route | DXB → MLE (was DXB–MLE) | same |
| Welcome "single" line route | One flight, TBS → IST. Every journal starts with one. | Один перелёт, TBS → IST. Любой журнал с чего-то начинается. |
| Country breadcrumb toggle | Remove filter (beside Add filter) | Убрать фильтр (beside Добавить фильтр) |
| Empty-state button, every chapter | Clear filters | Сбросить фильтры |

Wave-1 strings now visible through wave-2 wiring: "Sections cover flights only, so Ground has none." / «Разделы рассказывают только о перелётах, поэтому в режиме «По земле» их нет.»; "Show all travel" / «Показать все поездки»; the ending "N flights in your journal since DATE" / «N перелётов в вашем журнале с DATE».

## Browser checks nobody has done

Nothing in waves 1 or 2 was seen in a browser. Wave-1 lists are in the "Browser checks" sections of `f0-foundations-report.md`, `p-charts-report.md`, `p-country-report.md`, `p-filters-report.md`, `p-globe-report.md`, `p-layout-report.md`, `p-ui-report.md` and `q-narrator-report.md`; each still applies. Extra from wave 1: S7 scroll padding on the Capture route popover (`capture/route-card.tsx:108`), the Import airport picker (`import/airport-picker.tsx:54`) and the Import unconfirmed-saves jump (`import/unconfirmed-saves.tsx:14`) on a phone and at 1440px; T1 visual pass over routes outside Overview whose stylesheets set no `font-variant-numeric`. Use `/dev/overview` (board), `?fixture=aggregate`, `?fixture=zero`, `?fixture=empty`; S2 and N2 need an account with ground trips.

Rankings:

1. Hero name at 1280 and 1440 (a long airline name wraps, card grows, nothing overlaps "Only …"); phone sheet at 390 and 320 (28/44 plain text, ellipsis beside "Only QR", hero band 96px).
2. Half tile at 390 and 320, EN and RU: name at most two lines, the RU label may wrap, neighbour tile keeps the same height (up to about 46px taller in RU).
3. Airline ring on desktop: 280px SVG with a 240px ring centred; codes outside the ring clear of the picked contour; picked code `--text` and bold; narrow wedges and a single-wedge ring have no code; the bento row at 1280 and 1440 still lines up with the card 40px taller. Sheet ring unchanged, no codes.
4. Legend on desktop: muted mono code before each top-five name; the applied "✓" still leads; long names end in an ellipsis.
5. Airports rows on desktop: the whole 72px row tints with `--hover-surface` on hover (fine pointer) and keyboard focus, 6px corners; no tooltip unless the name runs past two lines. In the sheet: no tooltip unless the name is cut.
6. Details heading on one line at 390 in EN and RU; RU may wrap at 320. Inner disclosures match the sibling "Rank by year" (focus ring, hover, pressed; no inset box, no selection contour); the default open and closed states per view and under a filter.
7. "Add times": outlined dense button under the departure legend; 44px hit area on a coarse pointer; opens the Journal filtered to flights without times.
8. Captions: unfiltered, filtered, picked, sole airline (one-flight account, a filter to one airline), EN and RU; the sheet's two-line clamp holds for "2nd airport · 12 airport visits · 9% of visits in this selection".
9. Narrator under Rankings follows the view (Airlines line, Airports line, back to Airlines after leaving the chapter). Airport return from Rankings restores the Airports view and the picked row.

Routes and Records:

10. T3 at 390 and 320, EN and RU: Records half tile reads «Самый длинный ·» / «DOH → AKL»; Routes tile `IST ↔ TBS ×11` stays whole; the Routes hero caption keeps `×N` with its pair; Records hero captions never break inside a pair; the 28px mono lead route in `.ov3-record-route` (about 151px) fits the Details inset at 320.
11. C4 at 320 in RU: both Details headings take two lines (accepted); chevron centred; again at 200% text. C1: «Об этом перелёте» on one line in a 220px desktop inset; "About 2019" and "Time in the air" on one line at 320.
12. C7 in RU: «Январь» / «Декабрь» under the month bars; the sentence under «О 2019 годе» opens with a capital; «Пик: сентябрь, …» stays lowercase.
13. D10 merge 3, Records "About the longest flight" in light, dark and each accent: the `--mark-peak` track fill and the `--text` previous-best tick are distinct from the `--surface` track. Merge 4: Routes per-year bars have 2px corners, legend swatches keep 3px. Routes per-year labels with 5 digits ("1,524") over a ~20px bar.
14. S12: a Routes row tints and shows no tooltip; right-click opens the actions under the bar. A Records row shows its tooltip under the bar and the next row's label stays readable.
15. N6 on `?fixture=aggregate`: Routes stage values read "1,516" / «1 516» and match the caption; at least 8px between the longest bar and its value.

Rhythm and Clock:

16. Rhythm History at 1280 and 1440, EN and RU, light and dark: one segmented control; "Show all years, 2014–2020" is an outlined 32px button directly under the grid; the legend ends with the Scale select (44px) and the heat key; no "0" inside any cell; zero cells keep the quiet fill.
17. Details "Year by month" in the phone sheet at 320 in RU: «Шкала» and its select wrap without horizontal scroll.
18. Scale switched to Distance and Hours: cell colours, numerals, mark names and legend unit change together; the History hero caption gains "by flights". On an hours scale whose busiest month is under about 20 minutes, level 1 may print "≤0" (accepted).
19. Board: hero "September 2019 · 4 flights · Record month · outside the years shown", chart caption "Year by month · 2021–2026", stamper 09/19; the figure button moves to a visible month; "Show all years" removes the note (range 2014–2026). Stamper with every month as marks has no lag on a long journal; reduced motion shows no stamp animation.
20. Clock with no arrival times: full-height single-sided columns from a bottom baseline, night band intact, no "0 arrivals", Details says "No arrival times recorded". With some arrival times: mirrored chart as before.
21. Clock tile (half and full) and sheet agree on the busiest hour, "Busiest hour", "N departures" and the alarm-clock figure. Rhythm half tile in RU takes up to three lines without clipping and the value is capitalised. Clock hero caption at 390 in RU on the earliest and latest steps keeps "AAA → BBB" whole.

Continents, Aircraft, Timeline:

22. D5, Continents Firsts at desktop, 390 and 320: axis under the rows, left tick the earliest first year, right tick the current year, each bar starts at its year, nothing clipped in the 206px (desktop) or 176px (sheet) band; Flights ↔ Firsts animates, reduced motion swaps; 27px rows with the "No flights" note; a picked unflown continent is a stub reading "—".
23. D10: "Clock shift by year" bars and ghost outlines share a 2px corner.
24. D11: with a maker picked only its door is coloured; other doors neutral in light and dark under each accent. "Most-flown type: A320 ×27 · …" on desktop and in the sheet in EN and RU; "A320 ×27" never splits.
25. N5: RU sheet at 360 under a filter: «Все перелёты в выборке по производителям» wraps to a second line and does not push the Makers / Fleet control (see owner decision 11). N4: the tile line and its RU form at 390 and 320 wrap inside the text column.
26. C4 at 320 in RU: «Пояса, экватор, полярный круг» may take two lines; «Расстояние, время и все типы» fits one. T3: Equator and Arctic labels keep "DOH → AKL" on one line at 320.
27. S12: Continents Flights and Aircraft Fleet rows show no tooltip unless the name is cut; a Firsts row shows "Asia, 2014".
28. C9: range sliders announce "Feb 29, 2020"-style dates with a screen reader (RU: the locale's medium date).

Page, hero, filters, globe:

29. S3 zero card at 1440, 390 and 2560, in dark theme and at 701 to 1023px (16px padding).
30. S2 with ground data: under Ground the line and "Show all travel" sit under the globe band; the button restores the sections and leaves the scope control on All, focused and in view (the page scrolls to the filter bar).
31. S6 with NVDA or VoiceOver on `/dev/overview`: one announcement for choosing a year, one for clearing it, the scope sentence only for a scope change, and one for a filter changed from the phone sheet's filter row (if that is silent, the page region is hidden behind the modal sheet and must move inside it).
32. T7 with ground data in All: 24px under the disclosure, 8px above the first section or tile. N2: the distance note wraps under its value on a phone and below the 15rem container step; Flights distance plus the note equals All distance.
33. C8 and T3: the Next strip pair on a 320px phone in EN and RU. T1: hero figures show no widened 1s in EN and RU.
34. FX1: after a pointer press on "All filters" or a facet row the newly focused element shows no focus ring; after Enter or Space it does. In the phone sheet a bottom row ("Departure hour") opens its facet scrolled to the top, going back scrolls the row into view, no on-screen keyboard opens. A screen reader reads the newly focused control. The search-result check icon is centred in both themes and labels do not move.
35. FX5: at 320 in EN the breadcrumb ("All regions", the region name, "Remove filter") wraps cleanly; whether a screen reader announces the new name while focus stays on the button.
36. FX3: the Welcome heading does not break inside "TBS → IST" at 320.
37. Escape on a picked reading inside a desktop card returns to the headline in every chapter; with an open tooltip the first Escape closes it (Records: second Escape returns); in the phone sheet Escape closes the sheet.
38. Dark theme and reduced motion for all of the above.
