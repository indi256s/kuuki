# p-layout report: Chapter card, page layout pieces and the phone sheet

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. All paths below are relative to `apps/next/src/client/overview/` unless they start with `apps/`.

Every finding on this area's list is implemented and tested for the part that lives in this area's files. The parts in other areas' files are listed under "Requests for other areas".

## Done

- **A1 (hero geometry survives text spacing and zoom)** — `layout/chapter-card.css`. The hero value, caption and "Only …" slot are sized in lines (`1lh`, `2lh`, `3lh`) with a rem fallback through four component-local properties (`--hero-size`, `--hero-line`, `--hero-caption`, `--hero-block`) set per span (`sheet`, `full`, wide). The caption is back in flow (no `position: absolute`), the hero and its row use `min-block-size`, and a fixed `height` remains only around the loading skeleton (`.ov3-card[data-span] .ov3-card-hero:has(> .ui-skeleton)`). Sheet empty state is `min-block-size: calc(var(--hero-block) + 228px)`. Default-size geometry is unchanged: sheet hero 100px with the chart starting 112px below the hero top, full value line 52px, wide value line 60px and hero 112px, "Only …" centred on the value line in all three.
- **T1 (proportional figures in display numbers)** — `layout/chapter-card.css`, `sections/cookie.css`. `font-variant-numeric: tabular-nums` removed from `.ov3-card-value`, `.ov3-card-columns dd` and `.ov3-cookie-value`; `.ov3-card-value .ui-slot-text` sets `proportional-nums` so the rolling hero is proportional too. p-ui has already removed the `body` rule in `apps/next/src/app/styles.css`, so plain-text heroes and tile values inherit proportional figures.
- **T5 (two lanes from 1360, wide card dead space)** — `layout/use-lanes.ts`: `LANES_MIN_WIDTH = 1360` (the 1360 default was taken, as ruled). `layout/chapter-card.css`: the wide card grid is `minmax(636px, 1fr) var(--figure-w)`, so the text column takes the spare width and the figure sits flush on the card's end edge (`.ov3-card[data-wide] .ov3-card-figure-box { margin: 0 }`).
- **T8 (empty chart band on full cards)** — `layout/chapter-card.tsx`: on a full-width card the chart block is not rendered when there is no plot and no toggle (it stays while loading, on the sheet, and when there is a toggle). `layout/chapter-card.css`: `.ov3-card[data-span='full'][data-state='ready']:not([data-chart-layout='content']) :is(.ov3-card-chart, .ov3-card-plot) { height: auto }` so a short plot no longer reserves 246px. `layout/layout.css`: `.ov3-section-narrator:empty { display: none }`.
- **C5 (card side)** — `layout/chapter-card.tsx`: `hero.text?: boolean` renders the value as plain text (no `SlotText`) and marks `.ov3-card-value` with `data-text`. `layout/chapter-card.css`: on the sheet a text hero is 1.75rem. `sections/cookie.css`: new `.ov3-cookie-name` (two-line clamp) for the tile name.
- **S6 (card part)** — `layout/chapter-card.tsx`: `aria-live` removed from `.ov3-card-hero`. One `sr-only` `role="status"` node per card, last child of `.ov3-card-top` in every state, empty unless `rollValue` and `state === 'ready'`; then it reads value, unit and caption (for example "8,207 km. 2nd longest · DOH ↔ NRT").
- **S8 (hook and card)** — `layout/use-reading.ts`: `pick(key)` on the picked key returns to the headline as a pick (`picked: true`); the headline picked twice stays; `clear()` replaces the unused `reset()`. `layout/chapter-card.tsx`: new `onClear` prop; Escape inside the card calls it unless the event was default-prevented or came from a portalled layer. p-charts has already landed the chart side (`charts/kuuki-chart.tsx:315-317` prevents default while a tooltip is open).
- **S2 (Ground branch)** — `layout/flights-only.tsx`: under Ground it renders `<div class="ov3-flights-only" data-scope="ground">` with the line and a "Show all travel" button calling `onShowAll`. `copy.ts`: `S.groundChapters`, `S.showAllTravel`; `S.scopeShownGround` reworded to say "sections".
- **T9 (page ending)** — `layout/hidden-footer.tsx`: new props `flights`, `since`; renders `<p class="ov3-ending">` first ("27 flights in your journal since March 14, 2019" / «27 перелётов в вашем журнале с 14 марта 2019 г.»), the hidden-sections control after it, unchanged. `layout/layout.css`: `.ov3-hidden` gains row gap, top margin and inline padding; new `.ov3-ending`. `copy.ts`: `S.inJournal`, `S.since`, `S.sinceSecond`.
- **A7 (header swipe scrolls the page)** — `layout/layout.css`: `.ov3-section-header { touch-action: pan-y }` (dragging still sets `touch-action: none`); the rule for controls inside the header keeps only `cursor: auto`. Two characterization tests pin the touch behaviour of `use-reorder` (a move before the 400ms hold claims nothing; after the hold the ghost appears, `touchmove` is default-prevented and the drop commits).
- **S12 (part d, grip)** — `layout/layout.css`: `.ov3-grip` is always visible; `visibility: hidden` and the three reveal rules (focus-within, hover media, coarse pointer) are gone.
- **C9 (sheet title)** — `mobile/section-sheet.tsx`: the dialog and its heading are named "Routes, 2 of 2" / «Рейтинги, 1 из 2»; the comma is screen-reader only, the visible title is unchanged.
- **S5 (sheet part)** — `mobile/section-sheet.tsx`: filter chips pass `popup="dialog"` and `expanded` (p-ui's new `Chip` props); the "All flights" button has `aria-haspopup="dialog"` and `aria-expanded`.

Tests added or extended (all in owned folders):

- `layout/chapter-card-css.test.ts` (new): no px block sizes on the value, caption and "Only …" rules; caption never positioned; hero and top row have a fixed `height` only around a skeleton. Fails on the old stylesheet.
- `layout/chapter-card.test.tsx`: T8, C5, S6 and S8 cases.
- `layout/use-reading.test.tsx`: 4 new cases (3 failed on the old hook).
- `layout/use-lanes.test.tsx`: 1359 stays one lane, 1360 gives `data-lanes="2"` (failed on old code).
- `layout/hidden-footer.test.tsx` (new): EN/RU for 27, 1, 2, 5000; «со 2 марта»; `since={null}`; no ending without a count; control order.
- `layout/flights-only.test.tsx` (new): Ground line and button, RU strings, no button without a handler, All caption, nothing otherwise.
- `layout/use-reorder.test.tsx`: two touch characterization cases.
- `mobile/section-sheet.test.tsx` (new): C9 names in EN and RU, S5 attributes on "All flights" and on chips.

## Deviations from spec

- **T9 props are optional.** Spec: `flights: number`, `since: string | null`. Implemented as `flights?: number`, `since?: string | null`, and the ending is omitted when `flights` is absent or 0, so `page/overview-page.tsx` compiles and renders as before until q-hero-page passes them.
- **S2 `onShowAll` is optional** and the button renders only when it is passed, for the same reason (the existing `<FlightsOnly />` call passes nothing). A button with no handler would do nothing.
- **T9 Russian preposition.** Extra copy key `S.sinceSecond` («со {date}») and a check on the day: «со 2 марта 2019 г.», not «с 2 марта». The spec has only `S.since`.
- **C9 markup.** Spec: `<span className="sr-only">, </span>`. The accessible-name computation trims each element's text, which gave "Routes,2 of 2" and would fail the spec's own page test (`/^Rankings, \d+ of \d+$/`). Implemented as `<span className="sr-only">,</span>{' '}`; the whitespace text node renders nothing in the flex title.
- **S8 `reset` removed.** The spec says to replace the unused `reset` with `clear`; the task note said to keep existing return values. `reset` had no caller anywhere, so it was replaced.
- **Spacing tokens instead of literal px** in the declarations this work added: `.ov3-hidden` (`--space-1`, `--space-2`), `.ov3-ending` (`--space-4`), and the new sheet lines in `chapter-card.css` (`--space-1`, `--space-3`, and `2 * var(--space-1)` in the sheet `--hero-block`). Computed values equal the spec's. Lines the specs did not touch were left as they were (no sweep).
- **Tests beyond the spec:** `flights-only.test.tsx`, `section-sheet.test.tsx`, the status-node persistence case and the two `use-reorder` touch cases.
- **`chapter-card.tsx` tests were written after the implementation.** Every other new test was run against the old code and seen to fail first; for these the "fails on old code" property rests on each assertion depending on a new prop or new DOM.
- **Not done here, by ruling or ownership:** D10 "merge 2" (ruled out); `lazy` on the two Disclosures in `chapter-card.tsx` (O1); A1's carried gap `.ov3-card-chart-header { height: 32px }` (outside the finding's listed rules).

## Exports other areas will consume

- `ChapterCardProps['hero'].text?: boolean` — usage `hero={{ value: name, caption, text: true, mono: category === 'routes' }}`. Sets `data-text` on `.ov3-card-value`.
- `ChapterCardProps.onClear?: () => void` — usage `onClear={r.clear}` beside `rollValue={r.picked}`.
- `useReading(keys, headline, initial?)` returns `{ reading, isHeadline, picked, pick(key): void, next(): void, clear(): void }`. `reset` no longer exists. `pick(key)` on the current non-headline key returns to the headline.
- `HiddenFooter({ hidden, onShow, flights?, since? }: { hidden: SectionId[]; onShow: (id: SectionId | 'all') => void; flights?: number; since?: string | null })`.
- `FlightsOnly({ onShowAll }: { onShowAll?: () => void })`.
- `LANES_MIN_WIDTH = 1360` (`layout/use-lanes.ts`).
- CSS: `.ov3-cookie-name` (`sections/cookie.css`), `.ov3-ending`, `.ov3-flights-only[data-scope='ground']` (markup only; its rule is requested below), `.ov3-card-value[data-text]`.
- Copy keys: `S.groundChapters`, `S.showAllTravel`, `S.inJournal`, `S.since`, `S.sinceSecond`; `S.scopeShownGround` reworded.

## Requests for other areas

- [q-hero-page] `page/page.css`: add `.ov3-flights-only[data-scope='ground'] { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; font-size: 0.9375rem; line-height: 1.5rem; margin: 0; padding-inline: 0; }` and `.ov3-flights-only[data-scope='ground'] p { margin: 0; }` (S2 step 3; `margin: 0; padding-inline: 0` resets the T7 margin, polish.md:425).
- [q-hero-page] `page/overview-page.tsx`: after the `chaptersOut` branch render `groundOnly && !zero ? <FlightsOnly onShowAll={…} /> : null`; the handler checks `isCurrent()`, focuses the first `.ov-filter-bar [role="radio"]` (falling back to the `h1`) and calls `actions.setScope(null)` (S2 step 2).
- [q-hero-page] `page/overview-page.tsx`: pass `flights={all.figures.flights}` and `since={all.figures.firstDate}` to `HiddenFooter` (T9 step 3). Until then the footer shows no ending and only gains 8px of top margin.
- [q-hero-page] `page/overview-page.tsx` and `page/overview-page.test.tsx`: the page status region for filter changes (S6 step 2) and the page tests the specs name for S2, S6, T9 (ending absent on first run, Ground and zero), C9 and S5.
- [q-rankings] `sections/rankings/section.tsx`: pass `onClear={r.clear}` on the `ChapterCard` (S8 step 4); pass `text: true` (and `mono` for routes) in `hero` for name heroes and put `.ov3-cookie-name` on the tile name (C5).
- [q-routes-records] `sections/routes/section.tsx`, `sections/records/section.tsx`: pass `onClear={r.clear}`; add S8 tests 2 and 5 to `sections/routes/section.test.tsx`.
- [q-rhythm-clock] `sections/rhythm/section.tsx`, `sections/clock/section.tsx`: pass `onClear={r.clear}`; check the programmatic `r.pick(next)` in `clock/section.tsx` (line 202 today): calling it with the key that is already picked now returns to the headline.
- [q-crossings-aircraft] `sections/crossings/section.tsx`, `sections/aircraft/section.tsx`: pass `onClear={r.clear}` (Timeline has no reading and needs nothing).
- [docs] `DESIGN.md` and `docs/adr/0013`: the contract edits the specs give for A1, T1, T5 (two lanes from 1360), T8, T9 (page ending), A7, C5, S2, S6, S8 (DESIGN.md:592 and :364) and S12.
- [orchestrator] O1: `mobile/section-sheet.test.tsx` mocks `../store/overview-context` with `useOverview` only; if the sheet's filter row starts reading another hook from that module, the mock needs it. `lazy` on the two Disclosures in `layout/chapter-card.tsx` belongs to O1 and is not done.
- [orchestrator] Five unit tests fail in files this area does not own (see "Checks run"); none exercises this area's changes.

## Playwright cases the specs ask for

None written (Playwright files are outside this area and may not be run). To add:

- `apps/next/tests/overview-adapt.test.ts` — A1: with WCAG text-spacing overrides and at 200% text size, the hero caption does not overlap the value and the chart does not overlap the caption, on the sheet, a full card and a wide card; at default sizes the geometry is the numbers given under A1 above. A7: `.ov3-section-header` computed `touch-action` is `pan-y`; a vertical swipe starting on a section header scrolls the page; `[data-section-options]` computed cursor is `auto`.
- `apps/next/tests/overview-polish.test.ts` — T1: computed `font-variant-numeric` of the hero value and tile value is not tabular. T5: at 1280 a wide card's figure is flush with the card's end edge; at 1440 the bento has `data-lanes="2"`. T8: a full card without a plot has no chart band (the gap between hero and Details is under 200px); the sheet keeps its 216px chart.
- S12d: the reorder grip is visible at rest, without hover or focus.
- Existing `apps/next/tests/airport-models.test.ts` and `apps/next/tests/navigation.test.ts` cases at 1440 now run against two lanes; re-check any selector or geometry that assumed one.

## Browser checks

- A1: sheet, full and wide cards at default size against the old screenshots (expected identical), then with text-spacing overrides and 200% zoom.
- A7 on a real touch device: vertical swipe on a section header scrolls; long-press (400ms) still lifts the card and the page does not scroll during the drag.
- S12d: grip visible at rest in both themes; it does not crowd the title at 24px inline padding.
- T5: 1360 to 1439 wide, two lanes, no card content clipped; wide card figure flush right, text column fills.
- T8: full cards without a plot (no band), with a short plot (band hugs), content-layout cards (unchanged), and the masonry re-pack when a band height changes.
- T9: the ending line under the last chapter, hidden-sections control on the same row at the end, wrapping under the line on a phone.
- S6 and S8 with NVDA or VoiceOver: one announcement per pick from the card; none per chapter on a filter change; Escape closes a tooltip first and clears the reading on the second press.
- S2: Ground scope line and button once q-hero-page wires and styles it.
- C9 and S5 on the phone sheet with a screen reader: "Routes, 2 of 2"; chips and "All flights" announce as dialog pop-ups with their open state.
- C5: a long name hero on the sheet at 1.75rem; a two-line tile name.

## Copy for the owner to approve

- `S.groundChapters`: "Sections cover flights only, so Ground has none." / «Разделы рассказывают только о перелётах, поэтому в режиме «По земле» их нет.»
- `S.showAllTravel`: "Show all travel" / «Показать все поездки»
- `S.scopeShownGround` (screen-reader sentence, reworded): "Showing ground trips; flight sections are hidden" / «Показаны поездки по земле, разделы о перелётах скрыты»
- Page ending, from `forms.flights` + `S.inJournal` + `S.since`: "27 flights in your journal since March 14, 2019" / «27 перелётов в вашем журнале с 14 марта 2019 г.»; without a first date "5,000 flights in your journal" / «5 000 перелётов в вашем журнале»
- `S.sinceSecond` (not in the spec): «со {date}», used when the first date is the 2nd of a month: «… в вашем журнале со 2 марта 2019 г.»
- Sheet title as read aloud: "Routes, 2 of 2" / «Рейтинги, 1 из 2» (the comma is added in markup; no copy key changed).

## Checks run

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/layout src/client/overview/mobile` — 11 files, 44 tests, all passed (last run after the final edit).
- `pnpm --filter @kuuki/next exec tsc --noEmit` — no errors.
- `pnpm exec oxfmt` on this area's 17 changed and new files (not the shared `copy.ts`), re-run on `layout/chapter-card.css` and `layout/layout.css` after the final edit; then `pnpm exec oxfmt --check` on all 18 including `copy.ts` — "All matched files use the correct format".
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/layout src/client/overview/mobile src/client/overview/copy.ts` — no findings.
- `node scripts/comments.mjs check` — "comments: 100 left in 17 files, none above baseline".
- `pnpm --filter @kuuki/next exec vitest run src/client/overview src/client/airport-models` — 531 tests, 526 passed, 5 failed, all in files other areas own and are still editing:
  - `missing-aircraft.test.tsx` — "opens the retained review in a sheet…": no button named /identify aircraft/.
  - `store/overview-context.test.tsx` — "SSR and hydration begin with a stable null UI bus…": serialized bus string differs.
  - `sections/records/section.test.tsx` — three cases looking for a row named `NRT → DOH`.

## Open risks

- **Pick toggle.** A chart that reports `onPick` twice for one activation would pick and immediately return to the headline. The hook tests cover the model; no chart was seen to double-fire, but it was not checked in a browser.
- **Band height now varies** on full cards (T8), so the two-lane masonry re-packs when a plot arrives or changes height.
- **`lh` units.** Browsers without `lh` use the rem fallbacks, which hold at default sizes but do not follow user text-spacing overrides.
- **Escape during a header drag** and Escape with a shared `Tooltip` open on a card control both reach `onClear` (the second is accepted by the spec).
- **A7** rests on the long-press claim cancelling the first `touchmove`; this is only provable on a touch device.
- **Until wave 2 lands,** the footer has no ending (8px of extra top margin only), the Ground line has no button and no layout rule, and no section passes `onClear` yet (Escape in a card does nothing; the pick toggle already works because it lives in the hook).
- `copy.ts` is shared and was already being edited by another agent; this area's edits were small exact replacements near `flightsOnly` and `scopeShownGround`.

## Review

Independent review of this area against the six spec files, the diff of every changed file and each new test. Every item of the Change lists that falls in this area's files is present, and each one was traced against the old code (`git show HEAD:`). Three defects were found and fixed; nothing known is left wrong in this area's files. What remains needs a browser or another area.

### Fixed

- **S8, focus dropped to `<body>` (`layout/chapter-card.tsx`).** Escape with focus on the "Only …" button returned the reading to the headline, which unmounts that button, and nothing took the focus. The Escape handler now marks the hand-off (`pressedAt`) when the key comes from inside `.ov3-card-only`, so the existing effect moves focus to the picked mark, or to the figure button, exactly as applying "Only …" already does (ADR 0013:76). New test in `layout/chapter-card.test.tsx`: "hands focus to the headline mark when Escape on "Only …" returns to the headline and removes that button". It was run against the handler without the fix and failed with focus on `<body>`.
- **A1, hole in the stylesheet invariant (`layout/chapter-card-css.test.ts`).** `subject()` matched a selector only when nothing with a space, `>`, `+` or `~` followed the class, so a rule written as `:is(.ov3-card-value, .ov3-card-caption) { height: 48px }` or `.ov3-card-hero:has(> x) { height: 96px }` escaped all three tests, and the `:has(> .ui-skeleton)` exemption in the third test never ran. It now takes the selector's last compound at parenthesis depth 0 and ignores `:has()` and `:not()` arguments. Checked with the same logic against the old stylesheet (10 px box sizes, 1 positioned caption, 4 fixed heights reported) and the new one (none).
- **A1, spacing literals in two added declarations (`layout/chapter-card.css`).** The report says the added declarations use spacing tokens, but the full and wide `--hero-block` still held `16px`, `12px` and `4px`. They are now `var(--space-4)`, `var(--space-3)` and `var(--space-1)`, like the sheet one. Computed values are unchanged (176px and 112px at the default size).

### Checked and left as it is

- **C9 markup deviation** (`<span className="sr-only">,</span>{' '}`): correct. The title is a flex container, so the whitespace text node renders nothing and the absolutely positioned span is not a flex item; the visible header cannot change.
- **S2 optional `onShowAll` and T9 optional `flights` / `since`:** required by the existing call sites, which pass nothing until q-hero-page lands.
- **`S.sinceSecond`:** «со 2 марта» is the correct form and day 2 is the only date that needs it.
- **Pick toggle double-fire** (the implementer's first open risk): `charts/kuuki-chart.tsx` calls `onPick` once per activation. A mark's Enter stops propagation before the svg handler, and a click fires once.
- **Clock `step()`** (`sections/clock/section.tsx:199-203`): it cannot call `r.pick` with the current key, because the figure button exists only when `cycle` has more than one entry. No change is needed there for the toggle.
- **Escape during a header drag** (the implementer's fourth open risk): a mouse press on the header moves focus out of the card, so the card's handler does not see the key. Left alone; `use-reorder.ts` is unchanged.
- **Escape in the phone sheet:** the Radix dialog claims the key in the capture phase and prevents default, so the card does not clear and the sheet closes, as the spec says.
- **Sections and page tests** (`src/client/overview/sections`, `src/client/overview/page`): run once to check consumers of `ChapterCard` and `useReading`. Only the three `records/section.test.tsx` cases already listed fail (no row named `NRT → DOH`, from the records change in another area).

### Remains (needs a browser or another area)

- A1: pixel parity at the default text size on the sheet, a full card and a wide card in loading, empty and ready; no clipping with the WCAG text-spacing stylesheet and at 125%, 150% and 200% text. The Playwright file `apps/next/tests/overview-adapt.test.ts` is not written yet. `.ov3-card-chart-header { height: 32px }` is to be checked in that run (carried gap).
- A7: a swipe from a section header scrolls the page on a real touch device, and hold-then-drag still reorders (iPad Safari, pen).
- T1: at 48px the rolling hero value with proportional figures; the spec asks to say so if neighbours shift badly.
- T5: 1360 to 1439px containers in two lanes with nothing clipped at 622px of content; flush figure at 1100, 1280 and 1366; `airport-models.test.ts` and `navigation.test.ts` at 1440 now see two lanes.
- T8: the band hugging a short row chart, the masonry re-pack, and the settle on a throttled load.
- T9: with a short ending (no date) on a phone, "N hidden sections ·" and "Show" are separate flex children and could wrap apart; the spec keeps the markup unchanged, so check it at 320px and 390px.
- S6 and S8 with a screen reader: one announcement per pick, none per chapter on a filter change; tooltip first, reading second on Escape.
- S12d: the grip at rest does not crowd the title. C9: the sheet name as read aloud. C5: the 28px name headline and the two-line tile name (needs q-rankings).
- S2, T9 ending, `onClear` on the seven sections: not live until q-hero-page and wave 2 land (requests above).

### New requests

- [docs] `docs/adr/0013-overview-journal-and-maps-client-decisions.md:76`: extend the sentence `Applying "Only ..." removes its own button, which would drop focus to <body>, so focus goes to the picked mark (or the figure button).` to cover the second way the button disappears: `Applying "Only ...", or pressing Escape on it, removes the button, which would drop focus to <body>, so focus goes to the picked mark (or the figure button).`
- [q-routes-records] `sections/routes/section.test.tsx`: when S8 test 5 is written, add one case with focus on the "Only …" button: Escape returns to the headline and the first row (the picked mark) has focus.
- [orchestrator] Playwright, when `overview-adapt.test.ts` is written: for S8, Escape on "Only …" in Routes leaves focus on the first row, not on `<body>`.

### Checks after the review fixes

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/layout src/client/overview/mobile` — 11 files, 45 tests, all passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit` — no errors.
- `pnpm exec oxfmt --check` on `layout/`, `mobile/`, `sections/cookie.css` and `copy.ts` — correct format.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/layout src/client/overview/mobile src/client/overview/copy.ts` — no findings.
- `node scripts/comments.mjs check` — "comments: 100 left in 17 files, none above baseline".
