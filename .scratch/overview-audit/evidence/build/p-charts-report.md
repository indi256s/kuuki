# p-charts report

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Nothing committed or staged. `OV` = `apps/next/src/client/overview`.

Every part on this area's list is implemented and tested. Three things differ from the spec text and need a reader: the dot-ring labels are an explicit opt-in (D7), the axis ticks have a narrow-track rule the spec does not have (D5), and the row tint was built as specified but its flush edge can only be judged in a browser (S12).

Files changed, all under `OV/charts/`: `kuuki-chart.tsx`, `stage-rows.tsx`, `stage-columns.tsx`, `stage-scale.ts`, `stage.css`, `arc-dot-ring.tsx`, `arc-dot-ring.css`, `arc-brush.tsx`, `kuuki-chart.test.tsx`, `stage.test.tsx`, and the new `arc-dot-ring.test.tsx`. (`arc-treemap.tsx` shows as deleted in `git status`; that is p-country's work.)

## Done

### S8 A picked reading has no explicit reset (chart half)

- `kuuki-chart.tsx`, the svg key handler: Escape calls `preventDefault()` when a tooltip is open, then dismisses it. The first Escape closes a hover or focus tooltip and the card's `onClear` (p-layout) skips it; the second, with no tooltip, reaches the card unclaimed and clears the reading.
- `kuuki-chart.tsx`, the key hint for charts with `selected` or `tapPicks`: "Arrow keys move between points. Enter selects the focused point; Enter again returns to the summary." / «Стрелки переключают точки. Enter выбирает точку в фокусе; повторный Enter возвращает к сводке.»
- The chart reports a pick of the already picked mark as before; the toggle itself lives in `useReading.pick` (p-layout).
- Tests in `kuuki-chart.test.tsx`: the first Escape removes a keyboard tooltip and a parent listener sees `defaultPrevented === true`, the second sees `false`; a guard that click and Enter on the picked mark both call `onPick`. The hint sentence is not asserted, as the spec asks.

### S12a Chart bars and the hover tooltip (chart half)

- `stage-rows.tsx`: the full-row rect is now `.stage-hit` with `rx={6}`; the bar group carries `data-kc-tip=""`; `preview` is forwarded to `KuukiChart`; new export `cutName`.
- `stage.css`: `.stage-hit` fills with `--hover-surface` on hover (fine pointers only) and on `:focus-visible` of the row.
- `kuuki-chart.tsx`: new optional prop `preview`. When it returns false for a mark, hover and focus open no tooltip (and close an open unpinned one); pinned tooltips (context menu, Shift+F10, long press) are untouched. The tooltip's left edge now comes from a `[data-kc-tip]` child of the mark when there is one, so every stage-row tooltip opens under the start of its bar; charts without the attribute behave as before.
- `stage-scale.ts`: `StageProps` picks `preview`.
- Tests: `kuuki-chart.test.tsx` — a declining preview keeps hover and focus silent while the context menu still pins; a per-mark preview shows one mark's tooltip and closes it when focus moves to a declined mark; the tooltip opens at the anchor's left (172px) with an anchor and at the mark's left without. `stage.test.tsx` — rows preview by default; with `preview={cutName}` only a cut-off name gets a tooltip (scroll and client widths mocked); a row's tooltip opens at the bar's left edge.

### D5 Continents "Firsts" (primitive only)

- `stage-scale.ts`: `stageSpan` as specified, with the offset also clamped at 0; new `stageTicks` and the type `StageAxisTick`.
- `stage-rows.tsx`: optional `start`, `domain`, `axis`. Bars use `translateX(<offset>px) scaleX(<k>)` (`translateX(0px)` when there is no offset); with `axis` the chart is 20px taller and draws a 1px `.stage-axis` line under the track plus one `.stage-tick` per entry.
- `stage.css`: `.kc-svg .stage .stage-axis { stroke: var(--mark-ghost) }`.
- Tests in `stage.test.tsx`: the four `stageSpan` cases from the spec plus the zero clamp; `stageTicks` at 372px, 48px and 20px of track; rows without the props have no tick, no axis, a 72px svg and `translateX(0px)` on every bar; with them the ticks read `2014` / `2026` at the two track ends, the svg is 92px, a flown bar starts at its year and ends at the track's right end, an unflown row keeps its stub at the left; a lone end tick is end-anchored and a mid-domain tick is centred.

### T4 Records value label touches its bar

- `stage-rows.tsx`: `valueColumn` exactly as specified (48px minimum; digits 10.2px on desktop and 8.9px in the sheet, any other character half a digit). An explicit `valueWidth` still wins.
- Tests in `stage.test.tsx`: at 600px the track ends at least the measured text width plus 8px before the right edge for "11,001" and "111,098" on desktop and "111,098" in the sheet (544 before, now 535 / 525 / 534); "1,516" and "27" keep 544; `valueWidth={104}` gives 488.

### D7 Airline dot ring labels (primitive only)

- `arc-dot-ring.tsx`: `DotRingSegment.code?`; `GEOMETRY` gains `pad` (20 desktop, 0 sheet); `planDotRing` is untouched. Labels and padding are switched on together by a new flag (see Deviations): `dotRingSize(span, labelled)` and `<ArcDotRing labelled>`. With it, on desktop, each marked segment with a `code` gets a `<text class="dot-ring-code">` outside its wedge at radius `radii[0] + dot + 12`, as a direct child of the wedge group, unless the ring has a single wedge or the wedge's arc is shorter than `code.length * 7.2 + 6`.
- `arc-dot-ring.css`: `.dot-ring-code` (12px mono, `--text-muted`) and the picked variant (600, `--text`).
- New `arc-dot-ring.test.tsx`: codes of the wide marked wedges in order with the ring centred at 140,140 and a 280px box; the three one-flight wedges of `[400, 120, 1, 1, 1, 90, 2]` go unlabelled and keep their dots; the sheet has no labels and no padding; a single wedge has no label; without the flag nothing changes (no labels, 240px, centre 120,120) even when segments carry codes.

### T1 Tabular numerals (chart CSS)

- `arc-dot-ring.css`: removed `font-variant-numeric: tabular-nums` from `.dot-ring-value`. `chart-theme.css` and `stage.css` keep theirs, as the spec says.

### C9 Raw machine strings (brush)

- `arc-brush.tsx`: optional `formatValue`, default the ISO day, used for both sliders' `aria-valuetext`.
- Test in `kuuki-chart.test.tsx` (where the brush tests live): with a formatter the sliders read "Feb 29, 2020" and "Mar 1, 2020"; without one, "2020-02-29".

### Coverage check

Searched all seven spec files for every file name in `OV/charts/` and for the chart component names. No change to these files is described under any other finding: T8 and A9 only cite them (A9.4 and A9.6 say "leave"), N6 says to leave `stage-scale.ts` alone, D6 and D10 need nothing here with the decisions taken.

## Deviations from spec

- **D7, opt-in flag.** The spec pads the desktop ring unconditionally (`dotRingSize('full')` = 280, centre at 140). That would grow the existing airline ring by 40px before its owner adds codes, against this area's rule that existing call sites render as before. Built instead: `dotRingSize(span, labelled = false)` and `ArcDotRing`'s `labelled` prop; both must be passed together. With both on, geometry and labels are exactly the spec's. A segment `code` without the flag draws nothing, so a caller who adds only `code` gets a failing label test, not a shifted ring.
- **D7, test location.** The chart-level cases the spec puts in `sections/rankings/airline-ring.test.tsx` (wave 2) are in `charts/arc-dot-ring.test.tsx`. The card-level legend test stays with q-rankings. The optional "plan is unchanged" test was not written (`airline-ring.test.tsx` already pins the plan).
- **D5, tick anchoring on a narrow track.** The spec anchors ticks by position only. In the phone sheet at a 320px viewport the Continents track is about 48px and two four-digit ticks need about 64px, so they would overlap. `stageTicks` keeps the spec's anchoring when the labels clear each other by 6px; otherwise it centres every tick on its position, and if they still collide it drops later ticks. This differs from the D5 Contract sentence "whose ends are labelled with the earliest first year and the current year" only below about 35px of track (a chart narrower than about 260px), where the current-year label is dropped.
- **D5, smaller points.** `stageSpan` clamps the offset at 0 (the spec's formula goes negative when the room is narrower than the 5px floor). Ticks are sorted by `at`. `aria-hidden` and `pointer-events: none` sit on one group around the line and ticks, not on each `<text>`.
- **S12, `StageColumns`.** `preview` is part of the shared `StageProps`, so `StageColumns` forwards it too; otherwise it would accept the prop and ignore it.
- **D7, coordinates.** Label `x` / `y` are rounded to two decimals.
- S8, T4, T1 and C9 have no deviation.

## Exports other areas will consume

| Export | From | Signature | Usage |
| --- | --- | --- | --- |
| `preview` | `KuukiChartProps`, `StageRowsProps`, `StageColumnsProps` | `preview?: (mark: SVGGElement) => boolean` | `<StageRows … preview={cutName} />`: hover and focus show the tooltip only where the function returns true; pinned tooltips are unaffected. |
| `cutName` | `OV/charts/stage-rows.tsx` | `(row: SVGGElement) => boolean` | `preview={cutName}`: true when the row's `.stage-name` is cut by the ellipsis. Always false under jsdom. |
| `data-kc-tip` | attribute read by `KuukiChart` | a child of a mark with `data-kc-tip=""` | `<g data-kc-tip="">…</g>` inside a mark: the tooltip's left edge follows that child. `StageRows` sets it on the bar. |
| `start` | `StageRowsProps` | `start?: (point: ChartPoint<T>) => number` | `start={(point) => point.datum.firstYear! - from}`: value units before the bar begins; ignored for a zero value. |
| `domain` | `StageRowsProps` | `domain?: number` | `domain={year - from + 1}`: scale maximum; default is the largest value. |
| `axis` | `StageRowsProps` | `axis?: readonly StageAxisTick[]` (`{ at: number; text: string }`, `at` in value units) | `axis={[{ at: 0, text: String(from) }, { at: domain, text: String(year) }]}`: adds 20px to the chart height, so size the `LazyChart` as `rows * rowHeight + 20`. |
| `stageSpan` | `OV/charts/stage-scale.ts` | `(start: number, value: number, domain: number, room: number) => { offset: number; width: number }` | Used by `StageRows`; exported for tests. |
| `stageTicks` | `OV/charts/stage-scale.ts` | `(axis: readonly StageAxisTick[], domain: number, room: number) => { x: number; text: string; anchor: 'start' \| 'middle' \| 'end'; from: number; to: number }[]` | Used by `StageRows`; `x` is measured from the track start. |
| `code` | `DotRingSegment` | `code?: string` | `code: row.key` on each top-five airline segment. |
| `labelled` | `ArcDotRingProps` | `labelled?: boolean` | `<ArcDotRing labelled … />`: pads the desktop ring and draws the codes. Pass it together with the next row, or the ring sits off-centre. |
| `dotRingSize` | `OV/charts/arc-dot-ring.tsx` | `(span: DotRingSpan, labelled?: boolean) => number` | `const size = dotRingSize(plan.span, true)`: 280 on desktop, 168 in the sheet; without the flag 240 / 168 as before. |
| `formatValue` | `ArcBrushProps` | `formatValue?: (epoch: number) => string` | `<ArcBrush … formatValue={date} />`: the sliders' value text; default is the ISO day. |
| value column | `StageRows` behaviour | no API | Without `valueWidth` the column fits plain grouped numbers. A caller whose `format` adds letters or a unit must pass `valueWidth`. |
| CSS classes | `stage.css`, `arc-dot-ring.css` | `.stage-hit`, `.stage-axis`, `.stage-tick` (existing), `.dot-ring-code` | Selectors for section tests and Playwright. |

## Requests for other areas

- [q-rankings] `OV/sections/rankings/airline-ring.tsx`: three edits for D7, not one: `size = dotRingSize(plan.span, span === 'full')` (or `true`; the sheet has no padding either way), `code: row.key` on the top-five segments, and `labelled` on `<ArcDotRing>`. Then the legend code span and its CSS as the spec gives them.
- [q-rankings] `OV/sections/rankings/airline-ring.test.tsx`: the four chart-level D7 cases already exist in `OV/charts/arc-dot-ring.test.tsx`; do not duplicate them. If any is added here, the render needs `labelled`. The card-level test in `section.test.tsx` is still to write.
- [q-rankings] `OV/sections/rankings/ranking-bars.tsx` and `ranking-bars.css`: S12 step 6 — sheet span `<StageRows {...props} preview={cutName} />`; full span the `.ov3-ranking-hit` rect with `rx={6}`, the hover and `:focus-visible` tint rules, and the height-based `preview`.
- [q-routes-records] `OV/sections/routes/section.tsx`: `preview={cutName}` on `StageRows` (S12 step 5) and `onClear={r.clear}` on `ChapterCard` (S8 step 4); tests S8.2, S8.5 and "focusing a row renders no tooltip". `OV/sections/records/section.tsx`: `onClear={r.clear}` only; it keeps its preview, with the guard test that focusing a row still shows the flight count.
- [q-crossings-aircraft] `OV/sections/aircraft/section.tsx`: `preview={cutName}`. `OV/sections/crossings/section.tsx`: `preview={firsts ? undefined : cutName}` and the D5 props (`start`, `domain`, `axis`, `rowHeight`, `LazyChart height = rows * rowHeight + 20`, the Firsts `ariaDescription`). Both: `onClear={r.clear}`.
- [q-crossings-aircraft] `OV/sections/timeline/section.tsx`: `formatValue={date}` on `<ArcBrush>` (C9 step 3), and in `timeline/section.test.tsx` the two literals 'Feb 29, 2020' and 'Jan 1, 2020'. Both tests pass unchanged until the prop is passed.
- [q-rhythm-clock] `OV/sections/rhythm/section.tsx`, `OV/sections/clock/section.tsx`: `onClear={r.clear}` (S8 step 4). Nothing else from this area.
- [orchestrator] DESIGN.md, D5 sentence at `:564`: if the narrow-track rule should be in the contract, add "; on a track too narrow for both labels they centre on the track ends". ADR 0013, D7 bullet: record that ring labels are switched on by the caller (`labelled`), not by the span alone.
- [orchestrator] DESIGN.md `:608` (S12): the built behaviour matches the replacement sentence; no change to it.

## Playwright cases the specs ask for

The specs name no Playwright case for the parts in this area; S12a, T4, D5 and D7 are specified as vitest plus manual checks. Three cheap computed-style cases would cover what jsdom cannot, if the browser-test agent wants them:

- S12a, desktop Routes: hovering a row gives `.stage-hit` a computed `fill` that is not transparent and opens no `role="tooltip"`; right-click opens the pinned dialog whose left edge is at or right of the bar's left edge.
- T1 guard, 1440: `.stage-value` and `.kc` stay `tabular-nums`; `.dot-ring-value` (Rankings, after picking an airline) is not.
- T4, 1440, Records: the right edge of the first `.stage-bar` is at least 8px left of the left edge of its row's `.stage-value`.

## Browser checks

- S12a: the row tint is flush with the label on the left and the value on the right. Look at it in Routes and Records, light and dark. If it reads cramped, the spec's fallback is to drop the tint (delete the two `.stage-hit` rules in `stage.css`). Note for that call: the spec rules out a negative inset "because the svg clips at its box", but `.kc-svg` is `overflow: visible`, so an inset tint is possible if no ancestor clips.
- S12a: a tooltip, hover or pinned, opens under the bar and leaves the next row's label readable (Records, Crossings Firsts); a really cut-off name still gets its tooltip once the sections pass `cutName` (the `scrollWidth` test on a span inside `foreignObject`, in Safari too).
- S8: with a mark focused, the first Escape closes the tooltip and the second returns the hero to the headline; in the phone sheet Escape closes the sheet.
- T4: at 1280, 1440 and in the phone sheet, at least 8px between the longest bar and its value in EN "11,001" and RU "11 001"; "27" and "1,516" charts unchanged.
- D5 (after wave 2): the axis in Firsts at desktop, at 390px and at 320px (centred labels there); bars slide on the Flights / Firsts toggle and swap under reduced motion; the stub row stays at the left.
- D7 (after wave 2): codes sit outside the ring at 1280 and 1440, clear of the picked contour; `dominant-baseline: central` centres them in Safari; the picked code turns `--text` and bold; the card grows 40px; the sheet is unchanged.
- T1: the ring's centre percentage is proportional.
- C9 (after wave 2): the timeline sliders announce locale dates.

## Copy for the owner to approve

No owner-approved copy changed. One reworded screen-reader hint, taken from the S8 spec: "Arrow keys move between points. Enter selects the focused point; Enter again returns to the summary." / «Стрелки переключают точки. Enter выбирает точку в фокусе; повторный Enter возвращает к сводке.»

## Checks run

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/charts` | 7 files, 54 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/charts src/client/overview/sections/rankings src/client/overview/sections/timeline src/client/overview/sections/routes src/client/overview/sections/crossings src/client/overview/sections/aircraft src/client/overview/sections/clock src/client/overview/sections/rhythm` | 24 files, 111 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview` (once, to see cross-area effects) | 495 of 502 passed; the 7 failures are outside this area (below) |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors on the last run; an earlier run showed errors only in `globe/` and `maps/mapcn.test.tsx` (p-globe, mid-edit) |
| `pnpm exec oxfmt --check apps/next/src/client/overview/charts` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/charts` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |

The seven failures in the whole-Overview run, none touching chart code: `store/overview-context.test.tsx` (1) and `sections/records/section.test.tsx` (3), both listed in the f0 report; `globe/maplibre-globe.test.tsx` (2, p-globe); `missing-aircraft.test.tsx` (1: the button it looks for by /identify aircraft/ now reads "Review aircraft", someone else's copy change).

Not run against the old code: no stash or checkout is allowed, so "fails on old code" was reasoned test by test, not executed. Guards that pass on old code by design: short values keep 48px, the picked mark still reports a pick, the sheet / single-wedge / no-flag ring cases.

## Open risks

- The D7 flag is two coordinated switches. `labelled` on the ring without `dotRingSize(span, true)` puts the ring 20px off-centre and no unit test would notice; the request above gives both lines.
- The row tint's flush edges are unverified visually (see Browser checks).
- Every stage-row tooltip moved from the row's left edge to the bar's left edge, in all five consumers, without an opt-in; that is the spec's intent. With D5 a late first year puts the tooltip near the right end of the track, where the existing clamp keeps it on screen.
- T4 narrows the bar track for any chart whose longest value is five digits or more (Records by 9px on desktop for "14,535"). Callers that format values with letters and pass no `valueWidth` would be under-measured; none exists today.
- The tick width estimate (7.2px per character) assumes the 12px mono face; a wider fallback font could let two ticks touch on a very narrow track.
- Until wave 2 opts in, `preview`, the timeline props, the ring labels and `formatValue` change nothing on the page.

## Review

Independent pass over the diff of `OV/charts/**` against S8, S12a, D5, T4, D7, T1 and C9, with every spec file searched again for the chart file and component names. No code was changed: nothing in this area's files needed a fix. What is left needs a browser.

### Checked and found correct

- **S8.** The Escape branch and both hint sentences match the spec text. p-layout's half is in the worktree (`use-reading.ts` `pick` / `clear`, `chapter-card.tsx` `onClear` with the `defaultPrevented` and `contains` checks) and matches what the chart assumes. A mark's Enter, Space and click each report one pick: the mark handlers stop propagation, so the svg handler cannot report a second one, which matters now that a second pick toggles.
- **S12a.** `show` has the spec's guard and anchor. The tint rules override the rect's `fill="transparent"` attribute (author CSS beats a presentation attribute) while the contour rules in `chart-theme.css` still skip the rect by that attribute. `--hover-surface` exists in both themes.
- **D5.** `stageSpan` reproduces the spec's four cases; the bar path, `translateX(0px)` default, 20px axis band, line and tick positions are as specified. The narrow-track rule was traced at 372, 64, 60, 48, 20 and 0px of track: ticks never overlap, the lone right-end tick stays end-anchored, and a centred end tick stays inside the svg because the value column plus gap is at least 52px.
- **T4.** `valueColumn` is the spec's code. 57 / 67 / 58px columns for the three tested values; "1,516", "27" and "—" keep 48px; an explicit `valueWidth` wins. Aircraft makers (104) and Crossings (44) pass their own width and do not move.
- **D7.** `planDotRing` and `DotMark` are untouched. Label rule traced for `[92, 38, 21, 11, 7, 11, 4]` (arcs 368 to 28px against the 20.4px minimum) and `[400, 120, 1, 1, 1, 90, 2]` (1.2px arcs for the one-flight wedges). The opt-in flag is the right reading of "existing call sites render exactly as before"; forgetting `labelled` fails the wave-2 legend test loudly, which is the safer failure of the two.
- **T1, C9.** One declaration removed; the `font` shorthand in the same rule leaves the figure proportional. `formatValue` defaults to the ISO day.
- **Tests.** Each new regression test was read against `git show HEAD:<path>` and fails there (no `preventDefault`, no `preview`, no anchor, 544px track end, no `translateX`, no labels, ISO value text). The guards that pass on old code are the ones the report already names.
- **Consumers.** `StageProps` (also `ranking-bars.tsx`), `dotRingSize`, `ArcDotRing`, `ArcBrush` and `KuukiChartProps` changed only by optional additions. No file under `apps/next/src` or `apps/next/tests` asserts the old `scaleX(...)` transform, the old hint sentence or a stage-row tooltip position.
- **Standards.** No comments, no new tokens, no leftover import or rule. EN and RU for the one changed sentence, taken verbatim from the spec.

### Remains (browser only)

- **Row tint, flush edges** (`stage.css:29-36`). The spec makes the tint conditional on a look at Routes and Records in both themes; if it reads cramped, delete the two `.stage-hit` rules. For that call: on desktop nothing above the svg clips horizontally, but in the phone sheet `.ov3-sheet-slide` has `overflow-x: clip`, so an outset tint is only safe inside the slide's padding.
- **Zero stub under the focus tint** (`stage.css:34-36`, `:61-64`). `--zero` resolves to `--surface-inset`, which has the same value as `--hover-surface` in both themes (`#f2f2f2`, `#232323`). A keyboard-focused zero row (an unflown continent) therefore shows no stub while it is tinted; the "—" value and the muted label stay. Pointer hover is not affected: the existing hover contour strokes the stub. Left as built because any fix adds a visual rule the spec does not have, and it goes away if the tint is dropped. Decide it together with the item above.
- **`cutName` in real layout.** jsdom cannot measure; check that a name ending in "…" gets its tooltip and a name that fits does not, in Chrome and Safari, once wave 2 passes `preview={cutName}`.
- **After wave 2:** the Firsts axis at 390 and 320px, the ring codes at 1280 and 1440 (Safari `dominant-baseline`), the timeline sliders' value text.

### Requests

No new request. The requests above stand as written; the first q-rankings one (three edits for D7, both `labelled` and `dotRingSize(plan.span, true)`) is the one that must not be shortened.

### Checks run in review

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/charts` | 7 files, 54 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/charts src/client/overview/sections src/client/overview/chart-ssr.test.tsx` | only `sections/records/section.test.tsx` fails (3 tests looking for "NRT → DOH" where the merged route now reads "DOH → NRT": f0's records change, owned by q-routes-records) |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors |
| `pnpm exec oxfmt --check apps/next/src/client/overview/charts` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/charts` | no findings |
| `node scripts/comments.mjs check` | none above baseline |
