# Distill: charts and controls that do not answer a question (D1–D11)

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` (branch `worktree-overview-audit-fixes`). All paths below are relative to it. Line numbers were read from this worktree on 2026-12-02; nothing was edited, built or run.

Conventions the implementer must keep (CODING_STANDARDS.md, AGENTS.md):

- No code comments (`scripts/comments.mjs` fails the build). A decision that needs explaining goes in `docs/adr/0013-overview-journal-and-maps-client-decisions.md`.
- Colours only through existing tokens in `apps/next/src/app/styles.css` (Oxlint rule `kuuki/design-tokens`). Nothing in this spec needs a new token.
- Every visible string has EN and RU through `copy(locale, en, ru)` (`apps/next/src/client/overview/sections/rankings/display.tsx:8`) or `forms.*` plural sets (`apps/next/src/client/overview/copy.ts`).
- Tests are colocated vitest files. After UI changes run `pnpm --filter @kuuki/next test`, then `pnpm next:build` and `pnpm test:next:navigation`.
- `CODING_STANDARDS.md:43` (Contract coverage): "Avoid tests that copy inventories, inspect implementation strings or repeat an existing stronger journey. A regression test must fail against the old behavior." Where a test below is marked "(optional, implementation string)", prefer the behavioural tests next to it and add the marked one only if nothing else would fail on a regression.
- Charts under jsdom render at `FALLBACK_WIDTH = 600` (`OV/charts/use-width.ts:5`). Width-dependent output (a numeral that needs room, a label that needs arc length) must be asserted with values that fit at 600px.
- The only Playwright suite that drives an Overview chapter is `apps/next/tests/airport-models.test.ts:98-164` (Rankings → Airports radio → `[data-chart-key="TBS"]` → airport page → back restores the Airports view and the picked row). It must stay green after D3 and D10 merge 2; neither changes those selectors.
- Short path prefix used below: `OV = apps/next/src/client/overview`.

Suggested order (shared files): D2 and D4 together (same component), D6 and D11 together (same section), D3 before the D10 bar merge, D1 before the D10 palette note.

| Id | Status | Size | Risk | Owner decision |
| --- | --- | --- | --- | --- |
| D1 | confirmed | M | medium | Delete the region palette or keep it reserved |
| D2 | confirmed | M | low | Keep the busiest-month anchor |
| D3 | confirmed | M | low | Drop the routes "Rank by year" bump |
| D4 | confirmed | M | low | Metric as a legend select |
| D5 | confirmed | M | medium | none |
| D6 | intentional | S | low | Keep the 100-cell waffle |
| D7 | confirmed | M | medium | Keep brand hues, add labels |
| D8 | confirmed | M | medium | Busiest hour as the headline |
| D9 | confirmed | M | low | Group names and two facet renames |
| D10 | confirmed (inventory) | M | low | Merge RankingBars into StageRows |
| D11 | confirmed, default view intentional | S | low | Keep Makers as the default view |

---

## D1 — Region treemap in the globe disclosure

### Status

confirmed.

### Evidence

- `OV/globe/country-treemap.tsx:102-163` renders `LazyChart height={280}` → `KuukiChart height={240}` → `ArcTreemap`; each tile is painted `var(--cat-region-${datum.role})` (line 157) or the outlined `--cat-maker-unknown` (line 156). A legend of `RegionSwatch` follows at 164-181.
- Screenshot `<scratch>/a/live-d-countries.png`: a full-width treemap carrying "Americas 22 / Europe 11 / Asia 10" in brown, blue and purple.
- `--cat-region-*` has no other consumer: `grep` finds it only in `OV/globe/country-treemap.tsx`, `apps/next/src/client/ui/category-mark.tsx:42-58` (`RegionSwatch`), `apps/next/src/app/styles.css` (354-359, 527-532), `apps/next/src/app/tokens.test.ts:187,231` and `packages/shared/src/theme/palette.ts:33,308`.
- `OV/charts/arc-treemap.tsx` (137 lines) has one consumer, the treemap.

### Root cause

An area chart was chosen for a two-level hierarchy that normally holds three to six numbers at the top level, and it brought a category palette (regions) that no other chart on the page uses. The same data is already a plain ranked list at ≥2176px (`OV/globe/country-list.tsx`, `CountryList`).

### Tests

- Asserting today's behaviour, must be rewritten: `OV/globe/country-treemap.test.tsx`
  - test 1 (lines 10-48) clicks `button /^Asia:/`, expects `data-filtered`, `aria-pressed` on the region mark and a `.country-treemap-check` in a list named "Regions";
  - test 2 (lines 50-73) asserts `rect[fill="var(--cat-region-asia)"]`.
- Unaffected: `OV/globe/country-evidence.test.ts` (keep; if `regionKey` is deleted, remove the whole `it` at lines 92-106 and `regionKey` from the import on line 4).
- Add (new file name follows the component rename below, `OV/globe/country-ranks.test.tsx`):
  1. "lists regions by visits, most first, with no chart": after opening the disclosure, the buttons inside `getByRole('list', { name: 'Regions by visits' })` (list items carry no accessible name, so read the buttons) have names whose counts descend; on the `n10` fixture they are "Asia, 9 visits. Show countries", "Americas, 5 visits. Show countries", "Europe, 2 visits. Show countries" (seven logged rows through `rowCountries`: GE 3 + TR 3 + JP 3, US 5, GB 2; confirm the numbers on the first run); `container.querySelector('svg.kc-svg')` is null. Fails today (the chart SVG exists and there is no such list). (Optional, implementation string: no `[fill^="var(--cat-region"]` and no `[style*="--cat-region"]`.)
  2. "a region row drills in without filtering; Add filter applies the region": click `button { name: /^Asia, / }`, filter output stays `{}`, country rows appear, focus is on "All regions"; click "Add filter" → `"regions":["asia"]`; click "All regions" → the Asia row has a `.globe-country-check` and focus is on the Asia row.
  3. "a country row toggles its filter": after drilling, click a country row → `"countries":["<code>"]`, row has `aria-pressed="true"`; click again → removed.
  4. "Unknown region cannot be filtered" (keep the existing `canFilterRegion` rule): drill into a region with no reference → no "Add filter" button.
  5. RU render: summary «Страны по завершённым перелётам», row name «Азия, 9 посещений. Показать страны» on `n10` (the «посещений» form is the point; `forms.visits` gives «2 посещения» for Europe).

### Contract

- `DESIGN.md:56` — "Regions: Africa, Americas, Antarctica, Asia, Europe and Oceania (`--cat-region-*`); a country takes its region's color, and treemap labels sit on a `--surface` plate because no single ink reads on every region fill." The fix contradicts this sentence.
- `DESIGN.md:168` — token table row "Region fills for the country treemap and its swatches; each ≥3:1 on the three surfaces. A country inherits its region's color."
- `DESIGN.md:616` — "GlobeCard adds a region/country evidence Treemap."
- `DESIGN.md:553` — the ≥2176px "Visits per country" card replaces "the country disclosure under the card"; unchanged.
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md:95` (Treemap label plate), `:160` (Country list and treemap; `canFilterRegion`; null in ground scope), `:188` (provenance row for `arc-treemap.tsx`).
- `PRODUCT.md:74` "Data serves the story" and `:76` "Tokens over literals … no orphan … palettes" support the change.

Replacement wording:

- `DESIGN.md:616`: replace "GlobeCard adds a region/country evidence Treemap." with "Under the globe a closed disclosure ranks regions by visits and, one level down, a region's countries. It is an HTML list in the neutral row style of "Visits per country", not a chart: a region row drills in, a country row toggles that country's filter (`aria-pressed`), and "Add filter" in the breadcrumb applies the region."
- `DESIGN.md:56` (if the palette is deleted, see Decision): delete the sentence quoted above, leaving "Makers: … drawn as rounded squares. Alliances keep their own dated palette." If the palette is kept: replace it with "Regions (`--cat-region-*`) are reserved; no Overview chart paints by region."
- `DESIGN.md:168`: delete the row (palette deleted) or change its usage cell to "Reserved; no current consumer."
- ADR 0013: delete line 95 and the table row at 188; rewrite line 160 as "**Country list and country ranks** (`country-list.tsx`, `globe.css`, `country-ranks.tsx`) — scroll fades … (unchanged) … `CountryRanks` is a ranked list, not a treemap: the top level usually holds three to six numbers, which an area chart cannot justify, and region colours appeared nowhere else. It cannot filter by the synthetic Unknown region (`canFilterRegion`) and returns null in ground scope because its evidence is flights only."
- ADR 0013:161 — "**`UNKNOWN_REGION`, `regionKey`, `countryEvidence`** … a country whose airports carry no region lands in the Unknown bucket and takes the Unknown role. The payload carries the six catalog regions (both Americas are already `americas`); Americas sub-regions fold in defensively; anything else is Unknown, never Other. …". If `regionKey` is deleted (step 5), rewrite it as "**`UNKNOWN_REGION`, `countryEvidence`** (`country-evidence.ts`) — a country whose airports carry no region lands in the Unknown bucket. Each logged flight contributes its weight once per unsuppressed country, both countries for an international flight." (the palette-role and Americas-folding sentences described `regionKey` only).

### Change

1. Rename `OV/globe/country-treemap.tsx` → `OV/globe/country-ranks.tsx`, component `CountryTreemap` → `CountryRanks`; update `OV/page/overview-page.tsx:28` (import) and `:287` (mount, keep `key={ownerKey}` and the `!firstRun` guard). Rename the test file to match.
2. Keep unchanged: state (`open`, `region`), `countryEvidence(payload, filter)` (already sorted descending at both levels), `regionName`, `canFilterRegion`, the ground-scope `return null` (line 67), the wrapper `div.globe-country-evidence`, the `Disclosure`, the note paragraph (71-75), the breadcrumb `nav` (76-94) and the empty paragraph (95-100).
3. Replace lines 102-183 (chart and legend) with one ordered list, rendered only while `open`:
   - `<ol className="globe-country-list" data-long={count > 12 || undefined} aria-label={…}>`, where `count` is the number of rows at the shown level (`selected ? selected.countries.length : evidence.length`); label at the top level "Regions by visits" / «Регионы по посещениям», when drilled `Countries: ${regionName}` / `Страны: ${regionName}`.
   - Region row (top level): `<li><button type="button" className="globe-country-row" data-code={code} onClick={() => setRegion(code)} aria-label={…}>` with children `<span className="globe-country-name">{name}</span>`, a `Check` (`className="globe-country-check" size={16} strokeWidth={2} aria-hidden`) when `filter.regions?.includes(code)`, `<span className="globe-country-count" aria-hidden="true">{formatNumber(locale, value)}</span>` and `<ChevronRight size={16} aria-hidden="true" />` (`@keyline-icons/react`, as in `OV/filters/filter-panel.tsx:4`).
     - `aria-label`: `${name}, ${formatCount(locale, value, forms.visits)}. ${drill}` where `drill` is the existing "Show countries" / «Показать страны» (line 45); when the region filter is applied append ", filter applied" / «, фильтр применён» before the full stop. Example: "Asia, 10 visits. Show countries" / «Азия, 10 посещений. Показать страны».
   - Country row (drilled): the `CountryList` row without the swatch — `aria-pressed={active}`, `aria-label={`${name}, ${formatCount(locale, value, forms.visits)}`}`, `onClick` toggles `actions.remove('countries', code)` / `actions.add('countries', code)`; `Check` when active; count as above. Key each `<li>` by its code: applying a country filter re-runs `countryEvidence(payload, filter)` and reorders the list, and the keyed button keeps focus. (`CountryList` and today's treemap call the actions unguarded; an `isCurrent()` guard from `useOverview()`, as in `OV/sections/records/section.tsx:66`, is optional here.)
   - `forms.visits` is `OV/copy.ts:61-69` (EN visit/visits; RU посещение/посещения/посещений). It matches the unit of "Visits per country" and the note "A flight can count in multiple countries."
4. Focus: a drill replaces the focused row, so move focus explicitly. After `setRegion(code)` focus the "All regions" button; after "All regions" focus the row with `data-code` equal to the region just left (a ref on the list plus an effect keyed on `region`; skip the effect on first mount).
5. Delete `OV/charts/arc-treemap.tsx`; remove the now unused `Tile` type, `points`, `countLabel`, `KuukiChart`/`LazyChart`/`ArcTreemap`/`RegionSwatch`/`regionKey` imports. Delete `RegionSwatch` (`apps/next/src/client/ui/category-mark.tsx:42-58`) together with its `RegionKey` type import on line 3 of that file, and `regionKey`/`RegionRole`/`AMERICAS` (`OV/globe/country-evidence.ts:9-19`) together with the `REGION_KEYS`/`RegionKey` import on line 3, plus their tests, if nothing else imports them (today nothing does). ADR 0013:161 then needs the rewrite given under Contract.
6. CSS, `OV/globe/globe.css`: delete lines 298-319 (`.globe-country-evidence .kc-svg text`, `.country-treemap-chart > div`, `.country-treemap-legend`, `.country-treemap-check`). Keep 291-297 (`nav`). Add:

   ```css
   .globe-country-evidence .globe-country-list {
     max-inline-size: 24rem;
   }
   .globe-country-evidence .globe-country-list[data-long] {
     display: block;
     max-inline-size: none;
     columns: 18rem;
     column-gap: var(--space-6);
   }
   .globe-country-evidence .globe-country-list[data-long] li {
     break-inside: avoid;
   }
   ```

   Columns are for long lists only (`data-long`, more than 12 rows). CSS multi-column balances its content, so three region rows in an unconditional `columns: 18rem` box at 1370px would sit side by side as three one-row columns, which is not a ranked list. A short list is therefore one column capped at 24rem (the width band of the ≥2176px "Visits per country" card, `clamp(320px, 15%, 380px)`), so the count stays next to its name instead of 1300px away. The row, name, check and count rules at 371-439 are unscoped and apply as they are (44px rows, `--surface-inset` hover, `--focus` ring, `--accent-text` check). No swatch: evidence has no bucket colour.
7. Region palette (see Decision): if approved, delete `--cat-region-*` from `apps/next/src/app/styles.css` (354-359, 527-532), `REGION_KEYS`/`REGIONS` from `packages/shared/src/theme/palette.ts` (33-41, 308-…), and the region lines in `apps/next/src/app/tokens.test.ts:177-187,231`.

Edge states:

- No flights / first run: not mounted (`overview-page.tsx:287`), unchanged.
- One flight: one or two region rows; one column; the disclosure body is about 100px instead of 280px.
- Up to 12 rows (every region level, most country levels): one column, at most 24rem wide.
- About 5000 flights (aggregate mode): `countryEvidence` sums weights, unchanged; a 45-country region (`data-long`) flows into four columns of about 12 rows at 1370px, read down each column, and one column on a phone.
- Zero-result filter: the existing empty paragraph.
- Ground scope: null, unchanged. ≥2176px: hidden by `OV/page/page.css:232-234`, unchanged.
- Dark theme: only neutral tokens. Reduced motion: the row's only transition is `background-color`; no change needed.
- Phone: rows are 44px touch targets; a tap on a country row filters at once, the same as `CountryList` rows (this is a list, not a chart, so the chart rule "first touch tap pins a tooltip" at `DESIGN.md:616` does not apply).

### Acceptance

- The opened disclosure shows a ranked list, no SVG, no region colour; three regions are three stacked rows (about 132px of height, not three columns side by side) at 1440px.
- A region with more than 12 countries flows into columns that read top to bottom, then left to right.
- Region row → countries of that region, no filter change; "Add filter" applies the region; a country row toggles its filter and shows `aria-pressed` and a check.
- Keyboard: Tab reaches every row; focus is never lost on drill in or out.
- `grep -rn "cat-region" apps/next/src/client` returns nothing.
- EN and RU verified, both themes, 375px and 1440px.

### Size / Risk

M, medium. Touches the shared `globe.css`, `overview-page.tsx`, `category-mark.tsx`, DESIGN.md and ADR 0013; the optional palette deletion also touches `styles.css`, `tokens.test.ts` and `packages/shared`.

### Decision

Delete the `--cat-region-*` palette (tokens, `palette.ts`, token tests, DESIGN.md:56 and :168) or keep it as a reserved palette with no consumer. Recommended default: delete it in the same change, so the token table and its contrast test do not describe UI that no longer exists. A second, smaller point: the top level of this list overlaps the Continents chapter (which counts per airport); the country drill-down is what is unique here, so the disclosure stays.

---

## D2 — Rhythm month grid: printed zeros and a percent legend

### Status

confirmed. The percent legend is written into the contract (`DESIGN.md:71`), so the fix needs a contract edit.

### Evidence

- `OV/sections/rhythm/grids.tsx:191` — `text = bucket === HEAT_MISSING ? '–' : number(locale, valueOf(row))`, drawn at 210-225 whenever the cell is wide enough, so every known-zero month prints "0".
- `grids.tsx:108-114` — `monthlyKey` is `0`, `≤25%`, `≤50%`, `≤75%`, `≤100%` while cells print counts.
- `grids.tsx:93-107` — caption "Share of your record month[ by distance| by hours]: {baseText}".
- `grids.tsx:58` — `max = baseline.max[metric]` (the whole-journal busiest month); `OV/sections/rhythm/helpers.ts:4-9` `heatBucket` = `min(4, ceil(4 * value / max))`. One record month of 9 puts ordinary months of 1–4 flights in levels 1–2.
- Screenshots `…/scratchpad/a/board-d-3.png` and `…/scratchpad/a/board-d-dark-ru-3.png` show the zeros and the percent legend.

### Root cause

The cell numeral is rendered for every non-missing bucket, including bucket 0, and the legend labels the bucket rule (quarters of the maximum) instead of the values those quarters contain.

### Tests

- Asserting today's behaviour: `OV/sections/rhythm/section.test.tsx:104` (`/^Share of your record month: \d+ flights?$/`) and `:113` (`/^Доля от вашего рекордного месяца: \d+ перелёт/`) must change. `:125` clicks `radio { name: 'Distance' }`; it changes only if D4 is adopted (it is recommended).
- Keep: `section.test.tsx:129-139` ("March 2020 · 0 km", table "0", "No data") — these are the assistive-technology exposure of a zero and must still pass.
- Add to `OV/sections/rhythm/helpers.test.ts` for a new pure helper `monthlyLevels` (below):
  - `monthlyLevels('flights', 9)` → `[{ level: 1, from: 1, to: 2 }, { level: 2, from: 3, to: 4 }, { level: 3, from: 5, to: 6 }, { level: 4, from: 7, to: 9 }]`;
  - `monthlyLevels('flights', 3)` → levels 2, 3, 4 with `from === to` of 1, 2, 3 (level 1 omitted);
  - `monthlyLevels('flights', 1)` → `[{ level: 4, from: 1, to: 1 }]`; `monthlyLevels('flights', 0)` → `[]`;
  - for every returned flights range, `heatBucket(from, max)` and `heatBucket(to, max)` both equal `level`;
  - `monthlyLevels('distanceKm', 10000)` → `upTo` of 2500, 5000, 7500, 10000 (the component prints them as `≤2,500` … in EN and `≤2 500` … in RU through `number`).
- Still valid, no edit: `section.test.tsx:101-102` looks for the texts `0`, `1`, `2`, `3`, `4+` with `getAllByText`; the daily legend still supplies all five.
- Add to `section.test.tsx`:
  - in the test at 116-141, before the metric is switched to Distance (line 125), while the grid shows flights: `expect(grid.querySelector('[data-kc-key="2020-03"] text')).toBeNull()` (fails today: the zero cell has a `<text>`) and `expect(grid.querySelector('[data-kc-key="2020-02"] text')).toHaveTextContent('2')` (rows 2 and 3 both fall in February in this test). Do not make the second assertion after the switch: jsdom charts are 600px wide, so a cell is 45px and the width test at `grids.tsx:210` (`cellW >= text.length * 7 + 8`) already drops the six-character "13.766", today as well;
  - `expect(screen.queryByText(/≤\d+%/)).toBeNull()` (fails today);
  - the scale name: with D4, `expect(screen.getByRole('combobox', { name: 'Scale' })).toHaveDisplayValue('Flights per month')`, RU «Шкала» / «Перелётов в месяц».

### Contract

- `DESIGN.md:61` — "**Quantity** uses the accent's heat ramp (`--heat-1…4`), always with a numeric legend." A count legend still satisfies it.
- `DESIGN.md:71` — "| Monthly grid (Rhythm) | 0, ≤25%, ≤50%, ≤75%, ≤100% | Share of the whole-journal busiest month for the selected metric (flights, km or hours); the line above the grid names that base |". The fix contradicts the legend column.
- `DESIGN.md:74` — "A known zero is the quiet `--heat-0` fill with no contour … Numerals in cells use `--heat-N-text` at 4.5:1." Says nothing against a blank zero; `DESIGN.md:184` already says the known zero "is read through the legend".
- `DESIGN.md:565` — "…"Year by month" (year/month heat grid with a Flights/Distance/Hours control, share of the whole-journal busiest month for that metric)…".
- ADR 0013:90-91 (known zero versus missing) — unchanged.

Replacement wording:

- `DESIGN.md:71`: "| Monthly grid (Rhythm) | 0, then up to four ranges in the metric's own unit (flights: whole-number ranges such as 1–2, 3–4, 5–6, 7–9; km and hours: upper bounds, ≤N) | Quarters of the whole-journal busiest month for the selected metric; the scale name beside the legend gives the metric and unit; a quarter that no whole number of flights can fall into is left out |".
- `DESIGN.md:74`: after "Numerals in cells use `--heat-N-text` at 4.5:1." add "On the monthly grid a known zero prints no numeral: the quiet fill is the zero, and the cell's accessible name and the table row still say 0."
- `DESIGN.md:565`: see D4 (same sentence).

### Change

`OV/sections/rhythm/helpers.ts` — add a pure helper (no locale inside; the caller formats):

```ts
export function monthlyLevels(metric: 'flights' | 'distanceKm' | 'durationMinutes', max: number) {
  if (!(max > 0)) return []
  return ([1, 2, 3, 4] as const).flatMap((level) => {
    if (metric !== 'flights') return [{ level, upTo: (level * max) / 4 }]
    const from = Math.floor(((level - 1) * max) / 4) + 1,
      to = Math.floor((level * max) / 4)
    return from > to ? [] : [{ level, from, to }]
  })
}
```

`OV/sections/rhythm/grids.tsx`:

1. Line 191 / 210: do not render the `<text>` when `bucket === 0`. Keep the missing "–" and all non-zero numerals. The mark's `aria-label` (line 87) and the table are untouched, so a zero is still announced as "March 2020 · 0 flights".
2. Lines 108-114: build `monthlyKey` from `monthlyLevels(metric, max)`:
   - `{ level: 0, label: '0' }` first;
   - flights: `from === to ? number(locale, from) : `${number(locale, from)}–${number(locale, to)}``;
   - distance: `≤${number(locale, Math.round(upTo))}`; hours: `≤${number(locale, Math.round(upTo / 6) / 10)}` (minutes to hours, one decimal); drop an entry whose label equals the previous one;
   - the optional "No data" / «Нет данных» entry unchanged.
3. Lines 93-107: replace `monthlyBase` with the scale name:
   - flights: "Flights per month" / «Перелётов в месяц»;
   - distance: "Distance per month, km" / «Расстояние за месяц, км»;
   - hours: "Hours per month" / «Часов в месяц».
   With D4 these are the option labels of the Scale select; without D4 they are the text of the existing `<p className="ov3-chart-caption">` at line 271.
4. `baseText` (line 92) becomes unused; delete it.

Edge states: journal with one month (max = 1) → legend `0`, `1`; about 5000 flights → ranges such as `1–40 … 121–160`, numerals still hidden by the existing width test at line 210 when they do not fit; zero-result filter → the chapter's empty state, unchanged; missing months keep the dashed outline and "–"; dark theme → tokens only; phone sheet → the grid lives in Details, same component; reduced motion → nothing animated.

### Acceptance

- No "0" inside any cell; zero cells keep the `--heat-0` fill; screen-reader name and table row still say 0.
- No "%" in the monthly legend; every legend label is in the unit of the numerals. For flights each coloured cell's numeral falls inside the legend range of its colour, exactly (the helper test proves it through `heatBucket`). For km and hours the legend bounds are rounded (whole km, one decimal of an hour) while cells print up to three decimals, so a value within the rounding step of a bound may sit one level off its printed bound; that is accepted.
- EN and RU, light and dark, History stage and Details disclosure.

### Size / Risk

M, low. One component, one helper, one contract row.

### Decision

Whether to re-anchor the ramp so ordinary months use all four levels (for example anchor on the 90th percentile of non-empty whole-journal months and label the top level "N+", as the daily grid does with "4+"). Recommended default: keep the busiest-month anchor now. With a legend in flights the pale cells are explained, the scale stays comparable under filters, and the change stays within one contract row; revisit only if the grid still reads flat.

---

## D3 — Rankings repeats the Routes chapter

### Status

confirmed.

### Evidence

- `OV/sections/rankings/section.tsx:32` `type Category = 'airlines' | 'airports' | 'routes'`; `:65` `top = scope?.rankings[category].slice(0, 5)`; toggle option at `:579`; caption "Top routes" / «Топ маршрутов» at `:227`.
- `OV/sections/routes/section.tsx:209` `scope.rankings.routes.slice(0, 5)` drawn with `StageRows` (324-345), caption "Most-flown routes" / «Самые частые маршруты».
- Same five rows, drawn as 16px `RankingBars` in one card and 8px `StageRows` in the other.

### Root cause

Rankings was built as "top five of anything"; the Routes chapter later took the same ranking as its stage chart and the Rankings view was never removed.

### Tests

- Asserting today's behaviour: `OV/sections/rankings/section.test.tsx:51-65` (`view('Routes')`, "Only DOH ↔ TBS", `add('routes', 'DOH-TBS')`) and `:67-77` (`view('Routes')`, sign text "IST–TBS").
  - 51-65: delete the three Routes lines; the routes facet stays covered by the Routes chapter's own "Only …".
  - 67-77: keep the intent ("never relights when the view changes") with `view('Airports')` then `view('Airlines')`, expecting the sign text "TK" and `relit()` null.
- Add to `section.test.tsx`: "offers Airlines and Airports only" — `getAllByRole('radio')` inside the "Rank by" group has names `['Airlines', 'Airports']`; `queryByRole('radio', { name: 'Routes' })` is null. Fails today.
- Add to `apps/next/src/client/airport-models/return-session.test.ts`: a stored snapshot with `category: 'routes'` is ignored on load (no throw, no restore). `load()` runs once per module (`let loaded`, line 50) and `clearAirportReturns()` in the file's `afterEach` sets `loaded = true`, so this test must start from a fresh module: capture a valid snapshot with the imported API, read `sessionStorage.getItem('kuuki:airport-returns:v1')`, rewrite its `category` to `'routes'` and its `visited` to `true`, store it back, keep the `history.state` marker, then `vi.resetModules()` and `const fresh = await import('./return-session')`; `fresh.getOverviewReturn('a')` is null. The same steps with the category left as `'airports'` return the snapshot, which proves the test reads storage.
- Regression (run, not edited): `apps/next/tests/airport-models.test.ts:98-164` checks that returning from an airport restores the Airports radio and the picked row.
- Unrelated: `apps/next/tests/performance.bench.ts:408` ("Routes" radio) is the Passport map-layer control.

### Contract

- `DESIGN.md:561` — "Airlines and Routes use the gate-sign figure; … A dense Airlines / Airports / Routes control; … Airports and Routes chart the top five rows of that view (codes in mono), always shown; …".
- `DESIGN.md:596` — "| Rankings | An airline, airport or route (Airlines: a ring wedge or legend row) | `airlines`, `airports` or `routes`, by view |".
- `DESIGN.md:362` — "| Rankings | For Airlines and Routes, the gate sign's face dims…".
- `DESIGN.md:64` (slot protocol) — "Rankings airport and route bumps use slots; airline series keep their brand color and take only the cues (analysis `airlines-cues`)." The route bump goes with the view.
- `PRODUCT.md:69` "Every screen answers one question first."

Replacement wording:

- `DESIGN.md:64`: replace "Rankings airport and route bumps use slots" with "The Rankings airport bump uses slots".
- `DESIGN.md:561`: "Airlines uses the gate-sign figure; Airports uses the baggage belt with the selected IATA code on its tag. A dense Airlines / Airports control; … Airports charts its top five rows (codes in mono), always shown; routes are ranked once, in the Routes chapter; Airlines draws the whole mix as a dot ring instead (below)."
- `DESIGN.md:596`: "| Rankings | An airline or an airport (Airlines: a ring wedge or legend row) | `airlines` or `airports`, by view |".
- `DESIGN.md:362`: replace "For Airlines and Routes" with "For Airlines".

### Change

`OV/sections/rankings/section.tsx`:

- `:32` → `type Category = 'airlines' | 'airports'`.
- Delete `signCode` (`:35`) and its use at `:205` (`code = reading?.key ?? ''`); simplify `shortName` (`:206-210`) to `reading?.key ?? ''`.
- Remove the `routes` members at `:180` (RU ordinal ending), `:185` (`nounOne`), `:227` (caption) and the option at `:579`.
- `name()` (`:82-87`): drop the route formatting branch.
- `:43-46` restore: unchanged once the snapshot schema is narrowed.
- The "Rank by year" bump (`:252-430`) keeps working for the two remaining categories; `rankByYear.routes` is no longer read on the client (leave the shared model alone).

`apps/next/src/client/airport-models/return-session.ts:34` → `category: enumOf(['airlines', 'airports'])`. `load()` uses `safeParse` (lines 58-66), so an old session snapshot with `routes` is dropped silently.

No new strings. No CSS.

Edge states: journals with no airlines and no airports are already the chapter's empty state; the phone sheet's dense toggle shrinks from three to two segments; nothing else moves.

### Acceptance

- Rankings shows two views; the Routes chapter is the only place routes are ranked.
- No TypeScript reference to `'routes'` remains in `rankings/section.tsx`.
- Airport return (open an airport from Rankings → back) still restores the Airports view (`apps/next/tests/airport-models.test.ts`).
- A session that stored the Routes view before the release loses its return snapshot once (the Rankings card opens on Airlines); nothing throws.

### Size / Risk

M, low. Deletions in one section, one schema enum, two tests, four contract lines.

### Decision

The per-year route bump ("Rank by year" for routes) exists only in the Rankings Routes view and disappears with it. Recommended default: drop it. If the owner wants it kept, move it to the Routes chapter as a closed Details disclosure "Rank by year" / «Рейтинг по годам» next to "Flights and new routes per year" (extra M, not part of this item).

---

## D4 — Rhythm stacks two switchers

### Status

confirmed. The second control is described by the contract (`DESIGN.md:565`, `:582`), so the fix needs a contract edit.

### Evidence

- `OV/sections/rhythm/section.tsx:276-290` — header toggle "Rhythm view" / «Вид ритма»: History / Seasonality / Years.
- `OV/sections/rhythm/grids.tsx:117-127` — a second `SegmentedControl` "Rhythm metric" / «Показатель ритма»: Flights / Distance / Hours, rendered directly under the first when the History matrix is the stage plot (`section.tsx:291-298`).
- `grids.tsx:274-280` — the text button "Show all years, YYYY–YYYY" / «Все годы, …».
- Screenshot `…/scratchpad/a/board-d-2.png`.

### Root cause

`YearByMonth` was written for the Details disclosure, where its metric control was the only switcher. Promoting it to the desktop stage put it under the card's view switcher without rethinking the control.

### Tests

- Asserting today's behaviour: `OV/sections/rhythm/section.test.tsx:125` `fireEvent.click(screen.getByRole('radio', { name: 'Distance' }))` → becomes `fireEvent.change(screen.getByRole('combobox', { name: 'Scale' }), { target: { value: 'distanceKm' } })`.
- Still valid: `section.test.tsx:186-205` (History stage, no "Year by month" button, table visible).
- Add to `section.test.tsx`:
  - "History has one segmented control": in the History stage `getAllByRole('radiogroup')` has length 1 and its name is "Rhythm view"; `queryByRole('radiogroup', { name: 'Rhythm metric' })` is null. Fails today.
  - "the scale select switches the heat metric": change the select to `durationMinutes`; a month's `aria-label` ends with " h"; the legend has no "%".
  - RU: combobox name «Шкала», options «Перелётов в месяц», «Расстояние за месяц, км», «Часов в месяц».

### Contract

- `DESIGN.md:565` — ""Year by month" (year/month heat grid with a Flights/Distance/Hours control, share of the whole-journal busiest month for that metric)".
- `DESIGN.md:582` — "The matrix initially shows the latest six scoped years, offers all years in a bounded scroll area, and retains its metric legend, missing-measurement outlines and accessible table. Its hero and illustration remain flight-based while the metric changes the heat scale."

Replacement wording:

- `DESIGN.md:565`: ""Year by month" (year/month heat grid; a Scale select in its legend switches flights, distance and hours, and the legend is in that unit, scaled to the whole-journal busiest month)".
- `DESIGN.md:582`: "…and retains its legend, missing-measurement outlines and accessible table. The view control is the card's only segmented control; the metric is a Scale select in the legend, because it changes the heat scale and nothing else. Its hero and illustration remain flight-based."

### Change

Where the metric choice goes: into the legend, as a labelled native select. The metric changes only the colour scale (the hero, the figure and the pick stay flight-based), so the control belongs with the legend that explains that scale. The pattern already exists in the same file: Daily activity's "Calendar year" select (`grids.tsx:336-349`, class `.ov3-activity-year`).

`OV/sections/rhythm/grids.tsx`:

1. Delete the `SegmentedControl` at 117-127 and its import (line 6).
2. Replace the legend block at 270-273 with:

   ```tsx
   <div className="ov3-rhythm-key">
     <label className="ov3-rhythm-metric">
       {copy(locale, 'Scale', 'Шкала')}
       <select value={metric} onChange={(event) => setMetric(event.target.value as Metric)}>
         <option value="flights">{copy(locale, 'Flights per month', 'Перелётов в месяц')}</option>
         <option value="distanceKm">
           {copy(locale, 'Distance per month, km', 'Расстояние за месяц, км')}
         </option>
         <option value="durationMinutes">{copy(locale, 'Hours per month', 'Часов в месяц')}</option>
       </select>
     </label>
     <HeatKey entries={monthlyKey} />
   </div>
   ```

3. Move the "Show all years" button (274-280) to sit directly after the grid (after the list that ends at line 269) and before `.ov3-rhythm-key`, so the control that extends the grid touches the grid and the legend block ends the chart. Its copy is unchanged.

`OV/sections/rhythm/rhythm.css`: add `.ov3-rhythm-metric` to the three existing selectors at 48, 54 and 63 (`.ov3-activity-year, .ov3-rhythm-metric { … }`, and the same for ` select` and ` select:focus-visible`). No new declarations or tokens.

`OV/sections/rhythm/section.tsx`: no change; `metric` state (line 54) and both `YearByMonth` mounts (292-298, 341-346) keep their props.

Edge states: single-year scope and phone sheet → the matrix is in Details with the same select (native picker on phones, 44px tall); about 5000 flights → unchanged; zero-result filter → chapter empty state; dark theme → `--surface`, `--control-border`, `--text`, `--focus` already used by the year select; reduced motion → nothing animated. The select keeps its value when the user toggles History / Seasonality / Years because the state lives in the section.

### Acceptance

- One segmented control per chart in every Rhythm view; the metric is still reachable in one interaction from the History stage and from Details.
- The select is labelled, keyboard operable and 44px tall; changing it changes the cell colours, numerals, mark names and the legend unit together.

### Size / Risk

M, low. Implement together with D2 (same legend block).

### Decision

Recommended default: the legend select above. The alternative is to make the stage matrix flights-only and keep Distance / Hours in a Details disclosure "Distance and hours by month" / «Расстояние и часы по месяцам»; it removes a feature from the stage and duplicates the matrix, so it is not recommended.

---

## D5 — Continents "Firsts" encodes an unlabelled quantity

### Status

confirmed.

### Evidence

- `OV/sections/crossings/section.tsx:108-109` — `held(row) = row.flights > 0 && row.firstYear !== null ? Math.max(1, year - row.firstYear + 1) : 0`; `:207` passes it as the bar value in Firsts; `:208-214` prints the first year as the row value.
- `:44` — `year` is the current calendar year.
- `OV/charts/stage-rows.tsx` has no axis; all bars start at `BAR_X` (line 63).
- The earliest continent therefore gets the longest bar, every bar starts at the same left edge, and nothing says the length is "years since".

### Root cause

Firsts reuses the Flights row chart (length = magnitude from a common zero) for a date. The value shown as text (a year) and the value shown as length (a duration to today) are different quantities, and only the first is labelled.

### Tests

- Asserting today's behaviour and still valid after the change: `OV/sections/crossings/section.test.tsx:84-96` (row order `['Asia', 'Europe', 'North America', 'Oceania']`, `[data-kc-key="asia"] .stage-value` = "2014") and `:124-139` (undated first year reads "—").
- Add to `section.test.tsx`:
  - "Firsts draws a labelled year axis": after `radio 'Firsts'`, `[...container.querySelectorAll('.stage-tick')].map(text)` equals `['2014', String(new Date().getFullYear())]`; in Flights there is no `.stage-tick`. Fails today.
  - "one first year gives one tick": a fixture where every continent's first year is the current year → one `.stage-tick`.
- Add to `OV/charts/stage.test.tsx` for a new pure helper `stageSpan` (below): `stageSpan(0, 13, 13, 260)` → `{ offset: 0, width: 260 }`; `stageSpan(12, 1, 13, 260)` → `{ offset: 240, width: 20 }`; a 1-year bar on a 100-year domain keeps the 5px floor and `offset + width <= room`; value 0 → the 4px stub at offset 0.
- `OV/sections/crossings/geometry-display.test.tsx` — unaffected.

### Contract

- `DESIGN.md:564` — "a Flights / Firsts control sits over seven rows … A continent not flown is a 4px stub reading "—"." It does not define the Firsts encoding, so nothing is contradicted.
- `DESIGN.md:60` — stage chart rules (rest `--mark-rest`, picked `--mark-peak`, zero stub). Kept.

Addition to `DESIGN.md:564`, after the sentence that lists the seven rows: "Firsts is a year timeline: each bar runs from the continent's first year to the current year on one shared axis, whose ends are labelled with the earliest first year and the current year; the row value prints the first year. An undated or unflown continent keeps the stub reading "—"."

### Change

`OV/charts/stage-scale.ts` — add:

```ts
export function stageSpan(start: number, value: number, domain: number, room: number) {
  const width = stageExtent(value, domain, room, 4, 5)
  if (!(value > 0) || !(domain > 0)) return { offset: 0, width }
  return { offset: Math.min(room - width, (room * start) / domain), width }
}
```

`OV/charts/stage-rows.tsx` — three optional props on `StageRowsProps` (8-16):

- `start?: (point: ChartPoint<T>) => number` — value units before the bar begins (default 0);
- `domain?: number` — scale maximum (default `stageMax(points, value)`, line 37);
- `axis?: readonly { at: number; text: string }[]` — labels in value units along the bar track.

Rendering:

- Line 43: `height={points.length * pitch + (axis?.length ? 20 : 0)}`.
- Lines 59-63: `const { offset, width } = stageSpan(start?.(point) ?? 0, amount, domain ?? max, room)`.
- Line 82: `transform: `translateX(${num(offset)}px) scaleX(${num(width / length)})``. Emit `translateX(0px)` when there is no offset so the Flights ↔ Firsts toggle interpolates function by function with the existing `transition: transform var(--dur-sheet) var(--ease-out)` (`OV/charts/stage.css:102-104`; the reduced-motion override at 112-117 already covers it).
- After the rows and still inside `<g className="stage" data-span={span}>` (the tick style below is scoped to `.kc-svg .stage text`), when `axis` is set: a 1px line `<line className="stage-axis" x1={BAR_X} x2={BAR_X + room} y1={rows + 2.5} y2={rows + 2.5} />` and one `<text className="stage-tick" aria-hidden="true">` per entry at `x = BAR_X + (room * at) / domain`, `y = rows + 16` (`rows = points.length * pitch`). Anchor by position, not by index, so a lone tick at the right end does not overflow: `textAnchor` is `start` when `at <= 0`, `end` when `at >= domain`, `middle` otherwise.

`OV/charts/stage.css` — add `.kc-svg .stage .stage-axis { stroke: var(--mark-ghost); }`. `.stage-tick` already inherits 12px mono `--text-muted` from lines 1-4; the class is shared with `stage-columns.tsx:237`, whose `[data-picked]` rule (line 13) does not apply here.

`OV/sections/crossings/section.tsx`:

- After line 109: `const firstYears = rows.filter((row) => held({ ...row, name: '' }) > 0).map((row) => row.firstYear!)`, `const from = firstYears.length ? Math.min(...firstYears) : null`, `const domain = from === null ? 0 : year - from + 1`. (Refactor `held` to take `{ flights, firstYear }` so no dummy `name` is needed.)
- `const timeline = firsts && from !== null`.
- Row height when `timeline`: `Math.min(span === 'full' ? 36 : 24, Math.floor(((span === 'full' ? 206 : 176) - 20 - (omitted > 0 ? 24 : 0)) / Math.max(1, visible.length)))`; pass it as `rowHeight` and set `LazyChart height` (line 202) to `visible.length * rowHeight + 20`. In Flights leave both as they are (`rowHeight` unset, so `rowPitch` at `stage-rows.tsx:23-24` applies, and `LazyChart height={visible.length * 24}`). Checked against today's pitch: 7 rows on desktop are 26px in both views and up to 5 rows are 36px in both; 6 rows plus the "No flights" note are 30px in Flights and 27px in Firsts, so those rows move 3px on the toggle, which is the price of fitting the axis into the fixed 206px band. Worst case on the sheet (7 rows) is 22px rows against 24px today.
- `StageRows` (204-222): `start={timeline ? (point) => (held(point.datum) > 0 ? point.datum.firstYear! - from : 0) : undefined}`, `domain={timeline ? domain : undefined}`, `axis={timeline ? (from === year ? [{ at: domain, text: String(year) }] : [{ at: 0, text: String(from) }, { at: domain, text: String(year) }]) : undefined}`.
- `ariaDescription` for Firsts: "Each bar runs from the first year on that continent to {year}." / «Каждая полоса идёт от года первого перелёта на континент до {year} года.»
- Caption (110-112), row order (`OV/sections/crossings/continents.ts:24-28`), value text, table and the "No flights: N" note are unchanged.

Edge states: no flights → chapter empty state; one flown continent → one full-width bar and two ticks (one tick if its first year is this year); undated first year → stub "—" at the left, no effect on the axis; a picked unflown continent → stub row; about 5000 flights → at most seven rows, unchanged; zero-result filter → empty state; dark theme → tokens; reduced motion → existing override; phone sheet → 176px plot fits by the row-height rule; desktop → 206px plot fits.

### Acceptance

- In Firsts the left end of the bar track is labelled with the earliest first year and the right end with the current year; each bar starts at its row's printed year.
- Flights view is pixel-identical to today (no axis, `translateX(0px)`).
- Toggling animates the bars; with reduced motion they swap.
- No other `StageRows` consumer changes (Routes, Records, Aircraft, Rankings sheet): they pass none of the new props.

### Size / Risk

M, medium: `stage-rows.tsx`, `stage-scale.ts` and `stage.css` are shared by five chapters. The new props are optional and default to today's output; `OV/charts/stage.test.tsx` must stay green.

### Decision

None.

---

## D6 — Aircraft waffle uses 100 cells for 27 flights

### Status

intentional. `DESIGN.md:580`: "Desktop Makers uses a locally adapted Arc Waffle with 100 apportioned cells, exact counts and shares in its legend, and every observed category retained even when its share receives no cell. All maker shares include Unknown in the denominator; Unknown uses an outline and a question mark where space permits. Cells approximate percentages, never individual flights." ADR 0013:93 records the same ("largest-remainder allocation over 100 bounded cells … no … per-flight cell claims").

### Evidence

- `OV/charts/arc-waffle.tsx:6` `const CELLS = 100`; `:23` `apportion(props.points.map(props.value), CELLS)`.
- `OV/sections/aircraft/section.tsx:295-320` mounts it for `view === 'makers' && span === 'full'`; the note at 310-314 reads "100 cells · rounded shares, exact counts in legend" / «100 ячеек · округлённые доли, точные числа в легенде».
- The airline ring states its unit as "1 dot = 16 flights" (`OV/sections/rankings/section.tsx:213-221`); the waffle never states what one cell is.

### Root cause

Two unit charts on one page use different units by design (percent cells versus flight dots). The inconsistency the audit noticed is real, but it comes from the waffle's caption not naming its unit, not from a bug.

### Tests

- Nothing asserts the note text (`grep "100 cells"` matches only `aircraft/section.tsx`).
- Add to `OV/sections/aircraft/section.test.tsx`: the desktop Makers chart's description and visible note read "1 cell ≈ 1% of flights · exact counts in legend" (EN) and «1 ячейка ≈ 1% перелётов · точные числа в легенде» (RU). Fails today.

### Contract

`DESIGN.md:580` and ADR 0013:93, quoted above. The copy change below does not contradict them ("Cells approximate percentages").

### Change

Recommended minimal change, copy only, `OV/sections/aircraft/section.tsx:310-314`:

- EN: "1 cell ≈ 1% of flights · exact counts in legend"
- RU: «1 ячейка ≈ 1% перелётов · точные числа в легенде»

This puts the waffle's unit in the same grammar as the ring's "1 dot = k flights". No geometry, token or layout change. Edge states are those of today (sheet and Fleet use `StageRows`; with one maker all 100 cells are that maker; Unknown stays an outline).

### Acceptance

The note under the desktop Makers waffle names the unit of a cell in EN and RU; nothing else changes.

### Size / Risk

S, low.

### Decision

Keep the 100-cell percent waffle (recommended default: keep, with the unit note), or change the chart:

- (b) one cell per flight with the ring's rule "1 cell = k flights" past a capacity — contradicts `DESIGN.md:580` and ADR 0013:93, M;
- (c) drop the waffle and draw desktop Makers with the same `StageRows` the sheet and Fleet already use — removes one chart idiom (see D10) and makes the Makers / Fleet toggle a bar morph, M, contradicts `DESIGN.md:580`.

---

## D7 — Airline dot ring: identity rests on brand hue

### Status

confirmed.

### Evidence

- `OV/sections/rankings/airline-ring.tsx:73-86` — a top-five segment is `color: airlineColor(row.key)` plus `marker: slotCue(slot).marker`.
- `OV/charts/arc-dot-ring.tsx:15-18` — dots are `r = 3.6` (7.2px) on desktop and `r = 3.2` (6.4px) in the sheet; `MIN_PITCH = 9` (line 21) lets neighbours sit 9px apart, so a 9px-wide diamond touches the next one and the shapes blur into texture.
- `apps/next/src/lib/airline.ts:13-20` — `airlineColor` clamps the brand colour's lightness and chroma but keeps its hue; airline brands cluster in red and blue.
- Screenshot `…/scratchpad/a/agg-d-1.png` (5000-flight fixture, "1 dot = 16 flights"): Turkish Airlines (red circles) and Japan Airlines (red diamonds) are adjacent wedges of the same red, 33% each.
- The legend (`airline-ring.tsx:180-218`) is `aria-hidden`, to the right, and links to a wedge only on hover (`data-linked`), never at rest.

### Root cause

The contract says the marker carries identity ("so identity never rests on colour", `DESIGN.md:561`), but at 7px and 9px spacing the marker is not a readable cue, and there is no label on the mark itself. When two brand hues coincide, the reader has only wedge order to go on.

### Tests

- Existing: `OV/sections/rankings/airline-ring.test.tsx:15,47` (dot counts) — must stay green; the plan (`planDotRing`) is not changed. That file renders `ArcDotRing` directly inside a bare `<svg>`; its `svg > g > g` selector (line 37) still counts one group per wedge, because the label is a `<text>` inside the wedge group and carries no `data-dot`.
- Add to `airline-ring.test.tsx` (chart level, `ArcDotRing` with `code` set on the `marked` segments of `segmentsOf`):
  - "labels each marked wedge with its code on desktop": for counts `[92, 38, 21, 11, 7, 11, 4]` and `planDotRing(counts, 'full')`, `[...container.querySelectorAll('.dot-ring-code')].map(text)` equals the codes of the marked segments wide enough for a label, in order. Fails today.
  - "does not label a wedge too narrow for its code": a marked segment with under 2% of the total has no `.dot-ring-code` while its dots are still drawn.
  - "the sheet ring has no wedge labels": `planDotRing(counts, 'sheet')` → no `.dot-ring-code`.
  - "a ring with a single wedge has no label": counts `[40, 0]` (`segmentsOf` makes the last segment `unknown`, so the first stays `marked`) → no `.dot-ring-code`.
  - For the narrow-wedge case use the file's `overflows` counts `[400, 120, 1, 1, 1, 90, 2]`: the three 1-flight segments are marked and far under 2%.
  - (Optional, implementation string) "the plan is unchanged by labels": `planDotRing([92, 38, 21, 11, 7, 11, 4], 'full').radii[0]` is still `111.4` and `k` is still 1.
- Add to `OV/sections/rankings/section.test.tsx` (card level; `AirlineRing` needs the mocked `useOverview`, which this file already provides with the `board` fixture, top airline TK): "the desktop legend repeats the code before the name" — with `span="full"` the legend row of Turkish Airlines contains a `.ov3-airline-legend-code` reading "TK" and the ring has a `.dot-ring-code` reading "TK"; with `span="sheet"` neither exists. Fails today.

### Contract

- `DESIGN.md:561` — "A top-five dot is the airline's brand colour drawn as its comparison-slot marker, so identity never rests on colour; … A legend beside the ring (compact, name and count, in the sheet) repeats the rows without logos or dividers".
- `DESIGN.md:62` area (comparison slots) — "airline series keep their brand color and take only the cues (analysis `airlines-cues`)". Kept.
- `DESIGN.md:616` — "Visible values, legends, dashes, markers and table rows provide alternatives to color". Direct labels strengthen it.

Addition to `DESIGN.md:561`, after "so identity never rests on colour;": "on desktop each top-five wedge also carries the airline's IATA code outside the ring (mono, `--text-muted`, `--text` when picked; a wedge too narrow for the code and a ring with a single wedge go unlabelled) and the legend repeats the code before the name, so two airlines with the same brand hue are told apart by label;".

### Change

Direct labels. Keep the brand colours, the slot markers and the dot plan.

`OV/charts/arc-dot-ring.tsx`:

- `GEOMETRY` (15-18): add `pad: 20` to `full` and `pad: 0` to `sheet`. `planDotRing` (35-63) keeps reading `size`, so `outer`, capacity and `k` do not move.
- `dotRingSize` (line 20): `GEOMETRY[span].size + 2 * GEOMETRY[span].pad` (desktop SVG becomes 280px, the ring inside stays 240px).
- `DotRingSegment` (7-13): optional `code?: string`.
- `ArcDotRing`: translate by `size / 2 + pad` (line 110). Inside each wedge group (128-164), when `pad > 0`, `!whole` (line 105: a ring with one wedge has nothing to tell apart, and its `middle` is π, which would put the label at 6 o'clock), `segment.kind === 'marked'`, `segment.code` and `(end - start) * R >= segment.code.length * 7.2 + 6` with `R = plan.radii[0] + dot + 12`, render

  ```tsx
  <text
    className="dot-ring-code"
    x={R * Math.cos(middle - Math.PI / 2)}
    y={R * Math.sin(middle - Math.PI / 2)}
    textAnchor="middle"
    dominantBaseline="central"
    aria-hidden="true"
    pointerEvents="none"
  >
    {segment.code}
  </text>
  ```

  as a direct child of the wedge `<g>` so `[data-picked]` reaches it.

`OV/charts/arc-dot-ring.css` — add:

```css
.kc-svg .dot-ring-code {
  font: 400 12px/16px var(--font-mono);
  fill: var(--text-muted);
}
.kc-svg [data-picked] > .dot-ring-code {
  font-weight: 600;
  fill: var(--text);
}
```

`OV/sections/rankings/airline-ring.tsx`:

- Top-five segments (73-86): add `code: row.key` (the key is the IATA code; "Only TK" at line 141 already uses it).
- Legend (207-210): inside `.ov3-airline-legend-name`, after the applied "✓ " and before the name, only when `span === 'full'`, `segment.kind === 'marked'` and `segment.label !== key`, render `<span className="ov3-airline-legend-code">{key}</span>`. The last condition covers an airline missing from the name catalogue: `labels.airline` (`OV/labels.ts:20`) then returns the code itself, and the row would read "XY XY".

`OV/sections/rankings/airline-ring.css` — add `.ov3-airline-legend-code { margin-inline-end: 6px; color: var(--text-muted); font-family: var(--font-mono); }`.

No new strings (codes are data).

Geometry check (desktop): the ring keeps `outer = 240 / 2 - 3.6 - 5 = 111.4`, so `R = 127`; the picked contour's outer edge is at `111.4 + 6.6 = 118`; a two-letter code is 14.4px wide and 12px tall, so it spans 119.8–134.2 from the centre at 3 o'clock and 121–133 at 12 o'clock, inside the 140px half-size of the padded SVG and clear of the contour. The width rule needs 20.4px of arc at `R`, that is 9.2° or about 2.6% of the circle, so neighbouring labels cannot overlap.

Edge states: one airline → one full-circle wedge and no label (the legend and the centre already name it); five small airlines plus a large "N more" → narrow wedges go unlabelled by the width rule and stay identified by the legend; about 5000 flights → the plan is untouched, so "1 dot = 16 flights" stays; zero-result filter → chapter empty state; dark theme → `--text-muted` / `--text`; reduced motion → nothing animated; desktop card grows by 40px in a `layout: 'content'` stage (allowed by `DESIGN.md:582`); phone sheet → no room for labels around a 168px ring in the 176px plot, so the sheet is unchanged: identity there is on demand (tap a wedge or a legend row → 2px contour, centre name, ring around the legend marker, all existing).

### Acceptance

- On the 5000-flight fixture at desktop width the Turkish and Japan wedges read "TK" and "JL" at the ring, and the legend rows start with the same codes.
- A picked wedge's code turns `--text` and bold.
- `planDotRing` output is identical before and after for the same input.
- Sheet rendering is unchanged (compare screenshots).

### Size / Risk

M, medium: `arc-dot-ring.tsx` geometry is shared by both spans and the desktop card grows 40px; verify the bento row at 1280px and 1440px.

### Decision

Keep brand hues and add labels (recommended default), or go further when hues collide: draw the top five in the comparison-slot colours (`--cmp-1…5`) instead of brand colours. That contradicts `DESIGN.md:62` / `:561` ("keep their brand color") and, because red and blue brands are so common, would switch most journals away from brand colour, so it is not recommended. Also for the owner: the phone sheet keeps identity on tap only; accept that (default) or allow a taller sheet plot for this chapter.

---

## D8 — Clock headlines the earliest departure over an empty arrivals half

### Status

confirmed. The headline order is written in the contract (`DESIGN.md:241`, `:566`), so that half of the fix is an owner decision with a contract edit; the empty arrivals half is not covered by the contract and is a plain defect.

### Evidence

- `OV/sections/clock/section.tsx:102` — `useReading(keys, earliest ? 'earliest' : busiest)`: the headline is the earliest departure record.
- `:103-109` — the figure button cycles earliest → latest → busiest hour.
- `:150-165` — caption "Earliest departure · ORG → DST · busiest hour HH:00".
- `:242-248` — `StageColumns` always receives `below={arrivals}`, so half the plot is reserved for arrivals even when `data.withArrivalTime === 0`.
- `:312-321` — coverage line "Based on 0 of 69 flights with arrival times".
- `:131` — every hour reading says "N departures, 0 arrivals".
- `OV/sections/clock/tile.tsx:25-34` and `OV/sections/clock/departure.ts:14` — the phone tile shows the earliest time too.
- Screenshot `…/scratchpad/a/board-d-2.png`: "00:00 · Earliest departure · TBS → DOH · busiest hour 07:00" above a chart whose lower half is empty.

### Root cause

The chapter's question is "when do I fly?", which the hour distribution and its peak answer. The headline was given to a record (the single earliest departure, 00:00 in the audited journal) and the answer was demoted to a caption suffix. Separately, the mirrored layout has no single-sided mode for journals with no arrival times.

### Tests

- Asserting today's behaviour, `OV/sections/clock/section.test.tsx`:
  - 48-59: initial hero "06:05" → becomes "06:00"; caption "1 departure, 0 arrivals" → "1 departure" (the fixture has no arrival times);
  - 80-96 "the figure button steps earliest, latest, busiest hour and back": rewrite as "steps busiest hour, earliest, latest and back" — initial "06:00" with caption "Busiest hour · 5 departures · 83% of timed departures"; next → "06:05", "Earliest departure · IST → CDG · busiest hour 06:00"; next → "23:05", "Latest departure · IST → NRT · busiest hour 06:00"; next → "06:00";
  - 61-66 and 68-78 keep passing (the arrivals test at 68-78 has one arrival time, so the chart stays mirrored and readings keep both counts).
- Add to `section.test.tsx`:
  - "with no arrival times the chart is departures only": no `.stage-bar[data-down]` in the plot; the chart group is named "Departures by hour · local time"; hour buttons are named `/^23:00–23:59 · 1 departure$/`; the table has no "Arrivals" column; Details shows "No arrival times recorded". Fails today.
  - "with any arrival time the chart stays mirrored" (existing behaviour, guards the branch).
  - "picking the busiest hour's column offers Only": click the 06 column → "Only 06:00" is offered (the headline itself offers none).
  - RU captions: «Самый частый час · 5 вылетов · 83% вылетов со временем», «Вылеты по часам · по местному времени», «Время прилёта не указано».
- Add `OV/sections/clock/tile.test.tsx` (new file; mock `useOverview` as `section.test.tsx:9-12` does and render `<Tile span="half" />`, the prop is required): the tile shows "06:00", "Busiest hour" and "5 departures" for the same fixture, and no "Earliest".

### Contract

- `DESIGN.md:241` — "| Alarm clock | Clock | The lit segments of the earliest departure; unlit 8s stay as `--iso-ghost`. |".
- `DESIGN.md:566` — "Alarm-clock figure showing the picked time; its button steps earliest, latest, then busiest hour. One mirrored chart over 24 hour columns on a single scale and no toggle: departures grow up from a shared baseline and arrivals down … Details "Time of day": … a "Based on N of M flights with departure times" coverage line (plus the arrivals line when arrival coverage differs)."
- `DESIGN.md:601` — pick table row for Clock; unchanged.
- `DESIGN.md:563` — "Earliest departure and Furthest north are removed from Overview Records; Clock and public profile contracts remain independent." The earliest departure stays reachable in Clock (second step of the button), so this still holds.
- `PRODUCT.md:69` "Every screen answers one question first."

Replacement wording:

- `DESIGN.md:241`: "| Alarm clock | Clock | The lit segments of the picked time, the busiest departure hour at rest; unlit 8s stay as `--iso-ghost`. |".
- `DESIGN.md:566`: replace the first sentence with "Alarm-clock figure showing the picked time, the busiest departure hour at rest; its button steps busiest hour, earliest departure, then latest departure." and add after "the night band (22:00–06:00) spans both halves.": "When no flight in scope has an arrival time the chart draws departures only at full height, readings name departures only, and the coverage line says "No arrival times recorded"."

### Change

`OV/sections/clock/departure.ts`: move `departureForms` here from `section.tsx:33-41` and export it; line 14 → `time: peak ? hhmm(peak.hour * 60) : earliest ? hhmm(earliest.depMinute) : null`.

`OV/sections/clock/section.tsx`:

1. Headline key. Add a synthetic key `'busiest'` beside `'earliest'` / `'latest'` so the busiest hour can be the headline while its column still offers "Only …" (`useReading` reports `isHeadline` for the headline key, `OV/layout/use-reading.ts:52`, and the hero hides "Only" at the headline):
   - `keys` (97-101): `[...(peak ? ['busiest'] : []), ...(earliest ? ['earliest'] : []), ...(latest ? ['latest'] : []), ...filled.map(…)]`;
   - line 102: `useReading(keys, peak ? 'busiest' : earliest ? 'earliest' : null)`;
   - `cycle` (103-109): `['busiest', 'earliest', 'latest']` filtered by availability;
   - `hour` (112-116): `reading === 'busiest' ? peak.hour : …` (existing branches follow).
2. Arrival-less mode: `const mirrored = !!data && data.withArrivalTime > 0`.
   - `title` (124-128): mirrored → unchanged; otherwise "Departures by hour · local time" / «Вылеты по часам · по местному времени».
   - `counts` (131): mirrored → unchanged; otherwise `deps(item.flights)`.
   - Table (231-235): omit the Arrivals column when not mirrored.
   - `StageColumns` (242-248): pass `below` and `formatBelow` only when mirrored (both props are optional, `OV/charts/stage-columns.tsx:18-19`; Rhythm already uses the single-sided form).
   - Coverage (312-321): when `data.withArrivalTime === 0` the second part is "No arrival times recorded" / «Время прилёта не указано»; otherwise unchanged. (The repo pairs "not recorded" with «не указано»: `OV/copy.ts` `durationUnknown` is "Duration not recorded" / «Время не указано», and Travel patterns uses «Время не указано»; «не записано» is not used on Overview.)
3. Captions (150-175) need no new branch: at the headline `record` is null and `row` is the peak hour, so the existing "Busiest hour · {counts} · {X% of timed departures}" is produced.

`OV/sections/clock/tile.tsx` (14-34): show the busiest hour — value `found.time`, one label "Busiest hour" / «Самый частый час», detail `formatCount(locale, peak.flights, departureForms)`. Remove the `earliest` branch, `route` and the `formatDateOnly` import; the coverage note stays.

Strings (all others exist):

| EN | RU |
| --- | --- |
| Departures by hour · local time | Вылеты по часам · по местному времени |
| No arrival times recorded | Время прилёта не указано |

Edge states: fewer than five timed departures → chapter empty state, unchanged; a tie for the busiest hour → the shared model keeps the earliest tied hour (`packages/shared/src/overview/clock.ts:21-28`), unchanged; about 5000 flights → unchanged; arrival times on some flights → mirrored chart and the existing "Based on N of M flights with arrival times" line; zero-result filter → empty state; dark theme → tokens; reduced motion → the display's motion is declared only under `prefers-reduced-motion: no-preference` (`OV/iso/clock.css:11`), unchanged; phone tile and sheet → both follow the new headline; desktop → the same.

### Acceptance

- On the audited journal the card opens on "07:00 · Busiest hour · N departures · X% of timed departures" and the columns use the whole plot height.
- The figure button reaches the earliest and the latest departure in two presses and returns to the busiest hour on the third.
- No "0 arrivals" and no "Based on 0 of N flights with arrival times" anywhere when there are no arrival times.
- The tile and the sheet agree.

### Size / Risk

M, medium: changes a headline that the contract spells out, plus the tile and four tests.

### Decision

Make the busiest hour the headline and move the earliest departure to the second step (recommended default), or keep the earliest departure as the headline (the alarm-clock idea in `DESIGN.md:241`) and fix only the arrival-less chart and copy (items 2 above; S, no contract change to :241).

---

## D9 — Filter panel lists 17 flat facets

### Status

confirmed.

### Evidence

- `OV/filters/facet-index.ts:19-37` — `FACET_ORDER`, 17 entries in data-model order.
- `OV/filters/filter-panel.tsx:322-335` — the "All filters" view maps `FACET_ORDER` to one ghost button each, with no grouping.
- `OV/filters/chip-label.ts:7-25` — names: `departureBands` is "Departure time" / «Время вылета» (line 20) and sits beside `depHours` "Departure hour" / «Час вылета» (line 21); `aircraft`, `families`, `makers`, `bodies` are "Aircraft", "Family", "Manufacturer", "Body type" with nothing saying they belong together, and "Region" is last, far from "Country".

### Root cause

The browse list renders the storage order of the facet keys. Names were written one facet at a time, so two different departure facets differ by one word.

### Tests

- Nothing asserts the flat list (`filter-panel.test.tsx` has one test, on custom ranges; `facet-index.test.ts` covers months; no test mentions "Departure time").
- Add to `OV/filters/facet-index.test.ts`: "every facet is in exactly one group" — `FACET_GROUPS.flatMap((group) => group.facets).toSorted()` equals `[...FACET_ORDER].toSorted()`.
- Add to `OV/filters/filter-panel.test.tsx`: "All filters groups the facets" — after "All filters", `getAllByRole('group')` names are `['Where', 'Who', 'Aircraft', 'When']`; the Where group's buttons are Country, Region, Airport, Route, Domestic / international, Haul (those present in the fixture); the When group contains "Time of day" and no "Departure time"; a facet with no options in the fixture is absent. Fails today. RU: «Где», «С кем», «Самолёт», «Когда», «Время суток».
- Add to `OV/filters/chip-label.test.ts` (`facetName` is exported from `chip-label.ts:26`; the file imports only `chipLabel` today): `chipLabel('departureBands', ['morning'], labels, 'en')` has `name: 'Time of day'` and `values: 'Morning'`, RU «Время суток» / «Утро»; for `aircraft` assert `facetName('aircraft', 'en')` is "Aircraft type" and RU «Тип самолёта» (import `facetName`; `chipLabel('aircraft', …)` would call `labels.aircraft`, which the file's `{} as OverviewLabels` stub lacks). Asserting through `chipLabel` where possible covers what the filter bar shows.
- Searched and clean: no unit test, Playwright suite or script asserts "Departure time" / «Время вылета» as a facet name or "Aircraft" as a chip name (`apps/next/src/client/journal/detail-sheet.test.tsx:233,282,300` are the Journal form's own fields). `OV/sections/rankings/travel-patterns.tsx:29` keeps its own heading "Departure schedule" / «Время вылета»; it is not a facet name and is not renamed.

### Contract

- `DESIGN.md:537` — "Facets are period, country, airport, airline, alliance at flight date, undirected route, aircraft, family, maker, body type, haul, domestic/international, departure band, departure hour, arrival hour, month of year … and region." It lists the facets and prescribes no panel order, so grouping contradicts nothing.
- `DESIGN.md:539` — FilterBar and picker description; `DESIGN.md:606` — sheet filter row. Unchanged.

Addition to `DESIGN.md:537`, after the facet sentence: "Browsing all filters shows them in four groups: Where (country, region, airport, route, domestic/international, haul), Who (airline, alliance), Aircraft (aircraft type, family, manufacturer, body type) and When (period, month, time of day, departure hour, arrival hour). The departure band is named "Time of day" / «Время суток». A facet with no values in the journal is not listed."

### Change

`OV/filters/facet-index.ts` — add next to `FACET_ORDER` (which stays as it is: it orders chips in `OV/filters/use-applied-facets.tsx:27` and search groups at lines 146 and 156):

```ts
export const FACET_GROUPS = [
  { key: 'where', facets: ['countries', 'regions', 'airports', 'routes', 'domestic', 'haul'] },
  { key: 'who', facets: ['airlines', 'alliances'] },
  { key: 'aircraft', facets: ['aircraft', 'families', 'makers', 'bodies'] },
  { key: 'when', facets: ['period', 'months', 'departureBands', 'depHours', 'arrHours'] },
] as const satisfies readonly { key: string; facets: readonly FilterFacet[] }[]
```

`OV/filters/chip-label.ts`:

- line 14: `aircraft: { en: 'Aircraft type', ru: 'Тип самолёта' }`;
- line 20: `departureBands: { en: 'Time of day', ru: 'Время суток' }`;
- add `GROUP_NAMES` and `facetGroupName(key, locale)`:

| key | EN | RU |
| --- | --- | --- |
| where | Where | Где |
| who | Who | С кем |
| aircraft | Aircraft | Самолёт |
| when | When | Когда |

`OV/filters/filter-panel.tsx:322-335` — replace the flat map:

```tsx
<div className="ov-filter-facets">
  {FACET_GROUPS.map((group) => {
    const shown = group.facets.filter((key) => key === 'period' || available.has(key))
    return shown.length ? (
      <div
        key={group.key}
        className="ov-filter-facet-group"
        role="group"
        aria-labelledby={`${id}-group-${group.key}`}
      >
        <h3 id={`${id}-group-${group.key}`}>{facetGroupName(group.key, locale)}</h3>
        {shown.map((key) => (
          <Button key={key} variant="ghost" onClick={…unchanged…}>
            {facetName(key, locale)} ›
          </Button>
        ))}
      </div>
    ) : null
  })}
</div>
```

with `const available = useMemo(() => new Set(index.map((option) => option.facet)), [index])` beside the existing `index` memo (lines 71-74). The index is built from the whole payload, so the list does not change with the current filter.

`OV/filters/filters.css` — after line 167 add `.ov-filter-facet-group { display: flex; flex-direction: column; align-items: stretch; }`. The heading style is the existing `.ov-filter-content h3` (lines 92-97: 13px, `--text-muted`); `.ov-filter-facets .ui-button` (163-167) still matches.

Side effects of the two renames: chips read "Time of day: Morning" and "Aircraft type: A320"; `OV/hero/hero-panel.tsx:190` ("Journal omits …") lowercases the same names. The facet page heading (`filter-panel.tsx:241`) follows `facetName`.

Edge states: no flights → only "When › Period" is listed; one flight → groups with one or two rows; about 5000 flights → all four groups, 17 rows plus four headings, scrolling inside the popover (`max-block-size: min(640px, …)`, `filters.css:76`) as today; zero-result filter → unchanged, because the index ignores the filter; Ground scope → the panel is the same component, unchanged; dark theme → tokens; reduced motion → nothing animated; phone → the same body inside the Sheet (`filter-panel.tsx:341-359`); keyboard → Tab order follows DOM order, group by group.

### Acceptance

- "All filters" shows four labelled groups in the order Where, Who, Aircraft, When; no two entries differ only by "time" versus "hour".
- Each group is exposed as `role="group"` with its heading as the name.
- Chip order in the filter bar and search result order are unchanged.
- EN and RU verified in the desktop popover and the phone sheet.

### Size / Risk

M, low. `chip-label.ts` and `facet-index.ts` are shared with the filter bar and the hero panel; the renames change two visible chip names.

### Decision

Approve the group names (RU «Где / С кем / Самолёт / Когда») and the two renames ("Time of day" / «Время суток», "Aircraft type" / «Тип самолёта»). Recommended default: as written. If the owner prefers not to rename chips, keep the names and ship the grouping alone; "Departure time" next to "Departure hour" then remains, though inside one "When" group.

Two wording risks for the owner to weigh, neither blocking:

- "Time of day" drops the word "departure", yet the facet still filters by departure time only (`bandOf(row.depMinute)`, `facet-index.ts:128`); it then sits above "Departure hour" and "Arrival hour", and its chip reads "Time of day: Morning". The name matches the Clock chapter's Details heading "Time of day" / «Время суток» (`OV/sections/clock/section.tsx:298`), which is also departure-based, so it is consistent, but a reader may take it to cover arrivals. An explicit alternative is "Departure, time of day" / «Вылет: время суток».
- RU «С кем» can be read as travel companions rather than carriers. The plain alternative is «Перевозчик» (EN "Carrier"), which breaks the Where / Who / When rhyme but cannot be misread.

---

## D10 — Colour systems and bar styles on one page

### Status

confirmed (inventory item). The count holds: seven colour systems and eight bar idioms, of which three are visible without opening Details.

### Evidence — colour systems

| # | System | Tokens | Meaning | Where (file:line) |
| --- | --- | --- | --- | --- |
| 1 | Stage neutral and peak | `--mark-rest`, `--mark-peak`, `--zero` | magnitude; the picked reading | `OV/charts/stage.css:38,42,52` (Continents, Routes, Records "five longest", Aircraft sheet, Clock, Rhythm Seasonality / Years); `OV/sections/rankings/ranking-bars.css:16,19`; `OV/sections/records/section.tsx:287-290`; `OV/sections/records/records.css:115` |
| 2 | Comparison slots | `--cmp-1…5`, aliased `--mark-1…4` | two to five compared series, each with a dash and marker | `OV/charts/comparison-slots.ts:9-13` (bump, slope); `OV/sections/crossings/bars.tsx:71,75`; `OV/sections/routes/section.tsx:73-74`, `routes.css:27,30`; `OV/sections/rankings/travel-patterns.tsx:49-50`; `OV/charts/palettes.ts:6-10` (line chart); `OV/sections/records/records.css:80` (`--mark-4`) |
| 3 | Heat ramp | `--heat-0…4`, `--heat-contour`, `--missing`; `--map-bucket-N` aliases it | density | `OV/sections/rhythm/grids.tsx:200`, `OV/charts/arc-activity-heatmap.tsx:123`, `heat-key.tsx:17`; globe fills, map legend and `OV/globe/country-list.tsx:70` |
| 4 | Maker categories | `--cat-maker-*` | aircraft manufacturer | `OV/sections/aircraft/section.tsx:303,336`; `OV/sections/fleet/section.tsx:32,117`; `OV/charts/palettes.ts:14-18` (ridgelines); the lit hangar and fleet figure |
| 5 | Region categories | `--cat-region-*` | travel region | `OV/globe/country-treemap.tsx:157` only |
| 6 | Airline brand hues | `airlineColor()`, `--brand-neutral` | airline identity | `OV/sections/rankings/airline-ring.tsx:83,96`; airline bump and slope (`rankings/section.tsx:155`) |
| 7 | Accent | `--accent`, `--figure-live-fill`, `--iso-glass` | the figure's live part and controls | iso figures; `OV/sections/records/records.css:64,71`; `OV/charts/chart-theme.css:163,175` and `OV/charts/arc-brush.tsx:99` (brush); `OV/charts/arc-ridgeline.tsx:108` (fallback) |

Neutrals shared by all: `--mark-ghost` (baselines), `--cat-maker-unknown`, `--missing`. Alliance colours (`--cat-alliance-*`) appear only as marks in the filter panel.

### Evidence — bar styles

| # | Style | Geometry | Where |
| --- | --- | --- | --- |
| 1 | Stage rows | 8px pill, name left, value right | `OV/charts/stage-rows.tsx` — Continents, Routes, Records, Aircraft Fleet (and Makers in the sheet), Rankings Airports in the sheet |
| 2 | Ranking bars | 16px, `rx 3`, name and count above, 72px rows | `OV/sections/rankings/ranking-bars.tsx:55-61` — Rankings Airports / Routes on desktop |
| 3 | Stage columns | `r 2` columns, mirrored for Clock | `OV/charts/stage-columns.tsx` — Clock, Rhythm Seasonality / Years |
| 4 | Diverging year columns | `rx 3`, two slot colours | `OV/sections/crossings/bars.tsx:65-75` — Details "Clock shift by year" |
| 5 | Grouped year columns | `rx 3`, two slot colours | `OV/sections/routes/section.tsx:54-119` — Details "Flights and new routes per year" |
| 6 | Record cabinet bars | HTML, `r 2` month bars; 8px accent track with a marker; 6px range | `OV/sections/records/section.tsx:287-290`, `records.css:54-82,105-117` |
| 7 | Ratio bars | HTML segmented bar, slot colours | `OV/sections/rankings/travel-patterns.tsx` |
| 8 | Stacked body bands | HTML flex bands, maker colours | `OV/sections/fleet/section.tsx:32` |

### Root cause

Chapters were built and later rebuilt one at a time (stage charts, then the Arc adaptations of 2026-10-14), each bringing its own mark. The token roles are sound; three consumers use a role that is not theirs, and one bar idiom duplicates another.

### Tests

- For merge 2: `OV/sections/rankings/section.test.tsx` and `legend.test.tsx` select rows by button name (`row('TBS')`), which `StageRows` also provides. No test or Playwright suite references `.ov3-ranking-bar`, `.ov3-ranking-place`, `RankingBars` or the 72px height (searched `apps/next/src` and `apps/next/tests`); `apps/next/tests/airport-models.test.ts:99,165` uses `[data-chart-key="TBS"]` and `data-picked`, which `KuukiChart` sets for stage rows too. Add: "Airports uses stage rows on desktop" — `container.querySelector('.stage-bar')` exists and `.ov3-ranking-bars` does not. Fails today.
- For merge 3: no unit test. jsdom does not resolve the stylesheet, and a test that greps the CSS for a token is the "implementation string" kind `CODING_STANDARDS.md:43` rules out. Verify by the acceptance grep and by looking at Records Details in both themes.
- For merge 4: none needed (radius only).

### Contract

- `DESIGN.md:60` — "Stage charts … draw rest marks in `--mark-rest` and the picked reading in the peak token `--mark-peak` … The accent colors controls and the figure's live part, never a mark." Merge 3 brings Records into line with it; no edit.
- `DESIGN.md:61` (heat), `:62` (neutrals, comparison slots) — unchanged.
- `DESIGN.md:56`, `:168` — region palette; edited by D1.
- `DESIGN.md:582` — "Rankings uses ranked 16px bars with names/counts above them and a factual leader comparison." Merge 2 contradicts it. Replacement: "Rankings Airports uses the stage rows on every span, with a factual leader comparison above them."

### Change — what can merge

1. Region palette (system 5) → gone. Done by D1; five category-free charts and two identity palettes remain. S once D1 lands.
2. Ranking bars (style 2) → stage rows (style 1). After D3 the 16px bars serve one view (Airports on desktop) and already fall back to `StageRows` in the sheet (`ranking-bars.tsx:14`). In `OV/sections/rankings/section.tsx:645-670` render `StageRows` for both spans with `mono` and the existing props, set the `LazyChart` height to `stagePoints.length * (span === 'full' ? 36 : 24)`, keep the `.ov3-ranking-gap` sentence (move its rule from `ranking-bars.css:24-30` to `rankings.css`), then delete `ranking-bars.tsx` and `ranking-bars.css`. M. Two things are lost and the owner should know both: the rank numeral (`.ov3-ranking-place`; the hero already prints "2nd airport · …" for a picked row), and label width. `RankingBars` gives the name the whole row (`width - 112`, wrapping), while `StageRows` gives it a fixed 160px (`LABEL`, `stage-rows.tsx:18`) with an ellipsis; airport names are "IATA · City" (`OV/labels.ts:22-25`), so "TBS · Tbilisi" fits and "FRA · Frankfurt am Main" is cut on desktop exactly as it already is in the sheet. The IATA code leads, so the row stays identifiable; the full name is in the row's accessible name, the tooltip and the hero.
3. Record cabinet track (style 6) off the accent and off a slot colour: `records.css:64` and `:71` `var(--accent)` → `var(--mark-peak)`; `:80` `var(--mark-4)` → `var(--text)` (it is a single reference tick, not a compared series). S. Line 71 is effectively dead today: the only track sits inside `.ov3-record-lead` (`records/section.tsx:448`), where line 80 overrides it; change it anyway so no accent remains. Check the Records Details in both themes; `--mark-peak` is the documented "picked reading" token, and these are the record's own values. After this `--mark-4` has no consumer (`--mark-3` already has none); leave the aliases in `styles.css`, DESIGN.md:58 documents `--mark-1…4` as a set.
4. One column radius: `rx={3}` → `rx={2}` at `OV/sections/crossings/bars.tsx:47`, `:50` (the whole-journal ghost outlines behind the bars), `:70`, `:75` and `OV/sections/routes/section.tsx:84`, matching `RADIUS = 2` in `stage-columns.tsx:27`. Change the ghosts with the bars, or a 2px-cornered bar sits inside a 3px-cornered outline. S.
5. Optional, tied to D6 decision (c): desktop Makers as stage rows removes the waffle idiom.

What should not merge: the heat ramp and map buckets (already one system); maker and airline colours (identity palettes, each confined to one chapter and always paired with a non-colour cue); comparison slots in the three Details charts that compare two series (4, 5, 7) — that is the slots' job; the accent on the figures' live part and on the brush thumb (controls).

Result: stage neutral (magnitude), comparison slots (series), heat (density), two identity palettes, accent for figures and controls; bar styles on the page surface go from three to two (rows and columns).

Edge states: none of the merges changes data, plural forms or layout bands except merge 2, where five 36px rows (180px) replace five 72px rows (360px) on desktop; the Rankings card is `layout: 'content'`, so it shrinks. Dark theme, reduced motion, phone: `StageRows` already handles all three.

### Acceptance

- `grep -rn "cat-region\|ov3-ranking-bar" apps/next/src/client` returns nothing.
- No `var(--accent)` on a data mark under `OV/sections/**` (`grep -n "var(--accent)" -r OV/sections`).
- Rankings Airports looks like Routes and Continents rows on desktop and in the sheet.

### Size / Risk

M overall (merge 2 is the only M; 3 and 4 are S), low.

### Decision

Merge the 16px ranking bars into stage rows (recommended default: yes, after D3). The owner may prefer to keep the larger desktop bars as a deliberate emphasis for Rankings (`DESIGN.md:582` introduced them on 2026-10-14) or because they show long airport names in full where stage rows cut them at 160px; in that case do merges 1, 3 and 4 only.

---

## D11 — Aircraft opens on maker share; unlit hangar doors are accent-tinted

### Status

confirmed. The default view is intentional by contract — `DESIGN.md:567`: "A dense Makers / Fleet control (default Makers) with a "Based on N of M flights with an aircraft" line." The door colour follows a general rule that was not written with a category-coloured figure in mind — `DESIGN.md:178`: "`--iso-glass` / `--iso-ghost` | `--accent-tint` / accent 18% over surface | … | Unlit glass (displays, windows); unlit accent parts such as the clock's 8-segment ghosts."

### Evidence

- `OV/sections/aircraft/section.tsx:49` — `useState<View>('makers')`; the Makers hero is share plus maker name (126-128) and its headline caption lists the next two makers (129-141). The type count "27 × A320" exists only in the Fleet branch (149-166), behind the toggle at 261-271.
- `OV/iso/hangars.ts:249` — `s.poly(door, hot ? 'accent' : 'glass', hot ? 'accent' : 'line')`; `:288-292` — the lit group sets `--figure-live-fill: var(--cat-maker-${key})`.
- `OV/iso/iso-figure.tsx:13` — `glass: 'var(--iso-glass)'`; `apps/next/src/app/styles.css:294` `--iso-glass: #fff0ec` (light, Shu accent), `:468` `#4f3e3a` (dark), and one value per accent at 571-740 (Matcha's is a pale green).
- Result: the picked maker's door is its category colour (Airbus blue), the other doors are an accent tint (pink by default) that is not in the chart's legend, while Boeing is green in the chart beside it.
- Screenshots `…/scratchpad/a/board-d-3.png`, `…/scratchpad/a/board-d-dark-ru-3.png`, `…/scratchpad/a/board-d-aircraft-fleet.png`.
- Side note: `DESIGN.md:178` documents the dark `--iso-glass` as `#262423`; `styles.css:468` has `#4f3e3a`. The token table and the stylesheet disagree; not part of this item.

### Root cause

- The headline answers "which manufacturer" (an aggregate) and leaves the concrete answer to "what do I fly", the most-flown type, one toggle away.
- The hangar is the one figure whose live part takes a category colour instead of the accent, but its unlit state still uses the accent-tinted glass, so a third colour family appears next to the maker colours.

### Tests

- Asserting today's default (stay valid under the recommended option): `OV/sections/aircraft/section.test.tsx:50-66` (hero "55%" / "Airbus"), `:73,81,97` (`radio 'Fleet'`).
- Add to `OV/sections/aircraft/section.test.tsx`:
  - "the Makers headline names the most-flown type": on first render `.ov3-card-caption` matches `/^Most-flown type: A320 ×\d+ · /` (the `board` fixture's top type is A320, see line 83 of the same file); after `row('Boeing')` the caption no longer contains "Most-flown type"; RU «Самый частый тип: A320 ×…». Fails today.
  - "no top type, no prefix": a fixture with no typed aircraft keeps today's caption.
- Unaffected: `OV/page/overview-page.test.tsx:62` finds the exact tile label "Most flown maker"; the new caption is a different string and the tile is not edited.
- (Optional, implementation string) Add to `OV/iso/figures.test.ts`, in `describe('hangars')`: "an unlit door is a neutral face" — walk `fig.nodes` to the group whose `part` is `shed-airbus-unlit` and assert no polygon child has `fill === 'glass'`. Fails today. It pins a paint name, so prefer the visual check in Acceptance if the reviewer objects; no existing test asserts the door paint, and "keeps the geometry when the light moves" (`figures.test.ts:43-54`) stays green because only a paint changes.

### Contract

- `DESIGN.md:567` — "(default Makers)", quoted above. Kept under the recommended option.
- `DESIGN.md:234` — "Live paints read `--figure-live-fill` (the accent fill by default); a part that depicts a category takes that category's colour instead (a lit hangar its maker, a fleet plane its maker; an unknown maker stays on the accent)".
- `DESIGN.md:244` — "| Hangars | Aircraft: Makers | The picked maker's doors, painted name and stand marking; the other hangars stand unlit. |".
- `DESIGN.md:178` — quoted above.

Additions:

- `DESIGN.md:234`, after the parenthesis quoted above: "A figure whose live part is a category colour keeps its unlit counterpart neutral: an unlit hangar door is `--iso-side`, not `--iso-glass`, so no accent tint sits beside the maker colours."
- `DESIGN.md:567`, after "(default Makers) with a "Based on N of M flights with an aircraft" line.": "At rest the Makers caption leads with the most-flown type ("Most-flown type: A320 ×27" / «Самый частый тип: A320 ×27»), so the concrete answer is visible before the toggle."

### Change

1. Unlit door, `OV/iso/hangars.ts:249`: `s.poly(door, hot ? 'accent' : 'side', hot ? 'accent' : 'line')`. `'side'` is `--iso-side` (`styles.css:290` `#dcd7d1`, `:464` `#292725`): darker than the wall face in both themes, so the door reads as a recess. The mullion lines at 250-259 (`'detail'`) and the side-wall windows at 142-153 (real glass) are unchanged.
2. Makers headline caption, `OV/sections/aircraft/section.tsx:129-141`: when `r.isHeadline` and `fleet?.topTypes[0]` exists, prefix the caption:
   - EN: `Most-flown type: ${top.key} ×${number(locale, top.flights)}`
   - RU: `Самый частый тип: ${top.key} ×${number(locale, top.flights)}`
   joined to the existing text with " · ", for example "Most-flown type: A320 ×27 · Boeing 30%, Embraer 9%". The noun is needed: the line sits under a maker headline ("55% Airbus") and the top type can belong to another maker (Airbus leads through A319 + A320 + A321 while a single 737-800 count is the largest type), so a bare "Most flown: B738" would read as a claim about the headline maker. The wording follows the strings already on this card and its tile: the Fleet chart title "Most-flown types" / «Самые частые типы» (`section.tsx:98`) and the tile label "Most flown maker" / «Самый частый производитель» (`tile.tsx:41`). The "×N" form is the one the Routes caption already uses (`OV/sections/routes/section.tsx:238`). No change after a pick, in Fleet, or for the Unknown reading (118-125).
3. The phone tile (`OV/sections/aircraft/tile.tsx`) is left unchanged in this item. It has room (Aircraft is the full-width tile), but it already carries value, label, the next two makers and the coverage note; the sheet it opens shows the new caption first. Adding the type to the tile is a separate, optional step.

Edge states: no aircraft data → chapter empty state; one flight → "Most-flown type: A320 ×1 · 100% of all flights"; no typed aircraft → no prefix; about 5000 flights → the number is grouped by `number()`; zero-result filter → empty state; dark theme → `--iso-side` dark value; reduced motion → the lit/unlit crossfade keeps its rule in `OV/iso/hangars.css:7-11`; desktop → the caption wraps (`DESIGN.md:582`: content-sized cards use "normal text that can wrap"); phone sheet → the caption keeps the sheet's fixed caption band and may end in an ellipsis as long captions do today, which is why the type comes first; the other accents (Ai, Matcha, Asagi, Sakura) → the unlit door no longer changes with the accent.

### Acceptance

- With Airbus picked, only the Airbus door is coloured; every other door is a neutral grey in light and dark and under every accent.
- On first render the card reads "55% Airbus" with "Most-flown type: A320 ×27 · …" beneath (RU «Самый частый тип: A320 ×27 · …»).
- Picking any maker row restores today's caption; Fleet is unchanged.

### Size / Risk

S, low.

### Decision

Which view Aircraft opens on. Recommended default: keep Makers (the contract, the hangars figure and the phone tile are built on it) and surface the top type in the caption as above. The alternative is to open on Fleet (`useState<View>('fleet')`, `DESIGN.md:567` → "(default Fleet)"): the card would then open on the airplane figure and "27 × A320", the hangars would appear only after the toggle, the tile would no longer match the sheet's first view, and five tests that assume the Makers default would change (M).

---

## Shared files

Files this package edits that other work packages are likely to touch. Coordinate or rebase before landing.

| File | Touched by | Nature of the edit |
| --- | --- | --- |
| `DESIGN.md` | D1, D2, D3, D4, D5, D7, D8, D9, D10, D11 | Sentence-level edits at lines 56, 64, 71, 74, 168, 234, 241, 362, 537, 561, 564, 565, 566, 567, 582, 596, 616. Lines are very long: edit by exact sentence, never by line rewrite |
| `docs/adr/0013-overview-journal-and-maps-client-decisions.md` | D1 (95, 160, 161, 188); one new bullet each for D5 (timeline props) and D7 (ring labels) if a rationale must be recorded | Bullets |
| `apps/next/src/app/styles.css` | D1 only if the region palette is deleted (354-359, 527-532) | Token deletion; no additions anywhere in this package |
| `apps/next/src/app/tokens.test.ts`, `packages/shared/src/theme/palette.ts` | D1 (palette deletion) | Region keys and contrast assertions |
| `apps/next/src/client/ui/category-mark.tsx` | D1 | Delete `RegionSwatch` (42-58) and the `RegionKey` import on line 3 |
| `apps/next/src/client/overview/globe/country-evidence.ts`, `country-evidence.test.ts` | D1 | Drop `regionKey`, `RegionRole` and `AMERICAS` (9-19) with the `REGION_KEYS` / `RegionKey` import on line 3, and the test block (92-106) with its import on line 4 |
| `apps/next/src/client/overview/charts/stage-rows.tsx`, `stage-scale.ts`, `stage.css` | D5; D10 merge 2 becomes a new consumer | Optional `start` / `domain` / `axis` props, `stageSpan`, `.stage-axis` |
| `apps/next/src/client/overview/charts/arc-dot-ring.tsx`, `arc-dot-ring.css` | D7 | `pad`, `code`, `.dot-ring-code` |
| `apps/next/src/client/overview/charts/arc-waffle.tsx` | none unless D6 option (b) or (c) is chosen | — |
| `apps/next/src/client/overview/charts/arc-treemap.tsx` | D1 | Deleted |
| `apps/next/src/client/overview/globe/globe.css` | D1 | Remove 298-319, add the three list rules (single 24rem column; columns only with `data-long`) |
| `apps/next/src/client/overview/page/overview-page.tsx` | D1 | Import and mount rename (28, 287) |
| `apps/next/src/client/overview/page/page.css` | none (selector `.globe-country-evidence` at 232 is kept) | — |
| `apps/next/src/client/overview/filters/filter-panel.tsx`, `filters.css`, `facet-index.ts`, `chip-label.ts` | D9 | Grouped browse list; two facet renames reach the filter bar chips and `hero/hero-panel.tsx:190` |
| `apps/next/src/client/airport-models/return-session.ts` | D3 | Enum narrowed at line 34 |
| `apps/next/src/client/overview/sections/rankings/section.tsx` | D3, D10 merge 2 (D7 edits `airline-ring.tsx` only) | Category type, toggle, bars |
| `apps/next/src/client/overview/sections/rankings/section.test.tsx` | D3 (Routes cases removed, radio list), D7 (legend code test), D10 merge 2 (rows still found by button name) | Do D3 first; the other two add cases |
| `apps/next/src/client/overview/sections/rankings/ranking-bars.tsx`, `ranking-bars.css` | D10 merge 2 | Deleted if the merge is approved |
| `apps/next/src/client/overview/sections/crossings/bars.tsx`, `OV/sections/routes/section.tsx` | D10 merge 4 | `rx` 3 → 2 at `bars.tsx:47,50,70,75` and `routes/section.tsx:84` |
| `apps/next/tests/airport-models.test.ts` | not edited; run after D3 and D10 merge 2 | Playwright regression for the Rankings → Airports → airport page → back journey (98-164) |
| `apps/next/src/client/overview/sections/rankings/display.tsx` | read by every section (`copy`, `number`, `flights`); not edited | — |
| `apps/next/src/client/overview/sections/rhythm/grids.tsx`, `helpers.ts`, `rhythm.css` | D2, D4 | Do in one change |
| `apps/next/src/client/overview/sections/aircraft/section.tsx` | D6, D11 | Do in one change |
| `apps/next/src/client/overview/sections/clock/section.tsx`, `tile.tsx`, `departure.ts` | D8 | Headline and arrival-less mode |
| `apps/next/src/client/overview/iso/hangars.ts` | D11 | One paint name |
| `apps/next/src/client/overview/sections/records/records.css` | D10 merge 3 | Three colour declarations |
| `apps/next/src/client/overview/copy.ts` | not edited (D1 reads `forms.visits`); all new strings are inline `copy(locale, en, ru)` calls | — |
| `apps/next/src/client/overview/layout/chapter-card.tsx` / `.css`, `charts/kuuki-chart.tsx`, `ui/segmented-control.tsx`, `store/overview-context.tsx` | not edited by this package | Listed because the brief names them: no change is needed here |

New strings introduced by this package (all others are reused):

| Item | EN | RU |
| --- | --- | --- |
| D1 | Regions by visits | Регионы по посещениям |
| D1 | Countries: {region} | Страны: {region} |
| D1 | , filter applied | , фильтр применён |
| D2/D4 | Scale | Шкала |
| D2/D4 | Flights per month | Перелётов в месяц |
| D2/D4 | Distance per month, km | Расстояние за месяц, км |
| D2/D4 | Hours per month | Часов в месяц |
| D5 | Each bar runs from the first year on that continent to {year}. | Каждая полоса идёт от года первого перелёта на континент до {year} года. |
| D6 | 1 cell ≈ 1% of flights · exact counts in legend | 1 ячейка ≈ 1% перелётов · точные числа в легенде |
| D8 | Departures by hour · local time | Вылеты по часам · по местному времени |
| D8 | No arrival times recorded | Время прилёта не указано |
| D9 | Where / Who / Aircraft / When | Где / С кем / Самолёт / Когда |
| D9 | Time of day (was Departure time) | Время суток (было «Время вылета») |
| D9 | Aircraft type (was Aircraft) | Тип самолёта (было «Самолёт») |
| D11 | Most-flown type: {type} ×{n} | Самый частый тип: {type} ×{n} |

Plural forms used: `forms.visits` (D1: посещение / посещения / посещений), `forms.flights` through `flights()` (D2 mark names, unchanged), `departureForms` (D8: вылет / вылета / вылетов, moved to `clock/departure.ts`). No string addresses the reader directly, so the formal «вы» rule is not engaged by the new copy.
