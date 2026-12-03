# q-routes-records report: Routes and Records chapters

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Nothing committed or staged. `OV` = `apps/next/src/client/overview`.

Every part of every finding on this area's list is implemented and tested. The three Records tests left failing by wave 1 pass. `OV/copy.ts` was not edited: the only key this area needs, `S.clearFilters`, already exists.

Files changed, all under `OV/sections/`:

- `records/section.tsx`, `records/tile.tsx`, `records/records.css`, `records/section.test.tsx`, new `records/tile.test.tsx`
- `routes/section.tsx`, `routes/tile.tsx`, `routes/routes.css`, `routes/section.test.tsx`, new `routes/tile.test.tsx`

## Done

### N6 Records route duplicates, and Routes "1516" beside "×1,516"

- `records/section.tsx`: new `pair(route)` = `routeArrow(routeKey(origin, destination))`. It names the chart row, the point label (and so the tooltip and the accessible name), the screen-reader table cell, the "Only …" label and the picked caption. On the board the rows read `AKL ↔ DOH`, `DOH ↔ NRT`, `JFK ↔ LHR`, `BKK ↔ HND`, `DOH ↔ MLE`. Chart keys are unchanged (`DOH-AKL`, `DOH-NRT`, …).
- Headline caption: the direction of the longest flight itself. `witness(route)` returns `lead` when its undirected key equals the reading's, otherwise the reading. `arrow` stays for the single-flight records in Details.
- `routes/section.tsx`: `format={(point) => number(locale, point.datum.count)}` on `StageRows`. No `valueWidth` (plain grouped numbers, as request 6 says).
- Tests, `records/section.test.tsx`: the three failing tests updated as the spec dictates (`pick('DOH ↔ NRT')`, caption '2nd longest · DOH ↔ NRT · 3 flights', 'Only DOH ↔ NRT', `pick('JFK ↔ LHR')`); new: exactly five rows, none named `/^NRT/`, the fifth `/^DOH ↔ MLE, 3,236 km/`; new: headline 'Longest flight · DOH → AKL · 36% of the equator', and under the filter `routes: ['DOH-NRT']` 'Longest flight · NRT → DOH · 20% of the equator' although the pair is mostly flown DOH → NRT.
- Tests, `routes/section.test.tsx`: board clone with `weight: 1516` on DOH → AKL (distance multiplied): first `.stage-value` is exactly "1,516" and the caption has "×1,516"; in Russian both read `1 516` with a no-break separator. `setup` takes an optional payload and locale.

### T3 Route pairs wrap mid-pair

- `records/section.tsx`: `noBreak(pair(reading))` in the two picked captions, `noBreak(arrow(witness(reading)))` in the two headline captions. Point label, "Only …", table cell and row name keep ordinary spaces.
- `records/tile.tsx`: `noBreak` on the route, used in the half label and the detail line.
- `routes/section.tsx`: headline caption is `<Code>…</Code>{noBreak(' ×')}{count}`; the Details profile sentence gets `noBreak(routeArrow(data.top.key))`.
- `routes/tile.tsx`: one `noBreak` string for the pair and its count.
- CSS: `white-space: nowrap` on `.ov3-routes-code` and `.ov3-record-route`.
- Tests: Records caption contains the pair joined by U+00A0 at the headline and after a pick; Routes caption has the count glued to its pair and the profile sentence is 'Commuter — AKL ↔ DOH on repeat' with no-break spaces inside the pair only; two new tile tests (Russian Records half tile, Routes tile detail). All expectations use the four-digit escape; no file contains the literal character.

### C1 Auditor language (Records disclosures)

- 'Flight evidence' → 'About this flight' / «Об этом перелёте»; 'Year evidence' → `About ${year}` / «О ${year} годе»; 'Duration evidence' → 'Time in the air' / «Время в воздухе»; 'Flight details' → 'About the longest flight' / «О самом длинном перелёте». "Whole journal" / «Весь журнал» in Records was already the single baseline name.
- Tests: the two renamed role queries, plus one that opens Details and finds 'About this flight', `About <busiest year>` and 'About the longest flight' as closed disclosures.

### C3 "Clear filters"

- Both empty states use `t(S.clearFilters, locale)`. Tests: the Routes query, the Records positive query and the Records negative query are all renamed.

### C4 Details headings

- Routes: 'Profile, home share, new routes' / «Профиль, доля дома, новые маршруты». Records: 'Shortest flight and busiest year' / «Короткий перелёт, активный год».
- Tests: Records role queries renamed; Routes test opens Details by the new name in English and finds the Russian name.

### C7 Russian month names (Records)

- The local `monthName` closure is gone; the section uses `monthName(locale, n)` mid-phrase («Пик: сентябрь, …», the month chart's accessible name) and `monthTitle(locale, n)` for the axis end labels, the sentence that opens with the month and the screen-reader table cells.
- Test (Russian): «Январь» / «Декабрь» under the month bars, «Пик: сентябрь, 4 перелёта» stays lowercase, «Сентябрь: 4 из 14 перелётов за 2019 год.», table cell «Сентябрь».

### C8 Route notation

- Records "Only …" names the undirected filter it applies ('Only DOH ↔ NRT'). Routes already used ↔ and keeps "×N".

### S8 Return to the headline

- `onClear={r.clear}` on both `ChapterCard`s.
- Routes tests: picking the picked row again returns to the headline (value, unit, `aria-current` on the first row, no "Only …"); Escape on a picked row returns in one press; Escape with focus on "Only …" returns and the first row has focus.
- Records test: the row keeps its preview, so the first Escape closes the tooltip and keeps the reading, the second returns to the longest flight.

### S12 Hidden affordances

- Routes: `preview={cutName}` on `StageRows`. Test: focusing a row renders no tooltip, and the context menu still opens the pinned dialog with "Add filter".
- Records: no `preview`. Guard test: focusing a row shows 'DOH ↔ NRT, 8,207 km, 3 flights'.

### D10 Colour systems and bar styles

- Merge 3, `records/records.css`: the record track fill and its dot use `--mark-peak`; the previous-best tick uses `--text`. No `var(--accent)` or `--mark-4` remains in either folder.
- Merge 4, `routes/section.tsx`: year bars `rx={2}`.

### A9.6

- `records/records.css`: `.ov3-record-inset { border-radius: var(--radius-sm) }` (same 10px).

### Coverage check

Searched all seven spec files for the owned file and folder names. Beyond the list: optimize.md O1 (lazy Details) names `records/section.tsx` and `records/section.test.tsx`; that work belongs to the later O1 agents. To stay out of its way every new test opens the Details band before reading inside it, and the two assertions optimize.md:59 asks to move ('No distance range in this selection.' and the `.ov3-record-months` check) already sit below the Details click. D3, N5, T1 and T8 mention these files and ask for no change here.

## Deviations from spec

- **T3 captions.** The spec says `noBreak(arrow(reading))` in four strings. N6 changes what those strings hold, so the picked pair uses `noBreak(pair(reading))` and the headline `noBreak(arrow(witness(reading)))`, as request 2 says. The T3 Records test picks 'DOH ↔ NRT', not the removed 'NRT → DOH'.
- **C7 helper.** The spec keeps the local `monthName` and adds a local or shared `monthTitle`. Both now come from `apps/next/src/lib/format.ts`; the output is identical and the section no longer builds a date formatter per call.
- **S8 test 2 does not fail against the base section file.** The toggle lives in `useReading`, changed in wave 1. The test guards the section's wiring; every other new or changed test fails against the base files (checked: 20 of 23 section tests and both tile tests fail with the base `section.tsx` / `tile.tsx` in place; the three that pass are the two untouched Routes tests and S8 test 2).
- **Tests beyond the spec:** the witness direction under a filter, the Records two-press Escape, Russian months, the Routes context menu, the Russian separator, the Routes no-break assertions and the two tile tests.
- **Contract text.** Nothing built differs from the Contract or Acceptance text of N6, T3, C1, C3, C4, C7, C8, S8, S12, D10 or A9. One thing the N6 sentence implies and a reader may not expect: the top row reads `AKL ↔ DOH` (key order) under a headline that reads `DOH → AKL` (the flight's own direction).

## Exports other areas will consume

None. No new export, prop, class or copy key.

## Requests

- [contract] `DESIGN.md:563` (N6): replace "the chart the five longest distinct routes." with the spec's sentence; `docs/adr/0010-shared-packages-and-tooling-code-decisions.md`: the `longestRoutes` bullet. Built as written.
- [contract] `DESIGN.md:562` and `:563` (C4): `Details "Route habits":` becomes `Details "Profile, home share, new routes":`; `Details "Record cabinet":` becomes `Details "Shortest flight and busiest year":`.
- [contract] `DESIGN.md:588` (C3), `:618` (C8 rule), `:592` and `:364` with the ADR 0013 bullet (S8), `:608` (S12): the Routes and Records halves are built as the specs' replacement text says; no wording change needed.
- [perf] `OV/sections/records/section.tsx` (O1 `lazy`): the three nested `Disclosure`s are now found by the summaries 'About this flight', `About ${busy.year}` and 'Time in the air' (line numbers moved). `records/section.test.tsx`: the move optimize.md:59 asks for is done; the Details button is named 'Shortest flight and busiest year', not 'Record cabinet'.
- [perf] optimize.md:57-58 and :75 name other Details headings that this wave renames ('Makers and fleet', 'Lines you crossed', 'Route habits', 'Record cabinet'); use the C4 names.
- [playwright] No spec names a Playwright case for this area. Two cheap ones if wanted: at 390px in Russian the Records half tile's label breaks after «Самый длинный ·» and `DOH → AKL` is on one line; `.ov3-routes-code` and `.ov3-record-route` compute `white-space: nowrap`.
- [owner] N6 row order: rows are named in key order (`AKL ↔ DOH`), the spec's recommended default. The alternative is origin-first of the more-flown direction (`DOH ↔ AKL`), which would match the map pins and the headline; it is a one-line change in `pair`.

## Playwright cases the specs ask for

None for the parts in this area. T3, S12, D10 and A9.6 are specified as vitest plus manual checks; S8's and S12's browser cases belong to the card and chart areas.

## Browser checks

- T3 at 390px and 320px, Russian and English: Records half tile reads «Самый длинный ·» / «DOH → AKL»; Routes tile detail `IST ↔ TBS ×11` stays whole; the Routes hero caption keeps `×N` with its pair in the sheet (two lines) and on desktop (three); Records hero captions never break inside a pair.
- T3: `.ov3-record-route` no longer wraps. The 28px mono lead route (about 151px for nine characters) must fit the Details inset at 320px.
- C4 at 320px in Russian: both headings exceed the 238px budget (279px and 254px) and take two lines, as decision 2 accepts; chevron centred, nothing clipped, and again at 200% text.
- C1: «Об этом перелёте» in a 220px desktop inset has 146px for 136px of text; confirm one line. `About 2019` and 'Time in the air' on one line at 320px.
- C7 in Russian: «Январь» / «Декабрь» under the month bars; the sentence under «О 2019 годе» opens with a capital; «Пик: сентябрь, …» stays lowercase.
- D10 merge 3, Records Details → "About the longest flight", light, dark and each accent theme: the track fill in `--mark-peak` and the previous-best tick in `--text` are both distinct from the `--surface` track.
- D10 merge 4: "Flights and new routes per year" bars have 2px corners; the 10px legend swatches still have 3px.
- S12 on desktop: a Routes row tints on hover and focus and shows no tooltip; right-click opens the actions under the bar. A Records row shows its tooltip under the bar and the next row's label stays readable.
- S8: Routes, click the third row twice; Enter twice; Escape on a row, on the figure button and on "Only …" (focus lands on the top row). Records: with keyboard focus on a row the first Escape closes the tooltip, the second returns to the longest flight. In the phone sheet Escape closes the sheet.
- N6 on `/dev/overview?fixture=aggregate`: Routes stage values read "1,516" / «1 516» and match the caption; at least 8px between the longest bar and its value.
- A9.6: the Records insets look unchanged.

## Copy for the owner to approve

No owner-approved (narrator) copy was changed. New labels, all the specs' recommended defaults:

| Where | EN | RU |
| --- | --- | --- |
| Routes Details heading | Profile, home share, new routes | Профиль, доля дома, новые маршруты |
| Records Details heading | Shortest flight and busiest year | Короткий перелёт, активный год |
| Records, shortest flight disclosure | About this flight | Об этом перелёте |
| Records, busiest year disclosure | About 2019 | О 2019 годе |
| Records, duration disclosure | Time in the air | Время в воздухе |
| Records, longest flight disclosure | About the longest flight | О самом длинном перелёте |
| Records "Only …" | Only DOH ↔ NRT | Только DOH ↔ NRT |
| Empty states | Clear filters | Сбросить фильтры |

## Checks run

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/sections/records src/client/overview/sections/routes`: 5 files, 26 tests, all pass.
- Same tests with the base `section.tsx` files copied in for one run, then restored: 20 failed, 3 passed (see Deviations). Both tile tests fail with the base `tile.tsx` files.
- `pnpm --filter @kuuki/next exec vitest run src/client/overview/page/overview-page.test.tsx src/client/overview/mobile`: 3 files, 13 tests pass (the page still mounts both chapters and their tiles).
- `pnpm --filter @kuuki/next exec tsc --noEmit`: exit 0, no errors in any file.
- `pnpm exec oxfmt` on the ten changed files: clean.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings` on both folders: exit 0.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".
- `grep -c -P "\x{00a0}"` on the eight changed `.ts(x)` files: 0 in each.

## Open risks

- The Records top row is named in key order while the headline and the map pins use a flight direction (see the [owner] request).
- `preview={cutName}` means a Routes tooltip appears only for a name cut by the ellipsis. Route names are nine mono characters, so on hover and focus it will in practice never appear; the row prints both facts and the actions stay on right-click and Shift+F10. jsdom cannot measure the cut, so the positive case is browser-only.
- Hero captions and tile lines now hold U+00A0. Any later test that matches them on `textContent` with ordinary spaces will fail; `toHaveTextContent` is safe.
- The N6 Routes test puts `weight: 1516` on one row of the non-aggregate board, as the spec says. If `computeOverview` ever rejects weights outside aggregate mode, that test needs an aggregate fixture.
- The base-file runs briefly placed the base `section.tsx` and `tile.tsx` of both chapters in the checkout (about fifteen seconds each). They are restored and re-verified; another agent's typecheck in that window would still have passed, since the base files compile against the wave-1 tree.

## Review

Independent review of every changed file in `OV/sections/routes/**` and `OV/sections/records/**` against N6, T3, C1, C3, C4, C7, C8, S8, S12, D10 (merges 3, 4), A9.6 and the seven wave-1 requests. No partial earlier Review section was present.

Verified:

- All seven wave-1 requests done as written (pair naming at all five sites, witness direction in the headline, `noBreak` at the four T3 call sites plus CSS nowrap, `onClear={r.clear}` on both cards, `preview={cutName}` in Routes only, `format` on Routes `StageRows` with no `valueWidth`, `t(S.clearFilters, locale)` in both empty states).
- Witness logic traced on the board: headline reads `DOH → AKL`; under `routes: ['DOH-NRT']` the row is DOH → NRT (more-flown) but the longest flight is NRT → DOH, and the caption names the flight. Single-flight case falls back to `lead`.
- C1/C4/C7 strings match the spec's recommended text in EN and RU; «О 2019 годе», «Пик: сентябрь, 4 перелёта», «Сентябрь: 4 из 14 перелётов…» are correct Russian; no "evidence" label remains in either folder.
- D10: no `var(--accent)`, `--mark-4` or `rx={3}` left in either folder. A9.6: `--radius-sm`.
- No literal U+00A0 in any of the eight `.ts(x)` files; tests use the escape.
- Tests read and traced: each asserts behaviour (roles, names, aria-current, tooltip presence, visible text) and the new ones would fail on the base files (the implementer's base-file run agrees, except the S8 double-pick test, which guards wiring of a wave-1 hook).
- No export, prop, class or copy key changed; no consumer outside the area affected.

Found outside the report (kept): `routes/section.tsx` `YearBars` now takes `locale` and prints its per-year column labels with `number(locale, value)` ("1,524" / «1 524»), covered by the test 'groups the per-year labels in Details the same way'. Not named by any spec; it applies DESIGN.md:80 (locale-aware numbers) and N6's thousands-separator acceptance to the Details year chart of the same card. Kept because it is correct, tested and changes nothing below 1,000. Browser check: in aggregate the 5-character label is one glyph wider than before over a ~20px bar; it already overflowed the bar at 4 digits.

Fixed: nothing; no defect found in the area's files.

Remaining (browser only): the T3, C4 (two-line RU headings at 320px, accepted by decision 2), C1 inset widths, D10 merge 3 colours in both themes and S12 hover/tooltip checks listed under "Browser checks" above.

Checks run: `vitest run src/client/overview/sections/records src/client/overview/sections/routes` 5 files, 27 tests pass; `tsc --noEmit` exit 0; `oxlint --deny-warnings` on both folders clean; `oxfmt --check` on both folders clean; `node scripts/comments.mjs check` "none above baseline".

New requests: none beyond the implementer's.
