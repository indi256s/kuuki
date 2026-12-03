# Numbers that disagree (impeccable clarify, data side) — implementation spec

Verified against the worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` at `f9c7bd31` (branch `worktree-overview-audit-fixes`). All paths below are relative to that root. Line numbers are current in that commit. Nothing in the repository was changed while writing this.

Conventions that apply to every item:

- No code comments. A decision that needs explaining goes into the ADR bullet named in each section.
- Every new string has EN and RU. RU uses «вы», real plural forms through `formatCount` and `CountForms` (`apps/next/src/lib/format`).
- No new tokens and no edits to `apps/next/src/app/styles.css`. Every change reuses existing classes (`ov3-hero-note`, `ov3-sample`, `ov3-cookie-label`).
- "Scoped" always means `!isEmptyFilter(scope.filter)` from `packages/shared/src/overview/filter.ts:241`. It ignores the travel-scope segment (All / Flights / Ground) and an empty period, so switching the scope segment alone never changes share wording.
- The phrase for a filtered base is the one already on the page: "in this selection" / «в выборке» (`sections/crossings/section.tsx:229-230`, `sections/records/section.tsx:236-237`).
- Tests are colocated vitest files. No Playwright suite under `apps/next/tests` asserts any string touched here (checked by grep).

Fixture facts used for test expectations (computed from the JSON, not from a test run):

| Fixture | Facts |
| --- | --- |
| `packages/shared/src/overview/__fixtures__/board.json` | generatedAt 2026-10-07; 69 counted flights (66 logged, 3 awaiting), no ground, `passport.countries` 14; years 2014, 2017, 2018, 2019 (14), 2021 (6), 2022 (8), 2023 (9), 2024 (9), 2025 (12), 2026 (8); the only 4-flight month is 2019-09, next is 2019-04 with 3, every month from 2021 on has at most 2; month-of-year sums: July 11, then August 7 and September 7; airlines TK 24, QR 12, KL 7; 5 flights with no aircraft (2019, 2021, 2023, 2024, 2025: one each); in 2025: 12 flights, TK 4, BA 2, KL 2, Airbus 7, unknown 1; QR flights: 12, routes DOH-TBS 6 and DOH-NRT 3 |
| board, longest routes | directed today: DOH→AKL 14,535 ×1, NRT→DOH 8,207 ×1, DOH→NRT 8,151 ×2, JFK→LHR 5,408 ×1, BKK→HND 4,504 ×1; undirected: AKL-DOH 14,535 ×1, DOH-NRT 8,207 ×3, JFK-LHR 5,408 ×1, BKK-HND 4,504 ×1, DOH-MLE 3,236 ×1 |
| `__fixtures__/n10.json` | generatedAt 2026-10-07; ten flights, one per month January to October 2020; treemap evidence (8 logged rows): Asia 9, Americas 5, Europe 2 |
| `__fixtures__/n1.json` | one row TBS→IST, `state: 'awaiting'`, `suppressed: 2`, airline TK, `passport: { countries: 1, countryCodes: ['GE'] }`, regions GE and TR both `asia` |

Recommended commit order, because several items edit the same lines: N5 with N7 (one commit, same expression), then N4, N3, N6, N1, N2.

---

## N1 Regions disagree

### Status

confirmed.

### Evidence

- Treemap under the globe: `apps/next/src/client/overview/globe/country-treemap.tsx:65` builds every tile label as `` `${datum.name}: ${formatNumber(locale, datum.value)}` `` with no unit. Screenshot `scratchpad/a/live-d-countries.png` shows "Americas: 22 / Europe: 11 / Asia: 10" on a 27-flight account (sum 43).
- The only explanation is one sentence at `country-treemap.tsx:71-75` ("A flight can count in multiple countries. Transit excluded."), which does not say that a region is a sum, and the table column is called "Country evidence" (`:46`, `:137`).
- Continents: `apps/next/src/client/overview/sections/crossings/section.tsx:110-112` captions the chart "Flights to or from"; "Counted per airport, so a flight between two continents counts for both." exists only inside the collapsed Details (`:135-139`, rendered at `:263`).

### Root cause

Three independent differences, none labelled:

1. Two taxonomies. The treemap groups by the catalog's six regions through `payload.refs.regions[code]` (`apps/next/src/client/overview/globe/country-evidence.ts:29`), where Türkiye, Georgia, Russia and Kazakhstan are `asia` and the Americas are one region. Continents uses seven continents decided per airport, with coordinates splitting RU, KZ, TR and EG (`packages/shared/src/overview/continents.ts:51-70`). IST is Europe in Continents and Asia in the treemap.
2. Two units. A treemap region is the sum of its countries' values (`country-evidence.ts:38`), and a country gets one per flight that touches it (`rowCountries`, `:28`), so a flight between two countries of one region adds 2 to that region. Continents counts each flight once per continent (`continents.ts:72-83`, `:99-104`).
3. Two row bases. The treemap counts `row.state === 'logged'` only (`country-evidence.ts:27`); Continents counts every scoped row, logged and awaiting.

Both taxonomies are required by contract (see Contract), so the fix is labelling, not unification.

A neighbour already uses the unit word this fix adopts: the "Visits per country" list beside the globe (`apps/next/src/client/overview/globe/country-list.tsx:10-23`, counts built in `packages/shared/src/overview/globe.ts:64-71`) counts logged and awaiting flights plus completed ground trips, while the treemap counts logged flights only. Once both say "visits", a country can read higher in the list than on its treemap tile. The treemap's title already says "completed flights"; its note must say it too (Change step 5). The list is not changed by this package.

### Tests

Assert today's behaviour:

- `apps/next/src/client/overview/globe/country-treemap.test.tsx:32`, `:40`, `:67` find the tile with `/^Asia:/`. The regex still matches the new label; no edit needed.
- `apps/next/src/client/overview/globe/country-evidence.test.ts:6` pins logged-only weighted evidence. Unchanged: the model does not change.

Add (in `country-treemap.test.tsx`, same provider setup as the first test, n10 fixture):

1. After opening the disclosure, `screen.getByRole('button', { name: /^Asia: 9 visits/ })`, `/^Americas: 5 visits/`, `/^Europe: 2 visits/` exist. Fails today (labels are "Asia: 9").
2. The note text contains "add up their visits". Fails today.
3. The data table's third column header is "Visits" (`screen.getByRole('columnheader', { name: 'Visits' })`). Fails today ("Country evidence").
4. RU render (`locale="ru"`): a tile named `/^Азия: 9 посещений/`.

Add (new `apps/next/src/client/overview/charts/arc-treemap.test.tsx`): render `ArcTreemap` inside an `<svg>` with `width={400}`, `height={240}` and two points with values 3 and 1, `label` "Asia: 3 visits" / "Europe: 1 visit", `short` returning "Asia: 3" / "Europe: 1", `mark={() => ({})}` and `paint={() => ({ fill: 'var(--cat-region-asia)' })}` (a token, so the `kuuki/design-tokens` lint rule stays quiet). With those numbers the layout in `arc-treemap.tsx:7-59` gives a 300px tile and a 100px tile. The 100px tile has room for `Math.floor((100 - 20) / 8)` = 10 characters, so the 15-character full label does not fit and the 9-character short one does. Expect the wide tile's `<text>` to read "Asia: 3 visits" and the narrow tile's `<text>` to read "Europe: 1" with no "…". Fails today (no `short` prop; the narrow tile reads "Europe: 1…"). Do not use values 9 and 1: the small tile is then 40px wide and `arc-treemap.tsx:117` draws no plate at all below 70px, so the test would have nothing to read.

### Contract

- `DESIGN.md:564`: "seven rows: Europe, Asia, Africa, North America, South America, Oceania and Antarctica, counted per airport, not per country (Russia 19°–60°E, Kazakhstan west of 51.5°E and Turkish Thrace count as Europe; Egypt east of 32.6°E as Asia; the Americas split by a South America country list)". Same at `DESIGN.md:604`.
- `DESIGN.md:599`: "Continents | A continent | Nothing: the offer is hidden, as there is no continent facet".
- `GLOSSARY.md:126-127` (Travel region): "filters, totals and badges keep the catalog's six regions". The treemap's region tiles add the `regions` filter facet (`country-treemap.tsx:88`, `:127`), so they must stay the catalog's six.
- `DESIGN.md:616`: "GlobeCard adds a region/country evidence Treemap."
- `GLOSSARY.md:84-88` (transit) and `DESIGN.md:127` (D12) require the transit exclusion.
- `GLOSSARY.md:133-137` uses `visits` (in code font) for the airport aggregate in storage. User-facing Overview copy already calls a flight-in-a-country a "visit" (`apps/next/src/client/overview/globe/country-list.tsx:12-13`, `forms.visits` in `apps/next/src/client/overview/copy.ts:61-69`), so the unit word is established and does not conflict.

The fix contradicts no written line. Add to `DESIGN.md:616`, replacing "GlobeCard adds a region/country evidence Treemap." with:

> GlobeCard adds a region/country evidence Treemap. Its values are country visits: one per completed flight in each country, transit excluded, and a region is the sum of its countries. Every tile names that unit.

Add an ADR bullet to `docs/adr/0013-overview-journal-and-maps-client-decisions.md` beside the existing "Country list and treemap" bullet (line 160): "`CountryTreemap` labels its values as visits because a region tile is the sum of its countries and can exceed the flight count; Continents counts flights per airport on a different taxonomy, so the two are never meant to match."

### Change

`apps/next/src/client/overview/globe/country-treemap.tsx`

1. Import `formatCount` next to `formatNumber` and `forms` from `../copy`.
2. `:62-66` label becomes `` `${datum.name}: ${formatCount(locale, datum.value, forms.visits)}` ``. This is the accessible name, the tooltip and the plate text.
3. Pass `short={({ datum }) => `${datum.name}: ${formatNumber(locale, datum.value)}`}` to `ArcTreemap` (`:149-159`).
4. `:46` `countLabel`: EN `Visits`, RU `Посещения`.
5. `:71-75` note becomes:
   - EN: `One visit per completed flight in each country, transit excluded. Regions group countries and add up their visits, so a region can exceed your flight count.`
   - RU: `Одно посещение на завершённый перелёт в каждой стране, транзит не учитывается. Регионы объединяют страны и суммируют их посещения, поэтому число у региона может быть больше числа перелётов.`
   - "completed" / «завершённый» is deliberate: it is the word the title uses, and it separates these numbers from the "Visits per country" list, which also counts flights still waiting for confirmation and ground trips (see Root cause).
6. `:97-99` empty line, for one vocabulary: EN `No country visits from completed flights.`, RU `Нет посещений стран по завершённым перелётам.`
7. Title "Countries from completed flights" (`:41-42`) stays; tests and the audit both refer to it and it already names the row base.

`apps/next/src/client/overview/charts/arc-treemap.tsx`

Add an optional prop `short?: (point: ChartPoint<T>) => string` (`:63-75`). At `:87-91` choose the plate text in this order: the full `point.label` if `point.label.length <= room`; otherwise `short?.(point) ?? point.label`, truncated with "…" only if that still does not fit. The plate width at `:122` keeps using the chosen string's length. `ArcTreemap` has one caller, so nothing else changes.

Resulting strings: "Asia: 10 visits", "Europe: 1 visit"; «Азия: 10 посещений», «Америка: 22 посещения», «Европа: 1 посещение». Plates that are too narrow read "Asia: 10".

No change to `country-evidence.ts`, `continents.ts` or the Continents chapter by default (see Decision).

Edge states:

- No flights: first run shows no globe card. A zero-result filter and the one-flight fixture (its only row is awaiting, so no completed evidence) show the reworded empty line.
- About 5000 flights (aggregate mode): values come from weighted rows; `formatCount` groups thousands ("Asia: 3,412 visits").
- Ground scope: the treemap still returns null (`country-treemap.tsx:67`, ADR 0013 line 160).
- Dark theme: no colour change; plates keep `--surface` and `--text`.
- Reduced motion: nothing animated is added.
- Phone: the chart is narrower, so more plates fall back to the short form; the accessible name and the long-press tooltip still carry the unit. Check at 360px that no plate shows a truncated unit ("Asia: 9 vi…").
- Desktop: full labels wherever the tile is at least `label.length * 8 + 20` px wide.

### Acceptance

- Open "Countries from completed flights" on any account: every tile, tooltip and screen-reader name carries "visit(s)" / «посещени…» or, on a narrow plate, a bare number with no cut-off word.
- The note says a visit comes from a completed flight, and that a region adds up its countries and can exceed the flight count.
- The hidden data table's value column is "Visits" / «Посещения».
- Continents is unchanged and still reads "Flights to or from".
- The four new tests pass; the two existing treemap tests pass unedited.

### Size / Risk

S. Low: copy plus one optional prop on a single-caller chart.

### Decision

1. Label or unify. Unifying to one taxonomy is L and needs contract edits either way: a new continent facet (against `DESIGN.md:599`) or dropping the seven-piece Continents chapter (against `DESIGN.md:564`), or moving filters off the catalog's six regions (against `GLOSSARY.md:126-127`). Recommended default: label, as specified.
2. Whether Continents should also state its basis without opening Details. Recommended default: no change, since "Flights to or from" already names its unit and rule, and the sheet caption is a single-line ellipsis beside the Flights / Firsts control (`apps/next/src/client/overview/layout/chapter-card.css:133-138`), so a longer RU caption would be cut. If the owner wants it visible, change `crossings/section.tsx:112` to EN `Flights by airport location`, RU `Перелёты по месту аэропорта` (27 characters each, fits the sheet).

---

## N2 Hero card in All scope mixes bases

### Status

confirmed.

### Evidence

- `apps/next/src/client/overview/hero/hero-panel.tsx:59` prints `f.travelKm` in the Distance row (`:95-104`) with no qualifier. `packages/shared/src/overview/figures.ts:154-156` makes `travelKm` flights plus completed ground journeys in All scope, while the lead above it is `f.flights`.
- `hero-panel.tsx:60-69`: `countrySource` is the empty string when `f.countries.source === 'passport'` and `payload.derivedReady`, which is the default view (All scope, no filter; `figures.ts:121`, `:193-194`). That is the "10 countries & territories" with a blank label above a disclosure that lists 8 countries from completed flights. Other scopes read "by air", "by ground" or "in total".
- Screenshot `scratchpad/a/n1-d-0.png` shows the blank source label.

### Root cause

`hero-panel.tsx:60-69` treats the Passport total as needing no label, and the Distance row has no note for the ground share that `figures.ts:154-156` adds. `f.groundJourneys` and `f.distanceKm` are already on `Figures`, so the fix is client-only.

### Tests

Assert today's behaviour: none assert the source notes or the distance row (`apps/next/src/client/overview/page/overview-page.test.tsx` only locates the region "Totals for the period" at `:312`).

Add `apps/next/src/client/overview/hero/hero-panel.test.tsx` (jsdom). Render `<HeroPanel />` inside `OverviewProvider` exactly as `globe/country-treemap.test.tsx:20-30` does, with `vi.mock('next/navigation', …)` as in `overview-page.test.tsx:10-14`, and pass the filter through `prefs={{ ...DEFAULT_PREFS, filter }}`. Use `board.json` and a variant `withGround` that adds the ground journey literal from `overview-page.test.tsx:251-268` (rail, completed, 2024-05-01, countries `['DE']`, `distanceKm: 500`). Query inside `screen.getByRole('region', { name: 'Totals for the period' })`.

| Case | Expect |
| --- | --- |
| `withGround`, no filter | "includes 500 km by ground" and "in your Passport" (both fail today) |
| `withGround`, `{ scope: 'flights' }` | no text matching /by ground/; "by air" |
| `withGround`, `{ period: { years: [2024] } }` | "includes 500 km by ground"; "by air and ground" (fails today: "in total") |
| `withGround`, `{ airlines: ['QR'] }` | no "includes"; "by air" (fails today: "in total") |
| `withGround`, `{ scope: 'ground' }` | lead "Distance" with 500 km; "by ground"; no "includes" |
| `board` (no ground), no filter | no "includes"; "in your Passport" (fails today: blank) |
| `{ ...board, derivedReady: false }`, no filter | "last published total" |
| `withGround`, no filter, `locale="ru"` | «включая 500 км по земле», «в паспорте» |
| `withGround`, `{ period: { years: [2024] } }`, `locale="ru"` | «по воздуху и по земле» |

Scope the checks to the rows, not to the whole region. "No includes" means the distance row (`[data-record="km"]`) contains no `.ov3-hero-note`; the source is the first `.ov3-hero-note` inside `[data-record="countries"]` (the second is the airports line). The region also holds the narrator footer, whose ground-share lines talk about the ground as well (`apps/next/src/client/overview/narrator/corpus.ts:902-915`, RU «по земле»), so a region-wide regex can pass or fail for the wrong reason. Collapse the table into one `it.each`.

### Contract

- `DESIGN.md:535`: "The figures card leads with flights, then labelled rows for distance, flight time and geography. Airports stay with countries and territories. Ground leads with distance and retains geography, without flight-only facts."
- `DESIGN.md:549`: "Countries and territories retain their count-dependent noun and source; airports are the geography sub-line."
- `DESIGN.md:551`: "Country source, last-published/pending labels and filtered-zero dashes remain tied to real scoped data."
- `DESIGN.md:80`: "Displayed durations and distances use plain figures, without approximation prefixes or captions explaining estimates. Missing-data and partial-coverage states retain their labels." The new distance note is a composition label, not an estimate caption, so it does not contradict this line, but the contract should say so.
- `GLOSSARY.md:107-112` (Passport): "Its visited-country total counts each pressed country once; pending stamps and planned journeys do not increase it."
- `docs/plans/2026-10-15-overview-ground-handoff.md:36`: "totals agree: Всё 110,534 km = 109,166 flights + 1,368 ground; countries 10 (Passport) / 8 by air / 4 by ground". The All-scope sum is deliberate.

Replace in `DESIGN.md:549` the sentence "Countries and territories retain their count-dependent noun and source; airports are the geography sub-line." with:

> Countries and territories retain their count-dependent noun and always name their source (in your Passport, last published total, by air, by ground, or by air and ground); airports are the geography sub-line. In the All scope the distance row adds an "includes N km by ground" note whenever completed ground journeys contribute, so the total reconciles with the flight count above it; this is a composition label, not an estimate caption.

Add an ADR bullet to `docs/adr/0013-…md` next to line 86: "`HeroPanel` never leaves the country source blank: the unfiltered All scope reads the Passport total and says so, because the disclosure below it lists only countries from completed flights. The All-scope distance is flights plus completed ground journeys and names the ground part, computed from the two rounded figures so the three scope readings add up."

### Change

`apps/next/src/client/overview/hero/hero-panel.tsx` only. No CSS: `.ov3-hero-note` (`hero.css:100-108`) is already a block-level muted 13px line inside the `dd`.

1. `copy` object (`:26-35`): remove `allTravel`; add
   - `passport: { en: 'in your Passport', ru: 'в паспорте' }` (same wording as `apps/next/src/client/import/route-copy.ts:15`),
   - `airAndGround: { en: 'by air and ground', ru: 'по воздуху и по земле' }`.
2. `:60-69` becomes total over the four sources, never empty:
   - `passport` → `payload.derivedReady ? copy.passport : copy.lastPublished`
   - `ground` → `copy.byGround`
   - `all` with `f.groundJourneys > 0` → `copy.airAndGround`
   - otherwise (`by_air`, or `all` with no completed ground journey in scope) → `copy.byAir`
3. Distance row (`:95-104`): after the unit span add `<span className="ov3-hero-note">…</span>` when `!zero && f.scope === 'all' && groundKm > 0`, where `groundKm = Math.round(f.travelKm) - Math.round(f.distanceKm)`. Text: EN `` `includes ${formatNumber(locale, groundKm)} km by ground` ``, RU `` `включая ${formatNumber(locale, groundKm)} км по земле` ``. The same difference is already computed in `apps/next/src/client/overview/narrator/triggers.ts:810`.

On the audit account this reads: 27 flights; Distance 111,098 km, "includes 1,932 km by ground"; Geography 10 countries & territories, "in your Passport", 23 airports.

Edge states:

- No flights: first run renders `FirstRun`, not `HeroPanel` (`page/overview-page.tsx:273`).
- One flight (`n1.json`): "1 country or territory", "in your Passport", "2 airports"; no distance note.
- About 5000 flights: grouped numbers in the note; nothing else changes.
- Zero-result filter: values are dashes; the distance note is hidden by `!zero`; the source note stays, as it does today.
- Flights scope: no distance note; "by air".
- Ground scope: the lead is distance and the distance row is not rendered (`:93`); "by ground".
- All scope with an aviation facet: ground is excluded by `groundMatches` (`packages/shared/src/overview/filter.ts:166`), so no note and "by air".
- Dark theme: `--text-muted` on the card surface, the same pairing as the airports line.
- Reduced motion: nothing animated.
- Phone and narrow cards: the note is a block inside the value cell and wraps with `text-wrap: pretty`; below 15rem, where labels and values stack, it stays under its value.

### Acceptance

- Default view of an account with ground travel: the distance row carries "includes N km by ground", and Flights-scope distance plus N equals the All-scope distance.
- The geography row has a source line in every scope and filter combination; none is blank.
- Switching All → Flights → Ground reads "in your Passport" → "by air" → "by ground".
- The new test file passes; `overview-page.test.tsx` passes unedited.

### Size / Risk

S. Low: one component, additive copy.

### Decision

Keep the All-scope distance as the sum and label it (recommended, matches the ground handoff), or show flights-only distance in All and move ground to its own row. The second needs a change in `figures.ts` and the narrator triggers that read `travelKm`, and breaks "totals agree" from the handoff; not recommended.

---

## N3 Rhythm headline

### Status

confirmed.

### Evidence

- `apps/next/src/client/overview/sections/rhythm/section.tsx:65` limits History to `data.years.slice(0, 6)` unless "Show all years" is pressed; `:68-74` builds `rows` from those years only; `:89-101` takes the headline as the largest of those rows and, on a tie, the latest, with no mention of the tie; `:181-187` captions it "Record month on the chart · by flights".
- `apps/next/src/client/overview/sections/rhythm/grids.tsx:58` scales the grid by `baseline.max[metric]` (whole journal) and `:93-107` prints "Share of your record month: N". On `board.json` the headline is July 2026 with 2 flights while the legend says 4 flights (2019-09 is hidden behind "Show all years, 2014–2020", `grids.tsx:274-279`). Screenshot `scratchpad/a/board-d-3.png`.
- Phone tile: `apps/next/src/client/overview/sections/rhythm/tile.tsx:33-36` prints "Busiest month · N flights" from `data.busiestMonthOfYear`, a month-of-year sum over every year (`packages/shared/src/overview/rhythm.ts:47-58`). Same words, different measure, no label.
- Records' "Busiest year … Peak: September, 4 flights" (`sections/records/section.tsx:266-303`) is a third, correctly labelled measure and needs no change.

### Root cause

The History headline is computed from the visible rows instead of the scoped history, ties are resolved silently, the caption says "on the chart" without saying which years the chart holds, and the month-of-year measure on the tile and in Seasonality carries no "all years" label even though the Details column already uses one (`section.tsx:221`).

### Tests

Assert today's behaviour, in `apps/next/src/client/overview/sections/rhythm/section.test.tsx`:

- `:148-150` expects the caption to contain "Busiest month · longest gap 11 months". Update to "Busiest month · all years · longest gap 11 months" (the `marches()` fixture spans 2020–2022).
- `:104` `/^Share of your record month: \d+ flights?$/`: unchanged, the unfiltered legend string stays.
- `:186-205` History test: hero "March 2022" stays (latest of a 12-way tie over all years, all of which are on screen); `getByRole('table', { name: 'Year by month' })` stays because `gridCaption` in `grids.tsx:91` does not change.

Add to the same file (import `board.json` beside `n10.json`, and `Tile` from `./tile`; stub `IntersectionObserver` as the History test does at `:187`):

1. All-time record. `admit(board)`, render `<Section span="full" />`: hero value "September 2019"; hero unit "4 flights"; `.ov3-card-caption` reads "Record month · outside the years shown"; `.ov3-card-chart-caption-text` reads "Year by month · 2021–2026". Fails today (hero "July 2026", caption "Record month on the chart · by flights", chart caption "Year by month").
2. Show all years. Click the button named `/^Show all years/`: caption becomes "Record month"; chart caption "Year by month · 2014–2026".
3. Two-way tie. Clone n10, take `march = payload.rows[2]` as `marches()` does, push `{ ...march, id: 11, date: '2020-03-20' }`, `{ ...march, id: 12, date: '2021-04-02' }`, `{ ...march, id: 13, date: '2021-04-20' }`: hero "April 2021", caption "Record month · tied with March 2020". Fails today.
4. Many-way tie. `admit(marches())`: caption "Record month · tied with 11 other months". Fails today.
5. Filter. `admit(board, 'owner-a', { airlines: ['TK'] })`: caption starts "Record month in this selection"; the grid legend reads `/^Share of your whole-journal record month: 4 flights$/`. Fails today.
6. Metric. With `admit(board)`, switch the grid's metric control to Distance: caption contains "by flights". With Flights selected it does not.
7. Tile, several years. `admit(marches())`, `render(<Tile span="half" />)`: text "Busiest month · all years · 3 flights". Fails today.
8. Tile, one year. `admit(fixture)` (n10): text "Busiest month · 1 flight", no "all years".
9. RU. Same as test 3 with `locale: 'ru'` in the admitted context: caption «Рекордный месяц · март 2020 — столько же».
10. Number format (also covers N6): in the Years view of a payload where one year has at least 1,000 flights, the column label reads "1,200", not "1200". Build it by setting `weight: 1200` on `rows[0]` of a cloned board (2014-03-28, the only flight of 2014, so that year totals exactly 1,200 and becomes the headline, whose column is the labelled one); weights are summed in either mode (`packages/shared/src/overview/figures.ts:96-105`), as `packages/shared/src/overview/records.test.ts:77-83` relies on. Read the label inside the chart (`stage().getByText('1,200')`), because the hero unit also prints "1,200 flights" and already groups it today.

### Contract

- `DESIGN.md:565` (Rhythm row): "Calendar: twelve month columns summed over every year; the reading starts at the busiest month. Over time: one column per year, starting at the busiest year (the latest of a tie)." and '"Year by month" (year/month heat grid with a Flights/Distance/Hours control, share of the whole-journal busiest month for that metric)'. The control names in this row are out of date (the code has History / Seasonality / Years); that is not part of this package.
- `DESIGN.md:582`: "Multi-year desktop Rhythm defaults to History, promoting the year-by-month matrix alongside Seasonality and Years. History selects an exact dated month locally; explicit filtering applies that month. The matrix initially shows the latest six scoped years, offers all years in a bounded scroll area, and retains its metric legend, missing-measurement outlines and accessible table. Its hero and illustration remain flight-based while the metric changes the heat scale."
- `DESIGN.md:600`: "Rhythm | Seasonality: a month. Years: a year. Desktop History: a dated month".

No line defines the History headline, so nothing is contradicted. Keeping six years as the initial view and "the latest of a tie" honours both lines.

Replace in `DESIGN.md:565` the two sentences quoted first above with:

> Calendar: twelve month columns summed over every year; the reading starts at the busiest month, labelled "all years" (as on the phone tile) whenever the scope spans more than one year. Over time: one column per year, starting at the busiest year (the latest of a tie). A tied headline names the other month or year, or counts them when there are several.

Replace in `DESIGN.md:582` the last two sentences quoted above ("The matrix initially shows … heat scale.") with:

> The matrix initially shows the latest six scoped years, names the years on screen in its caption, offers all years in a bounded scroll area, and retains its metric legend, missing-measurement outlines and accessible table. Its hero is the record month across every scoped year, not only the years on screen: the latest of a tie, with the tie named, and a note when that month is outside the years shown. Hero and illustration remain flight-based while the metric changes the heat scale; under a filter the legend names its whole-journal base.

Add an ADR bullet to `docs/adr/0013-…md`: "Rhythm History reads its headline from every scoped month up to today, while the pick cycle and the grid stay on the years shown; the stamper's marks cover the same full list so the headline can sit outside the visible years. The month-of-year sum (tile, Seasonality) is a different measure and says 'all years'."

### Change

`apps/next/src/client/overview/sections/rhythm/section.tsx`

1. Imports: add `isEmptyFilter` from `@kuuki/shared/overview/filter`; add `number` and (from N5) `shareBase` to the `../rankings/display` import.
2. Beside `MONTHS` (`:25-33`) add two `CountForms`:
   - `OTHER_MONTHS`: en `{ one: '{count} other month', other: '{count} other months' }`; ru `{ one: 'ещё {count} месяц', few: 'ещё {count} месяца', many: 'ещё {count} месяцев', other: 'ещё {count} месяца' }`.
   - `OTHER_YEARS`: en `{ one: '{count} other year', other: '{count} other years' }`; ru `{ one: 'ещё {count} год', few: 'ещё {count} года', many: 'ещё {count} лет', other: 'ещё {count} года' }`.
3. Replace `:68-107` so that the headline, the reading lookup and the stamper use a pool that, in History, is every scoped month up to today:

```ts
const today = payload?.generatedAt.slice(0, 7) ?? ''
const dated: Row[] = history && data ? data.cells.filter((row) => row.key <= today) : []
const rows: Row[] = !data
  ? []
  : history
    ? dated.filter((row) => historyYears?.includes(row.year))
    : calendar
      ? monthTotals(data).map((count, index) => ({
          key: monthKey(index + 1),
          flights: count,
          month: index + 1,
          year: 0,
        }))
      : (scope?.figures.byYear ?? []).map((row) => ({
          key: yearKey(row.year),
          flights: row.flights,
          month: 0,
          year: row.year,
        }))
const pool = history ? dated : rows
const filled = rows.filter((row) => row.flights > 0)
const peak = pool.reduce((max, row) => Math.max(max, row.flights), 0)
const record = peak > 0 ? pool.filter((row) => row.flights === peak) : []
const busiest = calendar
  ? data?.busiestMonthOfYear
    ? monthKey(data.busiestMonthOfYear.month)
    : null
  : (record.reduce<Row | null>((best, row) => (!best || row.key > best.key ? row : best), null)
      ?.key ?? null)
const peers = record.filter((row) => row.key !== busiest)
const r = useReading(
  (history ? rows : filled).map((row) => row.key),
  busiest,
)
const at = pool.findIndex((row) => row.key === r.reading)
const reading = at < 0 ? null : pool[at]
```

   `useReading` accepts a headline that is not among its keys (`apps/next/src/client/overview/layout/use-reading.ts:30-35`), and `next()` from such a headline goes to the first key (`:55-60`), so the figure button keeps cycling the visible months. `total` (`:108`), `rank` (`:150`), `points`, `ticks` and `layout` keep using `rows`.
4. `:114-119`: the History branch of `marks` maps `pool`, not `rows`, so `at` indexes the same list. `RhythmStamper` already takes a list of any length (it does today with "Show all years").
5. Captions (`:152-189`). Add before them:

```ts
const scoped = !!scope && !isEmptyFilter(scope.filter)
const others = calendar || history ? OTHER_MONTHS : OTHER_YEARS
const tie = !peers.length
  ? ''
  : peers.length === 1
    ? copy(locale, `tied with ${nameOf(peers[0])}`, `${nameOf(peers[0])} — столько же`)
    : copy(
        locale,
        `tied with ${formatCount('en', peers.length, others)}`,
        `${formatCount('ru', peers.length, others)} — столько же`,
      )
const allYears = (data?.years.length ?? 0) > 1
```

   Then, joining non-empty parts with `' · '`:

   | View, state | EN parts | RU parts |
   | --- | --- | --- |
   | Seasonality, headline | `Busiest month · all years` (or `Busiest month` when `!allYears`); then `tie`, else `longest gap {MONTHS}` when a gap exists | `Самый активный месяц · все годы` (or `Самый активный месяц`); then `tie`, else `самый долгий перерыв — {MONTHS}` |
   | Years, headline | `Busiest year`; then `tie`, else `{share} {shareBase}` | `Самый активный год`; then `tie`, else `{share} {shareBase}` |
   | Seasonality, picked | `{ordinal} busiest month · {share} {shareBase}` | `{ordinal} по загруженности месяц · {share} {shareBase}` |
   | Years, picked | `{ordinal} busiest year · {share} {shareBase}` | `{ordinal} по загруженности год · {share} {shareBase}` |
   | History, headline | `Record month` (or `Record month in this selection` when `scoped`); `by flights` only when `metric !== 'flights'`; `tie`; `outside the years shown` when `!historyYears?.includes(reading.year)` | `Рекордный месяц` (or `Рекордный месяц в выборке`); `по перелётам`; `tie`; `вне показанных лет` |
   | History, picked | unchanged: `{share} of shown flights` | unchanged: `{share} перелётов на графике` |

   `shareBase(locale, scoped)` is the helper N5 adds; without N5 keep "of your flights" / «перелётов».
6. Chart caption (`:191-195`), History branch: `Year by month · {first}–{last}` / `Год по месяцам · {first}–{last}` where `first = historyYears.at(-1)` and `last = historyYears[0]` (History needs at least two years, so it is always a range; use the en dash as `grids.tsx:278` does). In History this string is only the visible caption: `chart.table` is undefined there and the grid names its own table with `gridCaption`.
7. `StageColumns` (`:302-319`): add `format={(point) => number(locale, point.datum.flights)}` so Years and Seasonality columns group thousands (see N6).

`apps/next/src/client/overview/sections/rhythm/grids.tsx`

8. `:93-107`: when `!isEmptyFilter(filter)` use `Share of your whole-journal record month` / `Доля от рекордного месяца за весь журнал`, and for the other metrics `… by distance` / `… по расстоянию` and `… by hours` / `… по часам` appended to those. Unfiltered strings stay as they are. Import `isEmptyFilter` from `@kuuki/shared/overview/filter`.

`apps/next/src/client/overview/sections/rhythm/tile.tsx`

9. `:33-36`: the label is `Busiest month · all years` / `Самый активный месяц · все годы` when `data.years.length > 1`, else `Busiest month` / `Самый активный месяц`, followed as today by `` ` · ${flights(locale, busiest.flights)}` ``. `.ov3-cookie-label` wraps freely (`sections/cookie.css:9-16`), so the longer RU label takes three lines on a half tile; that is accepted (see Decision).

Resulting readings on the audit account: desktop "May 2025 · 4 flights · Record month · tied with April 2024"; phone tile "May · Busiest month · all years · 5 flights"; phone sheet "May · 5 flights · Busiest month · all years · longest gap N months". On `board.json`: desktop "September 2019 · 4 flights · Record month · outside the years shown", chart caption "Year by month · 2021–2026", legend "Share of your record month: 4 flights".

Edge states:

- No flights, one flight, or fewer than two months: Rhythm is below its gate (`rhythm.ts:34`) and shows its existing empty state.
- Single-year scope or a sheet: no History view (`:58`); Seasonality and the tile omit "all years"; ties still named.
- About 5000 flights: `pool` is at most 12 × years rows; the stamper already handles this length when all years are shown. Column labels gain grouping.
- Zero-result or too-narrow filter: existing empty state.
- Ground scope: no aviation chapters are rendered.
- Dark theme: no colour change.
- Reduced motion: unchanged; `RhythmStamper` already gates the stamp on `reducedMotion()` (`figure.tsx:56`).
- Phone sheet: hero caption clamps to two lines (`layout/chapter-card.css:245-252`). The longest RU Seasonality headline, «Самый активный месяц · все годы · самый долгий перерыв — 11 месяцев», is 66 characters and fits; a tie replaces the gap rather than adding to it, to stay within two lines.
- Desktop: Rhythm uses `layout: 'content'`, where the hero caption and chart caption wrap (`chapter-card.css:358-384`).

### Acceptance

- On a journal whose record month lies outside the latest six years, the desktop headline shows that month and its count, says it is outside the years shown, and, with no filter and the Flights metric, the legend's "record month" count equals the headline count.
- Pressing "Show all years" removes "outside the years shown" and changes the chart caption range.
- With two months tied for the record, the headline is the later one and names the other; with more, it counts them.
- Under any filter the History caption says "in this selection" and the legend says "whole-journal".
- The phone tile and the Seasonality headline say "all years" on a multi-year scope and never on a single-year one.
- Tests 1–10 pass; the updated assertion at `section.test.tsx:148-150` passes.

### Size / Risk

M. Medium: the reading and stamper index now come from a different list than the pick cycle. The risk is an off-by-list error between `pool` and `rows`; tests 1, 2 and the existing History test cover it.

### Decision

1. Keep six years as the initial History view with an "outside the years shown" note (recommended; honours `DESIGN.md:582`), or open all years automatically when the record month is hidden.
2. Accept a three-line RU label on the half-width phone tile (recommended), or shorten the tile to `Busiest month · N flights` and rely on the sheet for "all years". The second leaves the audit's desktop/phone point half open.
3. Ties in Seasonality and Years were not reported but are the same defect and cost three lines here; included by default. Drop them if the owner wants History only.

---

## N4 Aircraft phone tile

### Status

confirmed.

### Evidence

`apps/next/src/client/overview/sections/aircraft/tile.tsx:37-39` prints `shareText(top.share)`; `makerRows` (`sections/aircraft/model.ts:16-26`) divides by every live flight, unknown included. `tile.tsx:44-49` then prints "Based on {typed} of {total} flights with an aircraft". 44% is 12 of 27, yet the line implies a base of 22. The same line appears in the desktop Details for the Makers view (`sections/aircraft/section.tsx:205-215`), where it is equally wrong; it is right only for Fleet, whose shares divide by `typed` (`section.tsx:70`).

### Root cause

The coverage line describes Fleet's denominator but is shown with Makers' shares. Maker shares must keep unknown flights in the denominator (see Contract), so the line is what has to change. `makerOf` (`packages/data/src/aircraft-makers.ts`) returns `unknown` for a missing aircraft and for an unrecognised type, so the count to show is the Unknown row's flights, not `total - typed`.

### Tests

Assert today's behaviour:

- `apps/next/src/client/overview/sections/aircraft/section.test.tsx:116-119` ('the tile shows the headline share and maker') expects "55% Airbus": stays.
- `apps/next/src/client/overview/page/overview-page.test.tsx:62` finds "Most flown maker" on the mobile tile: stays, the label is not touched.

Add to `aircraft/section.test.tsx`:

1. Tile, board: `screen.getByText('Share of all 69 flights, 5 with an unknown maker')` and `screen.queryByText(/^Based on/)` is null. Fails today ("Based on 64 of 69 flights with an aircraft").
2. Section, Makers view (default), Details opened: the coverage paragraph (`.ov3-card-coverage`) reads the same sentence; after switching to Fleet it reads "Based on 64 of 69 flights with an aircraft".
3. Tile with every flight typed and recognised (clone the board, set `aircraft: 'A320'` on the five rows where it is null): no `.ov3-sample` element.
4. RU tile: «Доля от всех 69 перелётов, из них 5 с неизвестным производителем».

The file's `admit(filter)` reads the module-level `payload`; give it an optional payload argument for test 3 and set `locale: 'ru'` on `context.current` for test 4.

### Contract

- `DESIGN.md:567`: 'A dense Makers / Fleet control (default Makers) with a "Based on N of M flights with an aircraft" line.'
- `DESIGN.md:612`: "Unknown evidence has a neutral outline and remains in every percentage denominator."
- `GLOSSARY.md:282-288` (Maker slot): "Unknown covers absent or unrecognized aircraft."

The fix refines `DESIGN.md:567`. Replace the quoted sentence with:

> A dense Makers / Fleet control (default Makers). Fleet shares use flights with an aircraft and carry a "Based on N of M flights with an aircraft" line. Maker shares keep every flight in the denominator, so Makers and the phone tile carry "Share of all M flights, N with an unknown maker" whenever a maker is unknown, and no line otherwise.

### Change

`apps/next/src/client/overview/sections/aircraft/model.ts`: add

```ts
export function makerBase(
  locale: Locale,
  rows: readonly MakerRow[],
  total: number,
  scoped: boolean,
): string | null
```

It returns null when the `unknown` row is absent or has 0 flights. Otherwise (`N` = `formatNumber(locale, unknown)`):

| | EN | RU |
| --- | --- | --- |
| unfiltered | `` `Share of all ${formatCount('en', total, forms.flightsOf)}, ${N} with an unknown maker` `` | `` `Доля от всех ${formatCount('ru', total, forms.flightsOf)}, из них ${N} с неизвестным производителем` `` |
| scoped | `` `Share of all ${formatCount('en', total, forms.flightsOf)} in this selection, ${N} with an unknown maker` `` | `` `Доля от всех ${formatCount('ru', total, forms.flightsOf)} в выборке, из них ${N} с неизвестным производителем` `` |

`forms.flightsOf` (`apps/next/src/client/overview/copy.ts:16-24`) already holds the RU genitive forms («21 перелёта», «69 перелётов») and is used the same way after «из» in `sections/records/section.tsx:312`, so the count sits inside the phrase in both languages. Do not write «Доля от всех перелётов: 69»: it reads as "the share is 69". `N` stands alone after «из них», so it needs no noun agreement. Imports: `formatCount`, `formatNumber`, `type Locale` from `../../../../lib/format`; `forms` from `../../copy`.

`apps/next/src/client/overview/sections/aircraft/tile.tsx`: keep `makerRows(data)` whole (`:16`), drop the `CoverageNote` import and element (`:44-49`), and render `{base ? <p className="ov3-sample">{base}</p> : null}` with `base = made ? makerBase(locale, made.rows, made.total, !isEmptyFilter(scope.filter)) : null`. `.ov3-sample` comes from `sections/rankings/below.css`, already loaded through `../rankings/display`.

`apps/next/src/client/overview/sections/aircraft/section.tsx:205-215`: `coverage` is `makerBase(…)` in the Makers view and the existing "Based on {n} of {m} flights with an aircraft" sentence in the Fleet view.

On the audit account the tile reads "44% Airbus · Most flown maker · Boeing 37% · Share of all 27 flights, 5 with an unknown maker".

Edge states:

- No flights, one flight, or fewer than five flights with an aircraft: Makers is below its gate (`packages/shared/src/overview/makers.ts:27`), so the tile shows "—" (`tile.tsx:25`) and the card its empty state; no line.
- Five or more flights with an aircraft, every maker known: no line. Every maker unknown: the tile is blank by `plan.blank`.
- About 5000 flights: grouped numbers ("Share of all 5,012 flights, 37 with an unknown maker").
- Filter: the scoped variant; zero-result filter shows the empty state.
- Ground scope: not rendered.
- Dark theme, reduced motion: unaffected.
- Phone: Aircraft is always a full-width tile (`mobile/tiles.ts:12-15`), so the sentence has the whole text column.
- Desktop: the line is in Details, as the coverage line is today.

### Acceptance

- The tile no longer shows a "Based on … with an aircraft" line; when any maker is unknown it shows the "Share of all …" line and the percentage above it equals maker flights divided by the M in that line.
- Desktop Makers Details shows the same line; Fleet Details still shows "Based on N of M flights with an aircraft".
- Tests 1–4 pass.

### Size / Risk

S. Low.

### Decision

None. The denominator is fixed by `DESIGN.md:612`.

---

## N5 Shares under a filter

### Status

confirmed.

### Evidence

`apps/next/src/client/overview/sections/rankings/section.tsx:187-190` sets `ofWhat` to "of your flights" / "of airport visits" whatever the filter, although `scoped` is already computed at `:91`; `:199` and `:204` print it. With the airline filter on QR the share is 12 of 12. The same unconditional base phrase is in `sections/rhythm/section.tsx:164-165`, `:171-172`, `:176-177` ("of your flights") and `sections/aircraft/section.tsx:123-124`, `:139-140` ("of all flights"). `sections/routes/section.tsx:254-255` says "of flights", which claims no base and stays.

### Root cause

Share captions hard-code the unfiltered base.

### Tests

Assert today's behaviour: none assert the phrase (`rankings/section.test.tsx:46-48` matches only `/^2nd airline · Qatar Airways/`).

Add to `apps/next/src/client/overview/sections/rankings/section.test.tsx` (board fixture, existing `admit(filter)`; read `.ov3-card-caption`):

1. `admit()`: "Turkish Airlines · 35% of your flights" (24 of 69). Guards the unfiltered wording.
2. `admit({ period: { years: [2025] } })`: "Turkish Airlines · 33% of flights in this selection" (4 of 12). Fails today.
3. Same filter, pick the second row: caption ends "of flights in this selection".
4. `admit({ airlines: ['QR'] })`: caption contains neither "of your flights" nor "100%" (the exact text is N7's). Fails today.
5. `admit({ airlines: ['QR'] })`, Routes view: "DOH ↔ TBS · 50% of flights in this selection" (6 of 12).
6. `admit({ period: { years: [2025] } })`, Airports view, pick the second row: caption ends "of visits in this selection".
7. RU, `{ period: { years: [2025] } }`: «Turkish Airlines · 33% перелётов в выборке».

Add to `aircraft/section.test.tsx`: `admit({ period: { years: [2025] } })`, pick Unknown: caption "8% of all flights in this selection have an unknown maker" (1 of 12), and `.ov3-card-chart-caption-text` reads "All flights in this selection by maker" (fails today: "All flights by maker"). Unfiltered, pick Unknown: "7% of all flights have an unknown maker" and the chart caption "All flights by maker" (unchanged wording).

For the RU cases in these three files, the shared `admit` helpers set `locale: 'en'`; override it with `context.current = { ...context.current, locale: 'ru' }` before rendering, as `rhythm/section.test.tsx:110` does.

Add to `rhythm/section.test.tsx`: `admit(marches(), 'owner-a', { period: { years: [2020, 2021, 2022] } })` (keeps all twelve flights but is a filter), Seasonality, click May: caption "2nd busiest month · 8% of flights in this selection". The unfiltered counterpart reads "2nd busiest month · 8% of your flights".

### Contract

`DESIGN.md:561`: "the hero is the leader's flights with its name (a tie names the other)" and "each sized by its share of all flights in scope; the hero and the centre read the picked airline's count and share". Nothing is contradicted. Replace "the hero is the leader's flights with its name (a tie names the other)." with (this wording also covers N7):

> the hero is the leader's flights with its name (a tie names the other; a sole airline, airport or route says so instead of showing a 100% share). A share names its base: "of your flights", or "of flights in this selection" once a filter narrows it.

Add an ADR bullet to `docs/adr/0013-…md`: "A share caption names the filtered base ('in this selection') whenever `isEmptyFilter` is false; the travel-scope segment is not a filter for this purpose."

### Change

`apps/next/src/client/overview/sections/rankings/display.tsx`: add

```ts
export const shareBase = (locale: Locale, scoped: boolean) =>
  scoped
    ? copy(locale, 'of flights in this selection', 'перелётов в выборке')
    : copy(locale, 'of your flights', 'ваших перелётов')
```

`rankings/section.tsx:187-190`:

| Category | Unfiltered | Scoped |
| --- | --- | --- |
| airlines, routes | `shareBase(locale, false)`: "of your flights" / «ваших перелётов» | "of flights in this selection" / «перелётов в выборке» |
| airports | "of airport visits" / «посещений аэропортов» (unchanged) | "of visits in this selection" / «посещений в выборке» (the hero unit already says "airport visits", and the shorter form keeps the picked-row caption within the sheet's two lines) |

`rhythm/section.tsx`: the three share captions use `shareBase(locale, scoped)` (specified in N3 step 5). RU unfiltered becomes «… · 35% ваших перелётов», matching Rankings.

`aircraft/section.tsx`: with `scoped = !!scope && !isEmptyFilter(scope.filter)`,

- `:121-125`: scoped → `` `${share} of all flights in this selection have an unknown maker` `` / `` `${share} всех перелётов в выборке с неизвестным производителем` ``.
- `:137-141`: scoped → `` `${share} of all flights in this selection` `` / `` `${share} всех перелётов в выборке` ``.
- `:95-98`, Makers chart title: scoped → `All flights in this selection by maker` / `Все перелёты в выборке по производителям`; unfiltered stays `All flights by maker` / `Все перелёты по производителям`. This one is needed because the usual Makers headline carries no base phrase at all: whenever a second maker exists, `:129-136` prints the other makers ("Boeing 30%, Embraer 4%") instead of a share sentence, so under a filter the only base on screen would be a title that says "All flights". `title` also names the chart, its lazy-load label and the data table, which is correct for all three. No test asserts the string (checked by grep).
- Fleet captions (`:157-166`, "of flights with an aircraft") and the Fleet title stay.
- Add `isEmptyFilter` to the existing `@kuuki/shared/overview/filter` import (`:5`).

The Rankings chart caption "Airline shares" (`:222-228`) stays: in a sheet it is a single-line ellipsis beside a three-option control (`layout/chapter-card.css:133-138`) and would be cut; the hero caption directly above carries the base.

Edge states:

- No flights and zero-result filter: existing empty states, no share shown.
- One flight: see N7.
- About 5000 flights: unchanged arithmetic.
- Flights scope without a filter: "of your flights" (scope is not a filter).
- Ground scope: chapters not rendered.
- Dark theme, reduced motion: unaffected.
- Phone sheet (two-line caption clamp): the longest case is a picked airport, for example "2nd airport · TBS · Tbilisi · 25% of visits in this selection" (61 characters), which fits; very long city names could reach a third line and lose the tail, as they can today.
- Desktop: Rankings, Aircraft and Rhythm captions wrap.

### Acceptance

- With any facet or period applied, every caption in Rankings, Rhythm and Aircraft Makers that states a share of flights or visits says "in this selection" / «в выборке»; with no filter the wording is as before.
- The Makers headline that lists the other makers instead of a share sentence is covered by the chart title, which reads "All flights in this selection by maker" under a filter.
- Changing only the All / Flights segment does not change the wording.
- The new tests pass.

### Size / Risk

S. Low. It shares lines with N7 (`rankings/section.tsx:187-204`), N3 (`rhythm/section.tsx` captions) and N4 (`aircraft/section.tsx`); land N5 with N7 first.

### Decision

1. Wording: "in this selection" / «в выборке» (recommended, already used twice on the page) or "in this filter" / «в фильтре» as the audit phrased it.
2. Makers chart title under a filter: rename it as specified (recommended), or leave "All flights by maker" and accept that the Makers headline names no base while a filter is on. In a phone sheet the title is a single-line ellipsis beside the Makers / Fleet control (`layout/chapter-card.css:133-138`), so the longer title can be cut there; check the RU sheet at 360px and, if «в выборке» is lost, keep the rename on desktop only (`span === 'full'`).
3. Not covered here: the phone tiles (Aircraft "44% Airbus", Rankings "N flights") carry no base phrase with or without a filter. The filter bar sits directly above them and the audit did not report them.

---

## N6 Records route duplicates, and Routes "1516" beside "×1,516"

### Status

confirmed, both halves.

### Evidence

- `packages/shared/src/overview/records.ts:251` keys the longest-route list by `` `${row.origin}>${row.destination}` ``, so the two directions of a pair are two "distinct routes". On `board.json` both NRT→DOH (8,207) and DOH→NRT (8,151) are in the top five. Everywhere else a route is undirected: `routeKey` (`packages/shared/src/overview/filter.ts:18`), the Routes chapter, Rankings Routes, and Records' own "Only …" action (`sections/records/section.tsx:65-67`).
- `apps/next/src/client/overview/sections/routes/section.tsx:327-342` passes no `format` to `StageRows`, so `stageText` (`apps/next/src/client/overview/charts/stage-scale.ts:28-31`) prints `String(value)` → "1516", while the hero caption at `:238` prints `×{number(locale, data.top.count)}` → "×1,516". Screenshot `scratchpad/a/agg-d-1.png`.

### Root cause

`longestRoutes` (`records.ts:242-273`) groups by direction. The stage charts' default value text is not locale-aware and three callers rely on it or repeat it: Routes (`routes/section.tsx:327`), Rhythm (`rhythm/section.tsx:302`), Clock (`clock/section.tsx:247-248`, `String(...)`).

### Tests

Assert today's behaviour:

- `packages/shared/src/overview/records.test.ts:76-122` 'lists the five longest distinct directed routes with their weighted flight counts'. Rename to 'lists the five longest distinct routes, merging both directions of a pair, with their weighted flight counts'. The first expectation (`:99-105`) is unchanged (AAA-BBB at 100 km is still outside the top five). Change `:106-110` to `expect(top(few)).toEqual([{ origin: 'AAA', destination: 'BBB', km: 100, flights: 3 }])`. The aggregate expectation (`:111-121`) is unchanged. Add in the same test: `top([leg(1, 'BBB', 'AAA', 100), leg(2, 'BBB', 'AAA', 120), leg(3, 'AAA', 'BBB', 100)])` equals `[{ origin: 'BBB', destination: 'AAA', km: 120, flights: 3 }]` (more-flown direction, longest distance either way), and `top([leg(1, 'BBB', 'AAA', 100), leg(2, 'AAA', 'BBB', 100)])` equals `[{ origin: 'AAA', destination: 'BBB', km: 100, flights: 2 }]` (tie → smaller origin).
- `records.test.ts:142` (`[{ origin: 'TBS', destination: 'IST', km: 1000, flights: 3 }]`) is unchanged.
- `apps/next/src/client/overview/sections/records/section.test.tsx`: `:44` and `:55` and `:71` `pick('NRT → DOH')` → `pick('DOH ↔ NRT')`; `:46-48` caption → '2nd longest · DOH ↔ NRT · 3 flights' (value "8,207" stays); `:56` button → 'Only DOH ↔ NRT' (the `add('routes', 'DOH-NRT')` expectation stays); `:74` `pick('JFK → LHR')` → `pick('JFK ↔ LHR')`. Pin expectations `['DOH', 'AKL']` and `['JFK', 'LHR']` stay.

Add:

1. `records/section.test.tsx`: the chart has no row named `/^NRT/` and exactly five rows; the fifth is `/^DOH ↔ MLE, 3,236 km/`. Fails today (fifth is BKK→HND and NRT→DOH is present).
2. `records/section.test.tsx`: the headline caption still reads "Longest flight · DOH → AKL · 36% of the equator" (directed witness kept).
3. `apps/next/src/client/overview/sections/routes/section.test.tsx`: admit a payload with one route whose count is at least 1,000. Clone the board and set `weight: 1516` on the DOH→AKL row, multiplying its `distanceKm` by 1516 so the per-flight distance is unchanged. That pair is flown once, so its count becomes exactly 1,516 and it becomes the top route; a row on a repeated pair (IST-TBS has 11) would give 1,526 instead. The first row's `.stage-value` text is "1,516" and the hero caption contains "×1,516". Fails today ("1516"). The file's `setup(filter)` reads the module-level `payload`; give it an optional payload argument.
4. Rhythm column format: N3 test 10.

### Contract

- `DESIGN.md:563`: "The hero is the longest flight in km; the chart the five longest distinct routes."
- `DESIGN.md:598`: "Records | One of the five longest routes | `routes` (its undirected key; no per-flight facet)".
- `GLOSSARY.md:306-311` (Record cabinet): "A record is an observed fact, not a fitted trend or an invented representative flight." The merged row stays factual: its distance is the longest flight actually logged on the pair and its count is the flights on the pair.
- `DESIGN.md:80`: "Use locale-aware EN/RU dates, numbers, and real plural forms".
- `docs/plans/2026-10-12-chapter-cards.md:123` says "the top 5 distinct directed routes". It is a plan, not the contract, and is left as history.

Nothing in the contract is contradicted; `DESIGN.md:598` already treats the reading as undirected. Replace in `DESIGN.md:563` "the chart the five longest distinct routes." with:

> the chart the five longest distinct routes, where a pair flown in both directions is one route, named with ↔ as in Routes and counting the flights of both directions.

Add an ADR bullet to `docs/adr/0010-shared-packages-and-tooling-code-decisions.md` beside the `records.ts` bullet (line 141): "`longestRoutes` groups by the undirected `routeKey`; its distance is the longest known flight in either direction and its endpoints are the more-flown direction (the smaller origin on a tie), so the folded-map figure pins the pair the way it is mostly flown. The chart names the row as the alphabetical pair with ↔, like Routes; only the headline keeps the witness flight's own direction."

### Change

`packages/shared/src/overview/records.ts:242-273`

- Import `routeKey` beside `rowCountries` (`:2`).
- Key the map by `routeKey(row.origin, row.destination)`. Per entry keep `km` (max of known per-flight km, as today), `flights` (sum of weights) and a small per-direction weight count.
- When emitting, set `origin` / `destination` to the direction with the larger weight; on a tie the direction whose origin sorts first. The output type `Records['longest5']` does not change, so `apps/next/src/client/overview/sections/records/section.tsx` and the map figure keep working.
- Sort and slice as today.

`apps/next/src/client/overview/sections/records/section.tsx`

- Import `routeArrow` beside `routeKey` (`:6`). Add `const pair = (route: Pick<Route, 'origin' | 'destination'>) => routeArrow(routeKey(route.origin, route.destination))`.
- Use `pair` for the chart row name (`:520`), the point label (`:191`), the table cell (`:505`), the "Only …" label (`:486`) and the picked caption (`:184-185`).
- Headline caption (`:177-181`): show the direction of the witness flight: `arrow(lead)` when `lead` exists and `routeKey(lead.origin, lead.destination) === routeKey(reading.origin, reading.destination)`, otherwise `arrow(reading)`.
- `arrow` stays for the Record cabinet (`:137-138`, `:367`, `:397`), which shows single flights.

`apps/next/src/client/overview/sections/routes/section.tsx:327-342`: add `format={(point) => number(locale, point.datum.count)}` (`number` is already imported there).

Same defect, same one-line fix, include in the same commit:

- `apps/next/src/client/overview/sections/rhythm/section.tsx:302-319`: `format={(point) => number(locale, point.datum.flights)}` (N3 step 7).
- `apps/next/src/client/overview/sections/clock/section.tsx:247-248`: `number(locale, …)` instead of `String(…)` for both formats (`number` is imported at `:18`).

Leave `stage-scale.ts` alone: it has no locale, and every other caller already passes `format`.

On the board the chart becomes AKL ↔ DOH 14,535; DOH ↔ NRT 8,207 (3 flights); JFK ↔ LHR 5,408; BKK ↔ HND 4,504; DOH ↔ MLE 3,236. On the audit account IST ↔ JFK appears once with the flights of both directions, and a sixth route moves up.

Edge states:

- No flights: Records is below its gate; nothing changes.
- One flight: one row, chart hidden (`section.tsx:513`), hero "Longest flight · TBS → IST".
- About 5000 flights (aggregate rows): grouping happens over weighted rows exactly as before; the format fix gives "1,516" in Routes and grouped column labels in Rhythm and Clock. RU prints «1 516».
- Zero-result filter: existing empty state.
- Ground scope: not rendered.
- Dark theme: unaffected.
- Reduced motion: the map re-pin already checks `reducedMotion()` (`section.tsx:466`).
- Phone sheet and desktop: "DOH ↔ NRT" is the same width as "DOH → NRT"; no layout change.

### Acceptance

- No pair appears twice in Records' five rows; a pair flown both ways shows once with ↔ and the combined flight count.
- "Only …" from a Records row adds the same `routes` value as before. The filter chip prints that key as it is ("DOH-NRT", the default branch of `valueLabel` in `apps/next/src/client/overview/page/scope-title.ts:64-65`), so chip and row show the same two codes in the same order, with a hyphen on the chip and ↔ on the row.
- The headline still names the direction of the longest flight.
- At 1,000 flights or more on a route, a year or an hour, the stage value reads with a thousands separator in both languages and matches the hero.
- Updated and new tests pass.

### Size / Risk

M for the Records half (shared model, two test files, contract line); S for the format half. Medium: a shared model output changes, so numbers on Records change for any member who flew a top-five pair both ways. Nothing else reads `longest5` (checked by grep: only `records/section.tsx`).

### Decision

Merge directions (recommended; matches `DESIGN.md:598` and every other route on the page) or keep directed rows and only relabel them as "longest flights by direction". If merged, confirm the row name order: alphabetical pair as in Routes, Rankings Routes and the order of the filter chip's key (recommended, "AKL ↔ DOH") or origin-first of the more-flown direction ("DOH ↔ AKL").

---

## N7 One-flight state

### Status

confirmed for the Rankings half; the hero half is intentional.

### Evidence

- Rankings: `apps/next/src/client/overview/sections/rankings/section.tsx:191-199` falls through to `` `${share} ${ofWhat}` `` when there is no tie and no home airport, so one airline always reads "100% of your flights". Rankings has no gate (it is absent from `packages/shared/src/overview/goals.ts`), so it shows from the first flight. Screenshot `scratchpad/a/n1-d-0.png`.
- Hero: the audit used `packages/shared/src/overview/__fixtures__/n1.json`. Its single row is TBS→IST with `suppressed: 2` (IST is a transit endpoint) and `state: 'awaiting'`, and `passport.countries` is 1. "1 country or territory · 2 airports" is what the contract requires for that data:
  - `GLOSSARY.md:84-88`: "Transit means the traveler did not leave the airport, so the connection endpoint adds airport evidence but no country evidence."
  - `DESIGN.md:127` (D12): "A confirmed connection excludes country evidence for the connection endpoint but keeps airport evidence."
  - `GLOSSARY.md:101-105` (Stamp): "**pending** when its only evidence is awaiting flights. Pending does not increase the pressed-stamp total."
  What is missing is the source label, which N2 adds ("in your Passport"). No separate hero change.

### Root cause

No branch for "the only entry", where the share is 100% by construction and says nothing.

### Tests

Assert today's behaviour: none.

Add to `apps/next/src/client/overview/sections/rankings/section.test.tsx` (give `admit` an optional payload argument; import `n1.json`):

1. `admit({}, n1)`: caption "Turkish Airlines · your only airline"; `screen.queryByText(/100% of your flights/)` is null. Fails today.
2. `admit({}, n1)`, Routes view: "IST ↔ TBS · your only route".
3. `admit({}, n1)`, Airports view: the caption is the existing tie form (two airports, one visit each); no "only".
4. `admit({ airlines: ['QR'] })` on the board: "Qatar Airways · the only airline in this selection". Fails today ("Qatar Airways · 100% of your flights").
5. A payload with one airline plus one flight without an airline (clone n1, add a second row with `airline: null`): the caption keeps the share ("50% of your flights"), because the airline is not the whole base.
6. RU for test 1 and test 4: «Turkish Airlines · единственная авиакомпания», «Qatar Airways · единственная авиакомпания в выборке».

If N2 is implemented, its hero test file should also cover n1: "1 country or territory", "in your Passport", "2 airports".

### Contract

`DESIGN.md:561` as quoted in N5; the replacement wording given there covers the sole case. `GLOSSARY.md:84-88`, `DESIGN.md:127` and `GLOSSARY.md:101-105` make the hero half intentional.

### Change

`apps/next/src/client/overview/sections/rankings/section.tsx`, after `ofWhat` (`:187-190`):

```ts
const sole =
  scope.rankings[category].length === 1 &&
  (category !== 'airlines' || scope.rankings.unknownAirlines === 0)
```

and in `fact` (`:191-199`) the order becomes: tied → home airport → sole → share.

| Category | Unfiltered | Scoped |
| --- | --- | --- |
| airlines | `your only airline` / `единственная авиакомпания` | `the only airline in this selection` / `единственная авиакомпания в выборке` |
| airports | `your only airport` / `единственный аэропорт` | `the only airport in this selection` / `единственный аэропорт в выборке` |
| routes | `your only route` / `единственный маршрут` | `the only route in this selection` / `единственный маршрут в выборке` |

Only the headline caption changes. The ring centre and the legend keep "100%", which is correct next to a single wedge, and the picked-row caption cannot occur with one entry. The hero value and unit ("1 flight") stay.

Edge states:

- No flights: first run; Rankings is not shown.
- One flight: as specified. Airports shows two rows tied.
- Many flights, one airline: also "your only airline", which is true.
- Zero-result filter: "Nothing left to rank" (`:95-128`).
- Filter to one airline: the scoped variant, which also resolves the N5 example.
- About 5000 flights, dark theme, reduced motion, phone, desktop: text only; the longest string, «Qatar Airways · единственная авиакомпания в выборке», fits the sheet's two-line caption.

### Acceptance

- On a one-flight account Rankings reads "Turkish Airlines · your only airline" and no "100% of your flights" appears in the caption.
- Filtering to one airline reads "… · the only airline in this selection".
- With flights that have no airline, the share is shown instead.
- The hero for the n1 fixture still reads 1 country and 2 airports, now with "in your Passport" under it (after N2).
- Tests 1–6 pass.

### Size / Risk

S. Low. Same expression as N5; implement together.

### Decision

Whether the ring centre should also drop "100%" for a sole airline. Recommended default: keep it; the figure is correct there and the legend row beside it shows the count.

---

## Shared files

Files this package edits:

| File | Items | Note for ordering |
| --- | --- | --- |
| `apps/next/src/client/overview/sections/rankings/section.tsx` | N5, N7 | same lines (`:187-204`); one commit |
| `apps/next/src/client/overview/sections/rankings/display.tsx` | N5 | shared helper module (`copy`, `number`, `flights`, `percent`, `CoverageNote`) imported by every chapter; this package only adds `shareBase` |
| `apps/next/src/client/overview/sections/rhythm/section.tsx` | N3, N5, N6 (format) | captions and reading logic rewritten in N3; other packages touching Rhythm captions or the History view will conflict |
| `apps/next/src/client/overview/sections/rhythm/grids.tsx` | N3 | legend string only |
| `apps/next/src/client/overview/sections/rhythm/tile.tsx` | N3 | label only |
| `apps/next/src/client/overview/sections/aircraft/section.tsx` | N4, N5 | caption strings, the Details coverage line and the Makers chart title under a filter (`:95-98`) |
| `apps/next/src/client/overview/sections/aircraft/tile.tsx`, `aircraft/model.ts` | N4 | |
| `apps/next/src/client/overview/sections/records/section.tsx` | N6 | row naming only |
| `apps/next/src/client/overview/sections/routes/section.tsx`, `clock/section.tsx` | N6 | one `format` prop each |
| `packages/shared/src/overview/records.ts` | N6 | shared model; the only shared-package edit in this package |
| `apps/next/src/client/overview/globe/country-treemap.tsx` | N1 | |
| `apps/next/src/client/overview/charts/arc-treemap.tsx` | N1 | optional prop; single caller |
| `apps/next/src/client/overview/hero/hero-panel.tsx` | N2 | any package that restyles or re-lays out the figures card will touch this file |
| `DESIGN.md` | N1 (616), N2 (549), N3 (565, 582), N4 (567), N5 and N7 (561), N6 (563) | one long line per edit; other packages editing the same table rows (561–567) or 549/582 will conflict textually, so apply contract edits in a single pass per line |
| `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, `docs/adr/0010-shared-packages-and-tooling-code-decisions.md` | N1, N2, N3, N5, N6 | append-only bullets |

Test files this package edits or adds: `sections/rankings/section.test.tsx`, `sections/rhythm/section.test.tsx`, `sections/aircraft/section.test.tsx`, `sections/records/section.test.tsx`, `sections/routes/section.test.tsx`, `globe/country-treemap.test.tsx`, `packages/shared/src/overview/records.test.ts`, and new `hero/hero-panel.test.tsx`, `charts/arc-treemap.test.tsx` (all under `apps/next/src/client/overview/` unless a full path is given).

Files this package reads but does not edit, which constrain its copy and which other packages are likely to change:

- `apps/next/src/client/overview/layout/chapter-card.tsx` and `chapter-card.css`: the hero caption clamps to two lines in a sheet (`:245-252`) and three on desktop (`:299-304`), and the chart caption is a single-line ellipsis except in `layout: 'content'` (`:133-138`, `:377-384`). Every string above was sized against these. If another package changes the clamps, recheck the longest RU strings: the Seasonality headline (N3), the picked airport caption (N5), the sole-airline caption (N7).
- `apps/next/src/client/overview/sections/cookie.css`: tile label wrapping (N3, N4).
- `apps/next/src/client/overview/hero/hero.css`: `.ov3-hero-note` (N2).
- `apps/next/src/client/overview/copy.ts`: `forms.visits`, `forms.flightsOf` are reused; nothing is added (new `CountForms` stay local to `rhythm/section.tsx`, as `MONTHS` is today).
- `apps/next/src/client/overview/charts/stage-scale.ts`, `stage-rows.tsx`, `stage-columns.tsx`: default value text (N6); not edited.
- `apps/next/src/client/overview/layout/use-reading.ts`: N3 relies on a headline outside the key list being valid (`:30-35`).
- `packages/shared/src/overview/filter.ts`: `isEmptyFilter`, `routeKey`, `routeArrow`.

Not touched by this package: `apps/next/src/app/styles.css`, `apps/next/src/client/overview/store/overview-context.tsx`, `apps/next/src/client/ui/*`, `apps/next/src/client/nav.tsx`, `packages/shared/src/overview/figures.ts`, `rhythm.ts`, `continents.ts`, and `apps/next/src/client/overview/globe/country-evidence.ts`.
