# QA2 chapters: Chapter sections, charts and the narrator

Worktree: /home/indi256/kuuki/.claude/worktrees/overview-audit-fixes (base f9c7bd31). All checks ran on the hot-reload server (http://localhost:3000/dev/overview, board fixture) in my own agent-browser session `qa2-chapters`. I did not use the 8800 preview. Phone checks inject the real 16px page gutter, as the re-check did. Coarse-pointer checks inject the page's own `(pointer: coarse)` rules, because headless Chrome matches neither pointer type. Russian is set through the `kuuki_locale` cookie; `?locale=ru` is still ignored. Screenshots are PNG at viewport size, in <scratch>/qa2/chapters/ (the measuring scripts are there too).

## 1. One-month flightless gap in the narrator

**Trigger.** `rhythm:gap` (narrator/triggers.ts) fired for any `longestGap.months > 0` and filled `{from}`/`{to}`. A one-month gap has `from === to`. Under "Only 2025" on the board (months 02, 03, 05, 07, 09, 10, 12), the gap is April 2025, so the line read "April 2025 to April 2025, flightless. Months the passport rested: 1." The Rhythm Details column had the same fault: «Самый длинный перерыв · апрель 2025 г. – апрель 2025 г.» (seen in 02).

**Change.**
- `rhythm:gap` now fires only for gaps longer than one month.
- A new trigger, `rhythm:gap-month`, has the same priority (70) and one param, `{month}`, formatted as a month and year in words. Its three variants are interchangeable. Each is tie-safe (another one-month gap can exist) and keeps the corpus voice:
  - "Nothing took off in {month}. No pause on file runs longer." / «{month}: ни одного вылета. Перерывов длиннее не зафиксировано.»
  - "Quiet spell: {month}. The suitcase never got fully unpacked." / «Пауза без вылетов: {month}. Чемодан распаковать не успели.»
  - "{month} went flightless. The passport was back at work the month after." / «{month} — без перелётов. В следующем месяце паспорт вернулся к работе.»
- `pickLine`/`recordLine` (narrator/pick.ts) now capitalise the first letter of the filled line, so a Russian line that opens with a month reads «Апрель…». No current corpus line starts with a lowercase letter, so no other line changes.
- Rhythm Details column (sections/rhythm/section.tsx): a one-month gap reads "Longest gap · April 2025" / «Самый длинный перерыв · апрель 2025 г.».

**After.**
- 1440, Only 2025, EN: "April 2025 went flightless. The passport was back at work the month after."
- 1440, RU: «Апрель 2025 г. — без перелётов. В следующем месяце паспорт вернулся к работе.» (02)
- 390 RU sheet: the same line is 2 lines in its 358px box, inside the sheet (right edge 374), and the Details label reads «Самый длинный перерыв · апрель 2025 г.» (16).
- Without a filter, the multi-month line is unchanged: "Nothing took off from April 2014 to July 2017. Months on the ground: 40."

**Tests.**
- narrator/triggers.test.ts: a one-month gap fires only `gap-month`, every variant names the month once, in EN and in RU with a capital, and two months fall back to `rhythm:gap`.
- narrator/corpus.test.ts: a `scenario:one-month-gap` journal, so the "fires every trigger" lint covers the new trigger.
- rhythm/section.test.tsx: the Details label for one month and for a range.

## 2. Daily activity opens on the selection's latest year

**Cause.** `DailyActivity` (sections/rhythm/grids.tsx) fell back to `baseline.years[0]`, the whole journal's latest year (2026), whatever the filter.

**Change.**
- A new `openingYear(journalYears, selectionYears, picked)` in rhythm/helpers.ts. The calendar opens on the latest year of the scoped Rhythm (`scope.rhythm.value.years`) that the journal has. Without a filter the scope is the whole journal, so this is still 2026.
- The year picked in the select is stored with the filter it was picked under (rhythm/section.tsx). It holds while that filter stays, and a filter change re-opens the calendar on the new selection.

**Before.** 2026 under a 2025 period filter (first pass).

**After.**
- 1440 RU, Only 2025: select 2025, chart «Завершённые перелёты по дням · 2025» (01).
- 1440 EN dark, Only 2025: "Completed flights by day · 2025".
- 390 RU sheet: 2025 (16).
- No filter: 2026.

**Tests.**
- helpers.test.ts covers `openingYear`.
- rhythm/section.test.tsx:
  - The calendar opens on 2026, and on 2025 under `{years: [2025]}`.
  - A 2019 pick survives a re-render.
  - A new period 2022-03..2023-06 re-opens it on 2023.
  - Clearing the filter returns it to 2026.

## 3. Timeline Distance/Flights control is dense

**Change.** `dense` on the Cumulative metric `SegmentedControl` (sections/timeline/section.tsx). The control only renders at full span (it is not in the sheets), so I measured it at 820 (tablet) and 1440.

**Before** (the same control with `data-dense` removed in the page): 256×50, segments 124×44 at 15px (12).

**After.** 147×32, segments 76×26 and 65×26 at 13px (11). This matches "Rank by", "Continents", "Rhythm view" and "Aircraft view" exactly, all 32px with 26px segments at 13px.

**Coarse pointer.** With the coarse rules injected, each segment's `::after` hit area is 44px. `elementFromPoint` at 8px above and 8px below each segment still lands on that segment. There is 23px of clear space above the control and 19px below, so the hit area overlaps nothing.

**Test.** timeline/section.test.tsx checks that the radiogroup "Cumulative metric" has `data-dense="true"`.

## 4. Year-by-month grid at 320

**Cause.** The month band had a 24px minimum, so the grid was at least 36 (year gutter) + 12 × 24 = 324px. In the 288px sheet column the December column ran past the edge: the chart scrolled 36px and December was cut (03).

**Change.** `BAND_MIN` 24 → 20 (rhythm/grids.tsx). At 288 the band computes to 21px, so the grid is exactly 288. Nothing gets smaller in type:
- Year labels, narrow month labels and cell numbers stay 12px.
- Cells go from 22 to 19px wide. One-digit counts still print in the cell (they need 15px).
- A two-digit count (aggregate journals) needs 22px, so at 320 it shows only as colour plus the tooltip and table.

From 390 up nothing changes: the band is 26.8px at 358.

**Before.** svg 324 in 288, scroll 36 (03). **After.** svg 288 in 288, scroll 0, page overflow 0, light (04) and dark (13).

**Test.** rhythm/section.test.tsx: `gridWidth(288) === 288`, `gridWidth(358) === 358`, capped at 36 + 12 × 76.

## 5. Dead space under charts and legends

**Audit.** For every chart and legend, a script measures the distance from its last ink to the next ink in the same column, and the blank box under its own ink. I ran it at:
- 1440 light and dark, with every disclosure open;
- 1440 under "Only 2025";
- 390 light, every sheet with Details open;
- 320 dark, every sheet with Details open.

Theme does not change geometry, so each viewport ran in one theme, except 1440, which ran in both.

**Fixed: Rank by year (sections/rankings/section.tsx).**
- Before: the svg was 270px, with the year axis baseline at 245. That left 23px of blank svg under the axis, then the 32px legend row, so the gap from the axis labels to the legend text was 32px (05).
- Change: the chart now ends at the axis plus 7, like Year by month (`BUMP_HEIGHT = BUMP_AXIS_Y + 7` = 252), and the LazyChart floor follows it.
- After: 5px under the axis, with the legend text 13px below the year labels at 1440 light (06), 1440 dark (14) and in the sheets.
- Test (rankings/section.test.tsx): the lowest year label sits within 8px of the chart's bottom. It fails on 270.

**Fixed: stage rows in the sheet (charts/stage-rows.tsx).**
- Before: Records "Longest routes" and Routes "Most-flown routes" drew 5 × 24 = 120px of rows inside the contract's fixed 176px sheet plot. That left 56px blank before Details (60px ink gap at 390 and 320; 09).
- Change: sheet rows now fill the 152px sheet plot the way desktop rows fill 182, so pitch = clamp(24, floor(152 / n), 36).
  - 5 rows → 30px (150).
  - 4 rows → 36px (144).
  - 7 or more rows → 24px, as before.
- The fixed 216px band and the swipe alignment are unchanged.
- After: 30px gap at 390 and 320 (10). Continents with 4 rows: 144 + the "No flights: 3" note = 170, inside 176.
- Test: stage.test.tsx checks heights for 3/4/5/6/8 rows. The timeline-rows test now expects 108/128 instead of 72/92, because its sheet rows default to the new pitch. Continents passes its own row height in Firsts, so that view is unchanged.

**Checked, no change.**
- **Daily activity:** the floor equals the chart (115 at 1440). The key sits 19px below at 1440 (15, dark). In the sheets the extra 15px is the calendar's scrollbar.
- **Routes "Flights and new routes per year":** its 15px is the scrollbar. The chart scrolls 676 in 655 at 1440 by design.
- **Airline ring:** 14px of room under the "KL" code. The legend is shorter than the 280px ring beside it, so its 76px "gap" is the ring's height (07).
- **Records Details:** the 74px under "Busiest year" is the shorter of two side-by-side panels (08).
- **Narrator spacing:** the narrator sits 35–38px below the last content in every chapter (rankings 37, crossings 35, rhythm 38, clock 37, aircraft 38).
- **Year by month:** 4px under the month labels, then 16px to "Show all years".
- **Cumulative distance, Flight length by type, Departures by hour, All flights by maker:** 0–7px.

## Screenshots (qa2/chapters/)
- 01-daily-2025-filter-1440-ru.png: Daily activity on 2025 under Only 2025
- 02-rhythm-narrator-2025-1440-ru.png: RU narrator after; Details column still shows the old April–April range (before its fix)
- 03-ybm-320-before.png / 04-ybm-320-after.png / 13-ybm-320-dark-after.png
- 05-rank-by-year-1440-light-before.png / 06-rank-by-year-1440-light-after.png / 14-rank-by-year-1440-dark-after.png
- 07-rankings-ring-1440-light.png, 08-records-bottom-1440-light.png: checked, no change
- 09-records-sheet-390-light.png (before) / 10-records-sheet-390-light-after.png
- 11-timeline-dense-820-after.png / 12-timeline-nondense-820-before.png
- 15-daily-1440-dark.png
- 16-rhythm-sheet-390-ru-2025.png: RU narrator, 2025 calendar and one-month Details label in the sheet

## Checks
- vitest on src/client/overview/charts, sections, iso and narrator: 35 files, 367 tests passed. Also run: hero, layout, chart-ssr, missing-aircraft, page and mobile: all pass.
- `tsc --noEmit`: clean.
- oxfmt on the 16 changed files: done.
- `oxlint --deny-warnings` on narrator, sections, charts and iso: clean.
- `node scripts/comments.mjs check`: 100 left in 17 files, none above baseline.
- Not checked: 200% text, a real touch device, a screen reader, Safari.

## Requests
1. **[docs] docs/skills/glados-copy/PHRASES.md**, Narrator: sections → Rhythm, after the **Long gap** block, add:
   ```
   **One-month gap** (`rhythm:gap-month`) — the longest flightless stretch is a single month (other one-month gaps may tie); `{month}` (month and year in words, nominative; the line start is capitalised at fill time).

   - Nothing took off in {month}. No pause on file runs longer. / {month}: ни одного вылета. Перерывов длиннее не зафиксировано.
   - Quiet spell: {month}. The suitcase never got fully unpacked. / Пауза без вылетов: {month}. Чемодан распаковать не успели.
   - {month} went flightless. The passport was back at work the month after. / {month} — без перелётов. В следующем месяце паспорт вернулся к работе.
   ```
2. **[docs] DESIGN.md**, chapter band table, "Chart stage" row, Sheet column:
   - After "plot 152px, axis 24px." add "Rows fill the plot, 24 to 36px each (five rows take 30px)."
   - This records the new sheet row pitch next to the desktop rule ("rows are at most 36px").
3. **[globe / dev route]** At 1440 and 820 the document is still 4px wider than the viewport. The overflowing element is the globe's country-evidence `.ui-disclosure-inner`, whose right edge is 1429 in a 1425 document. This is the first pass's request, unchanged: give the dev route's `<main>` the page gutter, or set that inner panel to `max-inline-size: 100%`.

## Design notes
- **Russian month and year format.** The ruling's example was «Апрель 2025 — без перелётов.» The line renders as «Апрель 2025 г. — без перелётов.», because it uses the shared `formatMonthYear`, which prints «г.». Every other Russian month and year on the page (Details, tooltips, tables) prints it the same way. Dropping «г.» only here would make the narrator disagree with the card.
- **Year labels in Year by month.** The labels sit 3.5px from the first cell at every width: "2026" is 32.5px in a 36px gutter. A 40px gutter still fits 320 (40 + 12 × 20 = 280) and would give them air.
- **Timeline switch placement.** The dense Distance/Flights switch sits on its own row above "Cumulative distance · km". Other chapters put the dense toggle at the right of the caption row. Moving it into a caption row would finish the alignment.
- **Charts that still scroll a few pixels**, because columns keep their natural width:
  - Routes "Flights and new routes per year": 676 in 655 at 1440.
  - Clock "Departures by hour": 308 in 288 at 320.
  - Rhythm "Flights by month · all years": 339 in 288 at 320.

  Each has the edge fade. Say if these should fit like Year by month now does.
- **Two headings in a row.** "Daily activity" (disclosure) is followed directly by the h3 "Completed flights by day".

## Review

Reviewer session `qa2-chapters-rv` on the hot-reload server (http://localhost:3000/dev/overview), board fixture unless named. I did not use the 8800 preview. Locale came from `?locale=ru` (the dev route honours it in this session) and theme from `?theme=dark`. 200% text means `document.documentElement.style.fontSize = '200%'` set in the page. Coarse pointer means the page's own `(pointer: coarse)` rules injected, as the builder did. Screenshots are in <scratch>/qa2/chapters/ as `r01`–`r11`. My scripts are in its `rv/` folder.

The builder's screenshots `01`–`16` are not in that folder. Only its `.js` scripts are. My `r` screenshots replace them as evidence.

### Code

All five changes fix the real cause with a small change. Each test I read fails on the old code.

- **Narrator.** `rhythm:gap` now needs at least 2 months. `rhythm:gap-month` covers exactly 1 month. The two never fire together, so sharing priority 70 is safe.
  - The capitalisation in `lineOf` covers `pickLine` and `recordLine`. I grepped the corpus: no line starts with a lowercase letter. Every line that opens on a parameter opens on a code, a number, a year or a route, so no other line changes.
  - The Details column change is the only other place that prints `gap.from` and `gap.to`. I grepped for `longestGap`.
- **Daily activity.** `openingYear` takes the latest year that both the scoped Rhythm and the journal have. Scope rows are `logged` and `awaiting`, the same set the calendar counts, so the opening year always has completed flights.
  - When the scope drops below the Rhythm gate, the selection has no years and it falls back to the latest journal year. The card hides Details in that state, so nobody sees the fallback.
  - A pick is keyed to the `prefs.filter` object. That object only changes when the filter changes.
- **Timeline.** One `dense` prop, plus a test on `data-dense`.
- **Year by month.** `BAND_MIN` 24 → 20, and `gridWidth` is exported for the test. From 324px up nothing changes.
- **Rank by year.** The chart ends 7px under the axis baseline. Rank 5 sits at 200 and the year labels end at about 248 of 252.
- **Sheet rows.** `rowPitch` changes only for the sheet: clamp(24, ⌊152 / n⌋, 36). Desktop rows are unchanged.
  - It also reaches the Rankings Airports sheet, which the report does not name: 5 rows at 30px, 150px in the 176px plot (r07).
  - Aircraft (44px rows) and Continents pass their own row height, so they are unchanged.
- **Tests and tooling.**
  - The new and changed tests do not weaken any assertion from base.
  - `triggers.test.ts` swaps `TRIGGERS` out with `splice` and restores it in `finally`. It is crude but safe, since vitest runs the tests of one file in sequence.

### Re-tests (all on :3000)

1. **One-month gap.** Pass.
   - 1440 EN under "Only 2025": "April 2025 went flightless. The passport was back at work the month after." Details: "Longest gap · April 2025".
   - 1440 RU under «Только 2025»: «Апрель 2025 г. — без перелётов. В следующем месяце паспорт вернулся к работе.» and «Самый длинный перерыв · апрель 2025 г.».
   - 390 RU sheet: «Самый длинный перерыв · апрель 2025 г.» with the value «1 мес.».
   - No filter, both languages: the range line is unchanged («Самый долгий перерыв: апрель 2014 г. — июль 2017 г., 40 мес. Чемодан ждал.»).
2. **Daily activity year.** Pass.
   - No filter: 2026.
   - "Only 2025": 2025 at 1440 EN dark (r09), 1440 RU and 390 RU sheet.
   - A 2019 pick held through a Rhythm view switch and a chart pick.
   - Clearing the period re-opened the calendar on 2026.
3. **Timeline control.** Pass.
   - 1440: 147×32, segments 76×26 and 65×26 at 13px, the same as Rank by, Continents, Rhythm view and Aircraft view (r01).
   - Coarse pointer: every segment is hit at −9px and +9px from its edge, a 44px hit area. There is 23px of clear space above the group and 19px below.
   - The report says this control is not in the sheets. It is: Rhythm sheet › Details › "Distance over time" (r06). I checked it there too, at 390 RU with a coarse pointer: 186×32, segments 95×26 and 86×26, hit area 44px, 20px clear above, 16px below, nothing else hit.
4. **Year by month at 320.** Pass.
   - Rhythm sheet: svg 288 in 288 and no scroll, light (r02) and dark (r05). The page is not wider than the viewport.
   - Aggregate fixture at 320 (r11): it fits too. As the report says, two-digit counts there show as colour only, because a 19px cell cannot hold them. I accept that as the trade-off for fitting, with the tooltip and table as backup.
5. **Dead space.** Pass.
   - Ink audit at 1440 light, 1280 light, 1440 dark under "Only 2025", every sheet at 390 light and every sheet at 320 dark, with all disclosures open.
   - Rank by year: 5px of blank svg, and the legend follows the year labels with 13px between the texts (r03, r10).
   - Daily activity: 4px under the calendar, then 16px to its key at 1440. In the sheets, the extra 15px is the calendar's scrollbar.
   - Most-flown and Longest routes sheets: 150px of rows, then 35px to Details.
   - Nothing else exceeds the chapter rhythm.
   - Console: no page errors.
6. **Not named in the tasks.**
   - 1280: geometry identical to 1440.
   - 200% text: see the remaining issue below.

### Remaining issue (outside this area)

At 200% text, the dense segmented control is too small for its own label, and this wave puts the Timeline control into that variant. Every dense control renders a 26px label (line height 36px, glyph box 31px) inside a fixed 26px segment and a 32px group (r08). The label overflows its segment and touches the group border. It stays legible but cramped. It already applied to the four other dense controls.

Request for the owner of `apps/next/src/client/ui/ui.css`: in `.ui-segmented[data-dense='true']`, replace `height: 32px;` with `min-height: 32px;`. In `.ui-segmented[data-dense='true'] .ui-segment`, replace `min-height: 0;` and `height: 26px;` with `min-height: 26px;`. The thumb already sizes itself from `offsetHeight`, and the coarse `inset: -9px 0` then still gives at least 44px.

### Corrections to this report

- **Request 1 (PHRASES.md) has a stale Russian line.** The second Russian variant in `corpus.ts` is «Затишье пришлось на {month} — чемодан распаковать не успели.», not «Пауза без вылетов: {month}. Чемодан распаковать не успели.». The old wording ends a sentence on `{month}.`. That fails the corpus lint "never closes a Russian sentence on a date word", because the month already ends in «г.». The middle line of the request should read:
  `- Quiet spell: {month}. The suitcase never got fully unpacked. / Затишье пришлось на {month} — чемодан распаковать не успели.`
  The same applies to the variant list in section 1.
- **Section 3:** the Distance/Flights control also renders in the Rhythm sheet. It passes there; see re-test 3.
- **Header:** `?locale=ru` does switch the dev route to Russian in this session.

### Observations, no change made (not caused by this wave)

- In the Aircraft sheet, "All flights by maker" uses 44px rows (this was already in base): 5 makers make 220px in the 176px plot. The fifth row ("Unknown") sits behind an inner scroll with a visible scrollbar. Nothing overlaps on screen; the overflow is clipped (r04). The other row sheets now fit five rows without scrolling.
- Rank by year leaves about 40px of blank svg above rank 1. The disclosure title sits 62px above the first row (r03). It was the same before this wave.
- The "Compare with the whole journal" table in Rankings › Departure schedule renders its `<caption>` with the browser default: centred and unstyled (r10). This was already in base.
- Routes "Flights and new routes per year" still scrolls 21px at 1440 and 1280. The builder already raised it as a design note.

### Checks

- vitest on `src/client/overview/charts`, `sections`, `iso` and `narrator`: 36 files, 372 tests passed.
- `tsc --noEmit`: clean.
- `oxfmt --check` on the 16 changed files: all formatted.
- `oxlint --deny-warnings` on narrator, sections, charts and iso: clean.
- `node scripts/comments.mjs check`: 100 left in 17 files, none above baseline.
- No source files edited in this review.
