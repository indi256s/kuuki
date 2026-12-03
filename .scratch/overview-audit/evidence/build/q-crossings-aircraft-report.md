# q-crossings-aircraft report

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` (branch `worktree-overview-audit-fixes`, nothing committed).
`OV` = `apps/next/src/client/overview`.

Every finding on the list is implemented and tested. Nothing was skipped. `OV/copy.ts` was not edited (the one shared key needed, `S.clearFilters`, already exists).

## Done

### N4 — Makers shares state their base (done)

- `OV/sections/aircraft/model.ts`: new `makerBase(locale, rows, total, scoped)`. Returns null when the Unknown row is absent or 0; otherwise "Share of all 69 flights, 5 with an unknown maker" / «Доля от всех 69 перелётов, из них 5 с неизвестным производителем», with " in this selection" / « в выборке» after the count when a filter is on. Count through `formatCount(locale, total, forms.flightsOf)`.
- `OV/sections/aircraft/tile.tsx`: the `CoverageNote` ("Based on N of M flights with an aircraft") is replaced by `<p className="ov3-sample">` carrying `makerBase`; no line when every maker is known.
- `OV/sections/aircraft/section.tsx`: Details `coverage` is `makerBase` in Makers and the existing "Based on {n} of {m} flights with an aircraft" sentence in Fleet.
- Tests in `OV/sections/aircraft/section.test.tsx`: the four spec tests (tile EN, section Makers then Fleet with Details opened, tile with every flight typed, tile RU) plus a scoped tile test in EN and RU.

### N5 — Aircraft share captions name the filtered base (done, Aircraft part)

- `OV/sections/aircraft/section.tsx`: `scoped = !!scope && !isEmptyFilter(scope.filter)`.
  - Unknown reading: "8% of all flights in this selection have an unknown maker" / «8% всех перелётов в выборке с неизвестным производителем».
  - Headline when only one maker is known: "N% of all flights in this selection" / «N% всех перелётов в выборке».
  - Makers chart title under a filter: "All flights in this selection by maker" / «Все перелёты в выборке по производителям» (unfiltered wording unchanged; Fleet title unchanged).
- Test: 'a share caption and the Makers chart title name the filtered base' (unfiltered 7%, `{ period: { years: [2025] } }` 8%, RU).

### C1 — auditor language (done, Continents part)

- `OV/sections/crossings/section.tsx`: counter label 'Hourly UTC offsets at your airports' → 'Time zones at your airports' / «Часовых поясов в ваших аэропортах». Value "N of 24" / «N из 24» unchanged.
- Tests: `crossings/section.test.tsx` 'names the time-zone counter in plain words…' (present, and no "UTC offsets" text); `crossings/geometry-display.test.tsx` asserts the EN and RU label with its "N of 24" value.

### C3 — one name for clearing filters (done, my two files)

- `crossings/section.tsx` and `aircraft/section.tsx` empty-state buttons render `t(S.clearFilters, locale)` ("Clear filters" / «Сбросить фильтры»).
- Tests: both `section.test.tsx` files query the button as 'Clear filters'.
- Noted in the spec and left unchanged: «Сбросить период» on the timeline's 'Clear range'.

### C4 — Details headings name their contents (done, my two files)

- Continents: 'Lines you crossed' → 'Time zones, equator, Arctic Circle' / «Пояса, экватор, полярный круг».
- Aircraft: 'Makers and fleet' → 'Distance, time and all types' / «Расстояние, время и все типы».
- Tests: `aircraft/section.test.tsx` 'names the Details by what opens' (EN closed button, RU name); the crossings tests open Details by the new name.

### C9 — slider value text (done, timeline part)

- `OV/sections/timeline/section.tsx`: `formatValue={date}` on `<ArcBrush>`.
- `OV/sections/timeline/section.test.tsx`: the two literals are 'Feb 29, 2020' and 'Jan 1, 2020'; `const day = '2020-02-29'` kept.

### S8 — Escape returns the card to its headline (done, step 4)

- `onClear={r.clear}` on the `ChapterCard` in `crossings/section.tsx` and `aircraft/section.tsx`. Timeline has no reading.
- Tests: one per chapter, 'picking the picked … again, or Escape inside the card, returns to the headline'.

### S12 — no tooltip that repeats the row (done, my two files)

- `aircraft/section.tsx`: `preview={cutName}` on `StageRows` (Fleet and the sheet's Makers rows).
- `crossings/section.tsx`: `preview={firsts ? undefined : cutName}`.
- Tests: Aircraft Fleet row focus opens no tooltip and the context menu still opens the pinned dialog; Continents opens none in Flights and one in Firsts.

### D5 — Firsts is a labelled year timeline (done)

- `crossings/section.tsx`: `held` takes `{ flights, firstYear }`; `from` = earliest first year among flown, dated continents; `domain`; `timeline = firsts && from !== null`. `StageRows` gets `start`, `domain`, `axis` (two ticks, or one when the earliest first year is the current year), `rowHeight` by the spec's rule, and the Firsts `ariaDescription` in EN and RU. `LazyChart` height is `rows * rowHeight + 20` in Firsts and `rows * 24` in Flights, as before.
- Tests: 'Firsts draws a labelled year axis and starts each bar at its first year' (ticks `['2014', <this year>]`, description, bar offsets, no ticks in Flights), 'one first year gives one tick', 'Firsts without a dated first year keeps the stubs and draws no axis'.

### D6 — waffle note names the unit (done, copy only)

- `aircraft/section.tsx`: "1 cell ≈ 1% of flights · exact counts in legend" / «1 ячейка ≈ 1% перелётов · точные числа в легенде».
- Test: the chart description and the visible note read it in EN and RU.

### D10 merge 4 — one column radius (done, my file)

- `OV/sections/crossings/bars.tsx`: the four `rx={3}` (two ghost outlines, two bars) are `rx={RADIUS}` with `RADIUS = 2`. No test, as the spec says.
- Merge 2 was not done, per the standing ruling.

### D11 — most-flown type in the Makers caption; neutral unlit door (done)

- `OV/iso/hangars.ts`: unlit door fill `'glass'` → `'side'`.
- `aircraft/section.tsx`: at rest in Makers the caption leads with "Most-flown type: A320 ×27" / «Самый частый тип: A320 ×27», joined to the existing text with " · ". Not shown after a pick, in Fleet, for the Unknown reading, or when there is no top type.
- Tests: `aircraft/section.test.tsx` 'the Makers headline names the most-flown type, and a pick drops it' (EN, RU) and 'no top type, no prefix'; `OV/iso/figures.test.ts` 'paints a door in the accent only on the lit shed, and never as glass' (the optional test).

### T3 — the crossing route stays in one piece (done)

- `crossings/section.tsx`: `noBreak(`${origin} → ${destination}`)` in the "last AAA → BBB" label.
- Test: the Equator label equals the string with U+00A0 around the arrow (written as an escape, not a literal).

### Coverage check

All seven spec files were searched for every owned path. Beyond the findings above, the only work they describe for my files is the O1 test preparation (`optimize.md:57-58`): both named tests now open Details before reading its content. See Requests, [perf]. N1 decision 2, S4, T4, T8 and A9 only cite my files; no change is asked.

## Deviations from spec

- D5: `domain` is `Math.max(1, year - from + 1)` and the single-tick guard is `from >= year` (spec: `year - from + 1`, `from === year`). Same result for any first year up to the current year; a first year later than the device's year no longer yields a zero or negative domain.
- D5: the Firsts `ariaDescription` is set only when a timeline is drawn (some continent has a dated first year). With no dated year the chart has stubs only and no axis, so the sentence would describe bars that are not there.
- D11: the type and its count are joined with a no-break space (`noBreak('A320 ×27')`), so the count cannot wrap away from its type. Visible text is the spec's.
- D10 merge 4: a named constant `RADIUS = 2` in `bars.tsx` instead of four literals.
- Tests beyond the specs: S8 and S12 wiring tests in both chapters, the T3 and RU time-zone label tests, the undated-axis case, the scoped tile test, and RU for N5 and C4.
- O1 preparation: tests open Details by the new C4 names, not the old names `optimize.md:57-58` quotes.

## Exports other areas will consume

- `OV/sections/aircraft/model.ts`: `export function makerBase(locale: Locale, rows: readonly MakerRow[], total: number, scoped: boolean): string | null`. Used only inside the Aircraft chapter today.

## Requests

- [perf] O1 (`optimize.md:57-58`): do not add the clicks on 'Makers and fleet' or 'Lines you crossed'. Those names no longer exist, and `aircraft/section.test.tsx` ('shows time in the air…', plus the new Details tests) and `crossings/geometry-display.test.tsx` (both tests) already open Details by the new names: 'Distance, time and all types' / «Расстояние, время и все типы» and 'Time zones, equator, Arctic Circle' / «Пояса, экватор, полярный круг». A second click would close them.
- [contract] `DESIGN.md:567` (N4): replace 'A dense Makers / Fleet control (default Makers) with a "Based on N of M flights with an aircraft" line.' with the sentence at `numbers.md:451`.
- [contract] `DESIGN.md:567` (D11): add the "At rest the Makers caption leads with the most-flown type…" sentence (`distill.md:971`); `DESIGN.md:234`: add the "keeps its unlit counterpart neutral" sentence (`distill.md:970`).
- [contract] `DESIGN.md:567` and `:604` (C4): `Details "Makers and fleet":` → `Details "Distance, time and all types":`; "Lines you crossed" → ("Time zones, equator, Arctic Circle").
- [contract] `DESIGN.md:564` (C1, C4): the replacement sentence at `copy.md:99`. (D5): add the "Firsts is a year timeline…" sentence (`distill.md:430`).
- [contract] `DESIGN.md:588` (C3): "usually Clear filter" → "usually Clear filters".
- [contract] `DESIGN.md:561` and ADR 0013 (N5): the "A share names its base…" sentence and the ADR bullet (`numbers.md:546-548`); Aircraft Makers follows the same rule and adds the scoped chart title.
- [contract] `DESIGN.md:608` (S12): the replacement clause at `state.md:816`; Continents Flights and Aircraft rows now preview only when the name is cut, Continents Firsts always.
- [contract] `DESIGN.md:178` documents dark `--iso-glass` as `#262423` while `styles.css` has `#4f3e3a` (side note in `distill.md:945`; not part of D11, not changed).
- [integrator] `OV/sections/clock/section.test.tsx:102` still queries 'Clear filter'; it belongs to the Clock area (C3).

No [playwright] request: no suite under `apps/next/tests` uses a string or selector changed here (searched for the old headings, "UTC offsets", the old note, 'Clear filter', `.ov3-sample`, `.ov3-card-coverage`, `.stage-tick`, `aria-valuetext`).

## Playwright cases the specs ask for

None for these findings. The specs' Playwright cases (polish T1, T2, T5, T7, T8; state S1, S4, S7 and the grip) belong to other areas.

## Browser checks

- D5, Continents → Firsts at desktop, 390 and 320: the axis line sits under the rows, the left tick reads the earliest first year and the right tick the current year, each bar starts at its printed year, nothing is clipped in the 206px (desktop) or 176px (sheet) band. Toggle Flights ↔ Firsts: bars animate; with reduced motion they swap. With six flown continents plus the "No flights" note, rows are 27px in Firsts against 30px in Flights (the spec's stated price).
- D5 with a picked unflown continent in Firsts: a stub row at the left reading "—".
- D10: "Clock shift by year" bars and their ghost outlines share a 2px corner.
- D11: with any maker picked, only its door is coloured; every other door is neutral grey in light and dark and under each accent (Shu, Ai, Matcha, Asagi, Sakura).
- D11: "Most-flown type: A320 ×27 · Boeing 30%, …" on desktop (wraps as normal text) and in the phone sheet in EN and RU; "A320 ×27" never splits.
- N5: RU phone sheet at 360px under a filter: the Makers title «Все перелёты в выборке по производителям» beside the Makers / Fleet control. Aircraft's title wraps (`aircraft.css:20-22`, `white-space: normal`), so it should take a second line and not be cut; confirm the control does not get pushed out of place.
- N4: the tile line "Share of all 69 flights, 5 with an unknown maker" and its RU form at 390 and 320: wraps inside the tile's text column.
- C4 at 320px in RU: «Пояса, экватор, полярный круг» may take two lines (the spec accepts this); «Расстояние, время и все типы» fits one.
- S12: hovering or focusing a Continents row in Flights, or an Aircraft Fleet row, shows no tooltip unless the name is cut; a Firsts row shows "Asia, 2014".
- S8: pick a row, press Escape with focus inside the card: the hero returns to the headline and "Only …" disappears; Escape with an open tooltip closes the tooltip first.
- C9: with a screen reader, the range sliders announce "Feb 29, 2020" style dates (RU: the locale's medium date).
- T3: the Equator and Arctic labels in Details at 320px: "DOH → AKL" stays on one line.

## Copy for the owner to approve

| Where | EN | RU |
| --- | --- | --- |
| Continents Details heading | Time zones, equator, Arctic Circle | Пояса, экватор, полярный круг |
| Continents counter label | Time zones at your airports | Часовых поясов в ваших аэропортах |
| Continents Firsts description (assistive) | Each bar runs from the first year on that continent to 2026. | Каждая полоса идёт от года первого перелёта на континент до 2026 года. |
| Aircraft Details heading | Distance, time and all types | Расстояние, время и все типы |
| Aircraft tile and Makers Details | Share of all 69 flights, 5 with an unknown maker | Доля от всех 69 перелётов, из них 5 с неизвестным производителем |
| Same, filtered | Share of all 12 flights in this selection, 1 with an unknown maker | Доля от всех 12 перелётов в выборке, из них 1 с неизвестным производителем |
| Unknown reading, filtered | 8% of all flights in this selection have an unknown maker | 8% всех перелётов в выборке с неизвестным производителем |
| Headline with one known maker, filtered | 92% of all flights in this selection | 92% всех перелётов в выборке |
| Makers chart title, filtered | All flights in this selection by maker | Все перелёты в выборке по производителям |
| Makers caption prefix | Most-flown type: A320 ×27 | Самый частый тип: A320 ×27 |
| Waffle note | 1 cell ≈ 1% of flights · exact counts in legend | 1 ячейка ≈ 1% перелётов · точные числа в легенде |
| Empty-state button | Clear filters | Сбросить фильтры |

All strings are the specs' wording.

## Checks run

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/sections/crossings src/client/overview/sections/aircraft src/client/overview/sections/timeline src/client/overview/sections/fleet src/client/overview/sections/manufacturers src/client/overview/iso` — 7 files, 51 tests passed.
- Same paths plus `src/client/overview/charts src/client/overview/layout src/client/overview/page src/client/overview/mobile`, after formatting — 27 files, 162 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit` — no errors, in my files or any other.
- `pnpm exec oxfmt <the 12 changed files>` — finished; tests re-run afterwards.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings <the 12 changed files>` — no output, no warnings.
- `node scripts/comments.mjs check` — "100 left in 17 files, none above baseline".

Files changed (12): `OV/sections/crossings/{section.tsx,bars.tsx,section.test.tsx,geometry-display.test.tsx}`, `OV/sections/aircraft/{model.ts,tile.tsx,section.tsx,section.test.tsx}`, `OV/iso/{hangars.ts,figures.test.ts}`, `OV/sections/timeline/{section.tsx,section.test.tsx}`.

## Open risks

- Nothing here was seen in a browser. D5 geometry (axis, tick anchoring, row heights), the door colour and every wrap case above are verified only by unit tests and by reading the frozen chart code.
- The Firsts tests compare against `new Date().getFullYear()` read in the test file; a run that straddles New Year's midnight could disagree with the component's own reading.
- The scoped Makers title is longer; if the RU sheet check shows the toggle displaced, the spec's fallback is to keep the rename on desktop only (`span === 'full'`).
- `aircraft/section.test.tsx` lines 104 and 106 hold two literal no-break spaces in duration strings. They predate this work and were left as they are.

## Review

Independent review of the 12 changed files against N4, N5, C1, C3, C4, C9, S8, S12, D5, D6, D10 (merge 4), D11, T3 and the six wave-1 requests. No partial earlier Review section or stray edit was found; every hunk in the diff belongs to a listed finding.

### Checked and holding

- Wave-1 requests 1–6: all present (`noBreak` pair, `onClear={r.clear}` in both cards, `preview` as given, the D5 props with `LazyChart` sized `rows * rowHeight + 20`, `formatValue={date}` with the two test literals, `t(S.clearFilters, locale)` in both empty states).
- N4: `makerBase` returns null without an Unknown row; the count uses `forms.flightsOf` (RU genitive after «от всех»); tile and Makers Details carry it, Fleet keeps "Based on …". Spec tests 1–4 present, plus a scoped tile test.
- N5: scoped variants of the Unknown caption, the single-maker headline and the Makers chart title; `isEmptyFilter` ignores `scope`, so the All / Flights segment does not change the wording.
- D5: `from`, `domain`, `timeline`, row height rule and `ariaDescription` match the spec; Flights passes none of the new props and keeps `visible.length * 24`. The `from >= year` and `Math.max(1, …)` deviations are safe supersets.
- D11: prefix only in the Makers headline branch (after the Unknown branch, so not for Unknown); door paint `'side'` maps to `var(--iso-side)`.
- S8, S12, C1, C3, C4, C9, T3, D6, D10 merge 4: as specified; each new test would fail against `HEAD`.
- No stale strings left in `apps/next/src` or `apps/next/tests` ("Clear filter" in these chapters, "UTC offsets", "Lines you crossed", "Makers and fleet", "100 cells"). `CoverageNote` remains exported from the frozen `rankings/display.tsx` and is still used by Crossings and the Clock tile, so nothing is dead.
- No literal U+00A0 added (the two in `aircraft/section.test.tsx` are in `HEAD`).

### Fixed

Nothing; no defect found in code or tests.

### Remaining (browser only)

- D5 geometry at desktop, 390 and 320: axis under the rows, tick anchoring, 27px rows with the "No flights" note, bar animation on toggle and the reduced-motion swap.
- N5 decision 2: the RU Makers title «Все перелёты в выборке по производителям» in the phone sheet at 360px beside the Makers / Fleet control; if «в выборке» is cut, the spec's fallback is to rename on `span === 'full'` only.
- D11: unlit doors neutral in light and dark under every accent.
- S12: cut-name preview in Flights and Aircraft rows (jsdom reports 0 widths).

### New requests

None beyond the implementer's.

### Checks run

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/sections/crossings src/client/overview/sections/aircraft src/client/overview/sections/timeline src/client/overview/sections/fleet src/client/overview/sections/manufacturers src/client/overview/iso`: 7 files, 51 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: no errors.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings` on the area: clean.
- `pnpm exec oxfmt --check` on the 12 files: formatted.
- `node scripts/comments.mjs check`: none above baseline.
