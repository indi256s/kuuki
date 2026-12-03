# q-rhythm-clock report (Rhythm and Clock chapters)

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. Nothing committed. All paths below are relative to `apps/next/src/client/overview/sections/` unless a full path is given.

Files changed (12): `rhythm/helpers.ts`, `rhythm/helpers.test.ts`, `rhythm/grids.tsx`, `rhythm/rhythm.css`, `rhythm/section.tsx`, `rhythm/section.test.tsx`, `rhythm/tile.tsx`, `clock/departure.ts`, `clock/section.tsx`, `clock/section.test.tsx`, `clock/tile.tsx`, `clock/tile.test.tsx` (new). The shared `apps/next/src/client/overview/copy.ts` was not edited: no finding needed a new key (`S.clearFilters` already exists).

## Done

- **D4 (done)** — `rhythm/grids.tsx`: the "Rhythm metric" segmented control and its import are gone. The metric is a labelled native select "Scale" / «Шкала» inside `.ov3-rhythm-key`, before the heat key, with options "Flights per month" / «Перелётов в месяц», "Distance per month, km" / «Расстояние за месяц, км», "Hours per month" / «Часов в месяц». The "Show all years" button now sits directly after the grid and before the legend block. `rhythm/rhythm.css`: `.ov3-rhythm-metric` shares the three `.ov3-activity-year` rules. `rhythm/section.tsx` keeps `metric` state and both `YearByMonth` mounts. Test: "History has one segmented control, and the scale select in the legend switches the heat metric" (one radiogroup named "Rhythm view", no "Rhythm metric", select switches to hours, mark names end in " h", RU names of the select and its options).
- **T2 (superseded by D4)** — the control the rule targeted no longer exists, so `.ov3-rhythm-group > .ui-segmented { justify-self: start }` was not added (the spec says the rule is dead in that case).
- **D2 (done)** — `rhythm/helpers.ts`: new pure helper `monthlyLevels`. `rhythm/grids.tsx`: a known-zero cell prints no numeral (`bucket !== 0 && …`); the legend is `0` plus up to four entries in the metric's unit (flights: `1`, `2`, `1–2`, …; km: `≤N`; hours: `≤N.N`), an entry whose label repeats the previous one is dropped, "No data" entry unchanged; `baseText` and `monthlyBase` (the "Share of your record month: N" sentence) are deleted; the scale name is the option label of the D4 select. Tests: two helper tests (ranges for max 9, 3, 1, 0; every range lands in its own `heatBucket`; km upper bounds; non-finite and zero max), and in `section.test.tsx` the zero cell has no `<text>`, a non-zero cell prints its numeral, no `≤N%` text, Scale select shows "Flights per month" / «Перелётов в месяц», the aria-label and table still say 0.
- **D8 (done)** — `clock/departure.ts`: exports `departureForms`; `time` prefers the busiest hour. `clock/section.tsx`: synthetic key `'busiest'` is the headline, the button cycle is busiest, earliest, latest; `mirrored = !!data && data.withArrivalTime > 0`; without arrival times the title is "Departures by hour · local time" / «Вылеты по часам · по местному времени», readings name departures only, the table has no Arrivals column, the chart is single-sided (`below` and `formatBelow` not passed), and the coverage line's second part is "No arrival times recorded" / «Время прилёта не указано». `clock/tile.tsx`: value is the busiest hour, one label "Busiest hour" / «Самый частый час», detail "N departures" with the RU plural; the earliest branch, route and date are removed; the coverage note stays. Tests: 11 in `clock/section.test.tsx` (headline, cycle, "Only 06:00" on the busiest column but not on the headline, departures-only chart, mirrored chart, RU strings), 2 in the new `clock/tile.test.tsx`.
- **N3 (done; step 8 superseded by D2, see Deviations)** — `rhythm/section.tsx` steps 1–7: `pool` (every scoped month up to today in History), `record`, `busiest` (latest of a tie), `peers`, `tie`, captions per the spec's table, History chart caption "Year by month · {first}–{last}", stamper marks mapped from `pool`, `format` on `StageColumns`. `rhythm/tile.tsx` step 9: "Busiest month · all years" / «Самый активный месяц · все годы» when the scope has more than one year. Tests 1–10 of the spec are covered: record month outside the years shown and "Show all years" (tests 1, 2), two-way and many-way ties, EN and RU (3, 4, 9), filter (5, legend assertion replaced), metric (6, through the Scale select), tile with several years and one year (7, 8), thousands grouping in Years (10). The updated assertion "Busiest month · all years · longest gap 11 months" passes.
- **N5 (done, Rhythm part)** — the three share captions in `rhythm/section.tsx` use `shareBase(locale, scoped)`. Test: "names the filtered base of a share, and keeps 'of your flights' without a filter".
- **N6 (done, Rhythm and Clock parts)** — `rhythm/section.tsx`: `format={(point) => number(locale, point.datum.flights)}`; `clock/section.tsx`: `format` and `formatBelow` use `number(locale, …)` instead of `String(…)`. Tests: "1,200" inside the Years chart; "1,200" inside the Clock chart.
- **C3 (done, both sections)** — both empty-state buttons read `t(S.clearFilters, locale)` ("Clear filters" / «Сбросить фильтры»). The two empty-state tests query that name.
- **C4 (done)** — Rhythm Details heading is "Peaks, gaps and daily activity" / «Пики, перерывы и активность по дням». Clock's "Time of day" is unchanged, as the spec says.
- **C7 (done, Rhythm part)** — `rhythm/tile.tsx` value and the Rhythm Details column value use `monthTitle` (capitalised in Russian). Test: "writes the busiest month as a title in the Russian Details column"; the tile test checks the value too.
- **S8 (done, both sections)** — `onClear={r.clear}` beside `rollValue` on both `ChapterCard`s. Tests: Rhythm, Escape on a picked month returns to September 2019; Clock, picking the picked hour again and Escape on the figure button both return to the busiest hour.
- **S12 (done, part c)** — "Show all years, …" is the shared `<Button dense variant="secondary" className="ov3-rhythm-more">`; the CSS rule is reduced to `justify-self: start` and its focus rule is deleted. Test: "offers the older years through the shared button, which toggles both ways" (`type="button"`, `data-variant="secondary"`, both labels).
- **T3 (done in `clock/section.tsx`; superseded in `clock/tile.tsx`)** — the caption pair is `noBreak(...)`; the test reads the caption's `textContent` for the two no-break spaces (written as the four-digit escape). The tile no longer prints a route (D8), so there is nothing to wrap there.
- **Coverage check** — all seven spec files were searched for my owned files. Nothing beyond the list above applies (S4 names `rhythm/grids.tsx:117` only in an inventory of dense controls, and that control is removed by D4).

## Deviations from spec

1. **N3 step 8 is not built.** It rewords the legend sentence "Share of your record month" under a filter. D2 deletes that sentence, and removal wins. Consequences: the N3 Contract sentence "under a filter the legend names its whole-journal base" and the N3 Acceptance line "Under any filter … the legend says 'whole-journal'" are not met; N3 test 5's legend assertion is replaced by "under the TK filter the legend still shows the whole-journal top value 4 and no 'record month' text"; N3's note that `section.test.tsx:104` stays unchanged is void (D2 replaces that assertion).
2. **N3 test 6** switches the metric through the Scale select (D4), not a radio.
3. **D4 says "No new declarations".** Three were added on `.ov3-rhythm-metric` so the label and the select fit a 272px sheet at 320px in Russian: `flex-wrap: wrap`, `row-gap: var(--space-1)` and `max-inline-size: 100%` on the select. Existing tokens only.
4. **D2 helper signature.** `monthlyLevels` has an explicit exported return type `MonthlyLevel[]`, and its guard is `!Number.isFinite(max) || max <= 0` (the spec's `!(max > 0)` lets `Infinity` through).
5. **T2**: no CSS rule added (superseded by D4).
6. **T3 in `clock/tile.tsx`**: not applied (the pair is removed by D8).
7. **Rhythm Details column label.** The spec leaves it as a constant "Busiest month · all years". It now follows the same rule as the tile and the Seasonality caption: "all years" only when the scope spans more than one year.
8. **D8 while loading.** `mirrored` is false until data arrives, so the chart name during loading is "Departures by hour · local time" and may become the mirrored title once arrival times are present.
9. **"Fails on old code"** for the new assertions was established by reading (each depends on a string or DOM node that did not exist), not by running the tests against the old files; I did not swap files in the shared checkout.

## Exports other areas will consume

- `rhythm/helpers.ts`: `export type MonthlyLevel = { level: 1 | 2 | 3 | 4; from: number; to: number } | { level: 1 | 2 | 3 | 4; upTo: number }` and `export function monthlyLevels(metric: 'flights' | 'distanceKm' | 'durationMinutes', max: number): MonthlyLevel[]`.
- `clock/departure.ts`: `export const departureForms: CountForms`; `departures(scope).time` now returns the busiest hour (`HH:00`) when there is one, else the earliest departure, else `null`. No consumer exists outside `clock/`.
- Unchanged signatures: `YearByMonth` (`metric`, `setMetric`, `showAll`, `setShowAll`, `reading?`), `DailyActivity`, both `Section`s, both `Tile`s.
- DOM and CSS that other suites might select: the radiogroup "Rhythm metric" / «Показатель ритма» is gone; new `label.ov3-rhythm-metric > select` (accessible name "Scale" / «Шкала») inside `.ov3-rhythm-key`; `.ov3-rhythm-more` is now a shared `Button` (`data-variant="secondary"`); the `<p class="ov3-chart-caption">` inside `.ov3-rhythm-key` is gone.

## Requests

- [contract] `DESIGN.md:71` — replace the Monthly grid row with the D2 wording: "0, then up to four ranges in the metric's own unit (flights: whole-number ranges such as 1–2, 3–4, 5–6, 7–9; km and hours: upper bounds, ≤N) | Quarters of the whole-journal busiest month for the selected metric; the scale name beside the legend gives the metric and unit; a quarter that no whole number of flights can fall into is left out".
- [contract] `DESIGN.md:74` — after "Numerals in cells use `--heat-N-text` at 4.5:1." add: "On the monthly grid a known zero prints no numeral: the quiet fill is the zero, and the cell's accessible name and the table row still say 0."
- [contract] `DESIGN.md:565` — (a) D4: "Year by month" becomes "(year/month heat grid; a Scale select in its legend switches flights, distance and hours, and the legend is in that unit, scaled to the whole-journal busiest month)"; (b) N3: replace the Calendar / Over time sentences with "Calendar: twelve month columns summed over every year; the reading starts at the busiest month, labelled "all years" (as on the phone tile and in Details) whenever the scope spans more than one year. Over time: one column per year, starting at the busiest year (the latest of a tie). A tied headline names the other month or year, or counts them when there are several."
- [contract] `DESIGN.md:582` — combine D4 and N3, and drop N3's last clause, which was not built: "The matrix initially shows the latest six scoped years, names the years on screen in its caption, offers all years in a bounded scroll area, and retains its legend, missing-measurement outlines and accessible table. The view control is the card's only segmented control; the metric is a Scale select in the legend, because it changes the heat scale and nothing else. Its hero is the record month across every scoped year, not only the years on screen: the latest of a tie, with the tie named, and a note when that month is outside the years shown. Hero and illustration remain flight-based while the metric changes the heat scale; under a filter the legend keeps the whole-journal scale and the hero caption says "in this selection"."
- [contract] `DESIGN.md:241` — "| Alarm clock | Clock | The lit segments of the picked time, the busiest departure hour at rest; unlit 8s stay as `--iso-ghost`. |".
- [contract] `DESIGN.md:566` — first sentence becomes "Alarm-clock figure showing the picked time, the busiest departure hour at rest; its button steps busiest hour, earliest departure, then latest departure." and after "the night band (22:00–06:00) spans both halves." add "When no flight in scope has an arrival time the chart draws departures only at full height, readings name departures only, and the coverage line says "No arrival times recorded"."
- [contract] `docs/adr/0013-overview-journal-and-maps-client-decisions.md` — add the N3 bullet: "Rhythm History reads its headline from every scoped month up to today, while the pick cycle and the grid stay on the years shown; the stamper's marks cover the same full list so the headline can sit outside the visible years. The month-of-year sum (tile, Seasonality, Details) is a different measure and says 'all years'."
- [playwright] `apps/next/tests/overview-polish.test.ts` — drop the T2 assertion ("Rhythm metric radiogroup under 400px at 1440"): the control was removed by D4 and the spec says to drop the assertion with it.
- [playwright] `apps/next/tests/overview-polish.test.ts` (optional, replaces T2) — at 1440 inside `section[data-section="rhythm"]`: `getByRole('combobox', { name: 'Scale' })` is at least 44px tall and narrower than 400px; with more than six years, the button `/^Show all years/` has `data-variant="secondary"` and is 32px tall.
- [owner] N3 and D2 disagree about the legend under a filter. Built: the legend is a unit scale with no sentence, so under a filter nothing in the legend says the scale is the whole journal's (the hero caption says "Record month in this selection" while the legend top can be higher). If a hint is wanted, the smallest change is a filtered label for the select, for example "Scale · whole journal" / «Шкала · весь журнал»; not built, needs approval.

## Playwright cases the specs ask for

- polish T2: `apps/next/tests/overview-polish.test.ts`, "at 1440 the Rhythm metric radiogroup above the History grid is under 400px wide". To be dropped (see Requests).
- No other spec asks for a Playwright case on a Rhythm or Clock file: D2, D4, D8, N3, N5, N6, C3, C4, C7, S8, S12c and T3 specify vitest only (S12c also has a manual acceptance line: "Show all years, 2014–2020" is an outlined 32px button).

## Browser checks

1. Rhythm History stage at 1280 and 1440, EN and RU, light and dark: one segmented control (History / Seasonality / Years); "Show all years, 2014–2020" is an outlined 32px button directly under the grid; the legend block ends the chart with the Scale select (44px tall) and the heat key; no "0" inside any cell; zero cells keep the quiet fill.
2. Details "Year by month" / «Год по месяцам» in the phone sheet at 320px, RU: the «Шкала» label and its select wrap without horizontal scroll and the select is not wider than the sheet.
3. Switch Scale to Distance and Hours: cell colours, numerals, mark names and legend unit change together; the History hero caption gains "by flights" / «по перелётам».
4. Board fixture (`/dev/overview`): hero "September 2019 · 4 flights · Record month · outside the years shown", chart caption "Year by month · 2021–2026", the stamper shows 09/19; the figure button moves to a visible month; "Show all years" removes the note and changes the range to 2014–2026.
5. Rhythm stamper with all years as marks (History now always feeds every scoped month): no visible lag on a long journal, and reduced motion still shows no stamp animation.
6. Clock on a journal with no arrival times: columns use the whole plot height from a bottom baseline, the night band still reads correctly, no "0 arrivals" anywhere, Details says "No arrival times recorded".
7. Clock on a journal with some arrival times: mirrored chart as before, both counts in readings.
8. Clock phone tile (half and full) and sheet agree: busiest hour, "Busiest hour", "N departures"; the alarm-clock figure shows the same time.
9. Rhythm phone half tile in RU: «Самый активный месяц · все годы · N перелётов» takes up to three lines without clipping; the value is capitalised («Июль»).
10. Clock hero caption at 390px in RU on the earliest and latest steps: the "AAA → BBB" pair does not break between a code and the arrow.
11. Escape on a picked reading inside a desktop card returns to the headline in both chapters; in the phone sheet Escape still closes the sheet.
12. Rhythm Details heading in RU at 320px wraps to two lines without overlap (accepted by C4).

## Copy for the owner to approve

| Where | EN | RU |
| --- | --- | --- |
| Rhythm legend, select label | Scale | Шкала |
| Select options | Flights per month; Distance per month, km; Hours per month | Перелётов в месяц; Расстояние за месяц, км; Часов в месяц |
| History headline caption | Record month | Рекордный месяц |
| History headline under a filter | Record month in this selection | Рекордный месяц в выборке |
| History headline, other metric shown | by flights | по перелётам |
| Tie with one | tied with March 2020 | март 2020 — столько же |
| Tie with several | tied with 11 other months; tied with 2 other years | ещё 11 месяцев — столько же; ещё 2 года — столько же |
| Record outside the visible years | outside the years shown | вне показанных лет |
| Tile, Seasonality caption, Details label (multi-year) | Busiest month · all years | Самый активный месяц · все годы |
| History chart caption | Year by month · 2021–2026 | Год по месяцам · 2021–2026 |
| Share captions (wave-1 helper) | 8% of your flights; 8% of flights in this selection | 8% ваших перелётов; 8% перелётов в выборке |
| Rhythm Details heading | Peaks, gaps and daily activity | Пики, перерывы и активность по дням |
| Clock chart name without arrival times | Departures by hour · local time | Вылеты по часам · по местному времени |
| Clock coverage without arrival times | No arrival times recorded | Время прилёта не указано |
| Clock tile | Busiest hour; N departures | Самый частый час; N вылет / вылета / вылетов |
| Empty-state button, both chapters | Clear filters | Сбросить фильтры |

Removed copy: "Rhythm metric" / «Показатель ритма» with Flights / Distance / Hours; "Share of your record month…" / «Доля от вашего рекордного месяца…»; "Record month on the chart"; the Clock tile's "Earliest departure", "Earliest · route" and the date.

## Checks run

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/sections/clock src/client/overview/sections/rhythm` — 5 files, 34 tests passed (after formatting).
- `pnpm exec oxfmt <the 12 changed files>` — ran; `pnpm exec oxfmt --check apps/next/src/client/overview/sections/rhythm apps/next/src/client/overview/sections/clock` — "All matched files use the correct format" (17 files).
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/sections/rhythm src/client/overview/sections/clock` — no output, exit 0.
- `node scripts/comments.mjs check` — "comments: 100 left in 17 files, none above baseline".
- `pnpm --filter @kuuki/next exec tsc --noEmit` — no output, exit 0 on the final run. An earlier run in this session reported one error in a file I do not own, `src/client/overview/sections/crossings/section.test.tsx(218,3)` (TS2322, `RecordRef` missing `flightId`, `value`); it was gone on the final run.
- `grep -r -c -P "\x{00a0}"` over both directories — 0 in every file (no literal no-break space in source).
- Not run, as instructed: `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format`, any build, Playwright, a dev or preview server, a browser.

## Open risks

- History reads the hero and the stamper from `pool` (every scoped month up to today) while the pick cycle and grid use `rows` (the years shown). Unit tests cover the record outside the visible years, "Show all years" and the existing History pick; the stamper with a long list of marks was not seen in a browser.
- The legend under a filter no longer names its base (see the [owner] request).
- For km and hours the legend bounds are rounded, so a cell within the rounding step of a bound can sit one level off its printed bound (accepted in the D2 spec). With a very small base two neighbouring levels can print the same label; the later one is dropped, so its swatch is missing from the legend.
- The Scale select's width in the 320px sheet depends on the three added declarations; checked only by reading.
- The half-width Rhythm tile label is longer in RU (three lines, accepted in the N3 spec).
- The Clock headline changed from the earliest departure to the busiest hour (owner default for D8). `DESIGN.md:241` and `:566` contradict the code until the contract edits land.
- New assertions were shown to fail on the old code by reading, not by execution.
- Other agents edit the worktree at the same time; my final checks passed against the tree as it was at the end of this run.

## Review

Independent review of every changed file in `rhythm/` and `clock/` (diffs against `f9c7bd31`, plus the new `clock/tile.test.tsx` read whole). No earlier partial review or stray reviewer edit was found.

Checked and holding:

- D4: the metric radiogroup and its `SegmentedControl` import are gone. The Scale select is labelled, uses the existing `.ov3-activity-year` rules (44px) and sits in `.ov3-rhythm-key`. "Show all years" sits between the grid and the legend. T2 is superseded because its control no longer exists.
- D2: `monthlyLevels` matches the spec. I traced it for max 9, 3 and 1, and for the km case. Cells with a known zero (`bucket !== 0`) print nothing, but their `aria-label` and table row still say 0. `baseText`, `monthlyBase` and the percent legend are fully removed. `withUnit` is still used by the mark labels.
- N3: `pool`, `record`, `busiest` (latest of a tie), `peers`, `tie`, the caption table, the History chart range, and stamper marks taken from `pool` all match steps 1–7 and 9. Step 8 is superseded by D2 (deviation 1, accepted). `useReading` gets a headline that is outside its keys, and `next()` moves to the first visible month. I checked that `at` and `reading` index the same list as the marks.
- Clock: the Seasonality tie uses the model's `busiestMonthOfYear` (the earliest tied month), and the later tied month is named. That is consistent, and the spec asks for "latest of a tie" only in Years and History.
- N5, N6, C3, C4, C7, S8: present in both sections as the specs describe, each with a behavioural test. `step()` cannot pick the current key, so the S8 toggle and the figure-button cycle do not conflict.
- D8: `departureForms` is moved and exported, and `time` now prefers the peak. The headline is the synthetic `busiest` key, and the cycle runs busiest → earliest → latest. Arrival-less mode changes the title, readings, table, chart `below`/`formatBelow` and coverage line. A ready Clock gate needs 5 timed departures, so `peakHour` is always non-null, and the tile's "Busiest hour" label never sits over an earliest-departure time. The tile no longer uses `ov3-cookie-full`/`-half`; Rankings, Records and Aircraft still use them, so the frozen `cookie.css` rules stay live.
- T3: `noBreak` is applied to the Clock record pair. The test uses the four-digit escape, and no source file contains a literal U+00A0.
- Consumers: `departures`, `departureForms`, `monthlyLevels` and `YearByMonth` have no users outside this area. No Playwright test or other suite references "Rhythm metric", "Peaks and gaps", "Share of your record month", "Clear filter" or the Clock "Earliest departure" tile.
- Language: every new string has EN and RU. The RU `OTHER_MONTHS`/`OTHER_YEARS`/`departureForms` plurals are correct for 1, 2, 5, 11 and 21. There is no auditor vocabulary and no comments, and only existing tokens are used (`--space-1` exists).

Fixed: nothing. I found no defect inside this area's files.

Remaining (browser-only, cannot be decided here):

- At 320px in the RU phone sheet, the «Шкала» label and select must wrap without horizontal scroll. This depends on the three declarations added under deviation 3.
- "Show all years, 2014–2020" must render as the outlined 32px dense secondary button directly under the grid (S12c manual acceptance).
- A Clock journal with no arrival times must draw single-sided columns at full plot height from a bottom baseline, with the night band intact.
- The Rhythm stamper must run without lag on a long journal now that History always feeds every scoped month.
- Minor edge (no change made): on an hours scale whose busiest month is under about 20 minutes, level 1 can print "≤0" next to the "0" swatch. The D2 spec accepts the rounding.

New requests: none beyond the implementer's list, which I re-checked and endorse. In particular, the [playwright] T2 drop and the [contract] DESIGN.md rows for D2, D4, N3 and D8 are still needed.

Checks (reviewer run): vitest `src/client/overview/sections/clock src/client/overview/sections/rhythm` gave 5 files and 34 tests passed. `tsc --noEmit` was clean. oxlint `--deny-warnings` on both directories was clean. `oxfmt --check` on both directories was clean (17 files). `node scripts/comments.mjs check` reported none above baseline.
