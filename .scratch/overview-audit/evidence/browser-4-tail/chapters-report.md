# QA4 chapters: Chapter charts and counts

Worktree: /home/indi256/kuuki/.claude/worktrees/overview-audit-fixes (base f9c7bd31, wave diff base 2a77e70d).
Context file qa3/chapters-report.md did not exist on disk at start (scratchpad has no qa3 folder); worked from the task text, qa2/chapters-report.md and the current code.

Status: all five tasks done; checks green (see the end). Browser session closed.

Method: hot reload :3000 /dev/overview (board fixture unless noted), one agent-browser session driven through CDP scripts in qa4/chapters/*.js (run.mjs evaluates a file in the page). Screenshots are viewport size in qa4/chapters/. Text size was not changed (no 200% runs in this wave).

## Task 1. Coarse-pointer hit bands clamped to the chart (done)

Change: apps/next/src/client/overview/charts/stage-rows.tsx. The chart height is computed once (`height = rows + axis band`) and the reach is `min((44 - pitch) / 2, height - rows)`. The band above the first row is gone; the first row's hit starts at the chart top (y=0). The last row's band now ends at the chart bottom: without an axis there is none, with the Firsts timeline axis it reaches into the axis strip (20px) and stops inside the svg.

Measured on :3000 board fixture (coarse emulated by injecting `.stage-reach{display:inline}`; the media query itself is unchanged):
- Before: full span, 3 to 5 rows at 36px: reach rects y=-4 and y=rows, 4px each. Sheet, 5 rows at 30px (Aircraft makers, Routes, Records): y=-7 and y=150, 7px each; the chart header ends 8px above the chart. By formula, 6 rows give 25px rows and a 9.5px reach, 7 rows 24px and 10px, which cross that 8px gap onto the control above (the finding).
- After: sheet Aircraft/Routes/Records 5 rows: no reach rect, union of hit bands = svg box exactly (top 0, bottom 0). Continents sheet, Firsts timeline, 4 rows at 33px: one reach rect `132+5.5` on the last row (Oceania), its bottom 14.5px inside the 152px svg; 2px above the chart is `div.ov3-card-chart`, not a row.
- Screenshot: qa4/chapters/t1-continents-sheet-390-after.png (390x844).

Tests: charts/stage.test.tsx new "coarse hit bands stay inside the chart, so no row reaches the control above or below it" (7 sheet rows: no reach, every band inside the 168px svg; with an axis one 10px reach at y=168 on row6, inside 188px). sections/aircraft/section.test.tsx: the sheet test that pinned y=-7 now asserts no reach band (renamed "...keeps their hit bands inside it").

## Task 2. Per-year bands test selects value labels by what they are (done)

Change: apps/next/src/client/overview/sections/routes/section.test.tsx, "fits the per-year bands to their column...". The pair is now read from the first chart mark (`[data-kc-key]`, set by KuukiChart's `mark()` on each pickable year). Inside a mark YearBars draws only the two value labels (flights, new routes); the year label is a sibling outside the mark, and a year with no flights has no mark. The test also asserts the mark holds exactly two texts, so a year can never be paired with a value. No product code changed. Test passes (12/12 in the file).

## Task 3. Counts bound to their nouns in Records and Aircraft (done)

Rule applied: every number shown as text sits on the same line as the word that follows it (its noun, unit, or the "of/из" that leads to its noun); a " · " after a number is held by `joinParts`/`holdSeparators` (layout/separators.ts, imported, not edited). Measured with a script that walks every text node in the visible sheet slide, finds each plain space where the next character starts a new line, and flags it when the word before is a bare number (qa4/chapters/lineends.js).

Changes
- records/section.tsx: `km()` helper = `noBreak("N km")`, used for the shortest/longest insets, range labels, table values and the whole-journal baseline; lead distance `noBreak("N ")` before `<small>km</small>`; speed `N km/h` and clock shift `+N h` bound; "36% of" / "36% длины" bound in the hero caption and witness; "about N×" now uses real Russian plurals through `formatCount` (в 5 раз, в 2 раза, в 21 раз, в 77,7 раза; it was always "раза"), bound as one unit; "About 2019" -> "О 2019 годе" bound; busiest-year detail binds "4 из 14 перелётов" and "2019 год"; gate line binds "1 из 5 нужных" / "1 of 5 flights"; record dates bound ("16 нояб. 2019 г." could break after "2019"); "QR 132 · date" and "2019 · 14 flights" hold their separators with `joinParts`.
- aircraft/section.tsx: hero caption passes through `holdSeparators`; share phrases bound ("5% всех", "30% перелётов", "5% of flights"); makers count `noBreak(formatCount(makersOf))`; Fleet hero unit "× A320" bound; coverage line is now "Based on {64 of 69 flights} with an aircraft" / "По {64 из 69 перелётов} с самолётом" with the braced part bound and real plurals for M (was always "перелётов"); gate line bound. Details column: Distance shows the number only and the unit moves to the label ("Distance, km" / "Расстояние, км"), because a bound "82 861 км" at 22px is about 115px and would overflow its ~80px column at 320 (the Flights column already reads "38 / Перелёты", noun in the label).
- aircraft/model.ts (makerBase, shared with the phone tile): "69 перелётов" bound, "5 с неизвестным" / "5 with" bound.
- manufacturers/section.tsx: legend "82 861 км ·" bound. fleet/section.tsx: "25 из 27" bound; "A320 · 27 перелётов" holds its separator.

Before (320x740, ru, board fixture, sheets with every Disclosure open)
- Aircraft: "82 861 / км" broke in the Distance column (flagged); coverage broke "из них 5 с / неизвестным производителем" (one-letter preposition at the line end). Screenshot qa4/chapters/t3-aircraft-ru-320-before.png.
- Records: "Самый длинный примерно в 77,7 / раза длиннее короткого" (flagged). Plain spaces after digits also in "187 км", "14 535 км", "904 км/ч", "+10 ч", "4 из 14 перелётов за 2019 год", dates.
After
- Aircraft and Records slides: 0 flagged line ends. Screenshots qa4/chapters/t3-aircraft-ru-320-after.png (column "82 861 / Расстояние, км"; coverage "из них / 5 с неизвестным производителем") and qa4/chapters/t3-records-ru-320-after.png ("в 77,7 раза длиннее" on one line).
- n1 fixture page at 320 ru: 0 flagged.

Tests: records/section.test.tsx new it.each (en/ru, unfiltered and KUT-TBS filter) walks the card with every Disclosure open, splits text at block boundaries and fails on any digit + plain space + letter outside svg and sr-only text, and asserts a bound "N km" exists. The Russian month test now pins "О 2019 годе" and the bound sentence. aircraft/section.test.tsx new it.each (en/ru): the same walk over Makers and Fleet, headline and a picked row, Details and its Disclosures open, plus the coverage and caption binding. Both fail on the old code.

Requests (outside this area)
- apps/next/src/client/overview/missing-aircraft.tsx line 212 (or copy.ts `noAircraft`): "5 flights have no aircraft listed" / "У 5 рейсов не указан самолёт" keep a plain space after the count; bind "{count} flight(s)" / "{count} рейсов". The Aircraft test skips `.ov-missing` for this reason.
- Narrator (client/overview/narrator): "Рекорд длительности — Окленд, около 16,1 ч." has a plain space in "16,1 ч"; bind number and unit when the corpus is filled.

## Task 4. Records and Crossings disclosure spacing (done)

The rule the other chapters follow: a Details block is 12px from the next (`.ov3-card-details-body { gap: 12px }` in layout/chapter-card.css, the `--space-3` step), and an opened Disclosure's content starts at the bottom of its 44px trigger box, because ui.css cancels the panel's 4px padding with a -4px margin (`.ui-disclosure-panel[data-open='true'] > .ui-disclosure-inner`) and the content adds no top margin. Measured from the trigger's text to the first ink below it (text or a drawn mark), the reference is 14-15px: Rank by year 15, Flights and new routes per year 15, Daily activity 14 (1-2px below the trigger box).

Before (1440 and 390 identical; every Disclosure open)
- Records "About this flight" and "About 2019": 24 (the record inset's `p { margin: 8px 0 16px }` adds 8 at the top).
- Records "About the longest flight": 44 to "Longest flight" (inset padding 20 + that 8px p margin + half-leading); every record inset also ended with 16px of p margin on top of its 20px padding.
- Crossings "Clock shift by year": 35 at 1440 and 390 (22 below the trigger box): CrossingBars scaled the forward side to 1.3 x the largest shift, leaving ~21px of empty plot above the tallest bar on top of the 20px label margin.
Screenshots qa4/chapters/t4-records-390-before-open.png, t4-continents-390-before.png, t4-records-1440-before.png.

Changes
- records/records.css: `.ov3-record-inset > :first-child` and `.ov3-records .ui-disclosure-inner > :first-child` drop their top margin; the matching `:last-child` rules drop the bottom margin. The insets now have their 20px padding on both sides, and a record Disclosure's content starts under its trigger like the other chapters. (Specificity 0,2,0 / 0,3,0 over the 0,1,1 `.ov3-record-inset p`.)
- crossings/bars.tsx: the forward side scales to the largest shift (no 1.3); BAR_MARGIN.top (20) already holds the label 8px above the bar. The back side keeps 1.3 so its labels stay clear of the year row.

After (1440 and 390)
- Records "About this flight" / "About 2019": 16 (3 below the box). "About the longest flight": the witness card starts at the trigger box bottom (0px), "Longest flight" 36 below the trigger text (the card's own 20px padding, as in the two cabinet insets).
- Crossings "Clock shift by year": 14 (1 below the box), the top label 1px inside the 220px svg (no clipping), the lowest back label 13px above the year labels.
- Unchanged and still matching: blocks 12px apart inside every Details body; closed "About 2019" -> "About the longest flight" is 32 box to box (20 inset padding + the 12px gap), which is the inset, not a gap after the trigger.
Screenshots qa4/chapters/t4-crossings-1440-after.png (Clock shift and Records side by side), t4-records-390-after-open.png, t4-continents-390-after.png.

Tests: new crossings/bars.test.tsx: the tallest forward bar starts at BAR_MARGIN.top with its label 8 above, and the back label stays at least 16 above the year label (fails on the old 1.3 headroom: bar at y=41). The records CSS is layout-only and was verified in the browser.

## Task 5. Timeline caption drops the repeated unit (done)

Change: sections/timeline/section.tsx. `chartCaption` is "Cumulative distance · km" / "Накопленное расстояние · км" (separator held) for distance and the bare metric "Cumulative flights" / "Накопленные перелёты" for flights. The old `unit` variable also fed the tooltip and the table header: the tooltip read "2024-03-01 · 12 перелётов" for every count (wrong Russian plural for 1, 2-4, 21...) with a plain space; it now reads `date · formatDistanceKm()` or `date · flights()` (real plurals, bound). The table's value column header for flights is "Flights" / "Перелёты" instead of the lower-case "flights" / "перелётов".

Browser (1440x900, ru, board, Rhythm > "Расстояние со временем"): caption "Накопленное расстояние · км", after switching to Перелёты "Накопленные перелёты". Screenshot qa4/chapters/t5-timeline-ru-1440-flights.png.

Tests: timeline/section.test.tsx "puts the cumulative metric switch..." now expects /^Cumulative flights$/; new "names the unit in the cumulative caption only when it adds one, in Russian too" (км kept for distance, none for flights, "Перелёты" column header).

Observation (not this area): at 1440 with every Disclosure open, the "Страны по завершённым перелётам" disclosure body spans x -8 to 1429 in a 1425px viewport, giving the page a 4px horizontal scroll.

## Final pass

- Records: the ratio phrase is computed once (`times`). Aircraft: the Fleet coverage line is a plain template with the bound "64 of 69 flights" part (`fill` import dropped).
- Re-checked at 320 ru after the last edits: Aircraft Makers and Fleet views with every Disclosure open, 0 bare-number line ends. During editing, Next logged two transient HMR errors ("holdSeparators is not defined", "noBreak is not defined") from half-applied imports; a fresh load shows no issue badge and all 7 cards render.

## Checks (all from the worktree root)
- `pnpm --filter @kuuki/next exec vitest run src/client/overview/charts src/client/overview/sections`: 33 files, 227 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: clean.
- `pnpm exec oxfmt` on the 15 changed files: done.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/charts src/client/overview/sections`: clean.
- `node scripts/comments.mjs check`: 100 left in 17 files, none above baseline.
- No literal no-break space in the area (`grep -P "\xA0"` empty); bindings use `noBreak`, `joinParts`/`holdSeparators`, or ` ` escapes in tests.

## Requests (outside this area)
1. apps/next/src/client/overview/missing-aircraft.tsx:212 (or copy.ts `noAircraft`): bind the count to its noun ("5 flights have no aircraft listed", "У 5 рейсов не указан самолёт").
2. apps/next/src/client/overview/narrator: bind number and unit when filling the corpus ("около 16,1 ч").
3. Owner of the "Countries from completed flights" disclosure: its open body overflows the 1440 viewport by 4px.

## Contract sentences
None must change. DESIGN.md does not describe the stage-row coarse reach, the Aircraft Details columns, the Records inset margins or the cumulative caption wording; the Aircraft row's "Based on N of M flights with an aircraft" and "Share of all M flights, N with an unknown maker" read the same after binding.


## Review (in progress)

Reviewer session `qa4rev`, hot reload :3000 /dev/overview. Scripts in qa4/chapters/rv/, screenshots qa4/chapters/rv-*.png (viewport size). Coarse pointer was emulated by injecting `.stage-reach{display:inline}` (touch emulation did not flip `(pointer: coarse)` in this browser).

Code read against the wave diff (2a77e70d) for all 14 files plus the new crossings/bars.test.tsx. The 12 changed test files passed before any review edit (104 tests).

Per task
- T1 stage rows: right cause and smallest change (`reach = min((44 - pitch) / 2, height - rows)`, top band removed). The new stage test fails on the old code (old code draws a reach at y=-10 for 7 sheet rows). Browser, 390 en, Continents sheet > Firsts (axis): one reach `132+5.5` on the last row, union of bands = [0, 152] = svg; 2px above the svg hits `div.ov3-card-chart`, the first pixel inside hits the first row. Board and aggregate fixtures at 1440 and 390: every stage chart's bands sit inside its svg. No fixture has 6+ stage rows, so that case rests on the unit test.
- T2 routes test: selects the two value texts inside the first `[data-kc-key]` mark and asserts there are exactly two; the year label is a sibling outside the mark (routes/section.tsx YearBars). Correct.
- T3 counts: re-ran the line-end walker at 320 ru on the Records sheet (every Disclosure open), Aircraft Makers, Aircraft Fleet, and Fleet with B738 picked: 0 flagged line ends; the only remaining plain digit spaces are in svg labels and sr-only text. Extra: 200% root text (document.documentElement.style.fontSize = 200%) at 320 ru, Records: 0 flagged except the narrator (already a request). "14 535 км" still fits the lead inset at 200%.
- T4 spacing: measured trigger box bottom to the first ink below at 1440 en and 390 en (sheets): About this flight 3, About 2019 3, About the longest flight 0 (the inset starts under the box), Clock shift by year 1 (the "+13" label, 11px under the trigger text, 1px inside the 220px svg). Reference chapters: Rank by year 2, Flights and new routes per year 2, Daily activity 1. 390 sheet identical. Closed state: disclosure-to-disclosure inside a Details body is 25 box-to-text everywhere; Records "About this flight" closed sits 20px above its inset's bottom edge (inset padding), which is the container, not a gap.
- T5 timeline caption: 1440 ru dark: "Накопленное расстояние · км", after Перелёты "Накопленные перелёты"; tooltip "2023-08-04 · 37 перелётов" (real plural). New test fails on the old code.

Review edits
- records/section.tsx: the new local `km()` re-implemented `formatDistanceKm` from lib/format (`number + NBSP + km/км`); it now calls `formatDistanceKm`, same output.
- timeline/section.tsx: the builder renamed only the flights column header ("Flights"/"Перелёты"), leaving the distance column as a bare lower-case "km"/"км" beside it. The distance header is now "Distance, km"/"Расстояние, км", the convention of the Routes, Records and Rhythm tables; timeline/section.test.tsx asserts it in the Russian caption test.

Extra passes after the edits
- 320 en dark, Aircraft Makers with every Disclosure open: 0 flagged line ends; the hero caption wraps after "Boeing 30%," with the separators held.
- 1440 en: the timeline table reads "Date | Distance, km", then "Date | Flights" after the switch; the captions are "Cumulative distance · km" and "Cumulative flights". Records insets still show "187 km" and "14,535 km" bound.

Checks after the review edits (worktree root)
- `pnpm --filter @kuuki/next exec vitest run src/client/overview/charts src/client/overview/sections`: 33 files, 227 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: clean.
- `pnpm exec oxfmt` on records/section.tsx, timeline/section.tsx, timeline/section.test.tsx: done.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/charts src/client/overview/sections`: clean.
- `node scripts/comments.mjs check`: 100 left in 17 files, none above baseline.
- No literal no-break space in the area.
- Browser session `qa4rev` closed.

Still open (none caused by this wave)
1. Outside the area, layout/chapter-card.css `.ov3-card-columns`: at 200% text, 320 ru, the Aircraft Details columns collide ("82 861" runs into "126 ч", "126 ч 22 мин" ends 5px past the sheet). The grouped number cannot break in either version, so the wave neither causes nor fixes it. Request: let the columns wrap at large text, for example `flex-wrap: wrap` with a rem-based minimum column width. Screenshot rv-t3-aircraft-ru-320-200pct.png.
2. In the area but outside the five tasks: at 200% text, 320, the lead route "DOH → AKL" (`.ov3-record-route`, nowrap, 1.75rem mono) runs about 37px past its inset.
3. In the area but outside the five tasks: Aircraft "Manufacturers and types" and "Flight length by type" open with their content 11 to 13px below the trigger box (24 to 26 text to ink). The other chapters measure 1 to 3, the reference task 4 used.
4. Not verified in a browser because no fixture renders it: Records "Time in the air" (shown when no flight has a known distance) stacks its two `.ov3-record-inset` blocks with nothing between them. No rule puts a gap there.
5. The builder's requests stand: missing-aircraft count binding, narrator "около 16,1 ч", and the 4px overflow of the open "Countries from completed flights" body.

Verdict: fixed. The five tasks hold up. Review made two small edits: `formatDistanceKm` reused in Records, and the Timeline distance column header now matches the flights header.
