# Overview audit: typography, layout and composition (T1–T10)

Implementation brief for the Overview page. Investigated read-only in the worktree
`/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` at HEAD `f9c7bd31`. Nothing was built or run:
every "verify" below is still to do in a browser, and every test named under "add" is unwritten.

Conventions used here:

- `OV` = `apps/next/src/client/overview`. All other paths are repo-relative. Line numbers are as of `f9c7bd31`.
- Screenshots are in `<scratch>/` (`a/live-d-0.png`, `a/live-d-fullscreen.png`, `a/live-d-tile2.png`, `c/ru390-b.png`).
- Project rules that bind every change: no code comments (decisions go to `docs/adr/0013-overview-journal-and-maps-client-decisions.md`), EN and RU copy for every visible string, tokens only from `apps/next/src/app/styles.css`, colocated vitest files plus Playwright suites in `apps/next/tests`.
- jsdom cannot lay out CSS, and `CODING_STANDARDS.md:43` says to avoid tests that inspect implementation strings and that a regression test must fail against the old behaviour. So a CSS-only fix is not tested by reading the stylesheet (no `readFileSync` on a `.css` for a single declaration, and no `layout-css.test.ts` or `numerals.test.ts`). It is asserted once in a browser, on computed style or geometry, in one new Playwright file: `apps/next/tests/overview-polish.test.ts` (T1, T2, T5, T7, T8).
  - The Playwright preview runs with `KUUKI_NEXT_FIXTURE=minimal` (`apps/next/tests/playwright.config.ts:38`): the account `signIn` uses has one flight and opens no chapter. The new file signs up its own account and seeds flights as `account()` in `apps/next/tests/airport-models.test.ts:13-62` does (eight flights on three routes), without the saved filter that helper writes at 63-74. Check that the chapters an assertion needs are open with that seed (gates in `packages/shared/src/overview/goals.ts`) and add flights if not.
  - The default viewport is 390×844 (`playwright.config.ts:26`); set 1440×900 or 1280×900 where an item says so.
  - The adapt package plans a sibling file, `apps/next/tests/overview-adapt.test.ts`, with the same seeding. If both land, move the seeding into `apps/next/tests/helpers.ts` once.

Viewport arithmetic used throughout (from `apps/next/src/app/shell.css:13-19`): from 701px the page gutter is `clamp(24px, 24px + (100vw − 1280px) / 40, 48px)`, the section container is `viewport − 2 × gutter` (about 15px less with a classic scrollbar), and a chapter card's content is `lane − 50` (48px padding, 2px border).

| Viewport | Container | Today | Card content |
| --- | --- | --- | --- |
| 1024 | 976 | one lane, 420×224 figure beside the hero | 926 |
| 1098 | 1050 | one lane, wide layout begins (320×196) | 1000 |
| 1280 | 1232 | one lane, wide (440×268) | 1182 |
| 1366 | 1314 | one lane, wide (520×320) | 1264 |
| 1440 | 1384 | one lane, wide (520×320) | 1334 |
| 1445 | 1389 | two lanes begin | 636 per lane |

With a classic scrollbar (15px on Linux, 17px on Windows) the container is that much narrower at the same viewport, because the gutter is computed from `100vw`: a 1440 viewport gives 1384 without one and 1367 to 1369 with one.

Suggested order: T2, T3, T4, T7 (small, independent); T1; T6 with the camera part of T10; T5 and T8 together (same files; T5 option B needs T1 first); T9 and the T10 title; then the two feature-sized T10 parts if the owner wants them.

Second-reader pass (same HEAD, still read-only, nothing run): every file and line reference below was reopened. Corrections made in place are in the test convention above (no stylesheet-reading tests; one Playwright file instead), T1 (font check, at-risk screens), T3 (explicit no-break characters, the "×N" in the Routes caption), T4 (the width estimate was too small), T5 (history of the threshold, default option, acceptance), T6 (resize ordering, timing claim, tests), T7 (phone wording), T8 (consequences), T9 (footer layout, page test), T10a (filter reserve, rule order, safe area), T10b (timing claim), T10c (no ref cache) and the Shared files section (overlaps with the other packages). All ten statuses stand. Glyph widths quoted in T1, T4 and T5 were read from the shipped font files (`apps/next/public/fonts/Commissioner-SemiBold-latin.woff2`, `-Medium-latin.woff2`, 2000 units per em): default figures are proportional (`1` is 889 units, `0` is 1321), every `tnum` figure is 1356 (0.678em), the comma is 487 and the no-break space 382.

---

## T1 Tabular numerals everywhere

**Status.** Confirmed. The behaviour is written into the contract, so the fix needs a contract edit: `DESIGN.md:213` says "Tabular figures are enabled on the body and inherited by data values and form controls;".

**Evidence.** `a/live-d-0.png`: the hero reads "1 1 1,098 km", "1 55 h 2 min", "1 0 countries & territories", "1 2 airports". Chapter heroes read "1 9 routes" and "1 2 of 54".

**Root cause.**

- `apps/next/src/app/styles.css:769`: `font-variant-numeric: tabular-nums` on `body` (rule at 763-770). Every tile value, caption and narrator line inherits it.
- Overview display values also set it themselves, so removing the body rule alone does not fix them:
  - `OV/hero/hero.css:43` (`.ov3-hero-lead dd`, 5rem) and `OV/hero/hero.css:87` (`.ov3-hero-row dd`, 2rem)
  - `OV/layout/chapter-card.css:57` (`.ov3-card-value`) and `OV/layout/chapter-card.css:221` (`.ov3-card-columns dd`, 22/28 Details figures)
  - `OV/sections/cookie.css:7` (`.ov3-cookie-value`, phone tile values)
  - `OV/charts/arc-dot-ring.css:13` (`.kc-svg .dot-ring-value`, 28px; it sits inside `.kc`, which is tabular, but the `font` shorthand on line 10 of the same rule already resets the variant, so line 13 is the only thing making it tabular)
  - `apps/next/src/client/ui/slot-text.css:5` (`.ui-slot-text`). The chapter hero value is a `SlotText` (`OV/layout/chapter-card.tsx:151`); each character is its own inline-block, which is why its 1s look widest.
- Places where tabular is right and must stay: `OV/charts/chart-theme.css:5,20` (`.kc`, `.kc-tooltip`), `OV/charts/stage.css:8,18` (`.stage-reading`, `.stage-value`), `OV/sections/rankings/ranking-bars.css:13`, `OV/sections/rankings/airline-ring.css:48,54`, `OV/sections/rankings/travel-patterns.css:75`, `OV/sections/records/records.css:103`, `OV/filters/filters.css:24,152`, `OV/globe/globe.css:423`, and `ui/slot-text.css:5` for its other users (`journal/header.tsx`, `import/import-dock.tsx`, `import/history-import.tsx` tick in place).

**Tests.** Nothing asserts the current behaviour. Add to `apps/next/tests/overview-polish.test.ts`, reading `getComputedStyle(element).fontVariantNumeric` on `/overview` (the first two fail today):

1. at 1440: no `tabular-nums` on `body`, `.ov3-hero-lead dd`, `.ov3-hero-row dd` and `.ov3-card-value .ui-slot-text`;
2. at 390: no `tabular-nums` on `.ov3-cookie-value`;
3. at 1440: `tabular-nums` is still there on `.stage-value` and `.kc` (a guard; passes today).

**Contract.** Three edits to `DESIGN.md`:

- `:213` replace "Tabular figures are enabled on the body and inherited by data values and form controls;" with "Figures are proportional by default, so display values and prose set evenly; tabular figures are set where digits align in columns or change in place (tables, chart value columns and legends, counters, the period button);".
- `:576` (Hero row of the band table) replace "value 40/44 600 −0.03em tabular" with "value 40/44 600 −0.03em, proportional figures".
- `:618` replace "and numbers are tabular" with "and chart numbers are tabular".
- `:80` ("Changing and aligned numbers use tabular figures.") stays; it is now the whole rule.
- Two of these phrases are anchors for other packages' edits: adapt A1 and copy C5 both locate their change in row 576 by the words "value 40/44 600 −0.03em tabular", and copy C8 adds its sentence at `:618` directly after "and numbers are tabular.". Whoever lands second must find the phrase in its new form; the word "tabular" must not come back into the hero row with either of those edits.

**Change.**

1. `apps/next/src/app/styles.css:769`: delete the declaration.
2. Delete the declaration at `hero.css:43`, `hero.css:87`, `chapter-card.css:57`, `chapter-card.css:221`, `cookie.css:7`.
3. `OV/layout/chapter-card.css`, after the `.ov3-card-value` rule: `.ov3-card-value .ui-slot-text { font-variant-numeric: proportional-nums; }`. Do not edit `ui/slot-text.css`.
4. `OV/charts/arc-dot-ring.css:13`: delete the declaration (the `font` shorthand on line 10 leaves the value at `normal`, which beats the inherited `.kc` value), or set it to `proportional-nums`; both give the same result.

No new tokens. The rolling hero value keeps working: an outgoing glyph is absolutely positioned in its slot, so a slot simply takes the new glyph's width. The font has both features (`tnum` and `pnum`) and its default figures are proportional, so removing `tabular-nums` is enough; no `font-feature-settings` is needed.

**Acceptance.**

- Computed `font-variant-numeric` is `normal` or `proportional-nums` on `.ov3-hero-lead dd`, `.ov3-hero-row dd`, `.ov3-card-value .ui-slot-text`, `.ov3-card-columns dd`, `.ov3-cookie-value`, the narrator and tile captions; it is `tabular-nums` on `.stage-value`, `.kc`, `.ov3-ranking-count`, `.ov-filter-period > span`.
- "111,098" and "19 routes" show no widened 1s in EN and RU ("111 098 км"), on the desktop card, the phone tile and the sheet.
- Row-chart values still align digit under digit; the period button does not change width between years.
- Picking a mark still rolls the chapter hero value (static under reduced motion); neighbours may shift by a few pixels as glyph widths differ. If that reads badly at 48px, say so rather than restoring tabular.
- Journal ledger, Leaderboard, Passport, Settings and Import still align their number columns. Outside Overview, 36 stylesheets hold 80 `font-variant-numeric` declarations and keep working; everything else loses the inherited default. The visual pass must look at screens whose stylesheet has no declaration of its own (`grep -rL "font-variant-numeric" apps/next/src --include=*.css` lists them; 50 are outside Overview). Three confirmed cases: form controls in `client/ui/ui.css` (buttons, inputs and selects take the body value through `font: inherit`, `styles.css:774-779`, so date, time and number fields change), the selection count in `client/journal/bulk-actions.tsx` ("3 selected" changes in place) and the history totals in `client/airport-models/airport-screen.tsx`. Not opened in this pass, so check them: `client/journal/detail-sheet.css`, `client/capture/capture.css`, `client/profile/ladders/ladders.css`, `client/airport-models/comparison/comparison.css`. Where a count changes in place or a column must align, add `font-variant-numeric: tabular-nums` to that rule, which is what `DESIGN.md:80` asks for.

**Size / Risk.** M, medium. The CSS is small; the risk is the visual pass over the other routes.

**Decision.** App-wide or Overview only. Recommended: app-wide, as above. Fallback if the owner will not change other routes in this pass: leave `styles.css` and `DESIGN.md:213` alone, add `.ov3-page, .ov3-section-sheet { font-variant-numeric: normal; }` to `OV/page/page.css`, and still do steps 2 to 4 (the test then drops `body` from assertion 1).

---

## T2 Rhythm metric control stretches

**Status.** Confirmed.

**Evidence.** Desktop Rhythm, History reading: the control's outline runs the full reading column (about 654px) with Flights / Distance / Hours packed at the left.

**Root cause.** `OV/sections/rhythm/grids.tsx:116-127` renders `<SegmentedControl dense={!!reading} …>` as a direct child of `.ov3-rhythm-group`, a one-column grid (`OV/sections/rhythm/rhythm.css:1-6`). Dense controls are `display: inline-flex; width: auto` (`apps/next/src/client/ui/ui.css:714-723`), and a grid item with `width: auto` stretches. The non-dense variant is already capped (`width: min(100%, calc(var(--n, 2) * 128px))`).

**Tests.** None today. Add to `apps/next/tests/overview-polish.test.ts`: at 1440, inside `section[data-section="rhythm"]`, the `Rhythm metric` radiogroup above the History grid is under 400px wide (fails today: it is as wide as the card's content, 634px or more). If another package has removed that control by then (D4 in `specs/distill.md` replaces it with a select), drop this assertion with it; the CSS rule below is then dead and goes too.

**Contract.** `DESIGN.md:557`: "controls keep capped widths instead of stretching across the card." The fix restores it; no edit.

**Change.** `OV/sections/rhythm/rhythm.css`, after the `.ov3-rhythm-group` rule:

```css
.ov3-rhythm-group > .ui-segmented {
  justify-self: start;
}
```

Do not touch `ui.css`.

**Acceptance.** At 1280, 1440 and 1920 the control is as wide as its three labels, EN and RU («Перелёты / Расстояние / Часы»), left-aligned with the heat grid. The Details "Year by month" control and the phone sheet are unchanged (already capped at 384px). Dark theme and reduced motion are unaffected.

**Size / Risk.** S, low.

**Decision.** None.

---

## T3 Route pairs wrap mid-pair

**Status.** Confirmed.

**Evidence.** `c/ru390-b.png` (390px, RU): "Самый длинный · DOH" / "→ AKL" and "Самый ранний · TBS" / "→ DOH" in half tiles.

**Root cause.** Pairs are template strings with ordinary spaces around the arrow, inside text that wraps:

- `OV/sections/records/tile.tsx:27` (used at 45 and 47)
- `OV/sections/clock/tile.tsx:25` (used in the caption at 26-28 and the detail at 30-31)
- `OV/sections/routes/tile.tsx:38` (`{routeArrow(data.top.key)} ×{count}`)
- `OV/sections/records/section.tsx:31` `arrow()`, used in hero captions at 179-185 and in `.ov3-record-route` at 367
- `OV/sections/clock/section.tsx:156`, `OV/sections/crossings/section.tsx:149`
- `OV/sections/routes/section.tsx:215` (`arrow`, which feeds `<Code>` at 251, the figure at 291 and the "Only …" label at 305), `:238` (`<Code>`, class `.ov3-routes-code`, `OV/sections/routes/routes.css:1-5`), `:357` (the coverage sentence built by `headline()`)
- `OV/narrator/triggers.ts:403` (`route: routeArrow(top.key)`, set in a 60ch paragraph)
- `routeArrow` itself: `packages/shared/src/overview/filter.ts:19`.

**Tests.** Existing assertions that must keep passing, and why they do:

- Captions are checked with `toHaveTextContent` (`OV/sections/records/section.test.tsx:46-48`, `OV/sections/clock/section.test.tsx:86-88`); jest-dom treats U+00A0 as a space.
- Buttons are found by accessible name with ordinary spaces (`OV/sections/records/section.test.tsx:33-34,44,55-56,71,74`, `OV/sections/rankings/section.test.tsx:62-63`). Accessible names are not normalised, so chart point labels and "Only …" labels must keep ordinary spaces.

Add:

- `apps/next/src/lib/format.test.ts`: `noBreak('DOH → AKL')` equals `'DOH\u00a0→\u00a0AKL'` (write the expectation with the escape, not a pasted character).
- `OV/sections/records/section.test.tsx`: after `pick('NRT → DOH')`, `container.querySelector('.ov3-card-caption')!.textContent` contains `'NRT\u00a0→\u00a0DOH'` (fails today).

**Contract.** None governs it. No edit.

**Change.**

1. `apps/next/src/lib/format.ts`: next to the private `NBSP` (line 11) add `export const noBreak = (text: string) => text.replaceAll(' ', NBSP)`.
2. Wrap the pair, and only the pair, in visible prose:
   - `records/tile.tsx:27`: `const route = noBreak(\`${lead.origin} → ${lead.destination}\`)`
   - `clock/tile.tsx:25`: same
   - `routes/tile.tsx:38`: `` {noBreak(`${routeArrow(data.top.key)} ×${number(locale, data.top.count)}`)} `` (one string, so the count stays with its pair and no invisible character is typed into the JSX)
   - `records/section.tsx:179-185`: `noBreak(arrow(reading))` in the four caption strings
   - `clock/section.tsx:156`, `crossings/section.tsx:149`: wrap the pair
   - `routes/section.tsx:357`: `noBreak(routeArrow(data.top.key))`
   - `narrator/triggers.ts:403`: `route: noBreak(routeArrow(top.key))`
3. CSS for the element-wrapped pairs: `white-space: nowrap` on `.ov3-routes-code` (`routes.css:1-5`, covers `routes/section.tsx:238` and `:251`) and on `.ov3-record-route` (`OV/sections/records/records.css:22`). At `routes/section.tsx:238` the count follows the `<Code>` element after an ordinary space, so "×12" could still drop to the next caption line alone: write it as `<Code>{routeArrow(data.top.key)}</Code>{noBreak(' ×')}{number(locale, data.top.count)}`.
4. Leave with ordinary spaces: `records/section.tsx:191` (point `label`), `:486` ("Only …"), `:505`, `:520`; `routes/section.tsx:215` (it also names the "Only …" button and the figure), `:266`, `:319`, `:334`; `rankings/section.tsx:87`; `routes/tile.tsx:19`. These feed accessible names, chart labels (single-line, ellipsised) and figures.

Notes for the implementer:

- `noBreak` returns U+00A0. Never paste that character into JSX or a test; use `noBreak(…)` in code and the `\u00a0` escape in expectations. `apps/next/src/lib/format.ts:11` already holds the one literal.
- Both arrows and the no-break space are in the shipped Commissioner subsets (`styles.css` unicode ranges U+2190-2199 and U+A0), so no fallback font appears.
- `.ov3-page` sets `overflow-wrap: anywhere` (`OV/page/page.css:7`), so a no-break pair that is wider than its line would still break inside a code. The narrowest holder is the half tile (about 139px of text at 390px) and a pair is about 70px at 13px, so this does not happen today; do not shrink the tile text box below a pair's width.
- The copy package (C8 in `specs/copy.md`) changes the Next strip (`OV/hero/next-strip.tsx:84`), the narrator line `records:longest-distance` (`OV/narrator/corpus.ts:62-75`) and the param at `OV/narrator/triggers.ts:759` to arrow pairs. If C8 lands, give those three the same treatment: `noBreak` on the two params, and in the corpus strings write the pair as `{origin}\u00a0→\u00a0{destination}`.

**Acceptance.** At 390px in RU and EN no tile, caption or narrator line breaks between a code and its arrow: the half tile reads "Самый длинный ·" / "DOH → AKL". The routes tile and the Routes hero caption keep "×3" with its pair. Desktop captions (two or three clamped lines) do the same. All existing section tests pass unchanged.

**Size / Risk.** S, low.

**Decision.** None.

---

## T4 Records value label touches its bar

**Status.** Confirmed.

**Evidence.** `a/live-d-tile2.png`: "11,001" starts a few pixels after the end of the longest bar (1.5px by the font's metrics, below).

**Root cause.** `OV/charts/stage-rows.tsx:36`: `const valueWidth = props.valueWidth ?? 48`; the bar gets `size.width − BAR_X − valueWidth − GAP` (line 55) and the value is end-anchored at `size.width` (89-96). At desktop size the value is 15px/600 tabular (`OV/charts/stage.css:79-82`). A tabular digit is 10.17px there and the comma 3.65px, so "11,001" is 54.5px wide: 6.5px more than the 48px column, which leaves 1.5px of the 8px gap. In the phone sheet the value is 13px (`stage.css:16-19`), a digit is 8.81px and "11,001" is 47.2px, so it just fits; a six-digit value does not. Records and Routes pass no `valueWidth`, and neither do the Aircraft fleet view or the Rankings sheet (`OV/sections/rankings/ranking-bars.tsx:14`); all four format plain grouped numbers. Aircraft makers (`OV/sections/aircraft/section.tsx:333`, 104) and Crossings (`OV/sections/crossings/section.tsx:216`, 44) pass their own and are unaffected.

**Tests.** `OV/charts/stage.test.tsx` has no geometry assertions. Add one there (jsdom charts are 600px wide, `OV/charts/use-width.ts` `FALLBACK_WIDTH`): render `StageRows` with `span="full"` and a top value formatted as `'11,001'`; read the first `.stage-bar path` `d`, take the x of its first arc end (`/A[\d.]+ [\d.]+ 0 0 1 ([\d.]+) /`, which is `BAR_X + room` for every row), and expect it `≤ 600 − 55 − 8` (537: the 54.5px text rounded up, plus the gap). Today it is 544; with the change below it is 535. Add a second case with a two-digit top value and expect 544, so short values keep today's column.

**Contract.** `DESIGN.md:577` ("Rows stretch to the content width") is unaffected. No edit.

**Change.** `OV/charts/stage-rows.tsx`:

```ts
const VALUE_MIN = 48,
  DIGIT = { full: 10.2, sheet: 8.9 }
const units = (text: string) =>
  Array.from(text).reduce((sum, char) => sum + (/\d/.test(char) ? 1 : 0.5), 0)
const valueColumn = (span: StageProps<unknown>['span'], texts: string[]) =>
  Math.max(VALUE_MIN, Math.ceil(Math.max(0, ...texts.map(units)) * DIGIT[span]))
```

and line 36 becomes `props.valueWidth ?? valueColumn(span, points.map((point) => stageText(props, point)))`.

Why these numbers: 10.2 and 8.9 are the tabular digit advance at 15px and 13px (10.17 and 8.81) rounded up; `.stage-value` stays tabular (T1 keeps it), so every digit has that width. A group separator counts as half a digit (5.1px against a 3.65px comma or a 2.87px no-break space in RU), which errs wide. Worked values at desktop size: "11,001" gets 57px (text 54.5), "111,098" gets 67px (text 64.7), "1,516" and "27" keep 48px. An earlier draft of this item used 9px and 8px per character; that gives "11,001" a 54px column, half a pixel short, and would let an all-digit string overlap its bar.

The half-digit rule under-measures letters ("k" is 8.5px, "m" 13.1px at 15px). A caller whose `format` adds a unit or any letters must pass `valueWidth`, as Aircraft makers already does; none of the four default callers does today.

**Acceptance.** In Records and Routes at 1280, 1440 and in the phone sheet, at least 8px separates the longest bar from its value in EN ("11,001") and RU ("11 001"). A seven-character value ("111,098") keeps the gap. Short values ("27", "1,516") keep the 48px column, so charts with small numbers do not change by a pixel. The Aircraft fleet view and the Rankings sheet are unchanged for values under 10,000. Bars still animate from the left; the dark theme and reduced motion are unaffected.

**Size / Risk.** S, low.

**Decision.** None.

---

## T5 Single-lane desktop dead space

**Status.** Confirmed. The threshold that causes it was set on purpose, and the contract was only half updated when that happened, so the contract now disagrees with itself. Moving the threshold reverses a recorded choice and is the owner's call (see Decision); the CSS half of the fix is not.

**Evidence.** At 1440 each chapter is a 636px reading column beside a 658px column holding a centred 520×320 figure: about 69px blank on each side of the figure and 120 to 250px below it, repeated six times (4808px page).

**Root cause.**

- One lane or two: `OV/layout/use-lanes.ts:8` `LANES_MIN_WIDTH = 2 * (READING_COLUMN + 50) + LANE_GAP` = 1388, applied at line 21 by a `ResizeObserver` on the bento (`data-lanes`), styled in `OV/layout/layout.css:6-16`. There is no media or container query. 1388 of container needs a 1445px viewport (1460 to 1463 with a classic scrollbar); a 1440 viewport gives 1384, four pixels short.
- History (`git log -S LANES_MIN_WIDTH`): the threshold was 1280 when lanes were added (`a65c4cba`). Four days later `e7a8b085` ("roomier chapter cards on wide screens") raised it to 1388 with the reason "Two lanes now start at 1388 so a lane never drops below the reading column", and the code it replaced carried the note "Narrower, one wide card reads better than two cramped ones." That commit rewrote `DESIGN.md:575` and left `:557` and `:608` saying 1280. So 1388 is not drift from the contract; the two 1280 sentences are stale text. The formula has one flaw of its own: it misses the 1440px screen that `DESIGN.md:557` uses as its example, by 4px without a scrollbar and by 19 to 21px with one.
- Figure boxes: `OV/layout/figure-box.ts:6-27`. Below 840px of card content the box is 300×160 beside the hero; 840 to 999 it is 420×224; from 1000 (`WIDE_MIN`) the card switches to the wide layout and picks the largest of 520×320, 440×268, 320×196 that leaves 636 + 40.
- Wide layout: `OV/layout/chapter-card.css:389-443`. `grid-template-columns: 636px minmax(0, 1fr)` hands all spare width to the figure column, and `.ov3-card-figure-box { margin: 0 auto }` (436-440) centres the box in it. That is the blank band between text and figure.

**Contract.** `DESIGN.md` says three things that cannot all hold:

- `:557` "When the section container is at least 1280px wide, sections flow through a two-lane masonry of full chapter cards (at a 1440px viewport two 684px lanes with a 16px gap, 636px of content, and no chapter panel)… Below 1280px, including tablet (701–1023px), cards stack in one lane."
- `:608` "At 1280px and wider the cards are full chapters inline in the two-lane masonry".
- `:575` "from 1000px the figure takes its own sticky column beside a 636px reading column (box 320×196, 440×268 or 520×320 by column width; caption two lines). Two lanes start at 1388px so a lane never drops below 636px."

The code follows `:575`, the only one of the three written after the threshold moved. Whatever the owner picks, all three must end up saying the same thing. Edits for the default below (option A, 1360):

- `:575` replace from "from 1000px the figure takes" to the end of the cell with: "from 1000px the figure takes its own sticky column, exactly as wide as its box (320×196, 440×268 or 520×320, the largest that leaves a 636px reading column) and flush with the card's end edge; the reading column takes the rest, 636 to 755px (caption two lines). Two lanes start at a 1360px section container, so a 1440px screen has them with or without a classic scrollbar; a lane then holds at least 622px of content."
- `:557` replace "at least 1280px wide" with "at least 1360px wide", "636px of content" with "634px of content", and "Below 1280px, including tablet" with "Below 1360px, including tablet".
- `:608` replace "At 1280px and wider the cards are full chapters inline in the two-lane masonry" with "On desktop the cards are full chapters inline, in the two-lane masonry from a 1360px section container".
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md:78` (`useLanes`): add one sentence, "Lanes start at a 1360px container: the earlier 1388px kept a lane at the 636px reading column but left a 1440px screen in one lane, 4px short; 1360 gives that screen two lanes with or without a classic scrollbar, at 622px of content or more."

For option B (1280) the numbers are 1280 and 582px, `:557` and `:608` keep their 1280 and only "636px of content" becomes "634px of content". For option C (keep 1388) fix the stale text instead: `:557` "at least 1388px wide", drop the 1440px example in its brackets (it is false at 1388) and write "Below 1388px"; `:608` "From a 1388px section container the cards are full chapters inline in the two-lane masonry".

Both `:575` and `:576` are also edited by the adapt package (A1) and `:576` by the copy package (C5); merge by sentence, not by line.

**Tests.**

- `OV/layout/use-lanes.test.tsx:40-43` (1400 gives two lanes) and `:58` onward (1387 gives one) assert today's threshold. For option A change 1387 to 1359 and add a case: `clientWidth` 1360 gives `data-lanes="2"` (fails today). For option B the two numbers are 1279 and 1280. For option C the file does not change.
- `OV/layout/figure-box.test.ts` (box never wider than its room, 600 to 1400) keeps passing; `cardLayout` does not change.
- Add to `apps/next/tests/overview-polish.test.ts`: at 1280 (one lane, wide layout) in the Routes chapter, the right edge of `.ov3-card-figure-box` is within 1px of the right edge of its `.ov3-card`, and its left edge is 40px (within 1px) after the right edge of `.ov3-card-hero` (fails today: the 440px box is centred in a 506px column, 33px short of the edge). For options A and B add: at 1440 the bento has `data-lanes="2"` and two chapter sections share a top edge.
- No Playwright suite reads `data-lanes`, but two run Overview at 1440 and will now see two lanes: `apps/next/tests/airport-models.test.ts:77-100` (checks the Airports radio and clicks `[data-chart-key="TBS"]` inside `section[data-section="rankings"]`) and `apps/next/tests/navigation.test.ts:142-150`. Neither asserts on card geometry; run both after the change.

**Change.** Two parts. Part 2 is safe on its own; part 1 is the owner's decision.

1. `OV/layout/use-lanes.ts`: `export const LANES_MIN_WIDTH = 1360` and drop the now unused `READING_COLUMN` import (line 4; `LANE_GAP` is defined in this file and `laneSpan` still uses it). Two lanes then start at a 1415px viewport (1431 to 1433 with a classic scrollbar). At 1440 the lanes are 684px with 634px of content (675px and 625px with a scrollbar); the narrowest two-lane card holds 622px. A two-lane card uses the 300×160 box beside the hero, like tablet. A 1366px laptop stays in one lane and gets part 2.
2. `OV/layout/chapter-card.css`:
   - line 391: `grid-template-columns: minmax(636px, 1fr) var(--figure-w);`
   - line 439: `margin: 0;`
   Rows, areas, the sticky figure and `cardLayout` stay. `--figure-w` is always set in the wide layout (`OV/layout/chapter-card.tsx:103-107`) and is never wider than `content − 676`, so the reading column is at least 636px. Under options A and B it is at most 755px (reached at 1115px of content, beside the 320px box): one-lane content tops out at 1309px under A (749px beside the 520px box), and the shell caps the page at 2560px (`apps/next/src/app/shell.css:13-15`), so a lane on the widest screen holds 1174px of content (694px beside the 440px box). Under option C one-lane content reaches 1337px and the reading column 777px; write that number in `:575` instead of 755. At 1366 the reading column is 704px beside a flush 520×320 figure. Charts in the reading column stretch with it (`DESIGN.md:577`, "Rows stretch to the content width"); the narrator line stays capped at 60ch.

How much room the hero has in a two-lane card (measured from the font files; hero column = content − 324, and the "Only …" button takes another 120px while a mark is picked):

| Lane content | Hero column, mark picked | "14,535 km" at 48px needs |
| --- | --- | --- |
| 622 (option A minimum) | 178 | 174 with T1 (fits); 203 without (the unit ellipsises, digits intact) |
| 634 (1440, no scrollbar) | 190 | same widths: fits with T1, unit ellipsises without |
| 599 (option B at 1366) | 155 | does not fit either way: the unit ellipsises with T1; without T1 the digits (166px) are cut |
| 582 (option B minimum) | 138 | digits alone are 137px with T1 and 166px without |

The unit ellipsis is what a 701px tablet shows today (603px of content, 159px hero column). So option A works before T1 and is clean after it; option B must not ship before T1.

What is left after this: in the one-lane wide range (viewports 1098 to 1414) the figure is still shorter than the text column, so 55 to 180px stays blank under it. Removing that means dropping the side column in one lane, which is a redesign, not a fix.

**Acceptance.** Written for option A; the option B and C differences follow.

- 1440, with and without a classic scrollbar, and 1536: two lanes, no chapter wider than half the container, page height roughly halved from 4808px.
- 1366, 1280 and 1100: one lane; the figure's right edge meets the card's content edge and the gap between text column and figure is exactly 40px.
- 1024: unchanged (420×224 beside the hero). 701 to 1023: unchanged. Phone: unchanged (tiles and sheet).
- At 1415 and 1440, pick a mark in Records and Routes so the "Only …" button appears: the digits of the hero value are never cut. With T1 landed the unit is whole too; before T1 the unit may end in an ellipsis, as it does on a 701px tablet today.
- Rankings, Aircraft and Rhythm (content layout) do not overflow a 622px lane.
- Drag reorder and the Move up / Move down menu still work across lanes at 1440.
- States: loading skeletons keep the same boxes; a zero-result filter and Ground scope show no chapters; dark theme and reduced motion are unaffected.
- Option B instead: two lanes at 1366 as well; the checks above run at 1331 and 1366 with a 582px lane; the unit of a five-digit picked value ends in an ellipsis there even after T1, and that has to be accepted.
- Option C instead: only the one-lane bullets apply, at every width up to 1444.

**Size / Risk.** M, medium (layout across widths; browser check at 1024, 1100, 1280, 1366, 1415, 1440, 1536, 2176 and 2560).

**Decision.** Where two lanes start. This reverses `e7a8b085`, so the owner chooses:

- A, 1360 (default in this brief). The smallest move that gives a 1440px screen two lanes on every platform. A lane holds 622px or more, 14px under the 636px the earlier choice protected. 1366px laptops stay in one lane with the flush figure.
- B, 1280 (the first reader's pick, and what the stale `DESIGN.md:557` and `:608` say). Also gives 1366px laptops two lanes, at 582 to 599px of content, where a picked five-digit value loses its unit. Needs T1 first.
- C, keep 1388. Do part 2 only and correct `DESIGN.md:557` and `:608`. The blank band beside the figure goes; the blank under it and the 4808px page at 1440 stay.

Not offered: two lanes from about 1180, which needs a stacked narrow card (figure above the hero) because a 508px lane cannot hold a 300px figure beside a 48px value.

---

## T6 Globe framing

**Status.** Confirmed as a bug in how the first framing is applied. The framing rule itself is sound and is not written in the contract. What the fix does and does not do: the card will show the same view on every load, the one Fullscreen shows today. It does not move the centre off the North Atlantic for this account or bring a cluster on the far side to the front; under the centroid rule nothing can (last bullet of Root cause). Whether to keep that rule is the Decision below.

**Evidence.** Same account, same data: `a/live-d-0.png` (card) is centred near 38°N 22°W with SFO and LAX behind the limb and every route in the upper third; `a/live-d-fullscreen.png` (a fresh instance) is centred near 62°N 45°W with SFO, LAX, the east-coast and the European airports all in view. Measured from airport positions in the card screenshot, its centre is about half-way between MapLibre's start (`[0, 20]`, `apps/next/src/client/maps/options.ts`) and the real target.

**Root cause.**

- The rule is not in `OV/globe/camera.ts` (that file only has `globeZoom` and `GLOBE_ZOOM_RANGE`). The centre is `GlobeData.centroid`, computed in `packages/shared/src/overview/globe.ts:22-43` as the direction of the visit-weighted mean of the airports' unit vectors (ground scope: every run point, weight 1; used at 106-120), and applied in `OV/globe/maplibre-globe.tsx:508-535`.
- The bug: line 516 starts `moveCamera(map, center, reduced)`, a 600ms `flyTo` (655-664). The `resize` handler registered in the same effect (521-528) answers any resize with `map.jumpTo({ zoom: fitZoom(map, map.getCenter().lat) })` (525). `jumpTo` stops a flight in progress, so a resize in the first 600ms (the band settling, a scrollbar appearing) freezes the camera wherever the flight had got to. Different loads freeze at different points, which is why far airports were sometimes behind the sphere. Checked in the installed MapLibre 6.13.0 (`apps/next/node_modules/maplibre-gl/dist/maplibre-gl-dev.mjs`): `jumpTo` begins with `this.stop()`, and `resize()` on its own does not stop a flight, so it is the handler's `jumpTo` that does it.
- That first flight is never visible: the canvas has `opacity: 0` until `data-webgl-ready` (`OV/globe/globe.css:134-155`), which is set on MapLibre's `idle`. The `idle` listener is registered only after the country atlas has been fetched and its layers added (`maplibre-globe.tsx:252-274`, `358-362`), and `idle` cannot fire while a flight runs. So the flight holds the globe back by whatever is left of its 600ms once the atlas is in: nothing on a slow first load, most of it when the atlas is cached (a return visit, or Fullscreen, which is a fresh instance).
- The rule's limit: the fit shows the whole sphere (`contain`, 16px margin, field of view 36.87°), so the horizon is about 73° from the centre. For this account the true centre (computed from airport coordinates, not measured in a browser) puts JFK at 0.60 of the radius, LHR 0.57, IST 0.87, SFO 0.92, TBS 0.94, and an airport as far round as NRT falls behind the limb. Travel that spans 167° of longitude cannot sit near the middle of a whole-sphere view under any rule.

**Tests.**

- `OV/globe/maplibre-globe.test.tsx:74-139` covers mount, resize, fullscreen and "leaves the camera alone on filtering" with `jumpTo` and `flyTo` mocked as the same function and `reduced: true`; it keeps passing.
- `packages/shared/src/overview/ground.test.ts:142,167` only assert that `centroid` is or is not null.
- Add to `maplibre-globe.test.tsx`. The mock map in the existing test keeps one handler for every event (`on` overwrites `resize`, lines 92-94) and has no `once`; the new cases need their own mock that stores handlers by event name, with `once: vi.fn()`, `flyTo: vi.fn()`, and `jumpTo` recording its argument. All use `reduced={false}` and `centroid: { lat: 50, lon: 10 }`.
  1. Mount with `active`: `flyTo` is not called and the recorded `jumpTo` centre is `[10, 50]` (fails today).
  2. Rerender `active={false}` then `active` (leaving Fullscreen): `flyTo` is called with `center: [10, 50]`. Fire `resize` before any `moveend`: the last `jumpTo` carries `center: [10, 50]` (fails today).
  3. The same re-activation, then call the handler given to `once('moveend', …)`, set the mock's latitude to 30 and fire `resize`: the last `jumpTo` has no `center`, so the latitude stays 30. This guards the route-focus case: once the framing flight has ended, a resize keeps the centre it finds.
  4. The same re-activation with `setMinZoom` mocked to call the `moveend` handler, then fire `resize`: the last `jumpTo` still carries `center: [10, 50]`. MapLibre fires `moveend` from `setMinZoom` when the new minimum clamps the zoom (`maplibre-gl-dev.mjs`, `setMinZoom`), which a resize in mid-flight can cause, so this is the order the handler must survive. A handler that calls `setZoomLimits` before it reads its flag fails this case. (`moveCamera` calls `setMinZoom` once before the `moveend` handler is registered, so the mock must do nothing when there is no handler yet.)
- Add a new `packages/shared/src/overview/globe.test.ts` (none exists; `golden.test.ts` does not assert the centroid). `centroid` is private to `globe.ts`, so go through the exported `globe()`: one logged row between two airports at (0°, 0°) and (0°, 90°E), `globe(rows, rows, { ground: [], refs }, {}, 'all').centroid` is (0°, 45°E) with `toBeCloseTo`. It passes today; its job is to pin the rule. It runs under `functions/vitest.config.ts` (`packages/shared/src/**/*.test.ts`).

**Contract.** `DESIGN.md:541` says when the camera frames ("when the map first shows and on entering or leaving Fullscreen") but not where it points; `:543` says "Camera changes take 600ms; reduced motion cuts instantly." `docs/adr/0013-…md:157` repeats `:541`. Edits:

- `:541` after "…on entering or leaving Fullscreen." add: "It centres on the visit-weighted centre of the airports in scope (Ground scope fits the journeys instead). The horizon is about 73° from that centre, so travel spread wider than that keeps its far ends at or behind the limb."
- `:543` replace "Camera changes take 600ms; reduced motion cuts instantly." with "Camera changes take 600ms; reduced motion cuts instantly, and so does the first framing, which happens before the map is shown."
- ADR 0013 at line 157 add: "The first framing of an instance is a jump: the canvas is still hidden, a flight only delayed `idle`, and a resize landing inside it stopped it half-way. A resize that interrupts a later framing flight lands on its target; the handler reads that it was interrupted before it resets the zoom limits, because `setMinZoom` fires `moveend` when it clamps the zoom."

**Change.** `OV/globe/maplibre-globe.tsx`, camera effect at 508-535:

```ts
const framed = useRef<LibreMap | null>(null)
useEffect(() => {
  if (!map || !ready || !props.active) return
  const { globe, travelScope, reduced } = latest.current
  const instant = reduced || framed.current !== map
  framed.current = map
  const center = …unchanged…
  const bounds = …unchanged…
  if (bounds) fitGround(map, bounds, instant)
  else moveCamera(map, center, instant)
  let moved = false
  let settling = !instant && !bounds
  const settle = () => {
    settling = false
  }
  if (settling) map.once('moveend', settle)
  const touch = …unchanged…
  const resize = () => {
    if (!latest.current.isCurrent()) return
    const interrupted = settling
    settling = false
    setZoomLimits(map)
    if (!moved && bounds) fitGround(map, bounds, true)
    else if (!moved && interrupted) map.jumpTo({ center, zoom: fitZoom(map, center[1]) })
    else if (!moved) map.jumpTo({ zoom: fitZoom(map, map.getCenter().lat) })
    else map.jumpTo({ zoom: Math.max(map.getMinZoom(), Math.min(map.getZoom(), map.getMaxZoom())) })
  }
  …
  return () => {
    map.off('moveend', settle)
    map.off('movestart', touch)
    map.off('resize', resize)
  }
}, [map, ready, props.active])
```

Three things in that code are deliberate:

- The handler copies `settling` into `interrupted` and clears it before `setZoomLimits(map)`. `setZoomLimits` calls `setMinZoom`, which fires `moveend` when it clamps the zoom; with the flag read afterwards, `settle` would already have cleared it and the camera would freeze half-way again (new test 4).
- `framed` holds the map it framed, not a boolean, so a new map handed to the same component jumps again. `LibreMap` is already imported in the file.
- Do not make every unmoved resize re-centre: the route-focus flight (`maplibre-globe.tsx:572-576`) is also programmatic, and phone browsers fire resize whenever the URL bar collapses, which would throw the camera off the focused route. Starting the route-focus flight stops the framing flight, which fires `moveend` and clears the flag, so the two do not fight.

The state package (S11 in `specs/state.md`) changes the fallback centre on lines 511-513 of the same effect. The two edits do not overlap line for line; whoever lands second keeps the other's lines.

**Acceptance.**

- Reload `/overview` ten times at 1440 and at 390 with the 27-flight account: the card always shows the same view as Fullscreen (Greenland near the centre, JFK and LHR at about 0.6 of the radius, SFO and LAX just inside the left limb). Resize the window while it loads: same result.
- "Loading globe…" never clears later than before and clears up to 600ms sooner. Expect the difference in Fullscreen and on a return visit (atlas cached); on a cold first load it may be nil. Do not write a timing assertion for it.
- Closing Fullscreen still eases the card's camera over 600ms; with reduced motion it cuts. Resize the window during that ease: the card ends on its target, not part-way.
- A filter or scope change keeps the member's view. After dragging the globe, a resize keeps the member's centre. With a route focused, a resize keeps the route in view.
- Ground scope still fits the journeys. No flights: the globe is blank and centred on (0°, 0°) as today (S11 in the state package may change that fallback; this item does not). One flight: centred on the mid-point of its two airports.

**Size / Risk.** S, low to medium (camera code; only a browser shows the result).

**Decision.** Whether to keep the centroid rule. Recommended: keep it and write it down. Checked alternative: centroid longitude with the visit-weighted mean latitude (41.5°N for this account) puts JFK at 0.50, LHR 0.67, IST 0.93, SFO 0.96, TBS 0.98, which is worse at both ends. Centring on the home airport would hide the far cluster outright. A smallest-enclosing-cap centre would keep every airport of an account like this one in front of the limb, but as a ring around the rim seen from near the pole.

---

## T7 Two lone lines between the hero and the chapters

**Status.** Confirmed. Both lines are deliberate content; their placement is not specified.

**Evidence.** `a/live-d-0.png`: globe card ends at y=691, "Countries from completed flights" sits at 730, "Below: flights only" at 778, Rankings starts at 804. Every gap is 16px, so neither line belongs to anything.

**Root cause.**

- The disclosure is `CountryTreemap` (`OV/globe/country-treemap.tsx:68-70`, `.globe-country-evidence`), the last child of `.ov3-overview-workspace` (`OV/page/overview-page.tsx:287`), a grid with `gap: 16px` (`OV/page/page.css:22-27`).
- The caption is `FlightsOnly` (`OV/layout/flights-only.tsx:6-10`, copy `OV/copy.ts:263`), a direct child of `.ov3-page` (`overview-page.tsx:294`), a flex column with `gap: 16px` (`page.css:1-8`). It renders only with ground data in All scope. Styles: `page.css:293-298`.

**Tests.** `OV/globe/country-treemap.test.tsx:31,62` open the disclosure by name and keep passing (no DOM change). Add to `apps/next/tests/overview-polish.test.ts`, at 1440 and at 390: the top of `.globe-country-evidence` minus the bottom of `.globe-card:not(.globe-card-fullscreen)` is 4px, within 1px (fails today: 16px). The caption needs ground data in All scope, which the seed does not have; its two margins are checked by hand (Acceptance) unless the seed gains a ground journey.

**Contract.** `DESIGN.md:553` calls it "the country disclosure under the card" and `:616` "GlobeCard adds a region/country evidence Treemap", so it belongs to the globe. The caption is not in `DESIGN.md`; it came from the ground hand-off (`docs/plans/2026-10-15-overview-ground-handoff.md:20`, commit `403007cc`). Add one sentence at `DESIGN.md:553`: "The disclosure sits 4px under the globe card; with ground data in All scope the line Below: flights only / Ниже — только перелёты sits 8px above the first chapter, 24px below what precedes it."

**Change.** CSS only, `OV/page/page.css`:

```css
.ov3-overview-workspace > .globe-country-evidence {
  margin-block-start: -12px;
}
```

and `.ov3-flights-only` (293-298) becomes

```css
.ov3-flights-only {
  margin: 8px 0 -8px;
  padding-inline: 4px;
  color: var(--text-muted);
  font-size: 0.8125rem;
  line-height: 1.25rem;
}
```

The 4px inline padding lines the caption up with the disclosure label (the trigger has `padding: 8px 4px` and `min-height: 44px`, `ui.css:908-923`). Copy is unchanged. The `≥2176px` rule that hides the disclosure (`page.css:231-234`) still matches.

The state package (S2 in `specs/state.md`) adds a second variant of this element, `<div class="ov3-flights-only" data-scope="ground">` holding a sentence and a button, for Ground scope where no chapters follow. It would inherit the margin above and pull the page footer 8px into it. If S2 lands, its `.ov3-flights-only[data-scope='ground']` rule must also set `margin: 0; padding-inline: 0;`.

**Acceptance.**

- Desktop and phone: the disclosure's 44px trigger starts 4px under the globe card, which puts its label about 16px under the card instead of 28px. On a phone the band is one column (figures, then the globe card), so the disclosure is still directly under the globe. The caption sits 24px under the disclosure and 8px above the first chapter or tile.
- Without ground data: disclosure, then 16px, then the chapters; no caption.
- Flights scope: no caption. Ground scope: neither line. First run: neither. Zero-result filter: disclosure only.
- At 2176px and wider: no disclosure (third card instead); the caption still hugs the chapters.
- Opening the disclosure pushes the caption and chapters down without overlap.

**Size / Risk.** S, low.

**Decision.** None needed for the default. If the owner would rather not have a caption at all, the alternative is a "Flights" tag in each chapter header, which is a larger change.

---

## T8 Dead zone between chart and Details

**Status.** Confirmed. The fixed band is contractual, so the fix needs a contract edit.

**Evidence.** Desktop Routes and Continents: 70 to 130px of nothing between the last bar and "Details".

**Root cause.**

- `OV/layout/chapter-card.css:309-314`: on desktop the chart band is a fixed 246px and its plot a fixed 206px. Row charts draw at most 36px a row (`OV/charts/stage-rows.tsx:23-24`): five rows use 180px, three use 108px. The rest of the box is empty, then come 24px of `padding-top` on Details (`chapter-card.css:322-324`) and the 44px trigger.
- Records with a single route passes `plot: null` (`OV/sections/records/section.tsx:512-513`), and `ChapterCard` still renders the band (`OV/layout/chapter-card.tsx:179-191`): a caption over 206px of nothing.
- `OV/layout/section-frame.tsx:81` renders `<div className="ov3-section-narrator">` whenever it is handed a `<Narrator>` element, also when no line qualifies, so an empty wrapper adds its 24px top margin (`OV/layout/layout.css:124-127`).

**Contract.**

- `DESIGN.md:571` "each in a fixed box (the span comes from `ChapterContext`), so a swipe puts two chapters side by side with their stages aligned."
- `DESIGN.md:577` desktop chart stage: "246px: the same header, plot 182px, axis 24px. Rows stretch to the content width; columns keep their natural width, left-aligned."
- `DESIGN.md:588` "Loading is one static `Skeleton` per band at its final box …, so nothing jumps when data lands."
- `docs/adr/0013-…md:76` "every band (figure stage, hero, chart stage, details) has a fixed box, so swiping lines two chapters up and loading, empty and ready never move what is below."

The swipe reason applies to the phone sheet only. Rankings, Aircraft and Rhythm already vary in height on desktop (`DESIGN.md:582`). Edits:

- `:577` desktop cell, append: "Once ready, the band ends with its chart: a row chart shorter than the plot (rows are 36px) takes its own height, and a chapter with nothing to plot has no band. Loading and empty keep 246px."
- `:588` after "so nothing jumps when data lands" add: "(on desktop a row chart with fewer than five rows settles up to 98px shorter)".
- ADR 0013 line 76, append: "On desktop a ready chart band hugs a shorter row chart; only the sheet needs equal bands for the swipe."

**Tests.** `OV/layout/chapter-card.test.tsx` has one test (focus hand-off) and asserts nothing about the band. Add there:

- a `span="full"` ready card with `chart={{ caption: 'x', plot: null }}` renders no `.ov3-card-chart`; the same card in the sheet span still renders it (first half fails today).
- Add to `apps/next/tests/overview-polish.test.ts`: at 1440 the Routes chapter (three rows with the seed) has a `.ov3-card-chart` under 200px tall (a 40px header plus three 36px rows is 148px; fails today at 246px), and the top of `.ov3-card-details` is within 1px of the bottom of that band. The same chapter opened in the phone sheet at 390 keeps its fixed band (a guard; passes today). The empty narrator wrapper has no browser assertion (which chapters get a line depends on the data); it is covered by Acceptance.

**Change.**

1. `OV/layout/chapter-card.css`, after line 324:

```css
.ov3-card[data-span='full'][data-state='ready']:not([data-chart-layout='content'])
  :is(.ov3-card-chart, .ov3-card-plot) {
  height: auto;
}
```

   Clock's column chart is 206px by its own `LazyChart height` (`OV/sections/clock/section.tsx:240`) and keeps the full band. `LazyChart` always mounts its chart and only sets a `min-height` (`OV/charts/lazy-chart.tsx:32-35`), so there is no second jump when a chart scrolls into view.
2. `OV/layout/chapter-card.tsx:179-191`: render the chart block when `loading || span !== 'full' || chart.plot != null || chart.toggle != null`; otherwise render nothing in its place.
3. `OV/layout/layout.css`: `.ov3-section-narrator:empty { display: none; }`. `Narrator` returns `null` when no line qualifies (`OV/narrator/narrator.tsx`), so the wrapper really is empty; keep the JSX at `section-frame.tsx:81` free of whitespace text or `:empty` stops matching.

Sheets are untouched.

Two consequences to know before shipping:

- The band's height now follows the row count, so a filter or a pick that changes how many rows a chart has (five routes down to two) changes the card's height, and in two lanes the masonry re-packs. Before, only Rankings, Aircraft and Rhythm did that.
- The settle on load is rarer than the contract edit suggests: desktop chapters wait up to 250ms for their code and then mount drawn, not as loading bands (ADR 0013, "Chapter code wait"). The skeleton-to-short-chart step shows only when a chapter's code or data arrives later than that.

The adapt package (A1 in `specs/adapt.md`) restructures the hero boxes in the same stylesheet and edits `DESIGN.md:576-577` and ADR 0013 line 76. The rule above does not touch the hero; when both land, keep A1's hero rules and this chart rule, and merge the two contract sentences.

**Acceptance.**

- Desktop Routes, Records, Continents: Details begins 24px under the last row (five rows: 26px shorter than today; three rows: 98px shorter). Clock is unchanged.
- Records with one flight on desktop: hero, then Details, no empty band.
- A chapter with no narrator line ends 24px after Details, not 48px.
- Phone sheet: every chapter keeps identical band positions while swiping.
- Loading skeletons keep 246px; when data lands a short row chart moves what follows up by at most 98px, and the two-lane masonry re-packs (it already does for Rankings, Aircraft and Rhythm). Check it on a throttled connection; on a normal load the chapters mount drawn and nothing moves.
- Apply a filter that leaves Routes with two rows: the card shortens, the lanes re-pack once, and focus and scroll position stay where they were.
- In the wide layout (one lane, from a 1098px viewport until two lanes begin) Details still follows the chart directly.

**Size / Risk.** S to M, medium (a deliberate exception to "never move what is below"; check the settle on a throttled load).

**Decision.** Accept a small settle on desktop for tighter cards (recommended), or keep the fixed band and only apply steps 2 and 3.

---

## T9 No ending; narrator at the card foot

**Status.** Two parts. The narrator's place and colour are intentional. The missing ending is confirmed.

**Evidence.** The page stops on the Aircraft narrator line, followed by an empty footer and 96px of padding.

**Root cause.**

- Narrator: `OV/layout/section-frame.tsx:81` renders it after the card; styles at `OV/layout/layout.css:124-135` (15/24, 400, `--text-muted`, 60ch). This is the contract: `DESIGN.md:624` "One deterministic, dry, sarcastic, data-backed EN/RU line at most per ready section foot, plus the dedicated first-run/zero/globe slots. … It is Commissioner 15/24 400, `--text-muted`, max 60ch, without hairline, icon or quotes." and `:578` "the narrator stays outside" (Details). `PRODUCT.md`: "Quips belong in ambient places only".
- Ending: `OV/layout/hidden-footer.tsx:20-54` renders `<footer class="ov3-hidden" data-region="hidden">` with content only when sections are hidden, so it is usually empty. `OV/page/overview-page.tsx:349-354` mounts it whenever chapters are out.

**Tests.** No test covers the footer. Add `OV/layout/hidden-footer.test.tsx`:

- with `flights={27}` and `since="2019-03-14"` the footer text is "27 flights in your journal since March 14, 2019" (EN) and «27 перелётов в вашем журнале с 14 марта 2019 г.» (RU); fails today (empty footer);
- `flights={1}`: "1 flight in your journal since …" / «1 перелёт в вашем журнале с …»; `flights={2}` RU: «2 перелёта …»; `flights={5000}`: "5,000 flights …" / «5 000 перелётов …»;
- `since={null}`: no "since" clause;
- with two hidden sections the existing "2 hidden sections · Show" control is still there.

Add to `OV/page/overview-page.test.tsx`: the ending is absent on first run and in Ground scope (the existing tests at 144 and 241 already build those two states; add one `queryByText(/in your journal/)` expectation to each). The file has no zero-result case: build one (saved preferences with a filter no row matches, in the style of the test at 212) and expect no ending there either. All three pass as soon as the line exists, because the footer is mounted only when `chaptersOut` is true (`OV/page/overview-page.tsx:100-105,349`); they are guards, not failing tests.

**Contract.** Nothing describes a page ending. `DESIGN.md:9` forbids a hairline "above the narrator or Hidden sections", so the ending has none. Add after the narrator paragraph at `DESIGN.md:624`: "The page ends with one muted 13/20 line under the last chapter, the journal's extent (N flights in your journal since DATE), sharing its row with the Hidden sections control. It is a fact, not a narrator line, and is absent on first run, on a zero result and in Ground scope."

**Change.**

1. `OV/copy.ts`: add to `S`
   - `inJournal: p('in your journal', 'в вашем журнале')`
   - `since: p('since {date}', 'с {date}')`
   The count uses the existing `forms.flights` (`OV/copy.ts:7-15`, exported at 164-165: flight / flights; перелёт / перелёта / перелётов / перелёта).
2. `OV/layout/hidden-footer.tsx`: new props `flights: number` and `since: string | null`. Render first `<p className="ov3-ending">` with `` `${formatCount(locale, flights, forms.flights)} ${t(S.inJournal, locale)}` `` plus, when `since` is set, a space and `t(S.since, locale)` with `{date}` filled by `formatDateOnly(locale, since, 'long')`: `fill(t(S.since, locale), { date: formatDateOnly(locale, since, 'long') })`, using the `fill(text, values)` helper that `OV/copy.ts:373` already exports. No final full stop in either language (the Russian date already ends in «г.»). The hidden-sections control follows, unchanged.
   Resulting strings: EN "1 flight in your journal since March 14, 2019", "27 flights in your journal since March 14, 2019"; RU «1 перелёт в вашем журнале с 14 марта 2019 г.», «2 перелёта в вашем журнале с …», «27 перелётов в вашем журнале с …»; fractional `other`: «1,5 перелёта в вашем журнале».
3. `OV/page/overview-page.tsx:350-353`: pass `flights={all.figures.flights}` and `since={all.figures.firstDate}`. `all` is the unfiltered scope (`OV/store/overview-context.tsx:366`), so under a filter the line gives the whole journal as context. `firstDate` is null when dates are months only (aggregate mode, `packages/shared/src/overview/figures.ts:133-136,175`), which drops the clause.
4. `OV/layout/layout.css:148-152` `.ov3-hidden`: add `row-gap: 4px; padding-inline: 4px; margin-block-start: 8px;` and add

```css
.ov3-ending {
  margin: 0;
  margin-inline-end: auto;
  padding-inline-end: 16px;
  line-height: 1.25rem;
}
```

   Colour and size come from `.ov3-hidden` in `OV/page/page.css:207-210` (`--text-muted`, 13px). Do not use `justify-content: space-between` or a column gap on the footer: with hidden sections it has three flex children (the ending, the "N hidden sections ·" span and the Show button, `hidden-footer.tsx:24-39`), so `space-between` would park the count in the middle of the row and a column gap would split the "·" from "Show". The auto margin on the ending pushes the other two to the end as a pair.

**Acceptance.**

- Under the last chapter (desktop) or tile (phone): one muted line with the lifetime count and first date, 24px below it, inset 4px from the cards' edge like the T7 caption; the hidden-sections control, when present, on the same row at the end, reading "2 hidden sections · Show" as one group exactly as today, and wrapping under the line at the start edge on a phone.
- With a filter applied the count is still the lifetime one.
- First run, zero-result filter, Ground scope: no ending (unchanged, `chaptersOut` is false).
- One flight, 5000 flights and aggregate mode read as listed above. Dark theme uses `--text-muted`. Nothing animates.
- Narrator lines are where they were.

**Size / Risk.** S, low.

**Decision.** Two for the owner.

1. The ending's content. Recommended: the extent line above. Optional extra: a ghost "Back to top" / «Наверх» button at the end of the row that scrolls to the filters and focuses the `h1` (instant under reduced motion); default is to leave it out.
2. Narrator placement. Recommended: keep (it is the contract). If the owner wants it read, the change is to render it between chart and Details in `--text` and to reword `DESIGN.md:624` ("section foot", "`--text-muted`") and `:578`.

---

## T10 Fullscreen globe: title, loading, replay

**Status.** Confirmed, three separate causes. T10a and the first step of T10b are small; the rest is feature-sized.

**Evidence.** `a/live-d-fullscreen.png`: a 70px white header reading "Globe" with a close button, above the map. On open, "Loading globe…" for about three seconds. During Replay the routes appear month by month while every country is at its final colour from the first frame.

### T10a Title

**Root cause.** `OV/globe/globe-card.tsx:40` sets `title` to "Globe" / «Глобус» and passes it to the shared `Dialog` (103-115), which always renders a header band with the title and Close (`apps/next/src/client/ui/dialog.tsx:126-142`). The band names the widget and takes 70px from the map. In Fullscreen the top-right corner of the map is empty (the opener is only passed to the card surface, `globe-card.tsx:91-102,114`).

**Contract.** `DESIGN.md:475` (Dialog) "Pinned header (22/28 title, 44px close)…"; `DESIGN.md:539` "Fullscreen transfers the controls into the dialog, over the map with floating surfaces"; `DESIGN.md:543` "Card corners hold Fullscreen, replay transport and legend". Add at `:543` after that sentence: "In Fullscreen the same corner holds Close; the dialog has no header band and its title (Globe / Глобус) is visually hidden."

**Tests.** No test covers `GlobeCard`. `apps/next/tests/map.test.ts:78-96` opens Fullscreen and never uses the dialog's Close, so it keeps passing. Add `OV/globe/globe-card.test.tsx`: click "Fullscreen"; `getByRole('dialog', { name: 'Globe' })` exists; inside it exactly one button is named "Close" and it is inside `.globe-card-fullscreen .globe-top-right` (fails today: it is in `.ui-panel-header`); clicking it closes the dialog and returns focus to the "Fullscreen" button. Repeat the name checks in RU («Глобус», «Закрыть»).

**Change.**

1. `OV/globe/globe-card.tsx`: pass `closeButton={false}` to `Dialog`, and render `surface(true, <Button className="globe-fullscreen" aria-label={t(S.close, locale)} onClick={() => changeOpen(false)}><X size={16} strokeWidth={2} aria-hidden="true" /><span className="globe-fullscreen-label">{t(S.close, locale)}</span></Button>)` (`X` from `@keyline-icons/react`, as `dialog.tsx` uses). Title strings stay as the accessible name. Focus on open stays on the title (default), Escape still closes, focus returns to the opener as today.
2. `OV/globe/globe.css`:

```css
.globe-dialog .ui-panel-header {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.globe-card-fullscreen .globe-top-left {
  max-inline-size: calc(100% - 2 * var(--space-5) - var(--ov-filter-reserve, 120px));
}
```

   and inside the existing phone block (`globe.css:102-129`): `.globe-card-fullscreen .globe-top-left { max-inline-size: calc(100% - 2 * var(--space-4) - var(--ov-filter-reserve, 56px)); }` so the filters never run under Close.

   Three things about these rules:

   - Use the measured reserve, not a fixed width. `FilterBar` already measures the `.globe-top-right` of its own card and writes its width plus 12px to `--ov-filter-reserve` on its corner (`OV/filters/filter-bar.tsx:47-58`); nothing in Fullscreen reads it today. «Закрыть» with its icon is wider than "Close", and `GlobeCard` has a `topRight` slot that renders in the same corner (`globe-card.tsx:73`), so a fixed 120px is a guess. The fallbacks (120px, and 56px for the 44px phone button) only apply before the first measurement.
   - Order matters. The desktop rule has the same specificity as the phone one, so it must come before the `@media (max-width: 700px)` block that starts at line 102 (put both new desktop rules right after `.globe-card-fullscreen`, 97-101); appended at the end of the file it would override the phone rule.
   - `OV/page/page.css:78-80` (`.ov3-globe-region .globe-top-left { inline-size: … var(--ov-filter-reserve, 120px) }`) was meant to do this job and can never match: the filter bar is in the globe's corner only in Fullscreen (`overview-page.tsx:281`), and the dialog is portalled out of `.ov3-globe-region`. Delete it in the same change.

Do not edit `ui/dialog.tsx`; `closeButton` is an existing prop (`dialog.tsx:21,137`). `FilterBar` is read, not edited.

Top safe area: the page is `viewport-fit=cover` (`apps/next/src/app/layout.tsx:21`) and the hidden band was the only padding at the top of this dialog. The installed app uses `statusBarStyle: 'default'` (`layout.tsx:19`), under which the top inset is 0, so no rule is specified here. If the check below shows Close under a status bar or cut-out, give the two fullscreen top corners `inset-block-start: max(var(--space-5), env(safe-area-inset-top))`, with the `--space-4` variant inside the phone block, as the app header does (`styles.css:843`).

**Acceptance.** Fullscreen at 1440 and 390, EN and RU, light and dark: the map reaches the top edge; Close ("Close" / «Закрыть» with a label on desktop, a 44px icon on a phone) sits where the Fullscreen button sits on the card; with five or more filters applied the chip rows end at least 12px before Close at 390 and at 1440, in RU as well; a screen reader announces a dialog named "Globe" / «Глобус»; Escape, Close and the browser back gesture behave as before. On an installed iPhone app in portrait, Close and the filters are clear of the status bar.

**Size / Risk.** S, low to medium (check the 390px filter rows).

**Decision.** Hide the band (recommended), or keep it and retitle. If kept, the title needs new copy from the owner; "Globe" is the product's own word for this view (`OV/copy.ts:238-239`).

### T10b "Loading globe…" on every open

**Root cause.** `GlobeCard` renders `surface(true)` inside the dialog (`globe-card.tsx:114`), a second, independent `GlobeSurface`: a new MapLibre map and WebGL context, a new fetch and parse of `/maps/countries-110m-2.0.2-r2.geojson` (`OV/globe/maplibre-globe.tsx:252-274`; the fetch is `cache: 'force-cache'`, so on a second open the bytes come from the HTTP cache but are parsed again), new sources and layers, then `idle` (358-362), which also waits for whatever is left of the hidden 600ms first flight.

**Contract.** `DESIGN.md:541` "First paint reserves its viewport with a localized loading message" describes the page's first paint, not Fullscreen. `docs/adr/0013-…md` says `OverviewGlobe` "owns the one replay clock shared by card and Fullscreen"; nothing requires two map instances.

**Change.**

1. Now, with T6: the instant first framing removes up to 600ms of the wait. In Fullscreen the atlas is already cached, so most of the 600ms is saved there; the rest of the roughly three seconds (new WebGL context, parse, layers) stays. No further work in this pass, and it does not by itself meet the finding: "Loading globe…" still shows on every open until step 2.
2. Real fix, as its own issue: one map instance, moved between the card slot and the dialog slot. Sketch: `GlobeCard` renders `children` once through `createPortal` into a stable host element created after mount, and each surface's `.globe-card-content` appends that host in a layout effect keyed on `open`; `fullscreen` becomes a prop change on the one `MaplibreGlobe` (the camera effect at 508-535 adds `props.fullscreen` to its dependencies so it still refits on entering and leaving; `active` goes away). Before mount, the slot shows the existing loading status so server HTML is unchanged. `apps/next/tests/map.test.ts:38-96` still finds `.globe-card:not(.globe-card-fullscreen) .globe-surface` and `.globe-card-fullscreen .globe-surface`, but its context-loss step needs a look.

**Tests.** For step 2: `OV/globe/globe-card.test.tsx`, the `children` render function is mounted once across open and close (count mounts with an effect).

**Acceptance (step 2).** Opening and closing Fullscreen never shows "Loading globe…"; a running replay continues across the switch; the camera refits over 600ms each way.

**Size / Risk.** Step 1 is free with T6. Step 2 is L, medium to high (DOM re-parenting of a WebGL canvas, focus, gestures, context loss).

**Decision.** Recommended: ship step 1 now and file step 2 separately.

### T10c Replay never fills countries

**Root cause.** Country colour is feature state set from the static `props.globe.countries` in the effect at `OV/globe/maplibre-globe.tsx:398-462`; its dependencies do not include the replay. Only route opacity follows `props.replay.arcs` (474-503). `DESIGN.md:543` describes the replay in terms of routes only ("launches update route opacity without rebuilding GeoJSON, and the country disclosure does not rerender on clock ticks"), so this is missing behaviour, not a regression.

**Contract.** Add at `DESIGN.md:543` after that sentence: "Country fills follow the replay: a country gains each visit as its flight launches and ends at its full bucket. Visits no replayed flight accounts for (ground trips, undated flights) are filled from the start. A still, finished or reduced-motion map shows the totals."

**Tests.**

- New pure helper test `OV/globe/replay.test.ts`: `replayVisits(countries, timeline, arcs, airports)` returns, per country, `min(visits, max(0, visits − total) + seen)` where `total` and `seen` are the summed weights of all and of revealed timeline items whose origin or destination airport is in that country. Cases: nothing revealed gives 0 for a flights-only country; everything revealed equals `visits` exactly; a country with ground visits starts at its ground share; a country missing from `countries` never appears.
- `OV/globe/maplibre-globe.test.tsx`: with a started, non-reduced replay and no arcs revealed, `setFeatureState` is called for `GB` with `bucket: 0`; after the arc is revealed, with its real bucket (fails today: always the real bucket). The mock map for this case needs `getFeatureState` backed by the same store its `setFeatureState` writes to (a `Map` by id is enough), plus `getSource`, and an atlas with a `GB` feature (the second test in the file shows how `isLand` and `fetch` are stubbed). Add one more assertion: rerender with identical props and `setFeatureState` is not called again.

**Change.**

1. `OV/globe/replay.ts`: add `replayVisits` as above (country of an airport from `props.airports[iata]?.country`).
2. `OV/globe/maplibre-globe.tsx`: move the `setFeatureState` loop (413-421) into its own effect with dependencies `[map, land, props.globe.countries, props.globe.ghostCountries, props.timeline, props.replay.arcs, props.reduced, props.still]`. Use the static visits when `props.reduced || props.still || !props.timeline.length` (the same test as line 484), otherwise `replayVisits(…)`. Guard the effect with `!map || !land || !map.getSource(sources[0])`, as its neighbours do. The paint-property half of the old effect keeps its dependencies.

   Write only what changed, and ask the map what it holds rather than keeping your own copy:

   ```ts
   const next = { bucket: visitBucket(visits.get(id) ?? 0), ghost: ghosts.has(id) }
   const now = map.getFeatureState({ source: sources[0], id })
   if (now.bucket !== next.bucket || now.ghost !== next.ghost)
     map.setFeatureState({ source: sources[0], id }, next)
   ```

   Do not cache the last buckets in a ref. Feature state lives on the source, and the land effect's cleanup removes the source (`maplibre-globe.tsx:393-394`) whenever it re-runs (its dependencies are `map`, `ready`, `land` and `host`: a new map, `ready` toggling, a re-fetched atlas, Fast Refresh in development). A ref would outlive the state it mirrors, find "nothing changed" against the new, empty source and leave every country unfilled. `getFeatureState` includes writes not yet rendered (checked in `maplibre-gl-dev.mjs`, `SourceFeatureState.getState`), so the comparison is exact. Both keys must be compared: the same call sets `ghost`.

   Take the "show totals" test from one place for both effects, for example `const totals = props.reduced || props.still || !props.timeline.length` above them, so the route lines and the fills cannot disagree. The adapt package (A8 in `specs/adapt.md`) removes `props.reduced` from that test so that the reduced-motion month scrubber lights routes up to the chosen month; when it lands, the fills must follow the same test, and the last contract sentence below becomes "A still or finished map shows the totals."
3. Leave the legend, the country list, the treemap and the microstate dots on totals.

No shared-model change is needed: `ReplayItem` already carries `origin`, `destination`, `weight` (`packages/shared/src/overview/next.ts:14-21`), and the cap at `visits` absorbs any difference from `rowCountries` suppression.

**Acceptance.** Press Replay on the 27-flight account, card and Fullscreen: at the first month only countries with ground-only visits are tinted; each country deepens through 1, 2–3, 4–9, 10+ as its flights launch; the last frame equals the still map exactly. Pause keeps the frame. A filter change while playing restarts with the new set. Reduced motion and the still map show totals. Ground scope has no replay and is unchanged. Roughly 5000 flights: no dropped frames from fills (updates happen per launch, not per tick).

**Size / Risk.** M, medium.

**Decision.** Owner: is progressive fill wanted? Recommended yes; the replay otherwise gives away its ending in the first frame.

---

## Shared files

Files this package edits that other packages are likely to touch too. Coordinate or sequence these.

| File | Findings | Note |
| --- | --- | --- |
| `apps/next/src/app/styles.css` | T1 | One-line deletion in `body` (769); app-wide effect. Tokens untouched. |
| `DESIGN.md` | T1, T5, T6, T7, T8, T9, T10 | Lines 213, 541, 543, 553, 557, 575, 576, 577, 588, 608, 618, 624. Lines 541 and 543 are edited by both T6 and T10. Other packages edit some of the same lines: 543 (adapt A8), 575 to 577 (adapt A1), 576 (copy C5), 608 (state S12), 618 (copy C8 adds a sentence beside the one T1 rewords). Merge by sentence, not by line. |
| `docs/adr/0013-overview-journal-and-maps-client-decisions.md` | T5, T6, T8 | Lines 76-78, 157. Adapt A1 also edits line 76. |
| `OV/layout/chapter-card.css` | T1, T5, T8 | Lines 57, 221, 322-324, 389-440. Adapt A1 rewrites the hero boxes in this file and asks that any other change to hero, caption or "Only …" be rebased on it; copy C5 also edits it. T1 (one declaration in `.ov3-card-value`), T5 (two declarations in the wide block) and T8 (one new rule) are small enough to re-apply after A1. |
| `OV/layout/chapter-card.tsx` | T8 | Chart block condition, 179-191. Copy C5 edits the same file. |
| `OV/layout/layout.css` | T8, T9 | Narrator wrapper, `.ov3-hidden`. State S12 edits it too. |
| `OV/layout/use-lanes.ts` | T5 | Threshold (owner decision). |
| `OV/layout/hidden-footer.tsx` | T9 | New props. |
| `OV/page/overview-page.tsx` | T9 | Footer props only (350-353). State S2, S3, S6 and S11 edit lines 83-99 and 270-348 of the same file. |
| `OV/page/page.css` | T7, T10a (and T1 fallback) | Disclosure and caption spacing (T7); the dead reserve rule at 78-80 goes (T10a). State S2 adds a `[data-scope='ground']` variant of `.ov3-flights-only` that must reset T7's margin. |
| `OV/layout/flights-only.tsx` | none | Read only here; state S2 adds a second variant to it. |
| `OV/copy.ts` | T9 | Two new pairs. `forms.flights` is already exported (164-165). State S1, S2, S3 and S6 add keys to the same object. |
| `apps/next/src/lib/format.ts` | T3 | New `noBreak` export. Shared by every route. |
| `OV/charts/stage-rows.tsx` | T4 | Default value column. Used by Records, Routes, Crossings, Aircraft, Rankings. Distill D5 adds props to the same component. |
| `OV/hero/hero.css`, `OV/sections/cookie.css`, `OV/charts/arc-dot-ring.css` | T1 | One declaration each. |
| `OV/sections/*/tile.tsx`, `OV/sections/*/section.tsx` (records, clock, routes, crossings) | T3 | Pair strings only. Copy C8 changes route notation in `OV/hero/next-strip.tsx`, `OV/narrator/corpus.ts` and `triggers.ts:759`; those need T3's no-break treatment if C8 lands. |
| `OV/narrator/triggers.ts` | T3 | Line 403 only. |
| `OV/sections/rhythm/rhythm.css`, `OV/sections/routes/routes.css`, `OV/sections/records/records.css` | T2, T3 | One rule each. Distill D4 removes the control T2 styles (`rhythm/grids.tsx:117-127`); if it lands first, skip T2. |
| `OV/globe/maplibre-globe.tsx` | T6, T10b, T10c | Camera effect 508-535; fill effect 398-462. Adapt A2, A3, A6 and A8 and state S11 edit the same file (A8 the test on line 484 that T10c reuses, S11 the fallback centre on 511-513). |
| `OV/globe/globe-card.tsx`, `OV/globe/globe.css` | T10a (T10b step 2) | Close in the corner; header hidden. Adapt A6 may also add `globe-card.test.tsx`; create it or extend it. |
| `OV/filters/filter-bar.tsx` | none | Read only. T10a relies on the reserve it already measures (47-58). |
| `OV/globe/replay.ts` | T10c | New helper. Adapt A8 adds `monthEndMs` to the same file. |
| `apps/next/src/client/ui/ui.css`, `ui/slot-text.css`, `ui/dialog.tsx` | none | Shared controls. This package deliberately does not edit them; every fix is scoped from Overview styles. State S4 changes the shared segmented control that T2 positions. |
| `OV/store/overview-context.tsx` | none | Read only (`all` scope for T9). |
| `packages/shared/src/overview/globe.ts`, `next.ts` | none | Read only. T6 adds a test beside `globe.ts`; no model change. |
| `apps/next/tests/airport-models.test.ts`, `apps/next/tests/navigation.test.ts`, `apps/next/tests/map.test.ts` | none | Not edited. The first two run Overview at 1440 and see two lanes after T5 option A or B; the third opens Fullscreen and resizes the globe (T6, T10a). Run all three. |

New test files: `apps/next/tests/overview-polish.test.ts` (Playwright: T1, T2, T5, T7, T8), `OV/layout/hidden-footer.test.tsx`, `OV/globe/globe-card.test.tsx`, `packages/shared/src/overview/globe.test.ts`. Extended: `apps/next/src/lib/format.test.ts`, `OV/charts/stage.test.tsx`, `OV/layout/use-lanes.test.tsx`, `OV/layout/chapter-card.test.tsx`, `OV/sections/records/section.test.tsx`, `OV/globe/maplibre-globe.test.tsx`, `OV/globe/replay.test.ts`, `OV/page/overview-page.test.tsx`. No test in this package reads a stylesheet as text.

Found on the way, not in this package:

- The narrator has a `globe` slot with three triggers and corpus lines (`OV/narrator/triggers.ts:765-788`, `OV/narrator/corpus.ts:1070-1104`) and `DESIGN.md:624` names a "dedicated … globe" slot, but nothing renders `<Narrator slot="globe">`.
- `OV/layout/chapter-card.css:409-413` sets the wide hero value at 56/60, while `DESIGN.md:576` says 48/52 for desktop.
- With "Only …" showing, a five-digit hero value with its unit is already clipped at the 603px tablet card (`.ov3-card-value[data-only]` reserves 120px, `chapter-card.css:95-101`).
