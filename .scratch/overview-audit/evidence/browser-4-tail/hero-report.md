# hero: the picked hero and text headlines (wave 4)

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. Area: `apps/next/src/client/overview/layout/**`.

All checks run on the hot-reload server, `http://localhost:3000/dev/overview` (board; `?fixture=aggregate`; `?locale=ru|en`). One agent-browser session, `hero4`, driven through its CDP socket by `qa4/hero/drive.mjs` (`Emulation.setDeviceMetricsOverride`, mobile emulation at 700px and below, a fresh load per case). 200% text means `document.documentElement.style.fontSize = '200%'`, set after load. Scripts, raw outputs and screenshots: `<scratch>/qa4/hero/` (`js/`, `out/`, `*.png`).

This is the second run. The first run was cut off by a machine reset after it had built task 1 and drafted code for tasks 2 to 4; its raw outputs and screenshots were lost, so everything below was measured again in this run. `qa3/` no longer exists in the scratchpad, so the context reports could not be read; the Rhythm request is taken from the task text.

**Baseline.** "Before" numbers come from the wave-start versions of `chapter-card.tsx` and `chapter-card.css` (`git show 2a77e70d:…`), copied into the worktree twice for a few minutes (probes, then three screenshots) and restored each time from `qa4/hero/swap/current/`: `out/probe-100-before.txt`, `out/probe-200-before.txt`, `out/details-before.txt`, `*-before.png`. Task 1's "before" is the first run's record and the qa3 screenshot it cited.

`js/probe.js` reads every chapter (headline, then three presses of the figure button): font size, line count, words broken across lines (BROKEN), glyphs past the clip (CUT), value or unit ink under the mark (OVERLAP), an ellipsized mark label (label-cut), boxes relative to the hero, and the chart's top.

## Status

- [x] 1. Sheet: picked text hero on two fixed lines (verified again after the final code)
- [x] 2. Desktop: the mark moves below a value that cannot fit beside its floor
- [x] 3. Text headlines never break inside a word, except where the ruling allows it (one case left, see 3)
- [x] 4. Details trigger: the local -4px is gone, trigger identical

Checks (final code): `vitest run src/client/overview/layout` 10 files, 58 tests pass; `tsc --noEmit` clean; `oxfmt --check` clean on the three changed files; `oxlint --deny-warnings` clean on `chapter-card.tsx` and its test; `node scripts/comments.mjs check` "none above baseline".

## 1. Sheet: a picked text hero on two fixed lines

**Change** (`layout/chapter-card.tsx`, `layout/chapter-card.css`)
- The card sets `data-split` on the hero when the span is the sheet, the value is a word (`hero.text`, or the value contains a letter: Rhythm months, Rankings names; years, counts, shares and times have none) and the reading is picked (`rollValue`, which every chapter passes as `r.picked`) or carries a mark.
- `data-split` makes the hero a grid: `minmax(0, 1fr) auto` columns, rows `auto minmax(2rem, auto) auto`. The value box becomes `display: contents`, so the value text spans row 1 at the whole width, the unit sits at the start of row 2 and the mark (now `position: static`) at its end; the caption is row 3. Row 2 is reserved at 2rem even with no unit and no mark, so a picked headline (stepping back onto it) keeps the height.
- The hook gives the mark the room the unit leaves on row 2 (it floors the mark, measures the unit, then `room = width - ceil(unit)`), so the unit never wraps while the mark can yield to 112px.
- The unpicked headline renders as before (no attribute).

**Measured** (`out/rhythm-after-board.txt`, `out/rhythm-after-aggregate.txt`, `out/rankings-after.txt`). Rhythm, the figure button pressed 12 times from the headline (every month, the headline last), board and aggregate, RU and EN, 320, 390 and 430:

| | before (first run) | after |
| --- | --- | --- |
| chart top among the 12 steps | 288 and 320 (moves 32px) in every run | **320 in all 12 runs**, never moves |
| picked hero | 100 or 132 | 132 for every pick, the headline month included |
| month cut at 320 | «Сентябрь» 172/168, September 192/168, November 183/168, December 178/168 | none: the value box is 288 («Сентябрь» 172/288, September 192/288, November 183/288, December 178/288) |
| unit cut or overlap | none | none |
| window errors | none | none |

- The unpicked headline (start of every run) is still 100px with the chart at 288.
- Geometry at 320 RU, September: value 288 wide on row 1; unit at 0,50; mark 151px at 137,48.
- Mark labels: only aggregate RU 320 ellipsizes the mark («380 перелётов» 153px leaves the mark 126 to 129px: «Только сентя…»), which is the mark yielding toward its 112px floor as designed; board RU 320 reads every «Только …» whole.
- Rankings (board and aggregate, RU and EN, 320 and 390, five steps): chart top 320 for every pick. «Qatar Airways» reads whole at 320. A name longer than the line still ends in an ellipsis ("KLM Royal Dutch Airlines" 305 in 288 at 320), as the sheet's text headline is defined.

**Added in this run (large text).** At 390 with 200% text the RU unit «7 перелётов» (249px, joined by a no-break space) and the floored mark (112px) did not fit on line 2 together (358px), so the unit's ink ran under the mark (`t1-rhythm-september-ru-390-200-before.png`: «7 перелётов» under «То…»). Now the hook floors the mark, measures the unit, and when unit + 8px gap + floored mark is wider than the line it sets `data-mark-row` too: the mark takes its own line below the unit, at the end, 8px down. In the split row the mark's cap is the row (`--only-max: 100cqi`) instead of 152px, so it takes exactly the room the unit leaves and never ellipsizes a label that fits (390 RU 200%: «Только QR» 181px whole, was «Тол…» at 152). At 100% text no label is longer than 152px, so nothing there changed: the final re-runs (`out/rhythm-final-board.txt`, `out/rhythm-final-aggregate.txt`, `out/rankings-final.txt`) match the numbers above line for line, chart top 320 in all 12 Rhythm runs and all 8 Rankings runs.

| 390, 200% text | before | after |
| --- | --- | --- |
| Rhythm RU picks «Август», «Сентябрь», «Октябрь» | value 238 in a box cut by the mark, unit below, OVERLAP | value 358 wide on line 1, unit line 2, mark 219 to 254px whole on line 3, no overlap; hero 314 for each |
| Rankings RU and EN picks | value cut under the mark (198 to 207px box), OVERLAP | value 358 wide; «Qatar Airways» and "flydubai" whole; "KLM Royal Dutch Airlines" ends in an ellipsis as a sheet text headline does |

Screenshots: `t1-rhythm-september-ru-320-after.png`, `t1-rhythm-december-en-320-after.png`, `t1-rhythm-september-ru-320-aggregate-after.png`, `t1-rhythm-may-en-430-dark-after.png`, `t1-rankings-qatar-ru-320-after.png`, `t1-rhythm-september-ru-390-200-before.png`, `t1-rhythm-september-ru-390-200-after.png`.

**Observation, outside this area (verified again this run).** Escape with focus in a picked sheet card closes the whole sheet (390 EN, Rhythm September picked, focus on the figure button, one Escape: no slide left). DESIGN.md says Escape inside the card returns to the headline. The sheet is a dismissable layer that sees Escape before the card's React handler, so the card cannot claim it by `preventDefault`; the fix belongs in the Overview sheet's `onEscapeKeyDown` (leave Escape to a focused card whose reading is picked). Not changed here.

## 2. Desktop: the mark moves below a value that cannot fit beside its floor

**Change** (`layout/chapter-card.tsx`, `layout/chapter-card.css`)
- The old slot hook (`useOnlySlot`) is now `useHeroFit`. It still makes the mark yield toward its 112px floor (`--only-room`), exactly as before. New: when the value still overflows its box beside the floored mark (the value text's box is narrower than its natural width), the hook sets `data-mark-row` on the hero instead of leaving the value cut.
- `data-mark-row` turns the hero into a grid: the value (with its unit, as before) spans line 1 at the whole width, the mark sits at the end of the line below with 8px above it (`--space-2`) and its cap is the line (`--only-max: 100cqi`), so a label that fits is never ellipsized there; then the caption. The content layout's float slot is switched off in that state.
- In the desktop content layout (Rankings, Aircraft, Rhythm) the mark yields only to the first word (plus the value's trailing 6px gap when the value is one word, which used to push "30%" to break as "30" / "%"). If the first word cannot sit beside the floored mark, the mark moves below. The check is arithmetic (first word + mark + 8px against the line), not a reading of where the browser happened to break.
- The hook measures in the next animation frame after a resize, not inside the observer callback. That removed the "ResizeObserver loop completed" error the old hook raised at 100% (`out/probe-100-before.txt`: one per 1440 run; after: none).

**At 100% text nothing moves.** `out/probe-100-before.txt` vs `out/probe-100-after.txt` (all seven chapters, headline and three picks, 1440 and 1280, EN and RU): every Records, Routes, Aircraft, Crossings, Clock and Rankings row is identical to the pixel (value, unit and mark boxes, hero height, chart top). The only differing rows are the Rhythm February pick at 1440 (task 3).

**At 200% text** (`out/probe-200-before.txt` vs `out/probe-200-after.txt`), 1440, full span, 331px hero line:

| pick | before | after |
| --- | --- | --- |
| Records "8,207" / «8 207» | value box 211 for 238 / 234px: CUT, the mark over it (OVERLAP), unit forced below, mark label «То…» | value 238 / 233 whole, "km" / «км» beside it; mark on the line below, 263 / 294px, label whole («Только DOH ↔ NRT»); hero 322 → 318 |
| Records "5,408", "4,504" | same CUT and OVERLAP | whole, same layout |
| Clock "00:00", "23:00" | box 211 for 264 / 247: CUT, OVERLAP | whole; mark below, 185 / 217px; hero 260 → 318 |
| Aircraft "30%" | broken "30" / "%" beside a 152px mark | "30%" whole beside the mark yielded to 118px; "Boeing" on the next line; hero 316 → 268 |
| Routes picks | mark beside "6 flights" (RU: «перелётов» below) | identical |
| Rankings «Qatar Airways», "flydubai" | words broken beside the mark | whole; mark below, 8px clear of the descenders (a first draft without the gap touched the "y") |

1280 at 200% text (one lane, wide card, 655px line): before and after identical for every chapter in both locales; nothing was cut there.

Screenshots: `t2-records-8207-ru-1440-200-before.png` («8 207» cut under «То…»), `t2-records-8207-ru-1440-200-after.png`, `t2-rankings-qatar-en-1440-200-after.png`, `t2-aircraft-30-en-1440-200-after.png`.

**Numbers have no floor.** A value without letters (`data-word` absent) gets `--hero-floor: 0px`, so its size is min(hero size, the size at which it fills the line): a number shrinks as far as it must and is never cut at any text size. No number needed it in any measured case (largest «14 535», 269px in 331).

## 3. Text headlines never break inside a word

**Change** (`layout/chapter-card.css`, `layout/chapter-card.tsx`)
- The hero is an inline-size container. The value's size is `--hero-fit: clamp(var(--hero-floor), 100cqi / var(--word-em), var(--hero-size))`: it steps down only when its longest word is wider than the line, and only as far as needed.
- `--word-em` is written by the hook: the longest word's natural width over the current font size, rounded up to 0.01em. Words are measured one by one in a hidden, absolutely positioned probe inside the value (same font, weight and tracking), split on ordinary spaces only, so a no-break space keeps its words together; a rolling number (SlotText) counts as one word. (The first run summed range rectangles, which Chrome doubles for ellipsized text: it shrank the sheet's "Turkish Airlines" headline to 55.7px for nothing.)
- Floors, the next step of the hero scale: wide 56 → 48 (3.5rem → 3rem), full 48 → 40 (3rem → 2.5rem), sheet 40 → 28 (2.5rem → 1.75rem), sheet text headline 28 → 22 (1.75rem → 1.375rem). Numbers: no floor (task 2).
- The content layout wraps with `overflow-wrap: break-word` instead of `anywhere`, so a word breaks only while it is still wider than the line at the floor.

**Measured** (`out/probe-200-after.txt`: every chapter, headline and three picks, 1440, 1280 and 390, EN and RU, 200% text; `out/probe-100-*.txt` for 100%):

| case | before | after |
| --- | --- | --- |
| 1440 200%: Rankings «Qatar Airways» | "Qat/ar" "Air/ways", 4 lines | 2 lines; "Airways" stepped to 94.4px, 330 in 331 |
| 1440 200%: Rankings "KLM Royal Dutch Airlines", "flydubai" | "KLM", "flydubai" broken | whole |
| 1440 200%: Rhythm picks January, February, March 2026 (RU and EN) | the month broken, 3 lines | whole, 2 lines ("February 2026" at 85px) |
| 1440 200%: Aircraft "30%" | "30" / "%" | whole |
| 1440 100%: Rhythm "February 2026" / «Февраль 2026» | "Febru/ary" beside a 152px mark | whole beside the mark yielded to 136 / 132px; chart top unchanged (192) |
| 1280 200% and 390 200% | no word broken | no word broken |
| **1440 200%: Rhythm headline "September 2019" / «Сентябрь 2019»** | "Septem / ber / 2019", 3 lines at 96px | **still broken, at the floor**: "Septemb / er 2019", 2 lines at 80px |

The one left: at the 40px step (80px at 200%) "September" is 380px and the line 331px; it would fit at 69.7px (2.18rem), below the next step. So the ruling's own example still breaks a word, which the ruling permits only at the floor. Hyphenation would soften it, but this Chrome hyphenates neither EN nor RU (`hyphens: auto` injected: no change), so I left it out. **Decision for the design lead:** keep it (the rule as written), or let a content-layout text headline go one more step (to 28, 1.75rem), or stack the figure above the hero when text is this large (the full span's reading column is 331px at 1440 with 200% text). `t3-rhythm-headline-en-1440-200-before.png`, `t3-rhythm-headline-en-1440-200-after.png`.

Not breaks, by definition: the sheet's text headline still ends in an ellipsis when the whole name is wider than its line ("Turkish Airlines" at 390/200% as the unpicked headline, "KLM Royal Dutch Airlines" picked).

Screenshot: `t3-rhythm-february-ru-1440-100-after.png`.

## 4. Details trigger: drop the local -4px

**Change.** `.ov3-card-details .ui-disclosure-trigger { margin-inline-start: -4px }` deleted from `chapter-card.css`; the shared inline Disclosure rule (`.ui-disclosure[data-layout='inline'] > .ui-disclosure-trigger`: -4px start margin, 4px start padding, `max-inline-size: calc(100% + 4px)`) does it.

**Measured** (`js/details.js`; `out/details-before.txt` with the rule, `out/details-after.txt` without): Records and Rhythm Details triggers at 1440 EN, 1920 RU and 390 RU. The two files are identical (`diff` empty); e.g. 1440 EN Records trigger at -4,436, 247.06×44, margin-inline-start -4px, padding-inline-start 4px, both times.

## Unit tests (`layout/chapter-card.test.tsx`)

The measurement helper now mocks the hero's width and gap, the value's font size and trailing margin, and per-word widths. The four old measurement tests were rewritten for the new hook (they failed against the first run's code). New or changed:
- moves the mark below a number that cannot fit beside its floor, instead of cutting the number (fails on the wave-start code: no `data-mark-row`);
- gives a picked word in the sheet the whole first line, with its unit at the start of the line below and the mark at its end (`data-split` only for a picked word in the sheet; `data-word` only on words);
- moves the sheet mark to a line of its own when the unit leaves it less than its floor;
- yields the content-layout mark only to the first word (room 404 of 634 beside "December"), moves it below "February" when it cannot sit beside it, keeps "flydubai" plus the 6px gap beside a 117px mark;
- tells the value how many of its own ems its longest word needs (`--word-em` 4.69 for "September" 450px at 96px; a rolling number counts as one word).

## Contract sentences that must change (DESIGN.md, Overview chapter card)

1. Hero row, sheet column. Current: "100px at the default text size (4px, one 44px value line, 4px, two 24px caption lines): value 40/44 600 −0.03em, proportional figures (a text headline such as a Rankings name sets 28/44 as plain text and ends in an ellipsis when it cannot fit), unit 22/28 500 `--text-muted`, caption 15/24 `--text-muted` with two reserved lines. The value and caption boxes are sized in lines, not px, so the band grows with the reader's text size and spacing and nothing is clipped."
   New: "100px at the default text size (4px, one 44px value line, 4px, two 24px caption lines): value 40/44 600 −0.03em, proportional figures (a text headline such as a Rankings name sets 28/44 as plain text and ends in an ellipsis when it cannot fit), unit 22/28 500 `--text-muted`, caption 15/24 `--text-muted` with two reserved lines. A picked word (a Rhythm month, a Rankings name) is 132px: the value takes the whole first line and the unit and "Only …" share a 32px line below it, the unit at the start and the mark at the end, so every pick of a chapter has one height; when the unit leaves the mark less than its 112px floor, the mark takes a line of its own below the unit. The headline keeps the 100px band. A value whose longest word is wider than its line steps down just enough to fit, never below the next step of the hero scale (40 → 28, a text headline 28 → 22); a number has no floor. The value and caption boxes are sized in lines, not px, so the band grows with the reader's text size and spacing and nothing is clipped."
2. Hero row, desktop column. Current: "Value 48/52, caption of three lines, sized the same way."
   New: "Value 48/52, caption of three lines, sized the same way; a value whose longest word is wider than its line steps down just enough to fit, never below the next step (40; 48 where the wide card sets 56)."
3. Current: "The "Only …" slot sits on the hero's value line at the right and is absolutely positioned, so it appearing reflows nothing."
   New: "The "Only …" slot sits on the hero's value line at the right and is absolutely positioned, so it appearing reflows nothing. It yields room to the value down to its 112px floor; when the value still cannot fit beside the floored mark (large text sizes), the mark moves to its own line below the value, at the right and with its whole label, instead of cutting the value. In the sheet a picked word keeps the mark on the line below the value, beside the unit."
4. Content-sized desktop analyses. Current: "Their desktop chart and caption grow with content, and their headline uses normal text that can wrap; other chapters and all mobile sheets retain the fixed bands above."
   New: "Their desktop chart and caption grow with content, and their headline uses normal text that wraps only between words: when its longest word is wider than the line it steps down just enough to fit, never below the next step of the hero scale, and only then may a word break. The "Only …" mark yields only to the headline's first word. Other chapters and all mobile sheets retain the fixed bands above."

## Requests and observations outside this area

- **Request, `apps/next/src/client/overview/mobile/section-sheet.tsx`:** Escape inside a picked chapter card closes the whole sheet instead of returning the card to its headline (DESIGN.md Pick model). The Radix dialog's Escape listener is on the document in the capture phase (`@radix-ui/react-use-escape-keydown`), before the card's handler, so the sheet has to pass an `onEscapeKeyDown` that calls `preventDefault()` when the event target is inside a `.ov3-card` whose reading is picked. If a marker helps, the card can expose one (for example `data-picked` on `.ov3-card` while `rollValue` is true), a one-line change in `chapter-card.tsx`.
- **Observation, charts:** at 1440 with 200% text the Aircraft Makers legend clips its maker names through the middle ("Airbus", "Boeing"; `t2-aircraft-30-en-1440-200-after.png`).
- **Observation, `layout/use-lanes.ts` (this folder, not one of these tasks):** at 1440 with 200% text the page still logs "ResizeObserver loop completed with undelivered notifications" (16 in the baseline 200% probe runs, 21 now, since more picks change a card's height when the mark moves below). An instrumented observer (`js/ro-init.js`) shows the frames that raise it run the lanes observer alongside the card-layout, hero and chart observers; of those only the lanes callback writes to the DOM synchronously (`--ov-span` on the card, which resizes the observed lane root in the same frame). Benign, delivered next frame. Not changed.

## Review

Reviewer's own session (`hero4r`), driven through its CDP socket by a copy of the builder's driver: `qa4/hero/review/` (`drive.mjs`, `js/`, `out/`, `r-*.png`). 200% text means `document.documentElement.style.fontSize = '200%'`, set after load, as before.

### Progress
- [x] Read the report and the three diffs; area tests pass (10 files, 58 tests).
- [x] Task 1 at 100%: Rhythm stepped through all 12 months at 320 RU board, 320 EN aggregate, 390 EN board, 430 RU aggregate dark (`out/t1-100.txt`): chart top 320 for every step, «Сентябрь», September, November, December whole at 320. Confirmed.
- [x] Extra (200% text, 390): EN board stays at 444 for every pick; RU board moves between 502 and 444 (`out/t1-200.txt`), see Findings.
- [x] Task 2/3 desktop probe, 1440 EN 200%, 1440 RU 100%, 1280 RU 200%, extra 1440 aggregate RU 300% (`out/t2.txt`): matches the builder's numbers; no number cut at 300%.
- [x] Fix 1 (sticky split mark line), verified and tested; see Findings 1.
- [x] Task 4 measured with and without the deleted rule (1440 RU, injected), plus 1280 EN (Records, Rhythm, Rankings) and 390 EN dark (`out/t4.txt`): every trigger at -4px, 4px start padding, `calc(100% + 4px)`, same box with and without. Confirmed.
- [x] Fixtures n1 (390 RU, 1440 EN) and zero: no cut, no errors (`out/fixtures.txt`).

### Code review

- Right cause and scope: the split grid, `data-mark-row`, `--hero-fit` with a container-relative size and the word probe are all in `layout/`; overrides of `.ov3-card-value[data-only]` and the shared Button win by specificity (0,3,0 or more), not order. No comments, EN/RU untouched, no no-break space pasted.
- Tests: the new and rewritten measurement tests describe the new hook, not the old one; none was weakened (the "unit below" test moved from month names to numbers because a picked month in the sheet is now a split hero, and keeps every assertion).
- `--hero-fit` resolves `100cqi` against the hero (the only new container; no unnamed `@container` rule inside a hero was captured).
- Report correction: "after: none" for the ResizeObserver loop error holds for 1440 EN and 1280 EN only. 1440 RU at 100% still logs two, as before the wave (builder's own `out/probe-100-after.txt` and my `out/t2.txt`); they come from the lanes observer, not the hero hook.

### Findings

1. **Fixed: at large text the picked sheet hero still moved the chart between picks.** The builder's large-text addition (`data-mark-row` inside `data-split`) was decided per pick from that pick's unit width, and the picked headline (no mark) dropped the mark line again. Measured before the fix (`out/t1-200.txt`, `out/t1-scale.txt`):
   - 390 RU board, 200%: chart top 502 for most months, 444 for «Ноябрь», «Февраль», «Июнь» (their «4 перелёта» lets the floored mark sit beside, as «Тол…»), and 444 again on the picked headline.
   - 320 RU board, 150%: 430 for all twelve months, 382 on the picked headline.
   - 390 RU aggregate, 200%: 502 for every month, 444 on the picked headline.

   Fix (`chapter-card.tsx`, `chapter-card.css`): once a split hero has needed the mark's own line, the hook keeps that line for the rest of the reading (a ref keyed by the hero's width and font size; cleared when the hero stops being split). A pick whose unit would leave room still puts its mark on that line with its whole label, and the picked headline reserves the line's measured height (`--mark-block`, the third grid row's minimum). After (`out/fix1.txt`): 390 RU board 200% 502 for all 12 steps («Только ноябрь» 231px whole on its line, `r-fix1-rhythm-nov-ru-390-200.png`; picked headline `r-fix1-rhythm-headline-picked-ru-390-200.png`); 320 RU 150% 430 for all 12; 390 EN 200% 444 for all 12 (unchanged, never needs the line); 320 RU 100% and Rankings RU 390 200% unchanged. At 100% text nothing changes (no pick needs the line at 320 or wider). Test: the sheet mark-row test now also steps to a pick whose unit would fit, then to the picked headline, then resets the reading; it fails without the fix (`expected false to be true` on the second pick).

   Contract sentence 1 then reads, for its large-text clause: "…when the unit leaves the mark less than its 112px floor, the mark takes a line of its own below the unit and keeps it, with the line's height held on the headline, for the rest of that reading."

### Remaining

- **One move is still possible at large text**: when the first picks leave the floored mark room beside the unit and a later pick does not (for example, a reader who taps «Ноябрь» on the chart first at 390 RU 200%, then steps on), the chart moves once, at that later pick, then holds. Removing it needs the chapter to tell the card its widest unit (a section change, outside this area), or a ruling that at large text the mark always takes its own line.
- **Design decision (as the builder reported)**: at 1440 with 200% text the Rhythm headline «Сентябрь 2019» / "September 2019" still breaks a word at the floor (80px). The ruling allows it; hyphenation is not an option because `hyphens: auto` would also split words that fit whole on the next line.
- Minor, not fixed: in the desktop content layout the first word's width is measured at the size before `--word-em` is applied, so on a value that steps down the first frame can put the mark below and the next frame corrects it. Only reachable at 200% text and above.
- Out of area, carried from the builder: Escape in a picked sheet card closes the sheet (`mobile/section-sheet.tsx`); Aircraft Makers legend clips at 1440/200%. New, at 300% text (1440 aggregate RU): units break inside a word («континентов», «перелёта»); the unit size is not stepped.

### Checks (after the fix)

`vitest run src/client/overview/layout`: 10 files, 58 tests pass. `tsc --noEmit` clean. `oxfmt` on the three files: no change. `oxlint --deny-warnings` on `chapter-card.tsx` and its test: clean. `node scripts/comments.mjs check`: none above baseline. Browser session `hero4r` closed.
