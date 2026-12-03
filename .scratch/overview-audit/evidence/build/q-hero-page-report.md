# q-hero-page report

Area: hero card, page shell and Overview copy. Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. Nothing committed.

Files changed (all under `apps/next/src/client/overview/`):

- `copy.ts`
- `hero/hero-panel.tsx`, `hero/hero.css`, `hero/next-strip.tsx`, new `hero/hero-panel.test.tsx`
- `page/overview-page.tsx`, `page/overview-page.test.tsx`, `page/page-states.tsx`, `page/page.css`, `page/scope-title.ts`
- new `labels.test.ts`
- `filters/chip-label.test.ts` (the one C8 addition)

Not touched: `labels.ts`, `sections/registry.ts`, `sections/section-loading.tsx` (no finding in this run changes them).

## Done

- **S3 (done).** A filter that matches nothing now shows one card in the figures region, after the filters and before the globe on a phone. `page/overview-page.tsx` renders `firstRun ? <FirstRun /> : zero ? <ZeroResult /> : <HeroPanel />` and no longer renders `ZeroResult` below the globe band. `page/page-states.tsx`: `ZeroResult` is a `<section class="ov3-zero" aria-labelledby="ov3-zero-title">` with an `h2` "Nothing matches" / «Ничего не нашлось», the conditions line without the old "Nothing matches: " prefix, the narrator or Ground note, and the two buttons. `page/page.css`: `.ov3-zero` joined the card selector list, became a grid with 8px gap, shares the first-run heading rule, gets 16px padding up to 1023px and `align-self: start` in the 2176px layout; the three dead `.ov3-zero-figures` rules are gone. `hero/hero-panel.tsx`: every zero branch and the `isZeroScope` import are removed. `copy.ts`: `S.zeroTitle`. Tests in `page/overview-page.test.tsx`: desktop and phone (heading and both buttons inside `[data-region="figures"]`, no `.ov3-hero-panel`, no em dash in the region, no section or surface, no ending), and two Ground zero cases.
- **N2 (done).** `hero/hero-panel.tsx`: the country source is never blank ("in your Passport", "last published total", "by ground", "by air and ground", "by air"); in the All scope the distance row adds "includes N km by ground" / «включая N км по земле» when completed ground journeys contribute, computed from the two rounded figures. `allTravel` ("in total") is removed. New `hero/hero-panel.test.tsx` covers the spec table as one `it.each` (8 rows), the Ground lead, and the D9 Journal line.
- **S2 (done).** `page/overview-page.tsx` mounts `<FlightsOnly onShowAll={showAllTravel} />` when the scope is Ground and the result is not zero. The handler checks `isCurrent()`, focuses the first scope radio (falling back to the `h1`) and clears the scope. `page/page.css` styles the Ground variant and resets the T7 margin and padding. Tests: the existing Ground test now checks the line is outside `.ov3-layout-status`, the button restores the sections, and the "All" radio is checked and focused; a Russian case; two Ground zero cases showing neither the line nor the button.
- **S6 (done, step 2 and copy; step 1 is p-layout's).** `page/overview-page.tsx`: the page status region announces a filter change. It tracks the effective scope and `JSON.stringify(filter)`; the first payload and first run say nothing; a scope change says the existing scope sentence; otherwise it says the result line (`resultLine`): the zero card's words, the ground count, the flight count, or both counts in All with ground data. The text sits in a `<span key={tick}>` so a repeated sentence is read again. Reorder announcements use the same region. `copy.ts`: `forms.shownFlights`, `forms.shownGround`, `forms.groundTrips`. Tests: EN (zero to zero replaces the node, zero to "Showing 4 flights", exactly one `[aria-live]` element with text once the cards are out), scope change, Ground zero wording and count, and RU one, few and many.
- **S11 (done).** `page/overview-page.tsx` passes `blank={firstRun}` to `OverviewGlobe`. The first-run-after-revalidation test now checks that "Fullscreen" and the "Visits per country" list exist before and are gone after. Per the settled A3 reading, nothing asserts that Tab skips the map.
- **S1 (done, verification only).** `S.periodFiltered`, `S.periodClear`, `S.periodClearName` and `S.clearAll` are present in `copy.ts`; nothing was added twice.
- **T7 (done).** `page/page.css`: the country disclosure sits 4px under the globe card (`margin-block-start: -12px` on `.ov3-overview-workspace > .globe-country-evidence`); `.ov3-flights-only` is `margin: 8px 0 -8px; padding-inline: 4px`. CSS only, so the check is a Playwright request.
- **T9 (done, step 3 and page tests).** `page/overview-page.tsx` passes `flights={all.figures.flights}` and `since={all.figures.firstDate}` to `HiddenFooter`. Tests: the ending is absent on first run, in Ground and at zero; under an airline filter the page shows "69 flights in your journal since …" (the whole journal, not the filtered count).
- **T10 (done, the T10a part in this area).** `page/page.css`: deleted `.ov3-globe-region .globe-top-left { inline-size: … }` and its phone override; neither could match.
- **T1 (done, this area's part).** `hero/hero.css`: removed `font-variant-numeric: tabular-nums` from `.ov3-hero-lead dd` and `.ov3-hero-row dd`.
- **A5 (done).** `page/page.css`: `reading-flow: grid-rows` on `.ov3-globe-band`. The check is the Playwright case the spec names.
- **C8 (done, this area's part).** `page/scope-title.ts`: `case 'routes': return routeArrow(code)`, which fixes route chips, picker options, the zero-card line and the chip remove label. `hero/next-strip.tsx`: the route reads "AAA → BBB" in the text and in the accessible name. `hero/hero.css`: `white-space: nowrap` on `.ov3-next-route` so the pair cannot break (the T3 note for C8). Tests: the C8 case in `filters/chip-label.test.ts`; the phone page test checks the button name and the visible route.
- **C3 (done, change 3).** `page/page-states.tsx` uses `t(S.clearFilters, locale)`. The "Clear range" label in `overview-page.tsx` is untouched, as the spec says.
- **C1 (done, change 7).** `copy.ts`: `archivedIncluded` deleted.
- **C7 (done, test 3 and the page part of test 2).** New `labels.test.ts`: every airline on the board has a name that is not its code. The Russian phone test checks the Rhythm tile value starts with a capital Cyrillic letter.
- **C6 (done, test 4).** `page/overview-page.test.tsx`: the Rankings narrator has no airport line on first render and no airline line after the Airports radio. It passes: q-rankings has published the view.
- **D9 (done).** No code change needed here. Tests expect the new facet names: "Journal omits time of day." / «В журнале без фильтров «время суток».» in the hero, and "Time of day · Night" in the zero card.
- **D1 (verified).** `overview-page.tsx` mounts `CountryRanks` with `key={ownerKey}` behind `!firstRun`; nothing to change.
- **C5 (done, page test 4).** Phone: the Rankings tile shows "Turkish Airlines" and no text starts with "Top · "; in Russian it contains «Чаще всего» and not «Главная». Passes with q-rankings' tile.
- **C9 (done, page test 2).** Phone: the sheet dialog is named `/^Rankings, \d+ of \d+$/`.
- **S5 (done, page test).** Phone sheet: "All flights" has `aria-haspopup="dialog"` and `aria-expanded` false, true while the filter sheet is open, false after Escape; an applied "Airline · Turkish Airlines" chip carries the same two attributes before opening.
- **T3 (done for the Next strip).** See C8: the pair is kept together by CSS, the accessible name keeps ordinary spaces.

## Deviations from spec

1. **N2 change 3** says the distance note is shown when `!zero && …`. There is no `zero` in `HeroPanel` any more (S3 wins): the card is not rendered at zero.
2. **S3 test filter.** The spec suggests `airlines: ['ZZ']`. The tests use `{ airlines: ['BA'], period: { years: [2014] }, departureBands: ['night'] }`, a real combination with no flights, so the conditions line can be asserted with real names and covers D9.
3. **S6 test for "a change to a zero result".** The provider reads saved preferences once, so the page tests can only change the filter through controls. The test goes from one zero result to another with "Remove last filter" and expects "Nothing matches" twice in a replaced node. No unit test drives a non-zero result to zero; both go through the same `resultLine`.
4. **S6 and first run.** A filter change that lands on first run (an empty account whose saved filter is cleared) says nothing, following "first run and the first payload say nothing".
5. **S6 and a scope change into a zero result.** The scope sentence alone is said, as the spec orders the cases; the zero wording is not added.
6. **T3 note for C8** asks for `noBreak` on the Next strip pair. The pair is its own element, so it gets `white-space: nowrap` (T3 step 3's treatment for element-wrapped pairs); no U+00A0 reaches the accessible name.
7. **S3 dark theme.** `.ov3-zero` is not in the dark-theme rule `:is(.ov3-globe, .ov3-hero, .ov3-section)`; the spec says "same card as first run", and `.ov3-first-run` is not in that rule either.
8. **S5 page test.** The applied facet chip is read before opening only; the open and close cycle is exercised on "All flights".
9. **Found on the way, fixed.** `S.airports` lost its only reader with the hero's zero branch, so it is deleted from `copy.ts`.
10. **Not written:** the O1 page test "a hide does not re-render the other chapters" (`optimize.md:69`). It belongs to the later performance pass.

## Exports other areas will consume

- `copy.ts`: `S.zeroTitle = p('Nothing matches', 'Ничего не нашлось')`; `forms.shownFlights`, `forms.shownGround`, `forms.groundTrips` (all `CountForms`). Removed: `S.archivedIncluded`, `S.airports`.
- `page/page-states.tsx`: `ZeroResult()` renders `<section class="ov3-zero" aria-labelledby="ov3-zero-title">` with `<h2 id="ov3-zero-title">`; it is mounted inside `[data-region="figures"]`.
- `page/overview-page.tsx`: `.ov3-layout-status` holds one `<span>` whose key changes with each announcement. Module-private `resultLine(scope: OverviewScope, filter: OverviewFilter, grounded: boolean, locale: Locale): string`.
- `page/scope-title.ts`: `scopeTitle` writes a route value as `routeArrow(code)` ("DOH ↔ TBS").
- `hero/hero-panel.tsx`: `HeroPanel` no longer reads `filter` from `useOverview()` (only `JournalLink` does). The distance note is `[data-record="km"] .ov3-hero-note`; the country source is the first `.ov3-hero-note` in `[data-record="countries"]` and is always present.
- `hero/next-strip.tsx`: `.ov3-next-route` text and the button name use "AAA → BBB".

## Requests

- [playwright] A5, `apps/next/tests/overview-adapt.test.ts` at 1440x900: `CSS.supports('reading-flow', 'grid-rows')` is true and `getComputedStyle(document.querySelector('.ov3-globe-band')).readingFlow === 'grid-rows'`; Tab from the last filter control enters `.ov3-globe-region` before `[data-region='figures']`. At 390x844 the first focused element is inside `[data-region='figures']`.
- [playwright] T7, `apps/next/tests/overview-polish.test.ts` at 1440 and 390: top of `.globe-country-evidence` minus bottom of `.globe-card:not(.globe-card-fullscreen)` is 4px within 1px.
- [playwright] T1, same file at 1440: no `tabular-nums` in the computed `font-variant-numeric` of `.ov3-hero-lead dd` and `.ov3-hero-row dd`.
- [playwright] S3, `/dev/overview?fixture=zero`: at 1440x900 the right column holds a card titled "Nothing matches" with the conditions line, the narrator and both buttons, and nothing but country evidence below the globe band; at 390x844 the card starts under the filter bar with both buttons in the first viewport; at 2560x1440 the card is as tall as its content, not as tall as the globe.
- [playwright] S11, `/dev/overview?fixture=empty`: no legend and no "Fullscreen" button on the globe.
- [playwright] C8 at 320px wide: `.ov3-next-route` ("AAA → BBB", 28px mono) stays on one line and does not overflow the Next card.
- [contract] `DESIGN.md:535` (S2): append after "Ground leads with distance and retains geography, without flight-only facts.": "Sections describe flights only: with ground data under All a muted line above them says "Below: flights only", and under Ground one line in their place says so and offers Show all travel / Показать все поездки."
- [contract] `DESIGN.md:535` (A5): add after "…the figures (right).": "The DOM order stays filters, figures, globe at every width, so the server's first paint is final; from 1024px the band sets reading-flow: grid-rows, so keyboard focus and the accessibility tree follow the visual order (globe, then figures) in browsers that support it."
- [contract] `DESIGN.md:622` (S3): replace the filtered-zero sentence with "Filtered zero keeps chips and ghost context. One card takes the place of the figures card (after the filters and before the globe on phones): the title Nothing matches / Ничего не нашлось, one line naming the conditions ("Перелёты · Период · 2024 · …"), the narrator and its actions (Remove last filter and Clear filters). There are no em-dash figures and no sections." `DESIGN.md:551`: "Country source and last-published/pending labels remain tied to real scoped data." `DESIGN.md:590`: "page-level line" becomes "page-level card".
- [contract] `DESIGN.md:622` (S11): first sentence becomes "First run retains a still globe, without legend or Fullscreen and turned to the visitor's own longitude (from the browser's time zone), and Import/Add CTA with a narrator, without figures, filters or sections."
- [contract] `DESIGN.md:549` (N2): replace the countries sentence with the spec's text (source always named; "includes N km by ground" in All scope as a composition label). ADR 0013 near line 86: the `HeroPanel` bullet from `specs/numbers.md:183`.
- [contract] ADR 0013 under `OverviewPage` (S6): "One status region announces a filter change (scope sentence, or the scoped count, or the zero line); chapter cards announce only picks, through their own status node."
- [contract] `DESIGN.md:553` (T7): "The disclosure sits 4px under the globe card; with ground data in All scope the line Below: flights only / Ниже — только перелёты sits 8px above the first chapter, 24px below what precedes it."
- [contract] `DESIGN.md:624` (T9): the page-ending sentence from `specs/polish.md:531`.
- [contract] `DESIGN.md:618` (C8): the route notation rule from `specs/copy.md:944`, placed after the T1 rewording of "and numbers are tabular".
- [perf] O1: `page/overview-page.tsx` now derives two more pieces of state during render, `announcement { text, tick }` and `announced { scope, filter }`, keyed on `JSON.stringify(filter)`. When the store reads are split, the status region needs the applied filter and the scope from the same render, or the spoken count goes stale. `HeroPanel` no longer reads `filter`. The O1 page test (`optimize.md:69`) is not written.
- [integrator] `page/page.css` still holds rules with no markup I could find by search: `.ov3-page-heading`, `.ov3-scope`, `.ov3-globe` (with its dark-theme and `[data-globe='ghost']` rules), `.ov3-blank-globe`, `.ov3-pending-label`, `.ov3-actions a`. They are outside this run's findings and are left in place; confirm and delete in a follow-up.
- [integrator] `src/client/overview/missing-aircraft.test.tsx`, "opens the retained review in a sheet for the period…": timed out once when all Overview tests ran in parallel and passed alone. Whoever owns that file should give its first `findByRole` a longer wait.
- [integrator] `copy.ts`: `S.airports` is deleted (no reader left in `apps/next/src`). If another area adds a reader in this run, the type-check will name it; restore `airports: p('Airports', 'Аэропорты')` then.
- [owner] Approve the copy listed under "Copy for the owner to approve".

## Playwright cases the specs ask for

- A5: computed `reading-flow` and tab order at 1440x900 and 390x844 (`specs/adapt.md:374`).
- T7: 4px gap under the globe card at 1440 and 390 (`specs/polish.md:399`).
- T1: hero figures are not tabular at 1440 (`specs/polish.md:53-57`).
- S3: zero card position and height at 1440, 390 and 2560 (`specs/state.md:251-253`).
- S11: empty account has no legend and no Fullscreen (`specs/state.md:783`).
- C8: Next strip route width at 320px (`specs/copy.md:968`).

## Browser checks

- S2: needs an account with a ground trip (no dev fixture has one). Under Ground the line and "Show all travel" sit under the globe band; pressing the button restores the sections and leaves the scope control on All, focused and in view.
- S6 with NVDA or VoiceOver on `/dev/overview`: choosing a year gives one announcement, clearing it gives one, a scope change gives the scope sentence only, and a filter changed from the phone sheet's filter row is announced once. If the last one is silent, the page region is hidden behind the modal sheet and has to move inside it.
- T7 caption margins with ground data in All scope: 24px under the disclosure, 8px above the first section or tile.
- S3 zero card in dark theme and at 701 to 1023px (16px padding).
- N2 on an account with ground travel: the distance note wraps under its value on a phone and below the 15rem container step; Flights distance plus the note equals All distance.
- C8 and T3: the Next strip pair on a 320px phone in EN and RU.
- T1: the hero's "111,098"-style figures show no widened 1s in EN and RU.

## Copy for the owner to approve

- Zero card title and announcement: "Nothing matches" / «Ничего не нашлось».
- Filter announcements (screen reader only): "Showing {count} flight(s)" / «Показан {count} перелёт», «Показано {count} перелёта», «Показано {count} перелётов»; "Showing {count} ground trip(s)" / «Показана {count} поездка по земле», «Показано {count} поездки по земле», «Показано {count} поездок по земле»; in All with ground data the two are joined: "Showing 69 flights, 1 ground trip" / «Показано 69 перелётов, 1 поездка по земле».
- Hero country source: "in your Passport" / «в паспорте»; "by air and ground" / «по воздуху и по земле» (replaces "in total" / «всего»).
- Hero distance note: "includes {km} km by ground" / «включая {km} км по земле».
- Next strip route: "DXB → MLE" in place of "DXB–MLE".
- Wave-1 strings now visible on the page through this area's wiring: "Sections cover flights only, so Ground has none." / «Разделы рассказывают только о перелётах, поэтому в режиме «По земле» их нет.»; "Show all travel" / «Показать все поездки»; the ending "N flights in your journal since DATE" / «N перелётов в вашем журнале с DATE».

## Checks run

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/page src/client/overview/hero src/client/overview/labels.test.ts src/client/overview/filters/chip-label.test.ts src/client/overview/filters/filter-bar.test.tsx src/client/overview/layout`: 16 files, 100 tests passed.
- `pnpm --filter @kuuki/next exec vitest run src/client/overview` (every Overview test, after the last edit): 73 of 74 files and 628 of 629 tests passed. The one failure is not in this area: `src/client/overview/missing-aircraft.test.tsx`, "opens the retained review in a sheet for the period…", timed out waiting for a button while the sheet still read "Loading flights…".
- `pnpm --filter @kuuki/next exec vitest run src/client/overview/missing-aircraft.test.tsx` on its own: 19 of 19 passed, so the failure above is a timeout under the parallel run, not a broken test.
- `pnpm --filter @kuuki/next exec tsc --noEmit` (after the last edit): no errors, in my files or anyone else's.
- `pnpm exec oxfmt --check` on the 12 changed files, and again on `copy.ts` and `page/overview-page.tsx` after the last edit: all formatted.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/copy.ts src/client/overview/hero src/client/overview/page src/client/overview/labels.ts src/client/overview/labels.test.ts src/client/overview/filters/chip-label.test.ts`: no findings.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".
- Non-breaking spaces: none in the new or edited files except the five lines of `hero/hero-panel.tsx` that already held them at `HEAD`.
- Baseline before this area's edits: 4 files, 18 tests passed.

## Open risks

- The S6 announcement is unit-tested for its text and for a single live node, not for what a screen reader says. `aria-atomic` with a replaced child needs the manual pass above, including from inside the phone sheet.
- S2 moves focus to the "All" radio before the scope changes; the page then scrolls to the filter bar. That is the spec's choice and needs a look on a phone with ground data.
- The C5, C6, C7 tile and narrator assertions in `page/overview-page.test.tsx` depend on q-rankings and q-rhythm-clock. They pass against the checkout as it stood when I ran them; a later change to those tiles can break them.
- The phone page tests stub `matchMedia` for `(max-width: 700px)`, the query `ui/use-mobile.ts` uses today. If A9 changes that breakpoint, every phone case in this file needs the new query.
- `src/client/overview/missing-aircraft.test.tsx` (not this area's file) timed out once in the full parallel run and passed alone. Its first sheet test takes over a second under load, against the default one-second wait; expect it to flake in the whole-checkout run.
- `reading-flow: grid-rows` is ignored by browsers without support; order there is unchanged, as the spec accepts.
- `.ov3-zero` and `.ov3-flights-only[data-scope='ground']` are styled without a browser pass in this run.

## Review

Independent review of this area against the six specs and wave-1 requests 1 to 14. No earlier reviewer edits or partial Review section were found in these files.

Checked, finding by finding:

- S3: `overview-page.tsx` picks first run, then the zero card, then the hero inside `[data-region="figures"]`, and the old zero arm under the globe band is gone. `ZeroResult` is a `section` labelled by its `h2`, and the conditions line no longer has the prefix. `page.css` matches the spec's six bullets (card list, grid, shared h2 rule, muted context, 16px up to 1023px, `align-self: start` at 2176px), and the dead `.ov3-zero-figures` rules are deleted. The hero's zero branches and the `isZeroScope` import are removed. Nothing in `hero.css` still refers to a zero or dash state.
- N2: the country source is never blank and follows the spec's four-way rule, with `groundKm` taken from the two rounded figures. `allTravel` is removed. As the S3 ruling says, no `!zero` guard was added. The 8 table rows plus the Ground lead are one `it.each` scoped to `[data-record]`, and each row fails against HEAD.
- S2: `FlightsOnly onShowAll` is mounted only when `groundOnly && !zero`. The handler checks `isCurrent()`, focuses the first radio (falling back to the `h1`), then clears the scope. The ground rule resets T7's margin and padding. The button is 44px (`.ui-button`).
- S6: the derive-during-render logic matches the spec's case order: the first payload and first run say nothing, a scope change says the scope sentence, and otherwise `resultLine` says the result. The zero wording matches the card's (`isAviationFacetNote` is the same choice as `page-states.tsx`). The keyed span replaces the node so a repeated sentence is read again. The RU forms are correct for 1, 2, 5, 11 and 21.
- S11: `blank={firstRun}` is passed, and the revalidation test asserts that Fullscreen and the legend are there before and gone after. Nothing asserts that Tab skips the map (A3).
- T1, T7, T9, T10a, A5: the CSS and props match the spec text exactly.
- C8: the `routes` case is in `scopeTitle`, and the Next strip text and name use "→". No test outside this area asserted the raw `AAA-BBB` chip text (searched).
- C3, C1, S1, D1, D9, C5, C6, C7, C9, S5: present as reported. `S.airports` and `S.archivedIncluded` have no reader left in `apps/next/src` or `packages`. Every wave-1 key from request 13 is still there.

Fixed: nothing. I found no defect in this area's files.

Checks:
- `pnpm --filter @kuuki/next exec vitest run src/client/overview/page src/client/overview/hero src/client/overview/labels.test.ts src/client/overview/filters/chip-label.test.ts src/client/overview/filters/filter-bar.test.tsx src/client/overview/layout`: 16 files, 100 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: no errors.
- oxlint on the area: clean. `oxfmt --check` on the area: clean.
- `node scripts/comments.mjs check`: none above baseline.

Remaining. These need a browser and cannot be decided by unit tests:
- S3 card position and height at 1440, 390 and 2560, and in dark theme.
- T7 4px gap and caption margins.
- A5 `reading-flow` tab order.
- S6 with a real screen reader, including a filter changed from the phone sheet.
- C8 Next strip at 320px.
- T1 figures look.
The Playwright requests and browser checks listed above cover each of these.

Notes for the owner, not defects:
- S6 under All scope with ground data follows the spec literally. A result that keeps no ground trip (an aviation facet, or a period without one) is spoken as "Showing 4 flights, 0 ground trips".
- Pressing "Remove last filter" or "Clear filters" on the zero card unmounts the card when the result becomes non-empty, so focus falls to `body`. This was already true before S3 moved the card, and no spec asks for a change. If it is wanted, it is a follow-up: focus the hero region or the filter bar after the action.

No new requests.
