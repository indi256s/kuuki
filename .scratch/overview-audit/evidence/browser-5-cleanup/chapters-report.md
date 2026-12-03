# QA5 chapters: Chapters, capture and counts

Worktree: /home/indi256/kuuki/.claude/worktrees/overview-audit-fixes (base f9c7bd31, wave diff base dcf58080).
Browser: agent-browser session `qa5ch`, hot reload :3000 /dev/overview; scripts in qa5/chapters/*.js. Screenshots in qa5/chapters/ at viewport size.

Status: all eight tasks done; checks pass for this area (see Checks).

## Task 1. Missing-aircraft count bound to its noun (done)

Change: apps/next/src/client/overview/copy.ts `noAircraft` forms bind the counted phrase with `noBreak` where the copy is written: `${noBreak('{count} flights')} have no aircraft listed`, `${noBreak('У {count} рейсов')} не указан самолёт` (every plural form; RU also keeps the one-letter «У» with the number). missing-aircraft.tsx is unchanged: `formatCount` fills the bound form.
Result: "5 flights have no aircraft listed", «У 5 рейсов не указан самолёт».
Tests: missing-aircraft.test.tsx new it.each (en 1/5, ru 1/5/22) asserts the exact bound line. aircraft/section.test.tsx binding test no longer skips `.ov-missing`; with the old copy restored it fails (2 failed, en and ru), with the fix it passes.
Browser: not visible on /dev/overview (the review row is hidden for ownerKey 'dev'), so verified by unit test only.


## Task 2. Narrator numbers bound to their units (done)

Change: apps/next/src/client/overview/narrator/pick.ts `lineOf`, the one place every Overview corpus line is filled. Before `fill`, the chosen template binds, with `noBreak`, (a) `{a} of {b}` / `{a} из {b}` when both are numeric, and (b) every numeric placeholder, with an optional `%` or `°`, to the word after it; when that word is a short abbreviation followed by another (RU «ю. ш.») the chain is bound too. A placeholder counts as numeric when it is a number or a digit string (years, `07:00`) and has no word formatter; `yearMonth` and `day` word values are bound whole (`April 2014`, «апрель 2014 г.»). No corpus line changed.
Result (browser, /dev/overview board, 1440, ⍽ = U+00A0): RU «около 16,1⍽ч.», «апрель⍽2014⍽г. — июль⍽2017⍽г., 40⍽мес.», «9⍽из⍽69»; EN "about 16.1⍽h", "83%⍽on routes", "the 07:00⍽hour … 9⍽of⍽69⍽timed departures", "April⍽2014 to July⍽2017".
Tests: narrator/triggers.test.ts, it.each over fired lines (all three variants): duration (16.1⍽h, 16,1⍽ч), distance (14,535⍽km, 14⍽535⍽км), count (5⍽of⍽69, 5⍽из⍽69, 11⍽flights), latitude (37°⍽, 37°⍽ю.⍽ш.); plus a sweep that no fired EN/RU line leaves a numeric value (with % or °) apart from the word after it. The latitude cases failed before the `°`/abbreviation step.
Not changed: narrator/welcome.ts (activation ready step) also fills `formatCount` values with plain spaces. Binding them breaks apps/next/src/client/welcome/ready/ready-step.test.tsx (`/^2 countries, /`, `/12 flights left out/`), which is outside this area, so it is left as a request.

## Task 3. Countries disclosure no longer scrolls the page (done)

Cause: the shared open Disclosure body (`.ui-disclosure-panel[data-open='true'] > .ui-disclosure-inner`, ui.css) hangs 8px past its column's start and 4px past its end so outset focus rings inside the clipping body survive. The countries evidence sits flush with the workspace column (no card padding around it), so the 4px at the end became page overflow wherever no gutter absorbs it (the dev harness has none; the member shell's gutter hid it). Its children did not bleed: note, nav and list all stay inside x 0..column.
Change: apps/next/src/client/overview/globe/globe.css, `.globe-country-evidence .ui-disclosure-panel[data-open='true'] > .ui-disclosure-inner { margin-inline-end: 0; padding-inline-end: 0 }` (0,4,0 over the shared 0,3,0). The end-side bleed is not needed here: the full-width country rows use inset rings (`outline-offset: -2px`), and the nav buttons wrap from the start edge. The start-side bleed stays for the "All regions" ring at x 0.
Measured (document.scrollingElement; desktop Chrome with a 15px classic scrollbar, so clientWidth = viewport - 15), EN board:
| viewport | state | before scrollWidth / clientWidth | after |
| 1440 | closed | 1425 / 1425 | 1425 / 1425 |
| 1440 | open | 1429 / 1425 (inner x -8..1429) | 1425 / 1425 (inner x -8..1425) |
| 1440 | open, Asia drilled | | 1425 / 1425, rows x 0..384 |
| 1280 | open | 1269 / 1265 (inner -8..1269) | 1265 / 1265 |
| 1280 | closed | | 1265 / 1265 |
| 390 | open | 379 / 375 (inner -8..379) | 375 / 375, note/nav/list x 0..375 |
| 390 | closed | | 375 / 375 |
Trigger: x -4..257.4 with its text at x 0, the column's start, before and after at every width (the inline layout's -4px start margin, unchanged).
Screenshots: qa5/chapters/t3-countries-en-1440-open-before.png (horizontal scrollbar), qa5/chapters/t3-countries-en-1440-open-after.png (none).
Tests: CSS-only layout change; jsdom has no layout and CODING_STANDARDS rules out tests that inspect implementation strings, so it is covered by the browser measurements above.

## Task 4. Records lead route fits its inset (done)

Change:
- sections/records/section.tsx: every record route (`.ov3-record-route`: lead, shortest flight, Time in the air) is written `noBreak('DOH →') + ' AKL'`, so it can never break between a code and its arrow and its only break opportunity is after the arrow. The lead route carries `--route-ch` (its character count; Paper Mono sets every glyph of a route, arrow and space included, at 0.606em, measured).
- sections/records/records.css: `.ov3-record-lead { container-type: inline-size }`; `.ov3-record-lead .ov3-record-route { font-size: clamp(1.375rem, 100cqi / (var(--route-ch) * 0.61), 1.75rem); white-space: normal }`. The route is 28px whenever it fits (every width at 100% text), steps down continuously to fit the inset's content box, floors at 1.375rem (22px at 100%, the next step of the hero scale 28 → 22), and only below the floor wraps after the arrow. The small routes keep `nowrap` at 1.125rem.
Measured (`qa5/chapters/route.js`, Records sheet on /dev/overview, 200% = `document.documentElement.style.fontSize = '200%'`; "past" = text right minus inset content right):
| viewport | locale | text | before | after |
| 320 | EN | 100% | 28px, 1 line, past -95.3 | 28px, 1 line, past -95.3 (unchanged) |
| 320 | EN | 200% | 56px, 1 line, past +57.4 (inset content 248px) | 45.17px, 1 line, past -1.7 |
| 320 | RU | 100% | | 28px, 1 line, past -95.3 |
| 320 | RU | 200% | | 45.17px, 1 line, past -1.7 |
| 390 | EN | 100% / 200% | | 28px / 56px, 1 line, past -165.3 / -12.6 (fits at full size) |
| 390 | RU | 100% / 200% | | 28px / 56px, 1 line, past -165.3 / -12.6 |
| 1440 | EN | 100% | | 28px, inset content 615px (unchanged) |
| 290 (below floor) | EN | 200% | | 44px floor, 2 lines "DOH →" / "AKL", past -84.7 |
Screenshots: qa5/chapters/t4-route-en-320-200-after.png, qa5/chapters/t4-route-ru-390-200-after.png.
Tests: records/section.test.tsx "never lets a {en,ru} record route break between its codes, only after the arrow, and sizes the lead route by its length": every `.ov3-record-route` reads `CODE\u00a0→ CODE` and the lead carries `--route-ch: 9`. Fails on the old `arrow()` text.
Observation (not this area): with the Records sheet open at 320 and 200% text, document scrollWidth is 322 for clientWidth 320 before and after this change; the route was inside the clipping slide, so it is not the cause. Left to the sheet owner.

## Task 5. Aircraft disclosures start their content under the trigger (done)

Rule the other chapters follow (qa4 task 4): an open Disclosure's content starts at the bottom of its 44px trigger box and adds no top space; first ink 1 to 3px below the box (14 to 16 from the trigger text).
Cause: both Aircraft bodies open on 44px pick rows whose label sits inside its target: "Manufacturers and types" on the maker legend (`button { min-height: 44px; padding: 8px 0 }`, label 10px down), "Flight length by type" on the sparse-family ghost `Button` (44px, 10px padding + 1px border, label 12px down and 19px in from the column).
Change:
- sections/manufacturers/manufacturers.css: legend buttons are as tall as their label (`padding: 0`, no min-height) and keep a 44px target through `::after { inset: min(0px, (1lh - 44px) / 2) 0 }` (10px above and below at 100% text, none once the line is 44px or taller); the row gap is `--space-5` (was `--space-2`), so targets of neighbouring rows meet without overlapping and rows sit on a 44px pitch (was 52).
- sections/fleet/section.tsx + fleet.css: the sparse-family pick is a plain text button (`.ov3-fleet-family button`, 600, same 44px `::after` target and focus ring as the legend) instead of the ghost `Button`, so its label starts at the column edge above its note and at the top of the body. Same name ("Add filter · A320"), same action.
Measured (`qa5/chapters/gap.js`, trigger box bottom → first ink / trigger text → first ink):
| | before 1440 | after 1440 | after 390 sheet |
| Manufacturers and types | 13 / 26 ("Airbus") | 3 / 16 | 3 / 16 |
| Flight length by type | 13 / 26 ("A320 · 27 flights") | 3 / 16 | 3 / 16 |
| reference: Records "About this flight" | 3 / 16 | 3 / 16 | |
(390 before, from qa4: 11 to 13 / 24 to 26.)
Hit test (390 sheet, `qa5/chapters/hit.js`): the trigger keeps its box down to 4px above its bottom edge; the last 4px go to the first row, whose target is clipped there by the shared open body's 4px focus-ring bleed (the same size of overlap the shared dense buttons' `::after` targets have with their neighbours). From the trigger's bottom edge down, the first row owns 20px+.
Screenshots: qa5/chapters/t5-aircraft-1440-before.png (earlier run), qa5/chapters/t5-aircraft-1440-before-current.png, qa5/chapters/t5-aircraft-1440-after.png.
Tests: layout-only; fleet and aircraft suites pass unchanged (27), including the family pick by its name.

## Task 6. "Time in the air" insets get the record grid's gap (done)

Change: sections/records/section.tsx wraps the two "Time in the air" insets (longest / shortest time in the air, shown only when no flight in scope has a known distance) in `.ov3-record-small-grid`, the container the other stacked record insets (Shortest flight, Busiest year) use: 24px apart, two columns from 2 × 220px on a wide card, one column in the sheet (`.ov3-records[data-span='sheet']`).
Test: records/section.test.tsx "retains year and duration evidence when no selected flight has known distance" now also asserts both insets share one parent and that it is the record grid. Fails on the old markup (their parent was the Disclosure body).
Browser: no dev fixture renders it (board, n1, aggregate, zero and empty all have distances), so unit test only.

## Task 7. Makers legend never cuts a name (done)

Cause: the desktop Makers waffle (charts/arc-waffle.tsx) draws its legend in fixed 36px SVG rows, each name in a 36px `foreignObject` whose `.arc-waffle-name` set `line-height: 2.25rem`. At 200% text the line is 72px, centred 18px below the row, so the 36px box cut every name through the middle.
Change:
- charts/arc-waffle.css: `.arc-waffle-name` is `0.8125rem/1.25rem` with `padding-block: 8px` (36px at 100%, as before; `overflow: hidden; white-space: nowrap; text-overflow: ellipsis` unchanged).
- charts/arc-waffle.tsx: exported `waffleLegendRow(textScale) = 16 + 20 × max(1, textScale)`; rows, hit rects, name boxes, swatches, "?" glyphs and values are laid out on that pitch (centres at `row / 2`), read from the shared `useTextScale()`. One maker per row, so a legend breaks only between items; a name longer than its row ends in an ellipsis; the mark's `aria-label` (`spoken(row)`, e.g. "Unknown, 7% · 5 flights") keeps the full name.
- sections/aircraft/section.tsx: the Makers plot height uses the same pitch (`max(238, n × waffleLegendRow(textScale) + 26)`), so the taller legend is not cut off.
Measured (`qa5/chapters/waffle.js`, 1440, board fixture):
| | before | after |
| EN 100% | svg 238; name boxes 36 tall, text 10px into its box, none clipped | identical (svg 238, boxes 36, text +10) |
| EN 200% | svg 238; boxes 36, text 20..51 in 0..36: all 5 names cut (clippedY true) | svg 306; boxes 56, text 12..43: none cut; values centred on names |
| RU 100% | | identical to before |
| RU 200% | | svg 306; boxes 56; none cut; «Неизвестно» whole |
| RU 400% (stress) | | none cut; «Неизвест…» ellipsis, accessible name «Неизвестно, 7% · 5 перелётов» |
Screenshots: qa5/chapters/t7-makers-en-1440-200-before.png, qa5/chapters/t7-makers-en-1440-200-after.png, qa5/chapters/t7-makers-ru-1440-400-ellipsis.png.
Tests: new charts/arc-waffle.test.tsx: 36px rows and value baselines at the default size (unchanged geometry), 56px rows at a 32px root; the second fails on the old fixed 36px rows.

## Task 8. Date tiles become a grid of equal tiles (done)

Change: apps/next/src/client/capture/capture.css: `.date-tiles-track { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 5.75rem - var(--space-2)), 1fr)) }` (was a flex row); `.date-tile` drops `flex: 1 1 0`. Tiles stay equal (1fr), 56px minimum, inset selected ring and 2px/2px focus ring unchanged.
Why `5.75rem − 8px` and not the ruling's `5.5rem` ("or equivalent"): the track has 4px padding, so 5.5rem (88px) keeps three tiles in a row only down to a 280px track (a 272px grid area). On the preview at 320 the sheet's classic scrollbar leaves a 273px track (265 inside), and with 5.5rem the RU and EN tiles wrapped 2 + 1 at 100% text (measured with 5.5rem injected: RU 320 100% → 130.5 + 130.5 / 130.5). A plain rem value cannot also stack at 390 / 200% (that needs a minimum over 173px at a 32px rem, i.e. > 5.41rem, while three in a 272px track needs ≤ 5.33rem). `5.75rem − 8px` is 84px at 100% (three tiles fit a 268px track) and 176px at 200% (one column below a 356px grid area, so 320 and 390 phones stack).
Verified on the compiled preview http://127.0.0.1:8800/add (older build, so the Other tile still reads "calendar" / «календарь») by injecting the two rules (`qa5/chapters/tiles.js … inject`); 200% = root font-size 200%:
| viewport | locale | text | before (flex) | after (injected grid) |
| 320 | EN | 100% | 3 × 90.7 in a 288 track, all inside | 3 × 85.7 in a 273 track (scrollbar), all inside |
| 320 | EN | 200% | 3 × 85.7: "Yesterday" 135.9, "Thu 3 Dec" 130.9, "calendar" 116.4 overflow | 3 stacked × 265, all inside |
| 320 | RU | 100% | 3 × 85.7, inside | 3 × 85.7 (273 track), inside |
| 320 | RU | 200% | «Сегодня» 118.9, «чт 3 дек» 107.2, «Другая» 102.4 and more overflow 85.7 tiles | 3 stacked × 265, all inside |
| 390 | EN | 100% | | 3 × 114, inside |
| 390 | EN | 200% | 3 × 109: "Yesterday", "Thu 3 Dec", "calendar" overflow | 3 stacked × 335, inside |
| 390 | RU | 100% | 3 × 114, inside | 3 × 114, inside |
| 390 | RU | 200% | 3 × 109: «Сегодня» 118.9, «календарь» 118.3 overflow | 3 stacked × 335, inside |
Rings (EN 320 200%, injected, Yesterday picked by keyboard focus + click): inset 1.5px accent ring inside the tile, `:focus-visible` outline 2px at 2px offset fits the track's 4px padding and the 4px gaps; no horizontal page scroll at any case (scrollWidth = clientWidth).
Screenshots: qa5/chapters/t8-tiles-en-320-200-injected.png (with 5.5rem, same stacking), qa5/chapters/t8-tiles-en-320-200-injected-selected.png, qa5/chapters/t8-tiles-ru-320-200-injected.png, qa5/chapters/t8-tiles-en-390-200-injected.png. Before: qa4/shared/rv2-t5-ru-320-200-empty.png.
Tests: layout-only (jsdom has no layout; no tests that inspect CSS strings), so verified by injection on the preview; no component change.

Follow-up to task 4: the "Time in the air" routes now use the same bound form (they still used the plain `arrow()`); the no-distance test asserts it.

## Checks (final)

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/sections src/client/overview/narrator src/client/overview/missing-aircraft.test.tsx`: 364 tests; 1 failure under the parallel run ("opens the retained review in a sheet…", 1305ms, the lazy sheet import under load), 24/24 when missing-aircraft.test.tsx runs alone. Records re-run after the last edit: 20/20.
- `vitest run src/client/overview/charts src/client/overview/globe src/client/capture`: 25 files, 188 tests pass (includes the new arc-waffle.test.tsx).
- `tsc --noEmit`: one error, outside this area: `src/client/overview/layout/chapter-card.test.tsx(416,49)` passes `units` to the hero, which the other agent's in-progress task 2 (sheet area) is adding. No error in this area's files.
- `oxfmt` on all 17 changed files; `oxlint --deny-warnings` on every touched directory: clean.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".
- No literal U+00A0 in any changed file (tests use `\u00a0`; two pasted ones from the earlier run in missing-aircraft.test.tsx were replaced with escapes).

## Files changed (this area)

- apps/next/src/client/overview/copy.ts (task 1)
- apps/next/src/client/overview/missing-aircraft.test.tsx (task 1)
- apps/next/src/client/overview/sections/aircraft/section.test.tsx (task 1)
- apps/next/src/client/overview/narrator/pick.ts, narrator/triggers.test.ts (task 2)
- apps/next/src/client/overview/globe/globe.css (task 3)
- apps/next/src/client/overview/sections/records/section.tsx, records.css, section.test.tsx (tasks 4, 6)
- apps/next/src/client/overview/sections/manufacturers/manufacturers.css, sections/fleet/section.tsx, sections/fleet/fleet.css (task 5)
- apps/next/src/client/overview/charts/arc-waffle.tsx, arc-waffle.css, arc-waffle.test.tsx (new), sections/aircraft/section.tsx (task 7)
- apps/next/src/client/capture/capture.css (task 8)

## Requests (outside this area)

1. apps/next/src/client/welcome/ready/ready-step.test.tsx + apps/next/src/client/overview/narrator/welcome.ts: the activation welcome narrator fills `formatCount` values with a plain space ("12 flights left out", "2 countries,", «5 перелётов с 2009 года»). Binding them (`noBreak(formatCount(...))` in `pickWelcomeLine` values and `statsLine`) is a four-line change in welcome.ts (this area) but breaks ready-step.test.tsx's `/^2 countries, /` and `/12 flights left out/` (not this area) and 13 welcome.test.ts expectations. Owner of welcome/ready: loosen those two regexes to `\s`, then welcome.ts can bind.
2. Sheet owner (apps/next/src/client/overview/mobile/**): with the Records sheet open at 320 and 200% text, document scrollWidth is 322 for clientWidth 320, before and after this wave's Records change; the route was inside the clipping slide, so something in the sheet chrome is 2px wide.
3. Sheet owner: at 390 and 200% the RU sheet title reads «Рекордь…» cut (screenshot qa5/chapters/t4-route-ru-390-200-after.png); this is their task 5.
4. ui.css owner (apps/next/src/client/ui/ui.css): the shared open Disclosure body bleeds `-8px / -4px` inline so focus rings survive its `overflow: hidden`. Any inline Disclosure flush with a gutterless column scrolls the page by 4px; the countries evidence now opts out locally (task 3). Consider making the end bleed opt-in, or clipping with `overflow: clip` + `overflow-clip-margin: 4px` where supported.

## Contract sentences (DESIGN.md)

1. Records chapter row ("Bento and sheets" table). Current: "Place names, expandable flight/year evidence, explicit Open flight/Filter Overview actions and "Whole journal" context support the records."
   New: "Place names, expandable flight/year evidence, explicit Open flight/Filter Overview actions and "Whole journal" context support the records. A record route never breaks between a code and its arrow (`DOH →` is bound, the break opportunity is after the arrow). The longest flight's route (mono, 1.75rem) steps down to fit its inset, never below 1.375rem, and only below that floor wraps after the arrow; at the default text size it is unchanged. When no flight has a known distance, "Time in the air" shows its longest and shortest witnesses as two insets in the same 24px record grid as Shortest flight and Busiest year."
2. Aircraft chapter row. Current: "…then closed disclosures "Manufacturers and types" (every manufacturer with its flights, distance and time, the review of flights still missing an aircraft, and the narrow/wide body split; a manufacturer toggles its filter) and "Flight length by type" (…)."
   New (append after that sentence): "Each opens with its content directly under the trigger, as in other chapters: manufacturer rows and the sparse-family picks above the ridgelines are text-height buttons (15/24, picks 600) whose 44px targets extend 10px above and below the label, on a 44px row pitch."
3. Aircraft desktop Makers (paragraph after the chart table). Current: "Desktop Makers uses a locally adapted Arc Waffle with 100 apportioned cells, exact counts and shares in its legend, and every observed category retained even when its share receives no cell."
   New: "Desktop Makers uses a locally adapted Arc Waffle with 100 apportioned cells, exact counts and shares in its legend, and every observed category retained even when its share receives no cell. Legend rows are one maker each, 36px at the default text size and growing with the reader's text size (a 1.25rem line with 8px above and below), so a name is never cut; a name longer than its row ends in an ellipsis, and the mark's accessible name keeps it whole."
4. Manual flight entry. Current: "Departure date is a `fieldset` of three native radios styled as tiles on an inset track (Today and Yesterday, each with its local date via `Intl`, mono 12; Other reads Other / date, «Другая» / «дата»): no default, `required`, native arrow keys."
   New: "Departure date is a `fieldset` of three native radios styled as equal tiles on an inset track (Today and Yesterday, each with its local date via `Intl`, mono 12; Other reads Other / date, «Другая» / «дата»): no default, `required`, native arrow keys. The track is a grid of tiles at least 5.75rem − 8px wide (84px at the default text size): three in a row down to a 268px track, one per row on phones at 200% text; the selected ring and the focus ring stay whole."
5. Narrator (wherever the corpus fill is described; none found that mentions spacing). Proposed addition to the narrator description: "When a line is filled, every number is bound to the word after it (with % or °, and through a short abbreviation such as «ю. ш.»), and "N of M" / «N из M» is bound whole, so a number never ends a line apart from its unit."
