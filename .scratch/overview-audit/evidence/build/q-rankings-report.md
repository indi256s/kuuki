# q-rankings report (wave 2)

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. Nothing committed. `OV` = `apps/next/src/client/overview`.

Files changed by this area:

- `apps/next/src/client/airport-models/return-session.ts`
- `apps/next/src/client/airport-models/return-session.test.ts`
- `OV/sections/rankings/section.tsx`
- `OV/sections/rankings/section.test.tsx`
- `OV/sections/rankings/tile.tsx`
- `OV/sections/rankings/tile.test.tsx` (new)
- `OV/sections/rankings/travel-patterns.tsx`
- `OV/sections/rankings/travel-patterns.css`
- `OV/sections/rankings/travel-patterns.test.tsx`
- `OV/sections/rankings/airline-ring.tsx`
- `OV/sections/rankings/airline-ring.css`
- `OV/sections/rankings/ranking-bars.tsx`
- `OV/sections/rankings/ranking-bars.css`
- `OV/sections/rankings/legend.test.tsx`

`OV/copy.ts` was not edited: the one key needed (`S.clearFilters`) already exists. `OV/sections/rankings/display.tsx` was not edited (`shareBase` was added there in wave 1).

## Done

| Finding | Status | What changed | Files |
| --- | --- | --- | --- |
| D3 | done | The Routes view left Rankings. `Category` is `'airlines' \| 'airports'`; `signCode`, the route branch of `name()`, the `routes` members of the RU ordinal, `nounOne`, the chart caption and the third segmented option are gone; `shortName` is folded into `code` (`reading?.key ?? ''`). The return snapshot schema accepts only `airlines` and `airports`, so an old session snapshot of the Routes view is dropped by `safeParse` on load. Tests: "offers Airlines and Airports only"; the sign-relight test now goes Airports then Airlines and expects "TK"; the "Only …" test lost its three Routes lines; new `return-session` test from a fresh module. | `section.tsx`, `section.test.tsx`, `return-session.ts`, `return-session.test.ts` |
| N5 | done | A share caption names its base. Airlines use `shareBase(locale, scoped)` from `./display`; Airports read "of all visits" unfiltered and "of visits in this selection" under a filter. `scoped = !isEmptyFilter(scope.filter)`, so the All / Flights segment alone does not change the wording. | `section.tsx`, `section.test.tsx` |
| N7 | done (Rankings part) | `sole` branch in `fact`, order tied, home airport, sole, share. A single airline (with no flight missing an airline) or a single airport says "your only …" / "the only … in this selection" and never "100%". The ring centre and the legend keep 100% (the spec's default). | `section.tsx`, `section.test.tsx` |
| C1 | done (my files) | The baseline is "Whole journal" / «Весь журнал» in the pattern table header, the total line under it and the bump legend. "Lifetime comparison" and "Whole lifetime journal" are gone. | `section.tsx`, `travel-patterns.tsx`, `travel-patterns.test.tsx` |
| C3 | done (my file) | The chapter empty state uses `t(S.clearFilters, locale)`: "Clear filters" / «Сбросить фильтры». | `section.tsx`, `section.test.tsx` |
| C4 | done | Part A: the Details heading is "By distance, time of day and year" / «По дальности, времени суток и годам». Part B: the native `<details>` is replaced by the shared `Disclosure` with a name that says what opens (three variants, see the copy list); the four `.ov3-pattern button` rules exclude `.ui-disclosure-trigger`; the `details` / `summary` rules are replaced by a margin on `.ui-disclosure`. No `<details>` or `<summary>` remains under `OV/sections/rankings`. | `section.tsx`, `travel-patterns.tsx`, `travel-patterns.css`, `travel-patterns.test.tsx`, `legend.test.tsx` |
| C5 | done | The hero value is the leader's name as plain text (`text: true`), with no unit; the count and the share moved to the caption; the picked row reads "2nd airline · 12 flights · 17% of your flights". "Only …" still uses the IATA code. The tile leads with the airline name (`.ov3-cookie-name`, two-line clamp from `cookie.css`), half label "Most flown · 24 flights", full label "Most flown airline", detail is the count. | `section.tsx`, `tile.tsx`, `section.test.tsx`, `tile.test.tsx` |
| C6 | done (my part) | The section publishes its view: one effect writes `bus.setRankingsView(category)` on change, a second resets to `'airlines'` on unmount. The mocked context in `section.test.tsx` carries `bus: { setRankingsView }`; test "publishes the view on screen and hands Airlines back when it leaves". | `section.tsx`, `section.test.tsx` |
| C7 | done (tile part) | «Главная · TK» is gone with the C5 tile rewrite: «Чаще всего · 24 перелёта», «Самая частая авиакомпания». | `tile.tsx`, `tile.test.tsx` |
| C8 | superseded by D3 | Step 6 (`routeArrow` in `name()`) has nothing left to edit: the route branch and `signCode` were deleted with the view. No route is written anywhere in my files. | none |
| S8 | done (my part) | `onClear={r.clear}` beside `rollValue={r.picked}` on the `ChapterCard`. Test: Escape with focus on "Only QR" returns the hero to the leader and removes the button. | `section.tsx`, `section.test.tsx` |
| S9 | done | "Add times" sits directly under the departure legend in its own `.ov3-pattern-actions` row, outside the disclosure, as a dense secondary link to `/journal?missing=times`. The inner actions row renders only when it has the "Filter Overview" button. | `travel-patterns.tsx`, `travel-patterns.css`, `travel-patterns.test.tsx` |
| S12 | done (step 6) | Sheet span: `<StageRows {...props} preview={cutName} />`. Full span: the hit rect is `.ov3-ranking-hit` with `rx={6}`, tinted with `--hover-surface` on fine-pointer hover and on `:focus-visible`; the tooltip previews only when the name is taller than its 40px box. | `ranking-bars.tsx`, `ranking-bars.css`, `section.test.tsx` |
| D7 | done (my part) | `dotRingSize(plan.span, true)`, `code: row.key` on the top-five segments, `labelled` on `<ArcDotRing>`; on desktop the legend repeats the code before the name (`.ov3-airline-legend-code`, mono, muted) unless the name is the code itself. | `airline-ring.tsx`, `airline-ring.css`, `section.test.tsx` |
| D10 | done, no edit needed | Merges 1, 3 and 4 have no part in my files: a search of `OV/sections/rankings` for `var(--accent)`, `cat-region` and `--mark-4` found nothing, and merge 4 does not list the 16px ranking bar (`rx={3}`, unchanged). Merge 2 was not done, as ruled. | none |

Coverage check over the seven spec files: no further finding names a file of mine as a place to change. T1, T3 and A9.2 only cite them (A9.2 needs an ADR bullet, see Requests). O2-1 and O2-3 will touch `travel-patterns.tsx` and `return-session.ts` later (see Requests, [perf]).

All ten items addressed to q-rankings in `requests-wave2.md` are done (item 10 is a report item: see the first [integrator] request).

## Deviations from spec

1. **Caption wording where N5, N7 and C5 overlap.** N5 and N7 were written against the old hero ("Turkish Airlines · 35% of your flights"). C5 moves the name into the hero value, so every caption starts with the count: "24 flights · 35% of your flights", "4 flights · 33% of flights in this selection", "1 flight · your only airline", "12 flights · the only airline in this selection". N5 tests 1 to 4, 6, 7 and N7 tests 1, 3 to 6 assert these count-first forms. N7's sentence "The hero value and unit ('1 flight') stay" no longer holds: the value is the name and "1 flight" is in the caption.
2. **Airports base, unfiltered.** N5's table keeps "of airport visits" / «посещений аэропортов»; C5 step 3 changes it to "of all visits" / «всех посещений» because the caption now starts with "N airport visits". I shipped C5's wording unfiltered and N5's "of visits in this selection" / «посещений в выборке» under a filter.
3. **Routes cases dropped (D3).** Not implemented because the view no longer exists: N5 test 5, N7 test 2 and the routes row of N7's table ("your only route" / «единственный маршрут» are not in the code), the Routes half of C5 test 2, `mono: category === 'routes'` on the hero (no `mono` is passed), C8 step 6.
4. **`shortName`.** D3 says to simplify it to `reading?.key ?? ''`; that is the same value as `code`, so `shortName` is deleted and "Only …" uses `code`.
5. **`return-session` test.** The spec reads the stored JSON back, rewrites `category` and `visited`, and stores it. The test builds the stored array from the snapshot `captureAirportReturn` returns (the same object it persists) with `category` and `visited: true` overridden. The Airports control case in the same test returns the snapshot, which proves storage is read.
6. **`RankingBars` props.** The type is `Omit<StageProps<T>, 'preview'> & { name; mono? }`: the component decides the preview itself (`cutName` in the sheet, the height test on the card), so a caller cannot pass one. The row height and name box are the constants `ROW = 72` and `NAME = 40`; the height test is the named function `tallName` rather than an inline arrow.
7. **Tests beyond the spec.** `tile.test.tsx` is new (the spec put the tile assertions only in `OV/page/overview-page.test.tsx`, which is not mine). Added in `section.test.tsx`: an airline with no catalog name ("ZQ") is not printed twice in the legend; the card row previews only when `scrollHeight` is above 40; the sheet row previews only when `scrollWidth` exceeds `clientWidth` (both by spying on the `HTMLElement.prototype` getters, since jsdom reports 0). S8 is covered here by an Escape-on-"Only QR" test; the spec lists S8 tests only for Routes, the hook, the card and the chart.
8. **Bus type assumption.** `bus.setRankingsView(category)` is written to typecheck against either union. When I finished, `OV/store/ui-bus.ts` already read `rankingsView: 'airlines' | 'airports'` (x-fixups), and `tsc --noEmit` was clean against it.

Contract text that no longer matches what is built (for the [contract] requests below): DESIGN.md:561 (hero, Routes, Details heading, ring codes, share base), :64, :362, :596, :608, :576, and the C8 rule proposed for :618.

## Exports other areas will consume

- `AirportReturnSnapshot['category']` (`apps/next/src/client/airport-models/return-session.ts`) is now `'airlines' | 'airports'`. `captureAirportReturn(owner, filter, ui)` throws on `category: 'routes'` (schema parse); the only caller is the Rankings section.
- The Rankings section calls `bus.setRankingsView('airlines' | 'airports')` on every view change and `bus.setRankingsView('airlines')` on unmount. It never sends `'routes'`.
- `RankingBars<T>(props: Omit<StageProps<T>, 'preview'> & { name: (point: ChartPoint<T>) => string; mono?: boolean })`. Only `rankings/section.tsx` uses it.
- CSS hooks: `.ov3-ranking-hit` (full-row hit rect on the desktop Airports chart), `.ov3-airline-legend-code` (code before the legend name on desktop).
- No new exported functions, no new copy keys.

## Requests

- [integrator] D3 follow-up in files I do not own (`requests-wave2.md`, "After D3 in wave 2"): remove `rankings:route-leader` from `OV/narrator/triggers.ts` and its triple from `OV/narrator/corpus.ts`, drop the `routes` assertions for it in `OV/narrator/triggers.test.ts`, and narrow `rankingsView` in `OV/store/ui-bus.ts` with its test. When I finished, a search found no `route-leader` under `OV/narrator` and `ui-bus.ts:6` read `'airlines' | 'airports'`, so x-fixups appears to have done it; please confirm rather than redo.
- [integrator] `OV/page/overview-page.test.tsx` (q-hero-page): add C5 test 4 and C7 test 2 (mobile render: inside `[data-section="rankings"]` the text "Turkish Airlines" is visible and nothing matches `/^Top · /`; a `locale="ru"` mobile render has «Чаще всего» and not «Главная»), and C6 test 4 (the Rankings narrator does not match `/airport/i` on first render and does not match `/airline/i` after the "Airports" radio). The file has no Rankings assertion today. C6 test 4 can pass now that the view is published.
- [integrator] `OV/sections/cookie.css` (frozen): `.ov3-cookie-name` is used by `rankings/tile.tsx` on the tile value. Keep the class when that file is next touched.
- [perf] O2-1 (`specs/optimize.md:290`, not on this area's list, so not done here): the "Add times" link in `OV/sections/rankings/travel-patterns.tsx` is still `next/link` and is to become `NavigationLink` from `'../../../navigation-link'`. The line moved: it now sits outside the disclosure, directly after the legend, with `className="ui-button" data-variant="secondary" data-dense="true" href="/journal?missing=times"`. Keep those attributes when the link component is swapped; `travel-patterns.test.tsx` asserts the `href`, the variant and that it is not inside `.ui-disclosure`.
- [perf] O2-3: `return-session.ts` still uses `zod/mini`; the `category` enum is now two values. Whatever replaces the schema must keep rejecting `category: 'routes'`; the test "drops a stored snapshot of the retired Routes view and still restores an Airports one" must stay green.
- [contract] DESIGN.md, D3: :64 "Rankings airport and route bumps use slots" becomes "The Rankings airport bump uses slots"; :561 as worded in `specs/distill.md:277`; :596 "An airline or an airport … `airlines` or `airports`, by view"; :362 "For Airlines and Routes" becomes "For Airlines".
- [contract] DESIGN.md:561, hero (C5, N5, N7 together): "the hero is the leader's name, with its flights and share in the caption (a tie names the other; a sole airline or airport says so instead of showing a 100% share). A share names its base: 'of your flights' or 'of all visits', and 'of flights in this selection' or 'of visits in this selection' once a filter narrows it." N5's own replacement sentence still says "the leader's flights with its name", "airline, airport or route" and has no airports base; do not paste it as written. Also the ring sentence in the same row, as in `specs/copy.md:561`.
- [contract] DESIGN.md:576 (C5): add "(a text headline such as a Rankings name sets 28/44 as plain text and ends in an ellipsis when it cannot fit)" to the sheet cell of the Hero row.
- [contract] DESIGN.md:561 (C4): `Details "By distance, time of day and year": Travel patterns with …`.
- [contract] DESIGN.md:561 (D7): the addition in `specs/distill.md:574` (codes outside the ring on desktop, the legend repeats the code before the name). ADR 0013: one bullet that the wedge labels are switched on by the `labelled` prop with the padded `dotRingSize(span, true)`, and the A9.2 sentence (`specs/adapt.md:654-656`: the airline legend is `aria-hidden` and a pointer-only shortcut; the ring is the keyboard and assistive path and the chapter table carries name, flights and share). The new legend code span sits inside that hidden list, so it adds nothing to the accessible tree.
- [contract] DESIGN.md:608 (S12a): the replacement clause in `specs/state.md:818`. For Rankings on desktop the preview appears only when the name runs past two lines, and there is no `data-kc-tip` anchor on that chart.
- [contract] DESIGN.md:592 and :364 (S8) as in `specs/state.md:570-579`; ADR 0013 bullets for N5 ("A share caption names the filtered base … the travel-scope segment is not a filter for this purpose"), C6 (the Rankings view is published on the UI bus and reset to Airlines when the section unmounts) and S8.
- [contract] C8's proposed rule for DESIGN.md:618 names "Rankings' Routes view" and says "The gate-sign drawing keeps its compact 'AAA–BBB'". After D3 neither exists: drop both clauses. C8's acceptance search for an en dash between codes now leaves only the Welcome line.
- [contract] DESIGN.md:582 stays as it is (D10 merge 2 was not done; desktop Airports keeps `RankingBars`). S9 needs no contract edit.
- [playwright] Run `apps/next/tests/airport-models.test.ts:98-164` unchanged after D3: Rankings, "Airports" radio, `[data-chart-key="TBS"]`, airport page, back restores the Airports radio and the picked row. Its selectors were not changed.
- [playwright] S4's dense-control case, if written on Rankings: the control now has two radios (Airlines, Airports), no "Routes". `apps/next/tests/performance.bench.ts:408` ("Routes" radio) is the Passport map-layer control and is unaffected.
- [playwright] No suite under `apps/next/tests` references "Travel patterns", "Top airline", "Clear filter", "Add times", `.ov3-ranking-*` or `.ov3-pattern` (searched), so nothing there needs an edit for this area.
- [owner] Approve the copy listed under "Copy for the owner to approve", in particular the Details heading (C4 decision 3 offers "Flight length, day and night, by year" / «Дальность, день и ночь, по годам») and "of all visits" / «всех посещений».
- [owner] D3 decision: the per-year route bump existed only in the Rankings Routes view and is gone with it (the recommended default). Moving it to the Routes chapter is a separate item.

## Playwright cases the specs ask for

None of the seven specs asks for a new Playwright case in this area's files. What they do ask for, touching Rankings:

- D3 (`specs/distill.md:263`, `:302`): regression run of `apps/next/tests/airport-models.test.ts:98-164`, not edited.
- S4 (`specs/state.md:299`): one dense segmented control on Overview, "for example Rankings": the checked radio has `font-weight: 600` and a `box-shadow` other than `none`, an unchecked one `500` and `none`, and the radios' boxes do not move when another option is chosen. Owned by the S4 area; Rankings now has two options.
- S12a (`specs/state.md:850`): no Playwright case; the cut-off preview and the tooltip position are manual checks (below).
- N5 and N7 (`specs/numbers.md:12`): no Playwright suite asserts any string touched.

## Browser checks

1. Hero name, desktop card at 1280px and 1440px: a long airline name wraps to a second line, the card grows, nothing overlaps "Only …".
2. Hero name, phone sheet at 390px and 320px: 28/44 plain text, whole names in the headline state, an ellipsis (never a mid-letter cut) beside "Only QR"; the hero band is still 96px.
3. Half tile at 390px and 320px, EN and RU: the name takes at most two lines, "Most flown · 24 flights" / «Чаще всего · 24 перелёта» may wrap in RU, nothing clips, the neighbouring tile keeps the same height.
4. Airline ring on desktop: the SVG is 280px with a 240px ring centred in it; codes sit outside the ring clear of the picked contour; a picked wedge's code turns `--text` and bold; narrow wedges and a single-wedge ring have no code; the bento row at 1280px and 1440px still lines up with the card 40px taller. Sheet ring unchanged, no codes.
5. Legend on desktop: the muted mono code before each top-five name; the applied "✓" still leads; long names still end in an ellipsis.
6. Airports rows on desktop: the whole 72px row tints with `--hover-surface` on hover (fine pointer) and on keyboard focus, with 6px corners; no tooltip unless the name runs past two lines. In the sheet: no tooltip unless the name is cut by the ellipsis.
7. Rankings Details: heading "By distance, time of day and year" on one line at 390px in EN and RU; RU may wrap at 320px, breaking at a space, chevron centred.
8. Inner disclosures in the patterns: same focus ring (2px, 2px offset), hover and pressed look as the sibling "Rank by year"; no inset box on hover, no selection contour while pressed; chevrons aligned. Flight length shows none until a legend row is picked, then an open "Filter by flight length"; Departure schedule shows a closed "How day and night are counted"; under a filter both read "Compare with the whole journal".
9. "Add times": an outlined dense button under the departure legend without opening anything; 44px hit area on a coarse pointer; it opens the Journal filtered to flights without times.
10. Captions: unfiltered, filtered, picked row, sole airline (one-flight account and a filter to one airline), EN and RU; the two-line caption clamp in the sheet holds for "2nd airport · 12 airport visits · 9% of visits in this selection".
11. Escape with focus on a mark, the figure button or "Only …" returns the hero to the leader on desktop; in the sheet Escape closes the sheet.
12. Narrator under Rankings follows the view: an Airlines line on Airlines, an Airports line on Airports, back to Airlines after leaving the chapter.
13. Airport return: open an airport from Rankings and go back; the Airports view and the picked row are restored.
14. Dark theme and reduced motion for all of the above.

## Copy for the owner to approve

New or reworded:

| Where | EN | RU |
| --- | --- | --- |
| Details heading (C4) | By distance, time of day and year | По дальности, времени суток и годам |
| Inner disclosure, filtered (C4) | Compare with the whole journal | Сравнение со всем журналом |
| Inner disclosure, departure schedule (C4) | How day and night are counted | Как считаются день и ночь |
| Inner disclosure, flight length (C4) | Filter by flight length | Фильтр по дальности |
| Baseline name: table header, total line, bump legend (C1) | Whole journal | Весь журнал |
| Chapter empty state button (C3, existing key) | Clear filters | Сбросить фильтры |
| Airline caption, leader (C5) | 24 flights · 35% of your flights | 24 перелёта · 35% ваших перелётов |
| Airline caption, picked row (C5) | 2nd airline · 12 flights · 17% of your flights | 2-я авиакомпания · 12 перелётов · 17% ваших перелётов |
| Airline share base under a filter (N5, from `display.tsx`) | of flights in this selection | перелётов в выборке |
| Airport share base, unfiltered (C5) | of all visits | всех посещений |
| Airport share base under a filter (N5) | of visits in this selection | посещений в выборке |
| Sole airline (N7) | your only airline | единственная авиакомпания |
| Sole airline under a filter (N7) | the only airline in this selection | единственная авиакомпания в выборке |
| Sole airport (N7) | your only airport | единственный аэропорт |
| Sole airport under a filter (N7) | the only airport in this selection | единственный аэропорт в выборке |
| Tile, full label (C5, C7) | Most flown airline | Самая частая авиакомпания |
| Tile, half label (C5, C7) | Most flown · 24 flights | Чаще всего · 24 перелёта |

Unchanged and still shown: "tied with …" / «… — столько же», "your home airport" / «ваш домашний аэропорт», "Only TK" / «Только TK», "Add times" / «Указать время», "Filter Overview" / «Фильтровать обзор», "Selected flights" / «Перелёты в выборке».

Removed: "Routes" / «Маршруты» (view option), "Top routes" / «Топ маршрутов», "route" / «маршрут» (ordinal noun), "Travel patterns" / «Привычки в путешествиях» (heading only; the glossary term stays), "Details" / «Подробности», "Lifetime comparison" / «Сравнение со всей историей», "Whole lifetime journal" / «Вся история перелётов», «Вся история», "of airport visits" / «посещений аэропортов» as a share base, "Top airline" / «Главная авиакомпания», "Top" / «Главная», "Clear filter" / «Сбросить фильтр».

## Checks run

All from the worktree root, after the last edit and after formatting.

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/sections/rankings src/client/airport-models/return-session.test.ts` | 8 files, 35 tests passed |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors (run after `ui-bus.ts` was narrowed by x-fixups) |
| `pnpm exec oxfmt` on the 14 changed files, then `pnpm exec oxfmt --check` on the same files | "All matched files use the correct format" |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/sections/rankings src/client/airport-models/return-session.ts src/client/airport-models/return-session.test.ts` | no findings, exit 0 |
| `node scripts/comments.mjs check` | "comments: 100 left in 17 files, none above baseline" |
| Search of `OV/sections/rankings` and `return-session.ts` for `<details`, `<summary`, "Clear filter'", "Travel patterns", "Whole lifetime journal", «Вся история», `routes`, "Routes", «Маршрут» | one hit, the test line `queryByRole('radio', { name: 'Routes' })` is null |

Regression proof: the new `return-session` test was run against the old three-value enum (temporary edit of my own file, then restored) and failed there. The other new and changed tests were not run against the old tree (no stash or checkout allowed); they assert names, roles and attributes the old code did not render (the name as hero value, the two-option control, the `Disclosure` buttons, `setRankingsView` calls, the link outside the disclosure, `.ov3-airline-legend-code`, `.ov3-ranking-hit` previews).

Not run, by rule: `pnpm test`, `pnpm lint`, `pnpm typecheck`, builds, Playwright, any server or browser.

## Open risks

1. `tallName` and `cutName` depend on real layout (`scrollHeight`, `scrollWidth`, `clientWidth`); jsdom reports 0, so the unit tests fake the getters. The real thresholds need the browser checks 6.
2. The desktop Airlines stage is 40px taller (280px SVG). The card is `layout: 'content'`, so it grows; the bento row needs a look at 1280px and 1440px.
3. The "Filter Overview" button inside `.ov3-pattern` is a `button`, so it still takes the pattern's own hover box, 3px focus offset and pressed contour on top of the shared button styles. This was so before the change; the spec excluded only the disclosure trigger.
4. The inner disclosure now uses the 15/24 `.ov3-card-more` style instead of 13px muted text (the spec says so); it is heavier than the old summary line.
5. The "Add times" count under the pattern is for the current Overview selection, while the Journal link lists every flight without a time; the list can be longer than the count (accepted in the spec).
6. A browser tab that stored the Routes view before the release loses its return snapshot once: the card opens on Airlines, nothing throws.
7. Half tile: the name can take two lines where the count took one, and the RU label can wrap, so the tile can be up to about 46px taller in RU (the spec's estimate); not checked in a browser.
8. The contract edits above are not made (DESIGN.md and `docs/` are frozen for this area), so DESIGN.md:561, :64, :362, :596, :608 and :576 describe the old behaviour until the contract pass.

## Review

Independent review of every file in this area against D3, N5, N7, C1, C3, C4, C5, C6, C7, C8, S8, S9, S12, D7 and D10 (merges 1, 3, 4) and the ten wave-1 request items. No earlier reviewer edits or partial Review section were found.

Checked and found correct:

- D3: `Category` is two values; no `'routes'`, `signCode`, `shortName`, `unit` or route branch remains in `rankings/` or `return-session.ts`; the schema enum is two values and `load()` drops a Routes snapshot through `safeParse`. The new return-session test resets modules, reads storage (the Airports control case restores) and would pass a Routes snapshot on the old three-value enum.
- N5/N7: `ofWhat` and `fact` follow the specified order (tie, home, sole, share); `scoped` uses `isEmptyFilter`, which ignores `scope`, so the All / Flights segment does not change the wording. Traced on the board fixture: 24/69 = 35%, 2025 filter 4/12 = 33% and 2/12 = 17%, QR filter sole; n1 airports tie with no "only"; one airline plus an airline-less flight keeps 50%.
- C5/C7: hero `value` is the name with `text: true` and no unit; tile uses `.ov3-cookie-name` (present in `cookie.css`), "Most flown" labels in EN and RU, dash state without detail.
- C4/C1/S9: `Disclosure` replaces `<details>`; the four `button` rules exclude `.ui-disclosure-trigger`; the `summary` rules are gone; "Whole journal" / «Весь журнал» in all three places; "Add times" sits outside the disclosure, secondary and dense, `/journal?missing=times`, daytime only.
- C6/S8/C3: two bus effects as requested, `onClear={r.clear}`, `t(S.clearFilters, locale)`; the bus type in `ui-bus.ts` is already `'airlines' | 'airports'`.
- S12/D7: sheet `preview={cutName}`, full-span `.ov3-ranking-hit` with `rx={6}` and tint rules that mirror `stage.css`; `dotRingSize(span, true)`, `code`, `labelled`, legend code only on desktop for named marked rows.
- Tests assert behaviour (names, roles, captions, attributes), and each new one fails on `HEAD` code by reading `git show HEAD:` of the section, tile, travel-patterns and return-session sources.
- No comments, no new tokens, no dead exports or CSS, RU plurals via `flights` / `visits`, no auditor vocabulary.

Fixed: nothing; no defect found in the code.

Remaining (browser only, cannot be decided here): items 1-14 of "Browser checks" above, in particular the 280px desktop ring in the bento row at 1280px and 1440px, the half tile height in RU at 320px, the sheet ellipsis beside "Only …", the `--hover-surface` row tint and the `tallName` / `cutName` thresholds.

New requests: none beyond those above.

Checks re-run by the reviewer: vitest on `sections/rankings` and `return-session.test.ts` (8 files, 35 tests passed); `tsc --noEmit` clean; oxlint clean; `oxfmt --check` clean on 22 files; `node scripts/comments.mjs check` "none above baseline".
