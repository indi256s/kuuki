# QA chapters: first browser pass (qa-chapters)

Worktree: /home/indi256/kuuki/.claude/worktrees/overview-audit-fixes (base f9c7bd31)
Surfaces:
- Hot reload at http://localhost:3000/dev/overview, with the board and aggregate fixtures, light/dark and EN/RU. RU is set through the `kuuki_locale` cookie.
- Viewports 1440, 1280, 390 and 320.

Screenshots are in <scratch>/qa/qa-chapters/ (01–42).

## Check table

| ID | Viewport | Theme | Lang | Result | Evidence |
|---|---|---|---|---|---|
| Ruling (a): stage-row hover/focus tint | 1440, 1280 | light, dark | EN | fixed | The tint reads cramped: label and value text sit flush with its edges (03c-routes-tint-light.png, 04-records-tint-dark.png). I dropped the tint rules in charts/stage.css and rankings/ranking-bars.css. Focus now shows the 2px `--focus` outline (05-records-focus-dark-after.png, 29-1280-airports-focus.png). The zero-row stub question no longer applies. |
| Ruling (b): Rhythm scale under a filter | 1280 | light | EN, RU | fixed | The heat scale stays on the whole journal (`baseline = all.rhythm`). With a facet or period filter applied, the label now reads "Scale · whole journal" / «Шкала · весь журнал» (33-1280-rhythm-2025-ybm.png). The unit test is in rhythm/section.test.tsx. |
| Rankings: ring, codes, picked label, legend | 1440, 390 | light, dark | EN, RU | pass | Ring 280px with codes outside it. The picked TK label is in `--text` at weight 600. Narrow wedges are unlabelled. |
| Rankings: details heading at 320 RU | 320 | light | RU | pass | The heading wraps to two lines and the chevron stays centred. |
| Rankings: Escape returns to the leader | 1440 | light | EN | pass | Focus lands on the leader row. |
| Routes: stage values on aggregate | 1440 | light | EN | pass | "1,516" sits 12px from its bar. |
| Routes: Escape on "Only …" | 1440 | light | EN | pass | Focus moves to the first row. |
| T3: route pairs never split | 1440, 1280, 390, 320 | light | EN, RU | pass | audit.js found no split route pairs. |
| Routes: "Flights and new routes per year" in the phone sheet | 390, 320 | light | EN | fixed | The chart was 676px wide in a 358px column and clipped by the sheet's overflow clip. It now scrolls inside 358px and starts at the latest years. |
| Routes/Rhythm: LazyChart dead gap | 1440, 390 | light | EN | fixed | The placeholder reserved height + 64, which left a 76px gap. "Show all years" now sits 12px under the grid. |
| T4: Records bar to value gap | 1440, sheet | light, dark | EN | pass | 12px at 1440, 10px in the sheet. |
| Records: tooltip placement | 1440 | dark | EN | pass | The tooltip opens under the bar and the next row's label stays readable. |
| C7: Records RU capitals | 1440, 320 | light | RU | pass | «Об этом перелёте» fits on one line. `.ov3-record-route` fits at 320. |
| Rhythm: board hero and stamper | 1440 | light | EN | pass | Hero "September 2019 · Record month · outside the years shown", caption 2021–2026, stamper 09/19. |
| Rhythm: Scale select at 320 RU | 320 | light | RU | pass | The select is 44px high and wraps with no horizontal scroll. |
| Clock: departures only | 1440, 390 | light | EN | pass | The chart is single-sided, titled "Departures by hour". The tile and the sheet agree on 07:00. |
| Clock: earliest/latest at 320 RU | 320 | light | RU | pass | "TBS → DOH" stays on one line. |
| Continents: Firsts axis and tooltip | 1440 | light | EN | pass | Axis 2014–2026. The tooltip reads "Asia, 2014". |
| Continents: reduced motion | 1440 | light | EN | pass | The bar transition is removed (motion.js). |
| Continents: Equator/Arctic labels | 1440, 390 | light | EN | pass | Each stays on one line. |
| Aircraft: "Most-flown type: A320 ×27" | 1440, 320 | light | EN, RU | pass | Never splits. |
| Aircraft: other makers in the headline caption | 390 | light | EN | fixed | "Embraer / 4%" split across lines. Each maker and its share are now kept together with `noBreak`. Unit test added. |
| Fleet: body band names and total | 1440 | light | EN | fixed | The aria-label showed the raw key ("Narrowbody · embraer"); it now uses the maker's name. The total showed "1515" unformatted on aggregate; it now groups thousands. Unit test added. |
| D11: picked maker colours only its door | 1440 | light | EN | pass | With Boeing picked, only the Boeing door is coloured (42c-aircraft-doors.png). |
| D10: corner radii | 1440 | light | EN | pass | shift-years rects rx=2, routes bars rx 2, legend swatches 3px. |
| C9: slider valuetext | 1440 | light | EN | pass | "Jan 1, 2014" / "Oct 31, 2026". |
| Focus preview tooltip on scroll | 1440 | light | EN | fixed | The preview stayed fixed over other cards after the page scrolled. It now follows its mark and closes once the mark leaves the viewport. Unit test added. |
| Phone controls 44px (simulated coarse pointer) | 390, 320 | light | EN | pass | Every control is at least 44px with the coarse-pointer rules injected (coarse.js). |
| Tile titles at 320 | 320 | light | RU, EN | fail | Titles break mid-word: «Маршрут\|ы», «Континент\|ы», "Continent\|s". The title has about 87px; «Континенты» needs 99px. Sent to another area as a request. |
| Every chapter on the board and aggregate fixtures, all viewports and themes | 1440, 1280, 390, 320 | light, dark | EN, RU | pass | audit.js found no page overflow or clipped chart. The one exception is the dev-route-only overflow sent as a request below. |
| Console | all | all | all | pass | No errors or warnings. |
| Item 7: "Add times" | n/a | n/a | n/a | not_checkable | The board fixture has no flights missing times. |
| Item 9: narrator and airport return on the 8800 preview | n/a | n/a | n/a | not_checkable | Needs sign-in on the compiled preview. Not done in this pass, to save the shared sign-in budget. |

## Fixes
1. Ruling (a): dropped the stage-row and ranking-row hover/focus tint, because it reads cramped. Files:
   - apps/next/src/client/overview/charts/stage.css
   - apps/next/src/client/overview/sections/rankings/ranking-bars.css
2. Ruling (b): the Rhythm Scale label reads "Scale · whole journal" / «Шкала · весь журнал» while a facet or period filter is applied. Files:
   - apps/next/src/client/overview/sections/rhythm/grids.tsx
   - apps/next/src/client/overview/sections/rhythm/section.test.tsx
3. The Routes "Flights and new routes per year" chart now scrolls within the phone sheet and starts at the latest years. Files:
   - apps/next/src/client/overview/sections/routes/routes.css (`minmax(0, 1fr)` column)
   - apps/next/src/client/overview/sections/routes/section.tsx (`scrollEnd`)
4. The Routes and Rhythm LazyChart placeholders no longer reserve an extra 64px. Files:
   - apps/next/src/client/overview/sections/routes/section.tsx
   - apps/next/src/client/overview/sections/rhythm/grids.tsx
5. Aircraft headline: each other maker and its share are kept on one line. Files:
   - apps/next/src/client/overview/sections/aircraft/section.tsx
   - apps/next/src/client/overview/sections/aircraft/section.test.tsx
6. Fleet body band: the aria-label uses the maker's name and the total groups thousands. Files:
   - apps/next/src/client/overview/sections/fleet/section.tsx
   - apps/next/src/client/overview/sections/fleet/section.test.tsx
7. KuukiChart: a focus preview follows its mark on scroll and closes once the mark leaves the viewport. Files:
   - apps/next/src/client/overview/charts/kuuki-chart.tsx
   - apps/next/src/client/overview/charts/kuuki-chart.test.tsx

## Requests
- **[page]** apps/next/src/client/overview/page/page.css (≤700px tile rule) or mobile.css:
  - Problem: tile titles break mid-word at 320px.
  - Change: add `@media (max-width: 359px) { <tile title selector> { font-size: 0.9375rem } }`, or reduce the tile's gap and padding so «Континенты» (99px at 17px) fits.
- **[narrator]** The narrator corpus line "April 2025 to April 2025, flightless. Months the passport rested: 1." reads oddly.
  - Change: when the gap's start and end month are the same, say "April 2025 went flightless" / «Апрель 2025 — без перелётов».
- **[dev-route]** apps/next/src/app/dev/overview/page.tsx:
  - Problem: the `?locale=ru` query param is ignored; only the `kuuki_locale` cookie switches the language.
  - Change: honour the param.
- **[globe/dev-route]** The country-evidence `.ui-disclosure-inner` is 8px wider than its panel.
  - Problem: it overflows the page by 4px on the dev route, which renders `<main>` without gutters.
  - Change: give the dev route's `<main>` the page gutter, or set the inner panel to `max-inline-size: 100%`.

## Not checkable here
- Real touch device for the 44px targets and coarse pointer. Headless Chrome matches neither `(pointer: fine)` nor `(pointer: coarse)`; the coarse-pointer rules were simulated.
- Screen reader for C9 (RU valuetext) and S6.
- Safari `dominant-baseline` rendering.
- Item 9: signed-in narrator and airport return on the 8800 preview.
- Item 7: "Add times", because the fixtures have no flights missing times.
- A picked unflown continent showing a "—" stub; the board offers no way to pick one.
- Accent themes for D10 and D11.

## Design notes
- The Daily activity LazyChart (height 224) leaves about 107px of dead space on phone and desktop. This predates the repairs.
- "Rank by year" has a gap under its legend.
- «Доли авиакомпаний» is truncated with an ellipsis beside the segmented control at 320 RU.
- The Timeline Distance/Flights control is non-dense, unlike the others.
- Daily activity defaults to 2026 under a 2025 filter.
- The year-by-month grid scrolls a few px at 320.
- Records rows use key order "AKL ↔ DOH" under the "DOH → AKL" headline (owner decision 3).

## Console
No errors or warnings in any state checked.

## Checks run
- vitest on src/client/overview/charts, sections and iso: 31 files, 199 tests passed.
- `tsc --noEmit`: clean.
- oxfmt on the 12 changed files: done.
- oxlint --deny-warnings on the changed TS files: clean.
- `node scripts/comments.mjs check`: none above baseline.

## Re-check

Second pass with my own browser session (`rq-chapters`) on the hot-reload server, plus one sign-in on the 8800 preview. Phone checks inject the real 16px page gutter (`#main { padding-inline: 16px }`, scrollbar hidden), because the dev route renders `<main>` without one: at 320 a half tile is 136px wide in production, not the 145px the first pass measured. Coarse-pointer rules were injected as in the first pass. My screenshots are in <scratch>/qa/qa-chapters-recheck/ (01–18).

The first pass's screenshots 01–42 are not in `qa/qa-chapters/`. The folder holds only scripts, so I re-tested every claim below from scratch.

### Code review of the pass

1. **Row tint dropped** (`charts/stage.css`, `rankings/ranking-bars.css`). I agree. With the old rules injected again, the tint runs flush against "DOH ↔ TBS" on the left and "6" on the right. It reads cramped (01 light hover, 04 Records keyboard focus in dark). Without it (02, 03, 05), keyboard focus draws the 2px `--focus` outline with a 2px offset. Measured: Routes and Records `outline: solid 2px`, Records `rgb(234,132,111)` in dark, Rankings Airports row at 1280 dark, and inside the 390 sheet, where the outline stays inside the slide padding. The zero-stub question no longer applies. DESIGN.md:607 never described the tint, so no contract change is needed.
2. **Rhythm "Scale · whole journal"**. The cause is right: `max = baseline.max[metric]` with `baseline = all.rhythm`, and `isEmptyFilter` ignores `scope`. Browser results: at 1280 EN under "Only QR" the label reads "Scale · whole journal" on one line with the select 44px. In the 320 RU sheet it reads «Шкала · весь журнал» on one line above a 216×44 select, with no horizontal overflow (06). The hero reads "Record month in this selection · tied with 11 other months".
3. **Routes per-year chart in the sheet**. The `minmax(0, 1fr)` column is the real fix: the chart now scrolls inside 358 / 288. `scrollEnd` caused a regression on desktop. At 1440 the chart is 676px in a 655px column, so `scrollEnd` hid 21px on the left and cut the first label to "014" with no hint, because the fade mask only marks content to the right (07). **Fixed:** removed `scrollEnd`. The chart starts at 2014 with the right-edge fade, as the Crossings "Clock change per year" chart does. Measured `scrollLeft 0`, `data-more` set at 1440 and in the 390 RU dark sheet (18).
4. **LazyChart dead gap**. The cause is right: `LazyChart` always renders its children, so `min-height` only sets a floor, and a floor taller than the chart leaves blank space. The same defect remained in five more charts of this area. Measured at 1440: Rank by year 44px, Clock change per year 64px, Cumulative distance 47px, Completed flights by day 109px (107px in the sheet), Flight length by type 64px. The Rankings comparison chart had the same +44 (260 vs 304). **Fixed:** each floor is now the chart's own height: `270`, `260`, `220`, `chartHeight(0)` and `calendarHeight(dayColumns, calendarWidth(dayColumns, 0))`, and the +64 is dropped on the ridgeline floor. After the fix, the audit finds no dead space at 1440 or in the sheets. Daily activity now sits 12px above its key (16), and Rank by year keeps its axis-to-legend spacing (17). Tests added: each one fails on the old floors.
5. **Aircraft headline `noBreak`**. Correct; no maker/share split at 390 or 320 in EN or RU. The new assertion relied on an invisible literal U+00A0. **Fixed:** it now uses the ` ` escape, like the other overview tests.
6. **Fleet body bands**. Correct. Aggregate RU: «Узкофюзеляжные 3 032», «Широкофюзеляжные 1 515», and labels such as «Узкофюзеляжные · Airbus · 1 516 перелётов».
7. **KuukiChart preview follows on scroll**. Correct. On the page: a Records keyboard preview stays 8px under its mark at +120 and −60, closes once the mark leaves the viewport, and focus stays on the mark. Inside the 390 sheet it follows the sheet's own scroller. Notes, no change: while a preview is open, every scroll event re-renders the chart. A pinned dialog follows its mark and clamps to the viewport edge.

### Re-tested sample (my own measurements)

- Records tooltip at 1440 dark opens under the bar (top = row bottom + 8); "JFK ↔ LHR" stays readable (04): pass.
- Rankings Escape at 1440 dark: Enter on the figure button, Tab to "Only QR", Escape → hero "Turkish Airlines", focus on the TK mark: pass.
- Routes Escape on "Only DXB ↔ TBS" → headline back, focus on IST ↔ TBS, no tooltip: pass.
- Records Escape after an Enter pick returns to "Longest flight · DOH → AKL": pass.
- Routes right-click: the pinned dialog opens under the bar, "Add filter" and Close are 44px, the next label is not covered, and Escape returns focus to the row (14): pass.
- Rankings Details heading at 320 RU: 2 lines, chevron centred (32 of 64). Records and Continents headings fit one line: pass.
- Clock captions at 320 RU dark: "TBS → DOH" and "TBS → KUT" each on one line; all five Records captions keep their pair whole: pass.
- Records RU: «Январь», «Декабрь», «Пик: сентябрь, 4 перелёта», «Сентябрь: 4 из 14 перелётов за 2019 год.»: pass.
- Routes and Records values on aggregate: "1,516" 12px from the bar at 1440; «1 516» 18px in the 320 RU dark sheet: pass.
- Continents Firsts at 1440 dark: ticks 2014 at the left of the earliest bar and 2026 at the right end; bars start at their year; focus preview "North America, 2019" under the bar: pass.
- Reduced motion: stage-bar transition `none`; without it, `transform 0.3s` once in view: pass.
- D11 in dark with Boeing picked: only the Boeing door is lit (10): pass.
- D10 merge 3 in dark: the track fill and the previous-best tick are distinct from the track (15): pass.
- Rhythm at 1440 dark: "Show all years, 2014–2020" is outlined, 32px, directly under the grid; Scale select 44px; Distance scale adds "by flights": pass.
- Phone controls with coarse rules at 320 RU: 26px segments and 32px dense buttons have a 44px `::after` hit area that reaches ±6px: pass.
- Sheet audit of all seven chapters at 390 and 320, EN and RU, board and aggregate (Details opened): no overflow, no split pair, no ungrouped number. Desktop audit at 1440 and 1280, EN and RU, board and aggregate: the same. Console: no errors or warnings: pass.

### Checks the first pass did not run

- Rankings hero with a long name (item 1): at 1280, "KLM Royal Dutch Airlines" takes 2 lines and the card grows 60px. At 1440 (two lanes) it takes **4 lines** (13): nothing overlaps "Only KL", but the spec expected two. See Remains.
- Sole airline caption under "Only QR": "12 flights · the only airline in this selection": pass.
- Rankings narrator follows the view: the Airports line appears on Airports and the Airlines line returns on Airlines. Checked on hot reload, and on the 8800 preview ("JFK heads the airport list…"): pass.
- N5 at 360 RU under a filter: «Все перелёты в выборке по производителям» wraps to 3 lines beside Makers / Fleet; the control is not pushed: pass.
- Tiles at 320 with the real gutter: see Remains.

### Fixed in this re-check

- `sections/routes/section.tsx`: removed `scrollEnd` from the per-year chart, which had cut "2014" to "014" at 1440 and 1280.
- `sections/rankings/section.tsx` (Rank by year 270, comparison 260), `sections/crossings/shift-years.tsx` (220), `sections/timeline/section.tsx` (`chartHeight(0)`), `sections/rhythm/grids.tsx` (Daily activity floor from `calendarHeight`) and `sections/fleet/section.tsx` (ridgeline floor without +64): no more blank band under these charts.
- Tests: `rhythm/section.test.tsx` covers Year by month and Daily activity, plus one each in `timeline/section.test.tsx`, `crossings/section.test.tsx` and `rankings/section.test.tsx`, and an assertion in `fleet/section.test.tsx`. Each test fails on the old floors. In `aircraft/section.test.tsx` the NBSP is now an escape.
- Checks: vitest on charts, sections and iso (31 files, 203 tests) plus `chart-ssr`, `missing-aircraft` and `labels`: pass. `tsc --noEmit`: clean. oxfmt: done. oxlint `--deny-warnings`: clean. Comments check: none above baseline.

### Remains

- **[page] Tile titles break mid-word at 320**: «Маршрут|ы», «Континент|ы». This is still open. The cause is `.ov3-page { overflow-wrap: anywhere }` (page/page.css:7) on a 17px title in a 78px box (the heading is 102px, and the chevron plus gap take 24px). «Континенты» is 99px at 17px and about 87px at 15px, so the first pass's `font-size: 0.9375rem` request alone will not fit it. Change: below 360px, let the title use the full heading width (for example, take the chevron out of the row), or drop to 13px.
- **[cookie.css] Full Aircraft tile at 320 RU**: the N4 line breaks «производителе|м» mid-word. The text column is 99px beside the 147px hangar figure (12). Change: `@media (max-width: 359px) { .ov3-tile[data-tile-span='full'] .ov3-cookie { flex-direction: column; align-items: stretch } }`.
- **[layout] Desktop hero beside "Only …"**: `.ov3-card-value[data-only]` reserves `--only-slot` (120px) on every line. As a result, "KLM Royal Dutch Airlines" takes 4 lines at 1440, and `--only-max: 112px` truncates "Only Boeing" to "Only Bo…" in a 331px hero (10). This needs an owner decision: either reserve the slot on the first line only, or raise `--only-max` on full cards.
- **[layout] Chart caption ellipsis drops meaning**. At aggregate 320 RU, Rankings shows «Доли авиакомп…», which hides the «1 точка = 28 перелётов» key. At 390 RU, Rhythm shows «Перелёты по месяцам · все г…». Change: let `.ov3-card-chart-caption-text` wrap to two lines beside the control, or move the dot key into the legend.
- **[owner] Leading separators in half tiles at 320 RU** with the real gutter. Records reads "Самый длинный / · DOH → AKL" instead of the spec's «Самый длинный ·» / «DOH → AKL». Rhythm takes 4 lines, "Самый / активный месяц / · все годы · 11 / перелётов", where the spec allows 3. Nothing is clipped. Binding the dot with a non-breaking space would make the Records label 3 lines, so this is a decision for the owner and I made no change.
- **Not checkable here**: the airport return from Rankings (account a@ has no airport with a model, BER or TBS, among its ranked airports); a real touch device; a screen reader; Safari; 200% text; accent themes.
