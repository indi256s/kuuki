# cards: phone tiles, chapter cards and the tile text

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, hot reload `http://localhost:3000/dev/overview` (board; `?fixture=aggregate`; locale from the `kuuki_locale` cookie; `?theme=dark`). Own browser session `cards2`. Measurements ran through CDP `Runtime.evaluate` against that session (`Emulation.setDeviceMetricsOverride` for the viewport, 200% text = `document.documentElement.style.fontSize = '200%'`, not browser zoom). Scripts: `<scratch>/qa2/cards/js/`; raw outputs: `.../qa2/cards/out-*.txt`; screenshots (viewport size): `<scratch>/qa2/cards/shots/`.

Context: a first attempt at this task was interrupted when the container restarted at 01:35. It had already edited `page.css`, `mobile.css`, `chapter-card.css/.tsx`, `separators.ts` and three tiles. I reviewed each of those edits against the rulings, re-measured everything, fixed what was wrong (two regressions, below), and finished the checks.

**"Before" method.** Before = the state before this task. For tiles, the `@container ov3-tiles` rule and the title's `overflow-wrap` are removed in the page and each `U+00A0 ·` is turned back into ` · ` (`js/tilesbefore.js`, `js/swaptiles.js`). For cards, the `chapter-card.css` rules are replaced with the compiled pre-pass CSS served on :8800 (`js/swapcard.js`). The 200% runs confirm the swap takes effect: the unit is cut before and wraps after.

**Gutter emulation.** The dev route has no page gutter, so `/overview` at 320 and 360 with its 16px gutter was emulated by narrowing the viewport by 32px: 288 and 328.

## 1. Tile titles never break inside a word

**Change.** `page/page.css`: the tile list is a named container (`.ov3-sections[data-surface='tiles'] { container: ov3-tiles / inline-size }`). Under `@container ov3-tiles (max-width: 21rem)` the tile title is `0.9375rem` and the heading chevron is `display: none`. The tile is still the same `<button>` with the same `aria-label`. The selectors win by specificity (0,4,0 over the 0,3,0 phone rule), not by stylesheet order. `mobile/mobile.css`: `.ov3-tile-title { overflow-wrap: break-word }`, which overrides the page's `anywhere`, plus `.ov3-tile-heading > svg { flex: none }`.

**Why a container and why 21rem.** The tile itself is not a container, but the tile list is, and querying the list keeps every title in it the same size. The threshold had to separate 328 (360 on `/overview` with the gutter, where «Континенты» 98.6px breaks in a 98px box) from 360 (no gutter, where everything fits). 21rem = 336px does that. So the compact title applies to `/overview` below 368px of viewport and to the gutterless dev route below 336px. Because the threshold is in rem, 200% text gets the compact title at every phone width (21rem = 672px). That is what lets more titles fit at 200% (see design notes).

**Measurements** (`out-titles-before.txt`, `out-titles-recheck.txt`). Width of the title box beside the chevron:

| viewport | half heading | before (17px, chevron) | after |
| --- | --- | --- | --- |
| 288 RU (320 + gutter) | 102 | «Маршру/ты», «Контине/нты» broken | 15px, no chevron, all 7 on one line |
| 288 EN | 102 | «Continen/ts» broken | all one line |
| 320 RU | 118 | «Континент/ы» broken | all one line |
| 328 RU (360 + gutter) | 122 | «Континент/ы» broken | all one line |
| 360 RU/EN | 138 | whole | unchanged (17px, chevron) |

After: 32 combinations (board and aggregate × RU/EN × light/dark × 288/320/328/360). Every title is one line with no broken word, `aria-label` equals the title, and there is no horizontal overflow.

200% text (root 200%, `out-titles200.txt`): a word breaks only when it is wider than its box, e.g. RU 320 «Континенты» 174px in 118px and EN 390 "Continents" 153.25px in 153px. Whole words: Ритм, Часы, Самолёты; at 390 Рейтинги, Рекорды; EN Routes, Records, Rhythm, Clock, Aircraft.

Screenshots: `t1-tiles-ru-288-gutter-before.png`, `t1-tiles-ru-288-gutter-after.png`, `t1-tiles-ru-320-light-after.png`, `t1-tiles-ru-320-dark-after.png`, `t1-tiles-ru-328-gutter-aggregate-dark-after.png`, `t1-tiles-en-360-light-after.png`.

## 2. Full tiles stack below 360

**Change.** `page/page.css`, inside the same container query, for full tiles of Rankings, Routes, Rhythm and Aircraft: `.ov3-cookie { flex-direction: column; align-items: stretch }` and `.ov3-cookie-figure { order: 0 }` (figure above, text full width).

**Which tiles.** Any tile except Aircraft becomes full when it is the orphan, so every tile was forced full in turn and measured (`out-fulls-recheck.txt`). With the old row layout the text column is 98px at 288 and 130px at 320, and at 28px (the full tile's value size) these are too wide for it:
- Rankings: Аэрофлот 129px, Lufthansa 122, Emirates 107
- Rhythm: September 134, Сентябрь 120, Декабрь 110
- Routes: маршрутов 144 (`31 |маршр|ут` broke at 288)
- Aircraft: «производителем» (`производителе|м` at 288)

Records ("14 535" 78px), Continents and Clock ("00:00" 77px) fit, so they stay side by side.

| tile at 288 RU | before | after |
| --- | --- | --- |
| Aircraft (real full tile) | row, 338 tall, sample line 6 lines with `производителе/м` | stacked, 292 tall, sample 2 lines, value «55% Airbus» 1 line |
| Routes (forced full) | `31 /маршр/ут`, `повторяющихс/я` | stacked, every line 1 line |
| Records / Continents / Clock (forced full) | row | row, no broken word |

At 360 (dev) nothing stacks and nothing breaks. Screenshots: `t2-aircraft-ru-288-gutter-before.png`, `t2-aircraft-ru-288-gutter-after.png`, `t2-aircraft-ru-320-dark-after.png`.

## 3. Separators never start a line

**Change.**
- `layout/separators.ts`: `joinParts` joins parts with no-break space + `·` + space, and `holdSeparators` rewrites ` · ` inside a string. Both use the `noBreak` helper.
- Records, Rhythm and Rankings tiles join their lines with `joinParts`.
- The chapter chart caption goes through `holdSeparators` (`chapter-card.tsx`).
- New in this run: Crossings binds its dash the same way (`Чаще всего` + `noBreak(' —')` + name), since in Russian a dash never starts a line. No other tile line joins parts.

Line counts at 320 RU (`out-lines-2.txt`; dev route, no gutter):

| tile line | before | after |
| --- | --- | --- |
| Rankings label «Чаще всего · 24 перелёта» | 2 | 2 |
| Routes label | 3 | 3 |
| Records label | 2 «Самый длинный ·» / «DOH → AKL» | 2 «Самый длинный ·» / «DOH → AKL» |
| Continents label | 1 | 1 |
| Rhythm label | 3 | 3 |
| Clock label | 1 | 1 |
| Aircraft full: label / detail / sample | 2 / 2 / 4 | 1 / 1 / 2 (stacked, task 2) |

At 288 RU (320 with the gutter) the dot used to start a line. Records went from 2 lines, «Самый длинный» / «· DOH → AKL», to 3: «Самый» / «длинный ·» / «DOH → AKL». Rhythm went from 4 lines, «… месяц» / «· все годы · 11», to 5, each line ending on its dot. Nothing is clipped. Aggregate RU 320 and EN 320 have the same counts before and after; no line starts with a dot anywhere.

Screenshots: `t3-records-rhythm-ru-288-gutter-before.png`, `t3-records-rhythm-ru-288-gutter-after.png`, `t3-records-rhythm-ru-320-after.png`.

## 4. At 200% the hero unit wraps instead of ending in an ellipsis

**Change.** `layout/chapter-card.css`:
- `.ov3-card-value` keeps its line variables but uses `flex-wrap: wrap` and `min-block-size: var(--hero-line); min-block-size: 1lh` instead of `height`.
- `.ov3-card-unit` has `white-space: normal` and no ellipsis.
- Only a picked one-line value (`[data-only]`) keeps the nowrap unit.
- The hero keeps `min-block-size: var(--hero-block)`, so it grows only when a line is added.

**100% text: nothing moves.** Hero boxes are identical before and after in all 12 combinations: board and aggregate × EN/RU × 1440/1280/390, 84 cards. Checked again after the last edit (`out-heroes-final.txt`). Hero box (W × H):

| chapter | 1440 (two lanes) | 1280 (one lane, wide) | 390 (sheet) |
| --- | --- | --- | --- |
| Rankings | 330.5 × 176 | 655 × 88 | 358 × 100 |
| Routes | 330.5 × 176 | 655 × 112 | 358 × 100 |
| Records | 330.5 × 176 | 655 × 112 | 358 × 100 |
| Continents | 330.5 × 176 | 655 × 112 | 358 × 100 |
| Rhythm | 330.5 × 176 | 655 × 88 | 358 × 100 |
| Clock | 330.5 × 176 | 655 × 112 | 358 × 100 |
| Aircraft | 330.5 × 176 | 655 × 88 | 358 × 100 |

The caption top and the chart top (192 / 104–128 / 112 below the hero top) are identical too.

**200% text** (`out-heroes200-2.txt`):

| case | before | after |
| --- | --- | --- |
| 1440 EN Records "14,535 km" | unit cut, hero 260 | "km" on its own line, hero 322 |
| 1440 EN Continents | "of 7 contine…", hero 260 | own line, hero 322 |
| 1440 RU Continents | cut, 260 | own line, 378 |
| 1440 aggregate Continents | cut, 260 | own line, 322 (EN) / 378 (RU) |
| 390 sheet RU Continents, Rhythm | unit cut, 192 | own line, 252 |
| 390 aggregate EN/RU Rhythm | unit cut, 192 | own line, 252 |
| 1280 (wide) | no cut | unchanged |

The one remaining 200% ellipsis in the sheet is the Rankings name ("Turkish Airl…"), before and after. DESIGN.md allows it: "a text headline such as a Rankings name … ends in an ellipsis when it cannot fit".

Screenshots: `t4-records-continents-en-1440-200pct-before.png`, `t4-records-continents-en-1440-200pct-after.png`.

## 5. The "Only …" mark

**Change.**
1. `--only-max` goes from 112px to 152px (the wide card keeps 200px), so "Only Boeing" (120px) and «Только Boeing» (136px) fit whole.
2. In the desktop wrapping (content) layout the slot is a float beside the first line only (`::before`, `float: inline-end`, `block-size: var(--hero-line)`), so later lines use the full width.
3. `useOnlySlot` (`chapter-card.tsx`) measures the mark's real width (`--only-w`, so the slot is mark + 8px, not the cap).
4. **New in this run.** The wider cap made the 320 sheet worse: the mark took 160px of a 288px line and cut "66 перелётов", "8 207 км" and "30% Boeing", and Rhythm month names («Февраль», «Октябрь», «Декабрь»). `useOnlySlot` now also measures the room the value line leaves (line width minus the natural widths of the value parts and gaps, `--only-room`, re-measured for each new value and on resize). For a number hero, CSS caps the mark at `clamp(var(--only-min) = 112px, var(--only-room) - var(--space-2), var(--only-max))`. The mark gives way to the value, never below the old 112px cap. A text hero (Rankings name) keeps the full cap, because its name may end in an ellipsis.
5. **New in this run.** In the picked wrapping layout the wrapped unit sat on a full 60px hero line. The block now takes the unit's metrics, the text keeps the hero metrics, and the unit is an atomic `inline-block` with `overflow: visible`, because an `overflow: hidden` inline-block puts its baseline at its bottom edge, which had raised "Boeing" 6px. Text and unit baselines match the pre-change values: 45/45 at 1440, 52 at 1280.

**Rankings with KLM picked, Aircraft with Boeing picked** (`out-pick2-before.txt`, `out-pick2-final.txt`, `out-pick2-desk.txt`):

| case | before | after |
| --- | --- | --- |
| 1440 EN KLM | 4 lines, hero 176 → 244 | 2 lines, hero stays 176, line 1 ends at 226 < mark at 235 |
| 1440 RU KLM | 4 lines, hero 268 | 3 lines («KLM» beside «Только KL»), hero 216 |
| 1280 EN/RU KLM | 2 lines, hero 148 | 2 lines, hero 148 |
| 390 / 320 KLM (sheet) | name ellipsis beside "Only KL" | same, "Only KL"/«Только KL» whole |
| 1440 / 1280 Boeing | "Only Bo…" (112px) at 1440 | "Only Boeing" 120px, «Только Boeing» 136px whole |
| 390 Boeing (sheet) | "Only Bo…" | "Only Boeing" / «Только Boeing» whole, "30% Boeing" whole |
| 320 RU Boeing (sheet) | «Только B…», value whole | «Только Boe…» (123px), value whole; EN "Only Boeing" whole |

No overlap of text, unit and mark in any case. All Only marks in every chapter, 1440/1280/390/320 RU and EN (`out-pickall-2.txt` before, `out-pickall-3.txt` after):
- Desktop: no cut value or unit before or after. Marks now show whole "Only 00:00", «Только 00:00», "Only FRA ↔ IST", "Only July 2024", «Только Embraer».
- 320 sheet: Routes, Records and Aircraft values stay whole and their marks widen from 112px to 123–152px.
- Rhythm's unit in the sheet is still cut in the same months as before (see design notes).

Screenshots: `t5-klm-{en,ru}-light-{1440,1280,390,320}.png`, `t5-boeing-{en,ru}-light-{1440,1280,390,320}.png`, `t5-rhythm-dec-ru-1280-before.png`, `t5-rhythm-dec-ru-1280-after.png`.

## 6. Chart captions never end in an ellipsis

**Change.** `layout/chapter-card.css`:
- The chart header is `flex-wrap: wrap` with `min-block-size: 32px` (no fixed height) and gap `var(--space-2) var(--space-3)`.
- The caption is `flex: 1 1 8.5rem`; its text wraps (`text-wrap: balance`), with no nowrap and no ellipsis.
- When less than 8.5rem is left beside the control, the control drops below the caption and stays at the end edge (`margin-inline-start: auto`).
- The sheet chart is `min-block-size: 216px` and the full chart sizes from its header and plot, so a single-line caption keeps the A1/T8 bands.
- The old 63px container rule that hid the caption is gone.

**Bands.** 1440 and 1280: no change in any chapter, board or aggregate, EN or RU (the 40px caption row and the 246px/36px-row bands hold). Cards that grow (`out-cap-1.txt`), all of which were cut or wrapping before:

| where | card | caption | chart band |
| --- | --- | --- | --- |
| 390 RU board | Rhythm | «Перелёты по / месяцам · все годы» 2 lines beside the control (was «…все го…») | 216 → 220 (+4) |
| 390 RU aggregate | Rankings | «Доли авиакомпаний · / 1 точка = 28 перелётов» 2 lines (was cut) | +4 |
| 390 RU aggregate | Rhythm | 2 lines | +4 |
| 320 EN board/aggregate | Rhythm | 2 lines | +4 |
| 320 EN aggregate | Rankings | "Airline shares · 1 / dot = 28 flights" | +4 |
| 320 RU board and aggregate | Rankings, Continents, Rhythm | one full line, control below | 216 → 242 (+26) |
| 320 RU board and aggregate | Aircraft | was 2 lines beside the control (220); now one line, control below | 220 → 242 (+22 vs before, +26 vs the 216 band) |

200% text (`out-cap200.txt`): 24 cut captions before, none after. Under 299px of header the control takes the full width below the caption.

Screenshots: `t6-rankings-aggregate-ru-320-after.png` («1 точка = 28 перелётов» whole), `t6-rhythm-board-ru-390-after.png`, `t6-rankings-board-ru-320-after.png`.

## Files

- `apps/next/src/client/overview/page/page.css`: tile-list container, compact title and stacking.
- `apps/next/src/client/overview/mobile/mobile.css`: title `overflow-wrap`, chevron `flex: none`.
- `apps/next/src/client/overview/layout/chapter-card.css`: hero wrap, Only slot and cap, caption row.
- `apps/next/src/client/overview/layout/chapter-card.tsx`: `useOnlySlot` (width and room), `holdSeparators` on the chart caption.
- `apps/next/src/client/overview/layout/separators.ts`.
- `apps/next/src/client/overview/sections/{records,rhythm,rankings,crossings}/tile.tsx`: separator binding only.

**Tests.**
- New: `page/page-css.test.ts` (tile title, chevron, stacking set, `break-word`) and `sections/crossings/tile.test.tsx` (dash bound).
- `layout/chapter-card.test.tsx`: room and width measured, re-measured for a new value, cleared when the mark goes.
- `layout/chapter-card-css.test.ts`: the unit wraps and only a picked one-line value may ellipsize it; slot beside the first line only; the mark's clamp; caption row wraps with no ellipsis.
- Kept from the first attempt: `layout/separators.test.ts` and `sections/{records,rhythm,rankings}/tile.test.tsx`.

**Checks run.**
- `pnpm --filter @kuuki/next exec vitest run` for page, mobile, layout and the six tile tests: 21 files, 99 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: clean.
- `pnpm exec oxfmt` on all 17 touched files.
- `oxlint --deny-warnings` on the area: clean.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".
- No literal U+00A0 anywhere in the area.

## Requests

1. **[docs] `DESIGN.md`, chapter cards.** Replace
   > The "Only …" slot sits on the hero's value line at the right and is absolutely positioned, so it appearing reflows nothing.

   with
   > The "Only …" slot sits on the hero's value line at the right and is absolutely positioned. On a one-line hero it reserves its own measured width on that line, so it appearing reflows nothing; on a desktop text hero that wraps it reserves room beside the first line only and later lines take the full width. The mark shows up to 152px (200px in a wide card), so a short maker or airline name reads whole ("Only Boeing", «Только Boeing»). Beside a number it never takes room the value needs, down to 112px, and a longer name ends in an ellipsis inside the mark.
2. **[docs] `DESIGN.md`, Hero row.** After "The value and caption boxes are sized in lines, not px, so the band grows with the reader's text size and spacing and nothing is clipped." add: "A unit that does not fit beside the value drops to its own line; a headline unit never ends in an ellipsis."
3. **[docs] `DESIGN.md`, segmented control.** Replace "It shares the chart caption row." with "It shares the chart caption row. The caption wraps beside it; when less than 8.5rem is left for the caption the control moves below it, at the end edge. A chart caption never ends in an ellipsis."
4. **[docs] `DESIGN.md`, phone tiles.** After "A tile's accessible name is its title and its visible preview ("14,535 km · Longest · DOH → AKL") is its description." add: "When the tile list is narrower than 21rem (a phone below 360px with the page gutter) the title is 15px and the chevron is not drawn, so the title has the heading's full width; a word breaks only when it cannot fit on a line of its own. In that range a full Rankings, Routes, Rhythm or Aircraft tile stacks its figure above full-width text; Records, Continents and Clock stay side by side. Tile lines keep each " · " (and the Continents dash) with the part before it, so a line can end with the separator but never start with it."

## Design notes

- **Rhythm's picked hero in the sheet still cuts its unit.** «Январь» + «6 перелётов» is about 264px at 40/22px on a 288–358px line, so with any mark (at least 112px) the unit ends in an ellipsis. It happens at 390 in 8 of 11 months and at 320 in all, exactly as before. At 320 the month itself is cut for «Сентябрь» (RU) and September, November and December (EN), also as before. Fixing it needs a ruling: let the picked unit wrap, which grows the 100px sheet hero on a pick, or move the count into the caption in the sheet.
- **«Только Неизвестно» / "без производителя".** In the 320 sheet the unit is cut before and after.
- **The mark at 320 RU.** It yields to the value («Только Boe…» beside a whole "30% Boeing"). That is the order I chose: the hero first, the mark second, never narrower than the old cap.
- **A picked desktop text hero that wraps its unit.** It now adds a 28px unit line without the 6px row gap the unpicked wrap has (Rhythm «Декабрь 2025» at 1280 RU: hero +28, was +34).
- **KLM at 1440 RU.** The first line holds only «KLM» beside «Только KL» (111px). The name takes 3 lines and the hero grows 176 → 216 (was 4 lines, 268).
- **The control below a caption keeps the end edge.** This matches its place at wider widths. Start alignment is the alternative if the lead prefers the stack to read top-left.
- **At 200% text every phone width gets the compact tile title.** This is the rem threshold. Some half-tile titles still break in RU at 320, but only words wider than their box.
- **Outside this area: Next strip overflow (`hero/hero.css`).** At 320 with 200% text the nowrap `.ov3-next-route` "DXB → MLE" (28px mono in the phone rule) ends 2.4px past the viewport. The page becomes 322px wide and `.edge-top`/`.edge-bottom` follow it. A possible fix for its owner: in the phone `.ov3-next-route` rule, `font-size: min(1.75rem, 9vw)`, or allow the break after the arrow at 200% only.
- **Outside this area: Continents chart row labels.** At 1440 with 200% text they end in an ellipsis ("North Am…"; stage rows, chapters area).
- **Consent banner.** It covers the bottom of the page on phones until dismissed (also noted by the first pass); I accepted it in my own session for the screenshots.

## Review

Reviewer session `cardsrv`, hot reload on :3000 only. Viewports were set with CDP `Emulation.setDeviceMetricsOverride` (mobile emulation at 700px and below), with a fresh page load at every width. For 200% text I set `document.documentElement.style.fontSize = '200%'` in the page; I did not use browser zoom. The page gutter was emulated as in the report: 288 for 320 and 328 for 360. Scripts are in `<scratch>/qa2/cards/review/js/`, raw outputs in `.../qa2/cards/review/out/`, and screenshots in `.../qa2/cards/review-shots/`.

**Verdict: fixed.** Five of the six tasks matched the report on re-test. In task 6 I found one regression next to the change and fixed it.

### Code review

- **Tasks 1 and 2 (`page.css`, `mobile.css`).**
  - The cause is right, and the selectors win by specificity: 0,4,0 for the title, 0,3,1 for the chevron, 0,6,0 for the cookie. They do not depend on stylesheet order.
  - The tile list is a named container. No unnamed `@container` rule inside the tiles changes which container it resolves to: the sheet heading and the chart header have their own containers.
  - The 21rem threshold goes past the ruling's "below 360px of viewport": on `/overview` the compact title applies up to 368px. That is needed. At 360 with the gutter, the half heading is 122px and «Континенты» at 17px plus the 26px chevron takes 124.6px, so the literal ruling would fail its own check. I accept the threshold.
  - The tests are CSS-text tests. That matches the repo's precedent (`side-stripes`, `floating-layers`), and they fail without the change.
- **Task 3 (`separators.ts` and the four tiles).** These are the smallest change: `noBreak`, with no literal U+00A0 anywhere in the area. The tests assert the exact strings and would fail on ` · `.
- **Tasks 4 to 6 (`chapter-card.css` and `.tsx`).**
  - `useOnlySlot` converges. The ResizeObserver sees the padding change, but `clientWidth` and the parts' `scrollWidth` do not change, so a second pass writes the same values.
  - `useOnlySlot` writes custom properties on a node that React does not style.
  - The CSS tests fail on the old CSS.

### Re-test (hot reload, after my fix)

**1. Tile titles.**
- I ran 40 combinations: board and aggregate × RU/EN × light/dark × 288, 320, 328, 360 and 390 (`out/titles.txt`). Every title stays on one line and no word breaks.
- The accessible name equals the title in every combination, and there is no horizontal scroll.
- From 288 to 328 the title is 15px with no chevron. At 360 and 390 it is 17px with the chevron, and «Континенты» (98.6px) fits beside the chevron.
- At 200% text (`out/titles200.txt`, 320/360/390/430), a word breaks only when it is wider than its box. Examples: «Континенты» is 174px in a 173px box at 430, and "Continents" is 153.3px in 153px at 390.

**2. Full tiles** (`out/fulls.txt`; the half tiles were forced to full span, as in the report).
- At 288, 320 and 328, Rankings, Routes, Rhythm and Aircraft stack, and Records, Continents and Clock stay in a row. No word breaks and nothing is clipped, in RU or EN, on board or aggregate.
- The real Aircraft tile at 288 RU is stacked and 292px tall. Its sample takes 2 lines and «производителем» stays whole.
- At 360 nothing stacks and nothing breaks.

**3. Separators** (`out/lines.txt`; the "before" run puts the plain spaces back in the DOM, `out/linesbefore.txt`).
- At 320 RU the counts match the report. Records is 2 lines, «Самый длинный ·» / «DOH → AKL»; Rankings is 2, Routes 3, Rhythm 3, Continents 1 and Clock 1.
- At 288 RU, before the change Records and Rhythm started a line with "·". After it, Records is 3 lines and Rhythm 5, and each line ends on its dot.
- No line starts with "·" or "—" anywhere, on board, aggregate or n1, in RU or EN, at 288 to 390.
- Nothing is clipped.

**4. Hero at 200% text.**
- At 100% text I swapped the pre-change `chapter-card.css` into the page and compared it with the current CSS. The hero boxes are identical in every chapter at 1440, 1280 and 390, on board and aggregate, in EN and RU (`out/heroes-before.txt` against `out/heroes-after.txt`).
  - 1440: 330.5 × 176
  - 1280: 655 × 88 (Rankings, Rhythm, Aircraft) or 655 × 112 (the others)
  - 390: 358 × 100
- The caption top, the chart top and the card heights are also identical.
- The only differences are the chart bands from task 6 at 390 RU: board Rhythm, aggregate Rankings and aggregate Rhythm each grow by 4px.
- At 200% (`out/heroes200.txt`, 1440/1280/390/320): there are no UNIT-CUT flags. The unit drops to its own line, for example Records at 1440 EN (hero 322) and Continents at 1440 RU (hero 378).
- The only cut text is the sheet's Rankings name, which DESIGN.md allows.

**5. "Only …" mark** (`out/pick-after.txt`, and `out/pick-before.txt` with the swap).
- **KLM at 1440.** In EN the name now takes 2 lines, with the first line ending at 226 and the mark at 235. The hero stays 176; before it was 4 lines and grew to 244. In RU it takes 3 lines and the hero is 216; before it was 268.
- **KLM at 1280.** The hero is 148 in both EN and RU.
- **Boeing.** "Only Boeing" (120px) and «Только Boeing» (136px) read whole at 1440, 1280 and 390. Before, at 112px, both were cut.
- **320 RU.** «Только Boe…» sits beside a whole "30% Boeing", as the report describes.
- **Other chapters (RU).** I also picked a mark in Routes, Records, Continents and Clock at 1440, 1280, 390 and 320 (`out/pick-others.txt`). Nothing overlaps.

**6. Chart captions** (`out/captions.txt`, `out/captions-extra.txt`, and at 200% `out/captions200.txt`).
- No caption is cut at 100% or 200%, and no caption overlaps its control.
- The 1440 and 1280 bands are unchanged.

### Found and fixed

**The control dropped below a caption that fits on one line beside it.**
- **Where.** A sheet card 324 to 334px wide, that is a phone viewport of about 356 to 366px, which includes the common 360px Android width.
- **Failure.** In RU at 360, the board Rankings caption «Доли авиакомпаний» is 124.9px and the room beside the 186.5px control is 129.5px. But `flex: 1 1 8.5rem` gives the caption a 136px hypothetical size, so the control wrapped below it. The header grew from 32 to 58px and the chart band from 216 to 242px.
- **Ruling broken.** "Keep the band heights wherever the caption fits on one line." The pre-change CSS kept 32px there.
- **Fix.** In `apps/next/src/client/overview/layout/chapter-card.css`, `.ov3-card-chart-caption` gets `max-inline-size: max-content`. The caption's hypothetical size is then the smaller of 8.5rem and its own width, so a short caption no longer pushes the control down. The control keeps the end edge through its auto margin.
- **Test.** In `apps/next/src/client/overview/layout/chapter-card-css.test.ts`: "moves the control below only a caption that cannot fit on one line beside it". It fails without the fix.
- **After the fix.**
  - 360 RU board Rankings is back to a 32px header and a 216px band, with the caption on one line beside the control (`review-shots/t6-rankings-board-ru-360-fixed.png`).
  - Every other caption measurement is identical (`out/captions.txt` against `out/captions-fix.txt`).
  - The 100% heroes are identical (`out/heroes-after-fix.txt`), and 200% still has no cut caption.
- **Which cards still grow at 100%.**
  - +4 over the 216px band when the caption wraps beside the control: 390 RU (board Rhythm, board Aircraft, aggregate Rankings, aggregate Rhythm, aggregate Aircraft); 375 RU (board Rhythm and Aircraft; aggregate Rankings, Rhythm and Aircraft); 360 RU (Continents and Rhythm); 360 EN (aggregate Rankings); 320 EN (board Rhythm, aggregate Rankings and Rhythm).
  - Aircraft at 390 RU already had a 36px header before this task, so its band did not grow there.
  - +26 when the control moves below the caption: 360 RU Aircraft and aggregate Rankings, and 320 RU Rankings, Continents, Rhythm and Aircraft.

**Checks after the fix.**
- `vitest run` on page, mobile, layout and the six tile tests: 21 files, 100 tests passed.
- `tsc --noEmit`: clean.
- `oxfmt` on both changed files.
- `oxlint --deny-warnings` on the area: clean.
- `node scripts/comments.mjs check`: 100 left in 17 files, none above baseline.

### Remaining (not fixed)

1. **Half-tile value breaks inside a word (pre-existing; needs a ruling).**
   - **Where:** aggregate RU at 288 (320 with the gutter). The Routes half-tile value reads «3 / маршрут / а».
   - **Cause:** «маршрута» at 24px is wider than the 102px text box, and `.ov3-tile strong { overflow-wrap: anywhere }` in `mobile.css` lets it break.
   - **Before:** the same.
   - **Possible fix:** in the `ov3-tiles` container rule, `.ov3-sections[data-surface='tiles'] .ov3-tile[data-tile-span='half'] .ov3-cookie-value { font-size: 1.375rem; line-height: 1.625rem }`. This is a design change, so I did not make it.
2. **Request to the chapters owner, `sections/rankings/section.tsx`, lines 236–237.** At 320 and 360 EN on the aggregate fixture, the caption breaks as "Airline shares · 1 / dot = 28 flights". Bind the "1" to its noun:
   ```
   `${noBreak('1 dot')} = ${flights(locale, ringPlan.k)}`,
   `${noBreak('1 точка')} = ${flights(locale, ringPlan.k)}`,
   ```
   Import `noBreak` from `../../../../lib/format`.
3. **Nit: tile counts split from their nouns at 288 and 320.** Examples: «Чаще всего · 24 / перелёта», «· 11 / перелётов», «1 / перелёт». These come from `flights()` in `rankings/display.ts`, which is outside this area. Binding the count with `noBreak` there, or in the tile lines, would keep the number with its noun.
4. **Nit: picked number and unit spacing.** In the desktop content layout, a picked number's unit sits 2px further from the number than when nothing is picked: "Boeing" starts at 107 against 105. The cause is that the `::after` space replaces the 6px flex gap.
5. **Request: update the report's DESIGN.md request 3.** After this fix it should read: "The caption wraps beside it; when it does not fit on one line and less than 8.5rem is left for it, the control moves below it, at the end edge. A chart caption never ends in an ellipsis."
6. **Harness notes for anyone re-measuring.**
   - `.../qa2/cards/before/compiled-8800.css` is malformed: it is missing the `}` after the 63px container rule, so it parses only 24 rules. Swap in `chapter-card-before.css` instead.
   - A CDP-driven page that is not brought to front reports `visibilityState: hidden`. In that state its ResizeObservers never fire, so cards kept a stale `data-wide` at 1440 (655px wide with the figure column at x=1942). Call `Page.bringToFront` or capture a frame before you measure.
