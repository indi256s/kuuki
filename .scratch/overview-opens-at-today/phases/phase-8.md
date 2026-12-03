# Phase 8. Year arrows: implementation spec

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` (branch `worktree-overview-audit-fixes`, base `f9c7bd31`). Paths are relative to it. The brief is `.scratch/overview-opens-at-today/spec.md` (sections 4.1 "Period arrows", 4.4 "Spread, period arrows, replay", 5, 6.1 "Phase 8", 7.1, 7.2 risks 7 and 8, 7.3 question 4, which the owner answered (a)).

Code is quoted by content. Line numbers are given only as a hint and are those of the working tree on 2 December 2026. `apps/next/src/client/overview/page/**`, `hero/**` and `copy.ts` are being edited by the wave-2 repair while this is written, and the store is rewritten by the performance repair O1 before this phase starts. This spec is written against the state after both (see "Depends on").

Nothing here needs a server, payload, schema or D1 change.

Where this file and `redesign/interfaces.md` disagree, `interfaces.md` wins. `OV` = `apps/next/src/client/overview`.

## Build notes

**Must exist before this phase starts** (build order: O1, O2, then phases 1, 2, 3, 4, 5, **8**, 6; phase 7 is not built and nothing here depends on it):

- **The audit repairs** as they stand in the working tree: wave-1 filters (`isPeriodActive` in `OV/filters/use-applied-facets.tsx`; the panel state and `open(anchor, source, facet?)` in `filter-bar.tsx`; the period-only row whose Clear is named "Clear period"; All time in the panel) and wave-2 S6 (module-private `resultLine(scope, filter, locale)` and the `announced` / `say` block in `PageContent`, feeding `.ov3-layout-status`).
- **O1** (`specs/optimize.md`, "## O1"): `useOverviewFilter()` (the applied filter); `useOverview().filter` as the shown filter (`useDeferredValue(prefs.filter)`), paired with `useOverview().scope`; `actions` (with `setPeriod` reading `store.get()`) and `isCurrent` with stable identities; `useOverviewLayout()`; `data-pending` on `.ov-filter-bar`; `useAppliedFacets(filter)`; the reshaped `Capture` in `overview-context.test.tsx`; the repaired `scripts/performance-audit.mjs`. **O2**: nothing is read here beyond what phases 1 and 2 already need.
- **Phase 1**: `compareEntries(a, b)` and `journalToday(payload): number | null` exported from `packages/shared/src/overview/next.ts`; `formatDayMonth(locale, value, month = 'long')` exported from `apps/next/src/lib/format.ts`; `places(row, refs, locale): Places`, `directionText(p: Places): string` and `filterLine(scope, all, locale)` exported from `OV/hero/entries.ts`; `JournalPage({ full })` in `OV/hero/journal-page.tsx` with its lead slot `<p className="ov3-journal-lead">` (interfaces.md, "lead slot"); phase 1's lead test 3 in `OV/hero/hero-panel.test.tsx` and its rewritten test "reads mobile controls and facts before the map …" in `OV/page/overview-page.test.tsx` (both changed by P8.5).
- **Phase 2**: `JournalEnding({ ground })` in `OV/page/journal-ending.tsx` with the module-private `EntryLine({ template, row, date }: { template: string; row: OverviewRow; date: string })`; `firstEntry(payload)` in `OV/page/ending.ts`; keys `S.endLabel`, `S.endFirst`.
- **Phase 3**: `<NewsLead clear={full} />` rendered by `JournalPage` before the context paragraph; the `leadKey` announcement inside `PageContent`'s `announced` block; the `not.toHaveProperty('seen')` assertion in the default-saver test of `overview-context.test.tsx`.
- **Phases 4 and 5**: landed; this phase uses none of their names, but phase 5's edits to `overview-page.tsx` and its test come first.
- Check before starting, from the workspace root: `grep -n "export function compareEntries\|export function journalToday" packages/shared/src/overview/next.ts`, `grep -n "export function formatDayMonth" apps/next/src/lib/format.ts`, `grep -n "export function places\|export function directionText\|export function filterLine" apps/next/src/client/overview/hero/entries.ts`, `grep -n "NewsLead" apps/next/src/client/overview/hero/journal-page.tsx`, `grep -n "function EntryLine" apps/next/src/client/overview/page/journal-ending.tsx`, `grep -n "export function useOverviewFilter" apps/next/src/client/overview/store/overview-context.tsx`. If any prints nothing, stop and report that the earlier step has not landed; do not write a local substitute (no second comparator, day-month formatter, "today", city rule or route string). One exception: if `EntryLine` exists but still takes `{ template, row }` and formats the date inside, give it the `date: string` prop exactly as `interfaces.md` defines it (phase 2's first-entry call then passes `formatDateOnly(locale, row.date, 'long')`); nothing else in phase 2's code changes.

**Items that need O1:** P8.1 (it edits `overview-context.tsx` and its test after O1 reshapes both), P8.3 (`useOverviewFilter()`, stable `actions` and `isCurrent` for the 150 ms timer and the unmount commit), P8.4's page tests (they step through the arrows; `yearResultLine` itself reads nothing from O1), P8.6 (it extends O1's harness repair). P8.2 and `year-line.ts` need nothing from O1; P8.5's two call sites compile on today's store, but their rule that the year line and the ending describe the shown scope holds only with O1's deferred `filter`.

**Unit tests for the files this phase touches** (from the workspace root):

```sh
pnpm exec vitest run --config functions/vitest.config.ts packages/shared/src/overview/filter.test.ts packages/shared/src/overview/years.test.ts
pnpm --filter @kuuki/next exec vitest run src/client/overview/filters/year-steps.test.ts src/client/overview/filters/filter-bar.test.tsx src/client/overview/store/overview-context.test.tsx src/client/overview/page/overview-page.test.tsx src/client/overview/hero/year-line.test.ts src/client/overview/hero/hero-panel.test.tsx src/client/overview/page/journal-ending.test.tsx
node --check scripts/performance-audit.mjs
```

Playwright cases are written in the final pass (see "Playwright cases (written in the final pass)", PW1 to PW9); the implementer writes none of them.

## Summary

What the owner sees after this phase that they do not see before:

- Two square arrow buttons, ‹ and ›, sit either side of the period button, in a group named "Period". They appear once the journal has flights (or completed ground trips) in two or more calendar years.
- ‹ from All time goes to the latest year. ‹ from a year goes to the previous year that has something to show under the current filters, skipping empty years. › goes the other way, and from the latest year returns to All time.
- A press changes only the period label (and its tint), at once. Nothing else on the page moves. 150 ms after the last press the page becomes that year's page. Pressing three times quickly computes one page, not three.
- With focus on any of the three buttons, ← and → step, Home jumps to the first year and End to All time. Nowhere else on the page do these keys step years. A held key steps once: key repeats are ignored (brief 6.2 cuts held-key flipping).
- A screen reader hears one sentence when the year's page lands: "2025: 12 flights" (Russian «2025: 12 перелётов»).
- On a year page with no other filter, the journal page's lead reads the year line ("2025 ran from February 14 to December 23.", "2026 so far.", "2014 was one flight, on March 28. The journal starts here."), and the page ending names the year's first flight ("2019 began on January 5: Istanbul → Tbilisi.").
- A period no longer survives the visit. Every visit to Overview opens on All time; facets and the travel scope are still saved. Coming back from an airport page opened in this visit keeps the year.
- On a phone, the period group fills the row and Filter is a 104px button beside it.

What stays exactly as it is:

- The period button still opens the Period panel, with All time, the years and Custom range (wave-1 S10). Its accessible name is still "Period: 2025" / «Период: 2025», now computed from its content (a visually hidden "Period: " before the visible label) instead of an `aria-label` (ruling R2).
- The second filter row (chips, +N, Clear all; "Filtered by period · Clear" for a lone period) and its rules (wave-1 S1).
- Chapters, their gates and their places. A thin year shows the existing empty state inside the chapters that fall below their gate (DESIGN.md "Gate rule").
- The globe keeps the owner's view on every step: the camera frames only on mount (`maplibre-globe.tsx`, the framing effect depends on `[map, ready, props.active]`).
- No year strip, no deltas, no comparison with the previous year, no motion on a step.
- A legacy `?year=2025` bookmark still seeds that visit's period (`app/(member)/overview/page.tsx`).

## Depends on

Build order is 1, 2, 3, 4, 5, 8, 6. Phase 7 is not built.

1. **O1, the store context split** (`<scratch>/specs/optimize.md`, "O1 — Filter and scope changes block the main thread"). Not built at the time of writing: `apps/next/src/client/overview/store/overview-context.tsx` still returns one literal from `useController` with `scope: scopeFor(store, prefs.filter)`, and `useOverviewFilter` does not exist yet. This phase uses, from O1's end state:
   - `useOverviewFilter()`: the applied filter (urgent). The arrows read it for the label, the tint and the list of years, so a step and the label answer in the urgent render.
   - `useOverview().filter` and `useOverview().scope`: the shown pair (`filter` is `useDeferredValue(prefs.filter)`). The year line, the year ending and the announcement read only this pair.
   - `useOverview().actions` with a stable identity, and `setPeriod` reading `store.get()` inside the handler (O1 step 1). The 150 ms timer calls `actions.setPeriod` long after the render that created it; before O1 it would close over a stale `payload`.
   - `isCurrent` with a stable identity (O1 step 1).
   - The deferred render of the figures (O1 step 1), which is what keeps the recompute after the 150 ms commit interruptible.
   - The airport-return guard in `apps/next/src/client/airport-models/overview-restoration.ts` (O1 step 1): restoration waits until the shown filter equals the snapshot's, which now includes the visit's period.
   - The repaired `scripts/performance-audit.mjs` (O1 "Measure before and after", step 1) with `KUUKI_PERF_OVERVIEW_ONLY=1` and trusted-click samples. P8.6 adds two samples to it.
   - Checked against `specs/optimize.md`: every name above is defined there as used here (`useOverviewFilter()` returns the applied `OverviewFilter`; `useOverview()` keeps `payload, airportReturn, scope, all, filter, locale, ownerKey, aggregate, actions, bus, navigation, isCurrent, flushPrefs, revalidate`; `layout`, `setLayout`, `replayPaused`, `setReplayPaused` move to `useOverviewLayout()`; `data-pending` on `.ov-filter-bar`; `useAppliedFacets(filter)` takes the filter).
   - **Cannot be built before O1:** P8.3 (it reads `useOverviewFilter()` and relies on stable `actions` and `isCurrent` for its unmount commit), P8.6 (it extends O1's harness repair), and every test that drives a year change through the arrows (P8.4 tests 1 and 2, the airport-models change in "Playwright cases"). P8.1, P8.2, the pure parts of P8.4 (`yearResultLine`) and P8.5 (`year-line.ts`) compile and pass their unit tests on today's store once phase 1's `compareEntries` and `formatDayMonth` exist; P8.1 still waits for O1 because both edit `overview-context.tsx` and its test file.
2. **Wave 1, filters** (built; `<scratch>/impl/p-filters-report.md`):
   - `isPeriodActive(filter)` exported from `apps/next/src/client/overview/filters/use-applied-facets.tsx`.
   - The panel state `{ anchor, source, facet }` and `open(anchor, source, facet?)` in `filter-bar.tsx` (S5), the period-only row (S1), All time as a button in `filter-panel.tsx` (S10).
   - `.ov-filter-bar .ov-filter-period.ui-button[data-active]` tint in `filters.css` (S1).
3. **Wave 2, S6 announcements** (built, in `apps/next/src/client/overview/page/overview-page.tsx`): the module-private function `resultLine(scope: OverviewScope, filter: OverviewFilter, locale: Locale): string` (three arguments; it reads ground presence from `scope.figures.groundJourneys`, not from the payload) and the `announced` / `say` derive-during-render block (`useState({ scope: travelScope, filter: filterKey })`) that fills `.ov3-layout-status`. P8.4 adds one branch to it. The copy keys `forms.flights`, `forms.groundTrips`, `forms.shownFlights`, `S.period`, `S.all` exist in `apps/next/src/client/overview/copy.ts`; `fill(text, values)` is exported from the same file.
4. **Phase 1, entries on the face** (`redesign/phase-1.md`, P1.1 to P1.3). P8.5 uses from it, all as `interfaces.md` names them: `JournalPage({ full })` in `OV/hero/journal-page.tsx` and its lead slot (`<p className="ov3-journal-lead">`, after phase 3's `NewsLead`); `places` and `directionText` and `filterLine(scope, all, locale): string | null` from `OV/hero/entries.ts` ("These filters show 12 of your 69 flights."; one flight's route is always `directionText(places(…))`, `` `${from}${noBreak(' →')} ${to}` ``); `compareEntries` and `journalToday` from `packages/shared/src/overview/next.ts` ("today" is the UTC day of `payload.generatedAt` as an epoch-millisecond number, or `null`); `formatDayMonth(locale, value, month = 'long')` from `apps/next/src/lib/format.ts` (EN "January 5", RU «5 января»). Phase 8 adds no comparator and no formatter; if any of these is missing, see "Build notes".
5. **Phase 2, an ending** (`redesign/phase-2.md`). P8.5 uses `JournalEnding({ ground }: { ground: boolean })` in `apps/next/src/client/overview/page/journal-ending.tsx` (the sentence "It started on …" that opens the first flight, `S.endFirst`, `S.endLabel`), its module-private `EntryLine({ template, row, date })` (the caller passes the already formatted day; the route is `directionText(places(row, payload.refs, locale))`; a button with no `aria-label` and no hidden text when `!aggregate && ownerKey !== 'dev'`, else a `p`), `firstEntry` in `OV/page/ending.ts` and its kinds `'flight'`, `'one'`, `'month'`, its aggregate branch and its Ground branch. This spec adds `firstOfYear` in its own file (`OV/hero/year-line.ts`) and leaves `firstEntry` untouched, as phase 2's shared-files row expects.
6. **Phase 3, the seen record and the news lead.** P8.1 changes when the 800 ms saver schedules a PUT; phase 3's `seen` field is written by its own compare-and-swap call (`PUT /api/me/overview/seen`), `savePrefs` never sends it, and the prefs PUT handler ignores any `seen` a browser sends and keeps the stored one, so the saver change cannot erase it. `savedKey` (P8.1) reads only `filter`, `layout` and `replayPaused`, so a `seen` carried in `prefs` state never schedules a save. Re-read `functions/api/me/overview/prefs.ts` after phase 3 and keep its handling untouched. P8.5's context paragraph sits after phase 3's `<NewsLead clear={full} />` inside `JournalPage` (interfaces.md, "lead slot"); P8.4's branch sits beside phase 3's `leadKey` announcement in the same `announced` block and changes neither.
7. Phases 4 and 5: none. Phase 5's per-year sentence ("July was the busiest month of 2025") follows the filter by itself.

## P8.1 Periods last for the visit

### Status

- `packages/shared/src/overview/filter.ts` drops only ranges from what is saved:

  ```ts
  export function persistentOverviewFilter(filter: OverviewFilter): OverviewFilter {
    const { period, ...other } = filter
    return period && 'from' in period ? other : filter
  }
  ```

- It has two callers. The default saver in `apps/next/src/client/overview/store/overview-context.tsx` (`savePrefs`, `filter: persistentOverviewFilter(prefs.filter)`), and the server page `apps/next/src/app/(member)/overview/page.tsx`:

  ```ts
  const savedFilter = persistentOverviewFilter(preferences.prefs.filter)
  const filter = year ? { ...savedFilter, period: { years: [Number(year)] } } : savedFilter
  ```

  So today a calendar year is saved to the account and reopens on every device; a range is dropped on save and on load.
- The saver schedules a PUT for any `prefs` change: `useEffect(() => { if (prefs !== runtime.initialPrefs) runtime.schedule?.(prefs) }, [prefs, runtime])`, and `schedule` (inside the lifetime effect) arms the 800 ms timer. A period-only change already sends a PUT whose filter is identical to the saved one when the period is a range; once years are visit-only every year step would do the same.
- The airport return keeps the whole filter, period included: `apps/next/src/client/airport-models/return-session.ts` stores `filter: overviewFilterSchema` in the snapshot, and `overview-context.tsx` restores it during render (`if (airportReturn && airportReturn.token !== restoredToken) { … setPrefs((old) => ({ ...old, filter: structuredClone(airportReturn.filter) })) }`) and keeps it current (`updateOverviewReturn(ownerKey, { filter: prefs.filter })`). Neither path calls `persistentOverviewFilter`.
- The server PUT (`functions/api/me/overview/prefs.ts`) stores whatever filter `parsePrefs` admits; it is not changed.

### Data

- `OverviewFilter['period']` (`packages/shared/src/overview/model.ts`): `{ years: number[] } | { from: string; to: string }`.
- `persistentOverviewFilter` as above; `parsePrefs` (`packages/shared/src/overview/prefs.ts`) is unchanged and still admits a stored period (old rows keep theirs; it is ignored on read).

### Change

1. `packages/shared/src/overview/filter.ts`, `persistentOverviewFilter`: drop every period.

   ```ts
   export function persistentOverviewFilter(filter: OverviewFilter): OverviewFilter {
     const { period, ...other } = filter
     return period ? other : filter
   }
   ```

   Returning the same object when there is no period keeps referential equality for callers that compare.
2. `apps/next/src/client/overview/store/overview-context.tsx`, inside the lifetime effect that defines `schedule` (the effect that sets `runtime.schedule = schedule` and `runtime.flush`): skip a change whose saved form equals the last one scheduled.
   - Add a local `let scheduled = savedKey(runtime.initialPrefs)` at the top of that effect, where `savedKey` is a new module-level function: `const savedKey = (prefs: OverviewPrefs) => JSON.stringify([persistentOverviewFilter(prefs.filter), prefs.layout, prefs.replayPaused])`.
   - First lines of `schedule(next)`, after the lifetime check: `const key = savedKey(next); if (key === scheduled) return; scheduled = key`.
   - Nothing else in the saver changes: the body sent is still `{ ...runtime.pending, version, publicSections }`, the default saver still strips the period, `flush` still waits for a pending or running save.
   - The local lives in the effect's closure, not on `runtime`, so no new `react/immutability` suppression is needed (a suppression is a comment and `scripts/comments.mjs check` holds a baseline).
3. `apps/next/src/app/(member)/overview/page.tsx`: no edit. It already passes the saved filter through `persistentOverviewFilter`, which now removes a legacy saved year; the `?year=` seed still sets the visit's period.
4. `apps/next/tests/airport-models.test.ts`: the seeding helper `account()` must stop relying on a saved year (see Tests).

### Copy

None.

### Tests

Unit (Vitest):

- `packages/shared/src/overview/filter.test.ts`, new `it('saves facets and scope but never a period', …)`:
  - `persistentOverviewFilter({ scope: 'flights', period: { years: [2024] }, airlines: ['TK'] })` equals `{ scope: 'flights', airlines: ['TK'] }` (fails today: the year is kept).
  - `persistentOverviewFilter({ period: { from: '2024-02-01', to: '2024-03-01' }, countries: ['JP'] })` equals `{ countries: ['JP'] }` (unchanged behaviour).
  - for `const f = { airlines: ['TK'] }`, `persistentOverviewFilter(f)` is `toBe(f)`.
- `apps/next/src/client/overview/store/overview-context.test.tsx` (after O1 reshaped its `Capture`):
  - Extend `'default saver uses the existing API transport with an abortable private operation'`: after the existing range assertion, `act(() => current.actions.setPeriod({ years: [2020] }))`, `act(() => current.actions.add('countries', 'JP'))`, `await advance()`; the last `api.put` call's body has `filter: { airlines: ['TK'], countries: ['JP'] }` (no period). Fails today: `{ years: [2020] }` is sent. Phase 3's `expect(vi.mocked(api.put).mock.calls[0][1]).not.toHaveProperty('seen')` in the same test stays as it is (it reads the first call).
  - New `it('a period-only change schedules no save', …)` with fake timers and a `vi.fn` saver: `mount(saver)`; `act(() => current.actions.setPeriod({ years: [2020] }))`; `await advance(5000)`; `saver` not called. Then `act(() => current.actions.add('airlines', 'TK'))`; `await advance()`; called once. Then `act(() => current.actions.setPeriod(null))`; `await advance(5000)`; still once. Fails today (the first period change saves).
  - New `it('an airport return restores the visit's period over the saved filter', …)`: before mounting, `history.replaceState(null, '', '/overview')`; `const item = captureAirportReturn('owner', { period: { years: [2020] }, airlines: ['TK'] }, { category: 'airports', airport: 'TBS', mobileChapter: null, pageY: 0, sheetY: 0 })`; `markAirportVisit('owner', item.token)`; then `mount()` with `DEFAULT_PREFS` (no period); `current.filter` equals `{ period: { years: [2020] }, airlines: ['TK'] }`. Restore the URL in `afterEach` and call `clearAirportReturns()`. This passes before and after the change; it is the owning-boundary check for "airport return keeps the visit's period", the one acceptance bullet the change could break.
- Not changed, and why (risk 7 of the brief named them): no test in `overview-context.test.tsx` asserts a saved year (`grep "years"` in it finds none; the only period it saves is the range in the default-saver test, which is still dropped). `return-session.test.ts` stores facets only (`{ months: [3], airlines: ['TK'] }`) and does not involve `persistentOverviewFilter`. Every test that passes `period: { years: […] }` in `prefs` straight to `OverviewProvider` (`page/overview-page.test.tsx`, `hero/hero-panel.test.tsx`, `filters/filter-bar.test.tsx`, `layout/use-reading.test.tsx`, the section tests) keeps passing: the provider applies incoming prefs as given; only the server page strips.

Playwright: not written by the implementer (ruling R9). The change to `apps/next/tests/airport-models.test.ts` (it is the "airport-return restoration" that assumes saved years and **must change** once P8.3 lands) and the case `a year lasts for the visit and facets stay saved` are PW1 and PW2 in "Playwright cases (written in the final pass)".

The airport-return unit test above passes before the change. CODING_STANDARDS.md asks a regression test to fail on the old behaviour; this one is kept as the owning-boundary contract check, not a regression test (no provider-level restore test exists today: `overview-context.test.tsx` never calls `captureAirportReturn`), because the likeliest wrong implementation of P8.1 is to strip the period in the restore path too.

### Contract

- `DESIGN.md`, paragraph "**One filter authority.**" (line 537). After the sentence "The account store owns filters and layout, with one 800ms preference saver; a link away (Open in Journal) sends a pending change first, for at most 2s." insert: "Facets and the travel scope are saved; the period is not: it lasts for the visit, and a change of period alone sends no save."
- `DESIGN.md`, paragraph "**Range contract.**" (line 620). Replace

  > Date ranges apply to the current Overview visit, including return from an airport detail opened in that visit. Opening Overview directly or from the main navigation ignores legacy saved date ranges. Calendar years and other filters are still saved to the account.

  with

  > Every period, a calendar year or a date range, applies to the current Overview visit, including return from an airport detail opened in that visit. Every other visit opens on All time; a period saved before this rule is ignored. Facets and the travel scope are still saved to the account. A legacy `?year=` bookmark seeds the visit's period only.
- `DESIGN.md` line 533 ("accepts a valid legacy bookmark year as an initial server seed only") stands.
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, new bullet directly after the "**Overview prefs saver**" bullet (line 33; O1 adds its "Overview store contexts" bullet after the same line, put this one after O1's):

  > - **Visit-only periods** ([filter.ts](../../packages/shared/src/overview/filter.ts), `persistentOverviewFilter`) — no period is saved: a remembered year reopened Overview on an old page and hid the news. The saver skips a change whose saved form (filter without period, layout, `replayPaused`) equals the last one scheduled, so a year step sends no PUT. The airport-return snapshot keeps the full filter, so Back from an airport opened in the visit keeps its period; the server keeps admitting a stored period and the page ignores it on read.

### Acceptance

- The brief: "the next visit opens on All time while facets are still saved"; "airport return keeps the visit's period".
- A change of period alone sends no PUT (unit test above; in the browser, the Network panel shows no `/api/me/overview/prefs` request after a year step).
- A legacy account whose stored filter has `period: { years: [2024] }` opens on All time with its other facets (PW1 step 1 seeds such an account; PW2's reload covers the read path through `persistentOverviewFilter`).
- `?year=2023` opens the visit on 2023.

### Edge states

- No flights: the visit writes nothing new; the saver behaves as today.
- One flight: no arrows (P8.3); a period picked in the panel is still visit-only.
- About 5000 flights: unchanged cost; `savedKey` stringifies the prefs once per change (under 1 ms).
- Zero-result filter: a zero state made by a year is no longer reopened on the next visit; one made by facets still is (unchanged).
- Ground scope: the scope is still saved; a year in Ground scope is visit-only.
- Dark theme, reduced motion, 320px, 200% text: nothing visible.
- Russian: no copy.
- Open in Journal: still carries the visit's period (`journalLinkFor` reads the shown filter; unchanged).

### Size and risk

S. Risk low to medium: an owner who relied on a remembered year loses it, which the owner chose (7.3 question 4, option a). The saver skip must not drop a real change: it compares the full saved form, and the tests cover a facet change after a period change.

## P8.2 Which years the arrows visit

### Status

- No function lists the years of a journal under a filter. The period panel builds its year options in `apps/next/src/client/overview/filters/facet-index.ts` (`if (calendarDay(row.date) !== null) { add('period', Number(row.date.slice(0, 4))) …`), over all counted rows, ignoring facets.
- `packages/shared/src/overview/filter.ts` exports `matches(row, filter, refs)`, `groundMatches(journey, filter, refs)` (false whenever an aviation facet applies), `effectiveScope(payload, filter)`.
- `packages/shared/src/overview/next.ts` exports `calendarDay(label)`; it imports `rowCountries` from `./filter`, so `filter.ts` must not import from `next.ts` (a cycle).
- A ground journey counts only when `status === 'completed'` (`figures.ts`: `scopedGround(payload, filter, scope).filter((journey) => journey.status === 'completed')`); its day is `journey.startDate ?? journey.endDate` (`groundMatches`).

### Data

New file `packages/shared/src/overview/years.ts`:

```ts
export function periodYears(
  payload: Pick<OverviewPayload, 'rows' | 'ground' | 'refs'>,
  filter: OverviewFilter,
): number[]
```

Rules:

1. `base` is a copy of `filter` with `period` deleted (`const base = { ...filter }; delete base.period`), so the current period never hides a year.
2. `scope = effectiveScope(payload, filter)`.
3. Unless `scope === 'ground'`: every row with `state` `'logged'` or `'awaiting'`, `calendarDay(row.date) !== null` and `matches(row, base, payload.refs)` adds `Number(row.date.slice(0, 4))`. Upcoming rows never count.
4. Unless `scope === 'flights'`: every journey with `status === 'completed'`, a day `journey.startDate ?? journey.endDate` for which `calendarDay(day) !== null`, and `groundMatches(journey, base, payload.refs)` adds that day's year.
5. Return the distinct years ascending.

This is stricter than the zero state (`isZeroScope` in `apps/next/src/client/overview/store/scope-state.ts`: zero only when flights, completed ground journeys and `globe.ground` are all empty, and `globe.ground` also holds planned journeys), so a year in the list never opens a zero-result page; a year whose only trace is a planned ground trip is skipped although it would not be a zero page. It is one pass over the rows per (payload, facets, scope); it does not run `computeOverview`.

New file `apps/next/src/client/overview/filters/year-steps.ts` (pure, no React):

```ts
export type YearTarget = number | 'all'
export function yearTargets(
  years: readonly number[],
  period: OverviewFilter['period'],
): { previous: YearTarget | null; next: YearTarget | null; first: number | null }
export function stepName(
  direction: 'previous' | 'next',
  current: OverviewFilter['period'],
  target: YearTarget | null,
  locale: Locale,
): string
```

Rules for `yearTargets` (the sequence is the years ascending, then All time):

- All time is `isEmptyFilter({ period })` from `@kuuki/shared/overview/filter` (no period, or `{ years: [] }`; the same truth as wave 1's `!isPeriodActive({ period })`, which lives in the `'use client'` hook module `use-applied-facets.tsx` and would pull the store, the API client and the airline catalogue into this pure file and its node-environment test). From All time: `previous` is the last year of `years` (null when `years` is empty); `next` is null.
- Otherwise let `low` and `high` be the earliest and latest year the period touches: for `{ years }`, the min and max; for `{ from, to }`, `Number(from.slice(0, 4))` and `Number(to.slice(0, 4))`. `previous` is the largest year in `years` below `low`, or null. `next` is the smallest year in `years` above `high`, or `'all'` when there is none.
- `first` is `years[0] ?? null`; Home goes there unless the period already is exactly `{ years: [first] }`.
- A year that is not in `years` (a year picked in the panel that the facets now empty) still steps by the same rule, so the arrows lead out of a zero state.

`stepName` returns the accessible name (copy table below): previous from All time with a target, "Latest year: {year}"; previous with a target, "Previous year: {year}"; previous with no target, "Previous year"; next with a year, "Next year: {year}"; next to All time, "Back to all time"; next with no target, "Next year". Years print with `String(year)`, never `formatNumber`.

### Change

1. New `packages/shared/src/overview/years.ts` with `periodYears` as above (imports `calendarDay` from `./next`, `effectiveScope`, `groundMatches`, `matches` from `./filter`).
2. New `apps/next/src/client/overview/filters/year-steps.ts` with `yearTargets` and `stepName`, using `isEmptyFilter` from `@kuuki/shared/overview/filter` and `S`, `t`, `fill` from `../copy` (no React, no import from `use-applied-facets.tsx`).
3. `apps/next/src/client/overview/copy.ts`, add to `S` (keys new), directly after `periodClearName`: `yearLatest`, `yearPrevious`, `yearPreviousNone`, `yearNext`, `yearNextNone`, `yearAllTime` with the strings in the table.

### Copy

| Key | Where | EN | RU | Source |
| --- | --- | --- | --- | --- |
| `yearLatest` | ‹ name from All time | Latest year: {year} | Последний год: {year} | brief |
| `yearPrevious` | ‹ name on a year | Previous year: {year} | Предыдущий год: {year} | brief |
| `yearPreviousNone` | ‹ name when disabled | Previous year | Предыдущий год | drafted |
| `yearNext` | › name on a year | Next year: {year} | Следующий год: {year} | brief |
| `yearAllTime` | › name from the latest year | Back to all time | Ко всему времени | brief |
| `yearNextNone` | › name on All time (disabled) | Next year | Следующий год | drafted |
| `S.period` (exists) | the group's name | Period | Период | exists |

No count, so no plural forms. Russian addresses nobody, so no «вы» question arises.

### Tests

- New `packages/shared/src/overview/years.test.ts`. Fixture: `n10.json` (every counted row in 2020), plus two clones of its first row: `{ ...n10.rows[0], id: 9001, date: '2018-05-01', airline: 'ZZ', state: 'logged' }` and `{ ...n10.rows[0], id: 9002, date: '2027-01-02', state: 'upcoming' }`, and `ground: [ { id: 'g1', mode: 'rail', status: 'completed', startDate: '2024-05-01', endDate: null, runs: [], countries: ['DE'], distanceKm: 500 }, { …same, id: 'g2', status: 'planned', startDate: '2025-01-01' } ]`.
  - `periodYears(p, {})` is `[2018, 2020, 2024]` (upcoming 2027 and planned 2025 absent).
  - `periodYears(p, { period: { years: [2020] } })` is the same list (the period is ignored).
  - `periodYears(p, { airlines: ['ZZ'] })` is `[2018]` (2020 has no ZZ flight; the ground journey falls to the aviation facet).
  - `periodYears(p, { scope: 'flights' })` is `[2018, 2020]`; `{ scope: 'ground' }` is `[2024]`; `{ scope: 'ground', airlines: ['ZZ'] }` is `[]`.
  - With `ground: []`, `{ scope: 'ground' }` gives `[2018, 2020]` (`effectiveScope` falls back to all).
  - `board.json` with `{}` is `[2014, 2017, 2018, 2019, 2021, 2022, 2023, 2024, 2025, 2026]`; with `{ airlines: ['LH'] }` it is `[2017, 2022, 2023, 2024]` (facts read from the fixture: LH flies in 2017, 2022, 2023 and 2024).
- New `apps/next/src/client/overview/filters/year-steps.test.ts`, with `years = [2014, 2017, 2018, 2019, 2021, 2026]`:
  - All time (`undefined` and `{ years: [] }`): `{ previous: 2026, next: null, first: 2014 }`.
  - `{ years: [2019] }`: previous 2018, next 2021 (2020 skipped).
  - `{ years: [2017] }`: previous 2014 (2015 and 2016 skipped).
  - `{ years: [2014] }`: previous null, next 2017.
  - `{ years: [2026] }`: next `'all'`.
  - `{ years: [2020] }` (not in the list): previous 2019, next 2021.
  - `{ years: [2018, 2019] }`: previous 2017, next 2021.
  - `{ from: '2019-03-01', to: '2021-06-30' }`: previous 2018, next 2026.
  - `[]` with All time: previous null.
  - Names, EN and RU: `stepName('previous', undefined, 2026, 'en')` is "Latest year: 2026"; `('previous', { years: [2019] }, 2018, 'ru')` is «Предыдущий год: 2018»; `('next', { years: [2026] }, 'all', 'en')` is "Back to all time"; `('next', undefined, null, 'ru')` is «Следующий год»; `('previous', { years: [2014] }, null, 'en')` is "Previous year".

### Contract

None on its own; P8.3 states the rule in DESIGN.md and ADR 0013.

### Acceptance

- The arrows can never produce a zero-result page (brief section 5, "Zero-result filter"): every year `periodYears` returns has a counted flight or completed ground trip under the current facets and scope (tests above).
- Empty years are skipped, under facets as well as without (board, LH).

### Edge states

- No flights: `[]`.
- One flight: one year.
- About 5000 flights: one `matches` call per counted row, run when the facets or scope change (memoised in P8.3), not on a year step; a few milliseconds.
- Aggregate journal: rows carry full dates (`aggregateRows` keeps the earliest full day of each group), so years work; `weight` does not matter for membership.
- Zero-result filter: may return `[]`; the arrows then step only toward All time.
- Ground scope: years of completed ground trips.
- Dark, reduced motion, 320px, 200%: not visible.
- Russian: names only.

### Size and risk

S. Low. The one subtle point is the import cycle, avoided by the new file.

## P8.3 The arrows in the filter bar

### Status

- `apps/next/src/client/overview/filters/filter-bar.tsx` (after wave 1; O1 changes where `filter` comes from) renders, inside `<div className="ov-filter-controls">`: the scope `SegmentedControl` when there is ground data, then

  ```tsx
  <Button
    className="ov-filter-period"
    aria-label={periodName(filter.period, locale)}
    aria-haspopup="dialog"
    aria-expanded={openFrom?.source === 'period'}
    data-active={periodActive ? '' : undefined}
    onClick={(event) => open(event.currentTarget, 'period', 'period')}
  >
    {periodLabel(filter.period, locale)}
  </Button>
  ```

  then the Filter button (`className="ov-filter-add"`). `open()` toggles the panel when the same anchor is pressed again (wave-1 S5). The period-only row's Clear button calls `actions.setPeriod(null)`; Clear all calls `actions.clear()`.
- After O1 (step 2) the bar reads `const { filter: shownFilter, locale, isCurrent, payload, actions } = useOverview()` and `const filter = useOverviewFilter()`, and sets `data-pending` on `.ov-filter-bar` while the two differ.
- `apps/next/src/client/overview/filters/filters.css`: `.ov-filter-period > span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }` (the label can be cut today); the Fullscreen floating surface `.globe-card :is(.ov-filter-period, .ov-filter-add, .ov-filter-overflow) { background: var(--surface-floating); box-shadow: var(--shadow-floating), var(--ring-floating); }`; on phones (`@media (max-width: 700px)`) `.ov-filter-controls { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }`, the segmented control `grid-column: 1 / -1`, and `.ov-filter-period, .ov-filter-add { min-inline-size: 0; padding-inline: 12px; }` (equal halves).
- `Button` (`apps/next/src/client/ui/button.tsx`): the `disabled` prop renders `aria-disabled` and blocks the click while keeping focus; children are wrapped in one `<span>`; it merges an `aria-describedby` prop. `.ui-button` is `min-height: 44px`, `font-size: 0.9375rem`, weight 600 and has `transition: transform var(--dur-press) var(--ease-out), background-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out)` (`ui/ui.css`), so today a change of `data-active` tint or of `aria-disabled` fades over 150 ms. `ui.css` already has the house class for width-reserving copies, `.ui-button .ui-button-hidden { visibility: hidden; }` (Button uses it for `textAlternatives`), and `app/styles.css` has `.sr-only`.
- The period button names itself with `aria-label={periodName(filter.period, locale)}` ("Period: 2025"; for a range, "Period: Mar 1, 2024 – Jun 30, 2024" while the visible label is "03/01–06/30/24", a name that does not contain the visible text).
- Icons: `ChevronLeft` and `ChevronRight` from `@keyline-icons/react` are already imported elsewhere in the app.
- The bar is rendered twice by `overview-page.tsx` but only one is active: `{!fullscreen ? <FilterBar /> : null}` and the globe's `topLeft={(expanded) => (expanded ? <FilterBar /> : null)}`. Entering Fullscreen unmounts one and mounts the other.

### Data

- `useOverviewFilter()` (O1): the applied filter. Label, tint, names and years read it.
- `useOverview()`: `payload`, `locale`, `actions`, `isCurrent`.
- `periodYears` (P8.2), memoised twice in the bar:
  - `const journalYears = useMemo(() => (payload ? periodYears(payload, {}) : []), [payload])`; the arrows render when `journalYears.length >= 2`.
  - `const restKey = JSON.stringify({ ...filter, period: undefined })` and `const years = useMemo(() => (payload ? periodYears(payload, JSON.parse(restKey)) : []), [payload, restKey])`.
- `yearTargets`, `stepName` (P8.2), `periodLabel`, `periodName` (`filters/period-label.ts`), `isPeriodActive`.
- New hook `usePeriodSteps` (new file `apps/next/src/client/overview/filters/use-period-steps.ts`), FilterBar-local state only, nothing in any context:

  ```ts
  export function usePeriodSteps(applied: OverviewFilter['period']): {
    period: OverviewFilter['period']
    step: (target: YearTarget) => void
    commit: () => void
    drop: () => void
  }
  ```

  - State `draft: YearTarget | null` (what the label shows). Refs: `timer`, `pending: { target: YearTarget; base: string } | null`, `latest` (the applied period's key, written in an effect: `useEffect(() => { latest.current = key }, [key])` with `key = JSON.stringify(applied ?? null)`).
  - `period` is `draft === null ? applied : draft === 'all' ? undefined : { years: [draft] }`.
  - `step(target)`: `if (!isCurrent()) return`; `pending.current = { target, base: pending.current?.base ?? key }`; `setDraft(target)`; clear and re-arm `timer` for 150 ms to `commit`.
  - `commit()`: clear the timer; take and clear `pending`; `setDraft(null)`; when there was one, `isCurrent()` holds, `latest.current === base`, and the target differs from the applied period (`JSON.stringify(target === 'all' ? null : { years: [target] }) !== base`, so ‹ then › within 150 ms sends nothing), call `actions.setPeriod(target === 'all' ? null : { years: [target] })`. Both state updates land in one batch, so the label never flickers.
  - `drop()`: clear the timer and `pending`, `setDraft(null)`.
  - `useEffect(() => () => commit(), [commit])` with `commit` in `useCallback(…, [actions, isCurrent])`: both are stable after O1, so this runs on unmount only; a step pressed just before Fullscreen or a navigation still lands.
  - The 150 ms constant lives in this file as `const SETTLE_MS = 150`.

### Change

1. New `apps/next/src/client/overview/filters/use-period-steps.ts` as above (imports `useOverview` for `actions` and `isCurrent`; it is rendered only by `FilterBar`, which none of the thirteen `useOverview`-only mocks render, so O1's mock constraint holds).
2. `apps/next/src/client/overview/filters/filter-bar.tsx`:
   1. Imports: `useId`, `useMemo`, `ChevronLeft`, `ChevronRight` from `@keyline-icons/react`, `periodYears` from `@kuuki/shared/overview/years`, `yearTargets`, `stepName` from `./year-steps`, `usePeriodSteps` from `./use-period-steps`.
   2. After O1's `const filter = useOverviewFilter()`: `const steps = usePeriodSteps(filter.period)`, the two `useMemo` lists above, `const shown = steps.period`, `const targets = yearTargets(years, shown)`, `const stepping = journalYears.length >= 2`.
   3. The period button: **no `aria-label`** (ruling R2: the visible label names the control and the context is visually hidden text inside it), `data-active={isPeriodActive({ period: shown }) ? '' : undefined}` (the tint is part of the label and changes with it), `aria-describedby={range ? rangeId : undefined}` where `const range = shown && 'from' in shown` and `rangeId = useId()`, children:

      ```tsx
      <>
        <span className="sr-only">{`${t(S.period, locale)}: `}</span>
        <span>{periodLabel(shown, locale)}</span>
        {[t(S.all, locale), String(journalYears.at(-1) ?? ''), periodLabel(filter.period, locale)].map(
          (text, index) => (
            <span key={index} className="ui-button-hidden" aria-hidden="true">
              {text}
            </span>
          ),
        )}
      </>
      ```

      The accessible name is "Period: 2025" / «Период: 2025» / "Period: All time" exactly as today, so every existing test and `apps/next/tests/capture.test.ts:44` keep passing. For a range, the long form moves to the description: render `{range ? <span id={rangeId} className="sr-only">{periodName(shown, locale)}</span> : null}` as a sibling after the button inside `.ov-filter-year` (outside the button, so it does not join the name); the name becomes "Period: 03/01–06/30/24" (contains the visible label, R2) and the description "Period: Mar 1, 2024 – Jun 30, 2024". `periodName` keeps its signature and its test.

      The hidden copies reuse the house class `.ui-button-hidden` (no new class) and reserve the widest label a step can show (All time, a four-digit year at tabular figures, and the applied label), so a step changes no width. `periodLabel(filter.period, …)` stays in the slot while a draft is pending, so stepping away from a wide applied label ("2019, 2022 +1") does not shrink the button before the page follows.
   4. Wrap the period button in `<div className="ov-filter-year" role={stepping ? 'group' : undefined} aria-label={stepping ? t(S.period, locale) : undefined} onKeyDown={stepping ? onYearKey : undefined}>`, and when `stepping` render before it

      ```tsx
      <Button
        className="ov-filter-step ov-filter-previous"
        aria-label={stepName('previous', shown, targets.previous, locale)}
        disabled={targets.previous === null}
        onClick={() => targets.previous !== null && steps.step(targets.previous)}
      >
        <ChevronLeft size={20} aria-hidden="true" />
      </Button>
      ```

      and after it the same with `ov-filter-next`, `targets.next`, `ChevronRight`.
   5. `onYearKey(event)`: return unless `event.currentTarget.contains(event.target as Node)` and no `altKey`, `ctrlKey`, `metaKey` or `shiftKey`. `ArrowLeft` steps to `targets.previous`, `ArrowRight` to `targets.next`, `Home` to `targets.first` (when it differs from the shown single year), `End` to `'all'` (when a period is shown). For those four keys call `event.preventDefault()` whether or not a target exists. When `event.repeat` is true, call `event.preventDefault()` for those four keys and for `Enter` and `' '` and step nothing: a held key steps once (brief 6.2 cuts held-key flipping; ruling R6), and preventing a repeated Enter keydown stops the browser from firing a click per repeat on a focused arrow. Focus never moves.
   6. `open(anchor, source, facet?)`: call `steps.commit()` first, so the panel opens on the period the label shows.
   7. The period-only row's Clear handler and the Clear all handler: call `steps.drop()` before their action, so a pending step cannot land after a clear.
   8. Everything else in the bar stays.
3. `apps/next/src/client/overview/filters/filters.css`:
   1. Replace the `.ov-filter-period > span` rule with

      ```css
      .ov-filter-bar .ov-filter-period > span {
        display: grid;
        justify-items: center;
        font-variant-numeric: tabular-nums;
      }
      .ov-filter-bar .ov-filter-period > span > span {
        grid-area: 1 / 1;
      }
      ```

      The label is no longer cut with an ellipsis: at 320px and 200% text it may wrap inside the button, and the hidden copies make every step wrap the same way. `(0,2,1)` beats `.ui-button > span` (`(0,1,1)`, `display: inline-flex`) in any stylesheet order. The copies use the existing `.ui-button .ui-button-hidden { visibility: hidden; }`; the `.sr-only` prefix is absolutely positioned, so the grid placement does not affect it.
   2. Add, directly after the `.ov-filter-period, .ov-filter-add { flex: none; }` rule near the top of the file (before the `@media (max-width: 700px)` block: the phone rules in step 4 have the same specificity, `(0,1,0)` for `.ov-filter-year`, and must come later in the file to win)

      ```css
      .ov-filter-year {
        display: flex;
        align-items: center;
        gap: var(--space-1);
        flex: none;
      }
      .ov-filter-bar .ov-filter-step.ui-button {
        inline-size: 44px;
        padding: 0;
        flex: none;
      }
      ```

      44 × 44 is the house icon-button size (DESIGN.md, the "icon-only 44×44px Fullscreen control" sentence of the globe paragraph). Colours, border and radius come from the secondary `.ui-button` (`--surface`, `--control-border`, `--radius-sm`); disabled uses the existing `.ui-button[aria-disabled='true']` (`--disabled-surface`, `--hairline`, `--disabled-text`). No new token.

      Add, for ruling R6 (only transform and opacity animate; nothing animates on a keyboard action repeated many times):

      ```css
      .ov-filter-bar :is(.ov-filter-period, .ov-filter-step).ui-button {
        transition-property: transform;
      }
      .ov-filter-bar .ov-filter-step.ui-button:focus-visible:active {
        transform: none;
      }
      ```

      The first keeps the arrows' pointer press scale (120 ms, `--dur-press`; the period button never scales, because `ui.css` already exempts `.ui-button[aria-haspopup]` from `:active` scaling) and drops the 150 ms colour fade on these three buttons, so the tint that appears with the first step from All time and the disabled colour that appears at either end switch at once; hover on them also switches at once. `(0,3,0)` beats `.ui-button` and the reduced-motion `.ui-button` rule in any order. The second removes the 0.96 scale when an arrow is pressed with Space from the keyboard (`:focus-visible` is false after a pointer press, so pointer presses keep it); `(0,5,0)` beats `.ui-button:active:where(…)` `(0,2,0)`.
   3. Fullscreen: add `.ov-filter-step` to `.globe-card :is(.ov-filter-period, .ov-filter-add, .ov-filter-overflow)`, so the arrows sit on `--surface-floating` with `--shadow-floating`, `--ring-floating`. That rule is `(0,2,0)`, the same as `.ui-button[aria-disabled='true']`, so a disabled arrow's background would depend on stylesheet order; add `.globe-card .ov-filter-step.ui-button[aria-disabled='true'] { background: var(--surface-floating); }` `(0,4,0)`: over the map a disabled arrow keeps the floating surface and shows its state through `--disabled-text` and `--hairline`.
   4. Phone row, inside `@media (max-width: 700px)`, replace the `.ov-filter-controls` grid and the two-halves rules with

      ```css
      .ov-filter-controls {
        display: flex;
        flex-wrap: wrap;
      }
      .ov-filter-controls > .ui-segmented {
        flex: 1 0 100%;
      }
      .ov-filter-year {
        flex: 1 1 auto;
        min-inline-size: 0;
      }
      .ov-filter-year > .ov-filter-period {
        flex: 1 1 auto;
        min-inline-size: 0;
        padding-inline: 12px;
      }
      .ov-filter-add {
        flex: none;
        min-inline-size: 104px;
        padding-inline: 12px;
      }
      ```

      Keep the existing `.ov-filter-controls > .ui-segmented .ui-segment { padding-inline: 8px; }`. The group fills the row; Filter is 104px and grows only when its own text does (200%). The line break is decided on the group's `flex-basis: auto`, its max-content width, so when that width plus the 8px gap and Filter do not fit one row (320px), Filter wraps under the group instead of anything being cut; alone on its line the group shrinks to the line (`min-inline-size: 0`) and the label wraps inside the button. The hidden copies fix the group's natural width, so the wrap never depends on the year shown. (The draft's `min-inline-size: min(100%, max-content)` is invalid CSS: intrinsic keywords are not allowed inside `min()`, so the declaration would be dropped.)
4. `apps/next/src/client/overview/page/overview-page.tsx`: no edit for the arrows themselves.

### Copy

The names are in P8.2's table. The visible label is unchanged ("All time" / «Всё время», "2025"). The arrows show icons only; their names are their text.

### Tests

Unit, `apps/next/src/client/overview/filters/filter-bar.test.tsx` (add `board.json` from `packages/shared/src/overview/__fixtures__/` beside `n10.json`; the existing `mount` helper takes the payload; use `vi.useFakeTimers()` with `userEvent.setup({ advanceTimers: vi.advanceTimersByTime })` in these cases; the `Filter` probe reads `useOverview().filter`, the shown filter after O1, which lands inside `act`). Board facts: counted years 2014, 2017, 2018, 2019, 2021–2026; `generatedAt` 2026-10-07.

1. `n10` (one year, 2020): no button named `/^(Latest|Previous|Next) year/` and no group named "Period". (Rule: arrows need two years.)
2. `board`, `{}`: the group "Period" holds, in DOM order, "Latest year: 2026", "Period: All time", "Next year" with `aria-disabled="true"`.
3. Click "Latest year: 2026": the period button is at once named "Period: 2026" and has `data-active`; the probe still reads `{}`; after `vi.advanceTimersByTime(149)` still `{}`; after 1 ms more, `{"period":{"years":[2026]}}`. (Rule: label at once, page 150 ms after.)
4. Three clicks on ‹ 100 ms apart from All time: the probe records exactly two distinct values over the whole run, `{}` and `{"period":{"years":[2024]}}` (push `JSON.stringify(filter)` to a log in the probe on every render and dedupe consecutive entries). (Rule: a burst commits once.)
5. Keys, focus on the period button: `ArrowLeft` → "Period: 2026"; `Home` → "Period: 2014"; `ArrowRight` → "Period: 2017" (2015 and 2016 skipped); `End` → "Period: All time"; focus stays on the period button after each. `Alt+ArrowLeft` changes nothing. With focus on Filter, `ArrowLeft` changes nothing. (Rule: keys only inside the group.)
6. `{ period: { years: [2019] } }`: › is named "Next year: 2021" (2020 skipped); `{ years: [2026] }`: › is "Back to all time" and leads to All time; `{ years: [2014] }`: ‹ is "Previous year", `aria-disabled="true"`, and a click leaves the filter unchanged after 200 ms.
7. `{ airlines: ['LH'], period: { years: [2022] } }`: ‹ is "Previous year: 2017". (Rule: empty years under facets are skipped.)
8. `{ period: { years: [2019] } }`: click ‹, then within 150 ms "Clear period": after 200 ms the probe reads `{}`. (Rule: a clear drops the pending step.)
9. From All time click ‹, then at once click the period button: the probe reads `{"period":{"years":[2026]}}` without advancing timers, and inside the dialog named "Period" `getByRole('checkbox', { name: /^2026/ })` is checked (a year option's name starts with the year and may continue with details, which is why `filter-panel.test.tsx` queries `/^2020/`). (Rule: the panel opens on the label's period.)
10. A wrapper that unmounts `FilterBar` (a `useState` toggle beside it inside the provider): click ‹, unmount at once; the probe reads `{"period":{"years":[2026]}}`. (Rule: a pending step lands on unmount.)
11. `withGround` built from `n10` (2020 flights, a 2024 ground trip) with `{ scope: 'ground' }`: ‹ is "Latest year: 2024".
12. Russian, `board`, `{ period: { years: [2019] } }`: «Предыдущий год: 2018», «Следующий год: 2021»; group «Период».
13. Held key: `board`, `{}`, focus on the period button; `fireEvent.keyDown(period, { key: 'ArrowLeft' })` → "Period: 2026"; then three `fireEvent.keyDown(period, { key: 'ArrowLeft', repeat: true })` → still "Period: 2026", and each of those events has `defaultPrevented` true (`fireEvent` returns `false`). (Rule: a held key steps once.)
14. Range name and description: `{ period: { from: '2020-03-01', to: '2020-06-30' } }`: the button named "Period: 03/01–06/30/20" exists (name contains the visible label) and `toHaveAccessibleDescription('Period: Mar 1, 2020 – Jun 30, 2020')` (`periodName` uses `formatDateOnly`'s default `medium` style). Fails today (the name is the long form). Read the exact visible label from `periodLabel` in the test rather than hard-coding it if `compactDay` changes.

Each case fails on the code before this phase (no arrows exist), except 14's name, which fails because the name changes.

Playwright: not written by the implementer (ruling R9); PW3 to PW6 in "Playwright cases (written in the final pass)".

### Contract

- `DESIGN.md` line 539, paragraph "The common FilterBar is a named group of two rows." (wave-2's docs pass may already have amended other sentences of it; edit by sentence). Replace

  > On phones scope spans the row and period and Filter split the next one in equal halves, so a new period label never moves them.

  with

  > Once the journal has flights or completed ground trips in two years, the period button sits between two 44px arrow buttons in a group named Period / Период: ‹ goes to the previous year that has something to show under the current facets and scope (from All time, to the latest), › to the next, and from the latest year back to All time; empty years are skipped. A step changes the label at once and the page 150ms after the last step; nothing else moves, and hidden copies of the widest label hold the button's width. ← and → step, Home goes to the first year and End to All time, only while focus is inside the group; a held key steps once. The period button and the arrows change tint and disabled colour without a fade, and a keyboard press of an arrow does not scale it. On phones scope spans the row; the period group fills the next one beside a 104px Filter, which wraps below when both do not fit.
- `DESIGN.md` line 551: the sentence "The year strip, monthly sparklines, deltas, share, review link and "On this day" line remain absent." stays (phase 1 may reword the rest of the paragraph). Append after it: "The year arrows are not a strip: they show one year at a time and compare it with nothing."
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, the "**`FilterBar`**" bullet (line 75). Append:

  > Year arrows step through `periodYears` (years with a counted flight or completed ground trip under the current facets and scope, so a step never lands on a zero page), then All time. The step is FilterBar state, not store state: the label changes in the step and `setPeriod` runs 150 ms after the last one, so a burst computes one scope. A pending step commits when the panel opens or the bar unmounts (Fullscreen moves the bar) and is dropped by Clear, Clear all or a period changed elsewhere. Key repeats are ignored, because held-key flipping was cut and a repeated key must not animate or recompute. Hidden copies of All time, the latest year and the applied label (`.ui-button-hidden`) reserve the label's width. The period button is named by its content (a visually hidden "Period: " and the label), not an `aria-label`, so the name contains the visible text; a range's long dates are its description.

### Acceptance

- Brief: "arrows render with two or more years of flights" (test 1, 2); "a step moves nothing but the label" (PW3); "the page follows 150 ms after the last step" (tests 3, 4); "arrow keys act only inside the group" (test 5, PW4).
- Empty years are skipped, also under facets (tests 6, 7).
- A held key steps once (test 13); the tint and disabled colours switch without a fade (PW4's `transition-property` check).
- No arrow ever produces a zero-result page (P8.2).
- Nothing in the bar is truncated at 320px or at 200% text in EN and RU (PW5; 200% checked by hand in the browser with the root font size doubled).
- The arrows have the 2px focus ring of `.ui-button` and a 44 × 44 target.

### Edge states

- No flights: first run has no FilterBar (`overview-page.tsx` renders it only `!firstRun`).
- One flight, or flights in one year: no arrows; the period button and its slot are as before.
- About 5000 flights: a step costs one state update in the bar (no compute). `periodYears` runs when facets or scope change, in the urgent render, a few milliseconds at 5000 rows; the year page computes once, 150 ms after the last step, in O1's deferred render (brief risk 8 accepts that compute).
- Zero-result filter: the bar stays; from a zero year, › leads to the next year with something to show or All time; ‹ may be disabled.
- Ground scope: arrows step ground years; Filter and the period button behave as before.
- Dark theme: only existing tokens; the disabled arrow uses `--disabled-surface` and `--disabled-text` (in Fullscreen, `--surface-floating` and `--disabled-text`).
- Reduced motion: a step has no motion in any mode; the arrows' 0.96 pointer press scale is the shared `.ui-button:active` rule, which `ui/ui.css` already overrides under `prefers-reduced-motion: reduce`; keyboard presses never scale (P8.3 CSS).
- Keyboard: one Tab stop per arrow and the period button; ← → Home End on any of the three; a disabled arrow keeps focus (`aria-disabled`); a held key steps once.
- Screen reader: the group is announced "Period"; each arrow's name says where it goes; the page's polite status speaks once when the year lands (P8.4); the label change itself is not announced.
- Russian: names from the table; «Всё время» is the widest slot.
- 320px: the group and Filter wrap onto two lines when they do not fit; nothing is cut.
- 200% text: the label wraps inside the button if it must; Filter grows past 104px.
- Aggregate journal: arrows work (P8.2).

### Size and risk

M. Medium. The timer, the commit on open and unmount, and the drop on clear are the subtle parts; each has its own test. The CSS change removes an ellipsis the bar relied on; the 320px and 200% checks are the guard.

## P8.4 One announcement per step

### Status

- Wave-2 S6 in `apps/next/src/client/overview/page/overview-page.tsx`: the module-private `resultLine(scope, filter, locale)` returns the zero line (`isZeroScope`), `formatCount(locale, groundJourneys, forms.shownGround)` in Ground scope or in All scope when `flights === 0`, else `formatCount(locale, flights, forms.shownFlights)` with `, ${formatCount(locale, groundJourneys, forms.groundTrips)}` appended in All scope when `groundJourneys > 0`. `PageContent` keeps `const [announced, setAnnounced] = useState({ scope: travelScope, filter: filterKey })` and, when either differs, says the scope sentence or `resultLine(…)` into `.ov3-layout-status` through `say(text)` (a keyed `<span>` so equal text is read again).
- After O1 the `filter` and `scope` this block reads are the shown pair, so the announcement fires when the year's page has landed, once per commit, not per step.

### Data

- `useOverview()`: `scope.figures.flights`, `scope.figures.groundJourneys`, `scope.figures.scope`, `filter`, `locale` (ground presence is read from `groundJourneys`, as `resultLine` does, not from `payload.ground.length`).
- `periodLabel` (`filters/period-label.ts`), `isZeroScope`.

### Change

1. `overview-page.tsx`: store the rest of the filter beside the key: `useState({ scope: travelScope, filter: filterKey, rest: restKey })` with `const restKey = JSON.stringify({ ...filter, period: undefined })`, updated with the other two.
2. In the branch that today calls `say(resultLine(…))`: when `restKey === announced.rest` (only the period changed), the new period is exactly one year (`filter.period && 'years' in filter.period && new Set(filter.period.years).size === 1`) and the scope is not zero, say `` `${periodLabel(filter.period, locale)}: ${count}` `` where `count` follows `resultLine`'s branches with the bare forms: `formatCount(locale, groundJourneys, forms.groundTrips)` in Ground scope or in All scope when `flights === 0`; `` `${formatCount(locale, flights, forms.flights)}, ${formatCount(locale, groundJourneys, forms.groundTrips)}` `` in All scope when `groundJourneys > 0`; else `formatCount(locale, flights, forms.flights)`. Every other case keeps S6's sentence ("Showing 69 flights", the zero line, the scope sentence).
3. Put this as a pure function beside `resultLine` in the same module, `yearResultLine(scope: OverviewScope, filter: OverviewFilter, locale: Locale): string | null` (same three arguments as `resultLine`; null when the period is not exactly one year or `isZeroScope(scope, filter)`); `PageContent` calls it only when `restKey === announced.rest` and falls back to `resultLine`. It is tested through the page (tests below), like `resultLine`, so it need not be exported.

### Copy

| Where | EN | RU | Source |
| --- | --- | --- | --- |
| Polite status after a step to a year | 2025: 12 flights | 2025: 12 перелётов | brief ("2025: 8 flights") |
| …one / two / five / eleven / twenty-one flights | 2014: 1 flight · 2019: 2 flights · 5 flights · 11 flights · 21 flights | 1 перелёт · 2 перелёта · 5 перелётов · 11 перелётов · 21 перелёт | `forms.flights` (exists) |
| …Ground scope | 2024: 1 ground trip | 2024: 1 поездка по земле (2 поездки, 5 поездок, 11 поездок, 21 поездка по земле) | `forms.groundTrips` (exists) |
| …All scope with ground data | 2024: 7 flights, 1 ground trip | 2024: 7 перелётов, 1 поездка по земле | drafted from the two forms |
| Step back to All time | Showing 69 flights | Показано 69 перелётов | exists (S6) |

### Tests

`apps/next/src/client/overview/page/overview-page.test.tsx` (board fixture as `payload`; `open()`, `press()` helpers exist):

1. New `it('announces the year and its count when only the period changes', …)`: `viewport(false)`; `open('year-owner', { period: { years: [2025] } })`; press "Previous year: 2024" (P8.3 is built first in this phase); `await waitFor(() => expect(status).toHaveTextContent(/^2024: 9 flights$/))` (the commit lands 150 ms after the press on real timers; board: 9 flights in 2024). Then `press('Clear period')`: `/^Showing 69 flights$/` (S6 unchanged).
2. RU few: `open('year-ru', { airlines: ['BA'], period: { years: [2025] } }, { locale: 'ru' })`, press «Предыдущий год: 2019» (under BA the years are 2019 and 2025), wait for «2019: 2 перелёта» (board: BA flew twice in 2019). RU one: `{ period: { years: [2017] } }`, press «Предыдущий год: 2014», wait for «2014: 1 перелёт». RU many: `{ period: { years: [2024] } }`, press «Предыдущий год: 2023», wait for «2023: 9 перелётов».
3. A facet change with a year still reads S6's sentence: `{ period: { years: [2019] }, airlines: ['EK'] }` (EK flew only in 2014, so this is the zero card, the only place "Remove last filter" exists: `page-states.tsx`), press "Remove last filter" (`removeLast` drops the last non-empty key, the airline): `/^Showing 14 flights$/`. (The draft used `airlines: ['BA']`, which is 2 flights, not a zero result, so the button would not exist.)
4. The existing S6 cases stay unchanged: `'announces a scope change with the scope sentence alone'` (its "Clear period" goes to All time, so "Showing 69 flights, 1 ground trip" stands) and the three `'announces the scoped count in the Russian %s form'` rows (none ends on one year with only the period changed: 'few' removes the period to All time, 'many' clears it, 'one' removes the airline).

Unit tests 1 and 2 fail before this item (S6 says "Showing 9 flights").

Playwright: PW7 in "Playwright cases (written in the final pass)" (ruling R9).

### Contract

`docs/adr/0013-overview-journal-and-maps-client-decisions.md`: the S6 bullet "**`OverviewPage` status region**" ("… one status region announces a filter change (scope sentence, or the scoped count, or the zero line); …") exists. Append to it: "A change of period alone, to one year, is announced as the year and its count ("2025: 12 flights"), once, when that page lands; a year step does not announce on its own."

### Acceptance

- Brief: "Announced after a step: 2025: 8 flights" (tests 1, 2; PW7).
- One announcement per burst of steps, none per step (O1's deferred pair plus the 150 ms commit; PW7).
- No second live region is added (S6's check "exactly one `[aria-live]` element has text" keeps passing).

### Edge states

- No flights, first run: no announcement (S6 says nothing for first data).
- One flight: no arrows; a year picked in the panel is announced with this form.
- About 5000 flights: "2023: 1,214 flights" / «2023: 1 214 перелётов» (`formatCount` groups digits; the year is `periodLabel`, never grouped).
- Zero result: S6's zero line ("Nothing matches"), never "2016: 0 flights".
- Ground scope: ground-trip form.
- Dark, reduced motion, 320px, 200%: not visible.
- Russian: plural forms in the table.

### Size and risk

S. Low. `overview-page.tsx` is edited by O1 and phases 1 to 3; this item adds one function and one condition.

## P8.5 The year line and the year ending

### Status

- Phase 1 adds the journal page, `JournalPage({ full })` in `hero/journal-page.tsx`, whose lead slot holds phase 3's `<NewsLead clear={full} />` then, only when `full`, one context paragraph `<p className="ov3-journal-lead">`, which phase 1 fills with the filter line (`const lead = full ? filterLine(scope, all, locale) : null`; `filterLine` in `hero/entries.ts`, keys `S.filterLine` / `S.filterLineOne`: "These filters show 12 of your 69 flights." / «В выборке 12 из 69 перелётов.» on board 2025). `JournalPage` reads `scope`, `all`, `payload`, `locale`, `aggregate` from `useOverview()` and returns `null` in Ground scope.
- Phase 2 adds the page ending: `JournalEnding({ ground })` and its private `EntryLine({ template, row, date })` in `page/journal-ending.tsx`, `firstEntry` in `page/ending.ts`. `S.endFirst` "It started on {date}: {route}." is a button that opens the first flight; the first entry's date is `formatDateOnly(locale, row.date, 'long')` and its button has no `aria-label` and no hidden text (its name is the printed sentence). Besides it: the aggregate text "The first entry: {month}." (`'month'`), "One entry so far." (`'one'`), the Passport door, the "Nothing booked" state and the Ground branch (door alone, section unnamed); otherwise the section is named `S.endLabel` "Start of the journal".
- `scope.replay` (`packages/shared/src/overview/next.ts`, `replayItems(rows, mode)`, called by `computeOverview` with the counted rows the filter matches; the travel scope does not remove flights from it, which does not matter here because Ground has no journal page and no first entry) is sorted by date then id, as `{ key, flightId, origin, destination, date, weight }`; in aggregate mode `flightId` is null and `date` is the month (`row.date.slice(0, 7)`).
- `all.figures.firstDate` (`figures.ts`, `dates[0]` over counted calendar days) is the journal's first flight day.
- `payload.generatedAt` is an ISO instant (`board.json`: `2026-10-07T09:00:00Z`).
- `apps/next/src/lib/format.ts` has `formatDateOnly(locale, value, style)` (always with a year), `formatMonthYear`, `formatPeriodDate`; phase 1 adds `formatDayMonth(locale, value, month = 'long')` (EN "January 11", RU «11 января», the app's month-first English order of ruling R1, no `en-GB`). Phase 8 only imports it.
- `packages/shared/src/overview/next.ts`: phase 1 adds `compareEntries(a, b)` (date, then `departureUtc` with `null` after any instant, then id) and `journalToday(payload): number | null` (the UTC day of `generatedAt` as `calendarDay`'s epoch milliseconds). Phase 8 only imports them.

### Data

New file `apps/next/src/client/overview/hero/year-line.ts` (pure):

```ts
export function yearPageOf(filter: OverviewFilter): number | null
export function yearLine(input: {
  year: number
  replay: readonly ReplayItem[]
  flights: number
  today: number | null
  firstYear: number | null
  aggregate: boolean
  locale: Locale
}): string | null
export function firstOfYear(
  replay: readonly ReplayItem[],
  rows: readonly OverviewRow[],
): OverviewRow | null
```

Rules:

- `yearPageOf`: the year when `filter.period` is `{ years }` with exactly one distinct year and `isEmptyFilter({ ...filter, period: undefined })` (no facet; the scope does not count), else null. A year page is the only place the year line and the year ending appear; with a facet the lead keeps phase 1's filter line and the ending phase 2's first entry.
- `yearLine` returns null when `aggregate` or `replay` is empty (a year with only ground trips in All scope). Otherwise, in this order:
  1. `today !== null && year === new Date(today).getUTCFullYear()` (`today` is `journalToday(payload)`): `S.yearSoFar`.
  2. `flights === 1`: `S.yearOne` with `{date}` the day of `replay[0]`.
  3. `replay[0].date === replay.at(-1)!.date`: `S.yearOneDay` with `{flights}` `formatCount(locale, flights, forms.flights)` and `{date}`.
  4. Else `S.yearRan` with `{from}` and `{to}` the first and last replay days.
  Then, when `year === firstYear`, append a space and `S.yearStarts`. `{year}` is `String(year)`; every `{date}`, `{from}`, `{to}` is phase 1's `formatDayMonth(locale, day)` (default `'long'`).
- `firstOfYear`: null in aggregate (`replay[0]?.flightId == null`). Otherwise the rows whose id is a `flightId` of a replay item on `replay[0].date` (a prefix of `replay`, which is sorted by date then id), sorted with `compareEntries` from `@kuuki/shared/overview/next` (phase 1); the first of them, or null. `replay` alone cannot decide a tie: it is sorted by id, not by departure.

Imports of `year-line.ts`: `compareEntries`, `type ReplayItem` from `@kuuki/shared/overview/next`; `isEmptyFilter` from `@kuuki/shared/overview/filter`; `type OverviewFilter`, `type OverviewRow` from `@kuuki/shared/overview/model`; `formatCount`, `formatDayMonth`, `type Locale` from `../../../lib/format`; `S`, `fill`, `forms`, `t` from `../copy`. No React.

Inputs in the components, all from `useOverview()` so the year and its scope always match (O1's rule for hero code): `filter` (the shown filter), `scope.replay`, `scope.figures.flights`, `journalToday(payload)` for `today`, `aggregate` (`payload.mode === 'aggregate'`), `firstYear = all.figures.firstDate ? Number(all.figures.firstDate.slice(0, 4)) : null`, `payload.rows`.

### Change

(Settlement: the draft's items 1, `formatDayMonth` in `format.ts`, and 3, `byEntryOrder` in `next.ts`, are deleted; phase 1 owns both helpers. The remaining items are renumbered 1 to 5.)

1. New `apps/next/src/client/overview/hero/year-line.ts` as above.
2. `apps/next/src/client/overview/copy.ts`, add to `S` (new), after phase 2's `endBlank`: `yearSoFar`, `yearOne`, `yearOneDay`, `yearRan`, `yearStarts`, `yearBegan`, `yearEndingLabel` (the draft's `yearBeganName` is dropped under ruling R2; see 4).
3. Phase 1's `JournalPage` (`OV/hero/journal-page.tsx`): also read `filter` (the shown filter) from `useOverview()`, import `yearPageOf`, `yearLine` from `./year-line` and `journalToday` from `@kuuki/shared/overview/next`, and replace phase 1's `const lead = full ? filterLine(scope, all, locale) : null` with

   ```ts
   const yearPage = yearPageOf(filter)
   const context = !full
     ? null
     : yearPage !== null
       ? yearLine({
           year: yearPage,
           replay: scope.replay,
           flights: scope.figures.flights,
           today: journalToday(payload),
           firstYear: all.figures.firstDate ? Number(all.figures.firstDate.slice(0, 4)) : null,
           aggregate,
           locale,
         })
       : filterLine(scope, all, locale)
   ```

   rendered as `{context ? <p className="ov3-journal-lead">{context}</p> : null}` in phase 1's slot, after phase 3's `<NewsLead clear={full} />` (interfaces.md, "lead slot"): the same element, type and position as the filter line (22/28 600 from 1024px, 20/26 below, `--text`, balanced, no cap, no truncation, as phase 1 sets them). When `yearLine` returns null on a year page, there is no context paragraph (a single-year page is not a "filter" in the owner's sense; the filter line's "9 of your 27" would compare the year with the whole journal, which the brief rules out with deltas). Nothing else in `JournalPage` changes.
4. Phase 2's `JournalEnding` (`OV/page/journal-ending.tsx`): also read `filter` and `scope` from `useOverview()`; import `yearPageOf`, `firstOfYear` from `../hero/year-line` and `formatDayMonth` from `../../../lib/format`. `const year = yearPageOf(filter)`; `const yearRow = useMemo(() => (year !== null && scope && payload ? firstOfYear(scope.replay, payload.rows) : null), [year, scope, payload])`, placed beside phase 2's `entry` `useMemo`, before its early `return null` (hooks run on every render). When `!ground`, phase 2's `entry?.kind === 'flight'` and `yearRow` is a row, render in place of phase 2's first entry

   ```tsx
   <EntryLine
     template={fill(t(S.yearBegan, locale), { year: String(year) })}
     row={yearRow}
     date={formatDayMonth(locale, yearRow.date)}
   />
   ```

   and name the section `fill(t(S.yearEndingLabel, locale), { year: String(year) })` instead of `t(S.endLabel, locale)`. `fill` leaves `{date}` and `{route}` in place (`copy.ts`: an unknown key prints as `{key}`), so `EntryLine` fills them as it does for `S.endFirst`; the route comes from `EntryLine` (`directionText(places(row, payload.refs, locale))`). Ruling R2: the button's name is its visible sentence, with no hidden text and no `aria-label` (as phase 2). Otherwise the ending is phase 2's, unchanged: `'one'` keeps "One entry so far." (the journal's only flight is also the entry at the top of the page), `'month'` (aggregate), Ground (the door alone, no section name), a facet, a year with no flight in the replay, the Passport door and the "Nothing booked" state.
5. `firstOfYear` is memoised in the ending on `[year, scope, payload]` (step 4), never computed in a context or the store.

### Copy

| Key | Where | EN | RU | Source |
| --- | --- | --- | --- | --- |
| `yearRan` | lead, a past year | {year} ran from {from} to {to}. → "2025 ran from February 14 to December 23." | {year} год: с {from} по {to}. → «2025 год: с 14 февраля по 23 декабря.» | brief, EN date order from the app |
| `yearStarts` | appended in the first year | The journal starts here. | С него начинается журнал. | brief |
| `yearOne` | lead, one flight | {year} was one flight, on {date}. → "2014 was one flight, on March 28." | {year} год — один перелёт, {date}. → «2014 год — один перелёт, 28 марта.» | brief |
| `yearOneDay` | lead, several flights on one day | {year} was {flights}, all on {date}. → "2023 was 2 flights, all on March 3." | {year} год — {flights}, все в один день: {date}. → «2023 год — 2 перелёта, все в один день: 3 марта.» | drafted (RU rewritten: «все 3 марта» can read as "all three of March") |
| …plural forms of `{flights}` | | 2 flights · 5 flights · 11 flights · 21 flights | 2 перелёта · 5 перелётов · 11 перелётов · 21 перелёт (21 can only be one day in theory; the form is `forms.flights`) | `forms.flights` exists |
| `yearSoFar` | lead, the current year | {year} so far. → "2026 so far." | {year} год на сегодня. → «2026 год на сегодня.» | brief |
| `yearBegan` | ending on a year page | {year} began on {date}: {route}. → "2019 began on January 5: Istanbul → Tbilisi." | {year} год начался {date}: {route}. → «2019 год начался 5 января: Стамбул → Тбилиси.» | brief, EN date order from the app |
| `yearEndingLabel` | the ending's section label on a year page | Start of {year} | Начало {year} года | drafted on phase 2's "Start of the journal" |

Russian names after a colon or an arrow stay in the nominative; city names follow phase 1's rule (`cityNames` through `places`: Russian aliases only when both ends have one: only SVO, DME, VKO, TBS and IST have one, so «Стамбул → Тбилиси» is Russian while "Bangkok → Tokyo" stays Latin in a Russian line). No sentence addresses the reader, so «вы» does not arise. The year button's name is its visible sentence (R2), so its English and Russian forms are the `yearBegan` row.

### Tests

(`formatDayMonth` has no test here: phase 1's `format.test.ts` cases own it.)

- New `apps/next/src/client/overview/hero/year-line.test.ts`, on `computeOverview(board, filter).replay` with `today: journalToday(board)` (board facts: 2014 one flight on 2014-03-28 DOH→DXB; 2019 fourteen flights from 2019-01-05 IST→TBS to 2019-11-16; 2025 twelve flights from 2025-02-14 BKK→HND to 2025-12-23; 2026 eight flights from 2026-01-16 to 2026-09-24; `generatedAt` 2026-10-07T09:00:00Z, so today's year is 2026; first year 2014):
  - `yearPageOf({ period: { years: [2025] } })` is 2025; with `scope: 'flights'` too; `{ years: [2025, 2025] }` is 2025; `{ years: [2024, 2025] }`, `{ period: { years: [2025] }, airlines: ['TK'] }`, `{ from, to }` and `{}` are null.
  - 2025 EN: "2025 ran from February 14 to December 23."; RU «2025 год: с 14 февраля по 23 декабря.»
  - 2014 EN: "2014 was one flight, on March 28. The journal starts here."; RU «2014 год — один перелёт, 28 марта. С него начинается журнал.»
  - 2026 EN "2026 so far."; RU «2026 год на сегодня.» (rule: today's year wins over the dated forms). With `today: null` (a `generatedAt` that does not parse) the same 2026 replay reads "2026 ran from January 16 to September 24." (rule 1 needs a known today).
  - One day, several flights: a payload from `n10` with three counted rows moved to `2023-03-03`, others elsewhere: "2023 was 3 flights, all on March 3."; RU «2023 год — 3 перелёта, все в один день: 3 марта.»; with five rows «… — 5 перелётов, все в один день: 3 марта.»
  - `aggregate: true` (n5001's `replay`) is null; empty `replay` is null.
  - `firstOfYear` for 2019 on board is the row with id 4 (IST→TBS). Tie: two rows on one date, id 1 departing `…T18:00:00Z` and id 2 departing `…T06:00:00Z`, gives id 2; with id 2's `departureUtc` null it gives id 1. In aggregate it is null.
- `OV/hero/hero-panel.test.tsx` (phase 1's `hero(payload, filter, locale)` helper renders `<JournalPage full />`):
  - Phase 1's test 3 (board, `{ period: { years: [2025] } }`, expecting the filter line "These filters show 12 of your 69 flights.") is a year page after this item and would fail. Change its filter to `{ period: { years: [2025] }, airlines: ['TK'] }` and its text to "These filters show 4 of your 69 flights." / «В выборке 4 из 69 перелётов.» (board: TK flew four times in 2025); its "first child of the region" assertion stays.
  - New case: board, `{ period: { years: [2019] } }`: the context paragraph (`.ov3-journal-lead:not(.ov3-news-lead)`) is "2019 ran from January 5 to November 16."; RU «2019 год: с 5 января по 16 ноября.». With `{ period: { years: [2019] }, airlines: ['BA'] }` it is the filter line "These filters show 2 of your 69 flights.". Fails before this item (the year page printed "These filters show 14 of your 69 flights.").
- `OV/page/overview-page.test.tsx`: phase 1's rewritten "reads mobile controls and facts before the map while upcoming bookings remain global in a filtered scope" (filter `{ period: { years: [2025] } }`) expects the journal region to start with "These filters show 12 of your 69 flights."; change that expected lead to "2025 ran from February 14 to December 23." and keep its order checks. Phase 3's test 2 ("filters that hide every new flight add the outside sentence and Clear filters", `{ period: { years: [2025] } }`) reads the news paragraph; on a year page the year line now follows it as a second `.ov3-journal-lead`, so if that test selects the lead by the first `.ov3-journal-lead` or reads the whole region's text, narrow it to `.ov3-news-lead`.
- `OV/page/journal-ending.test.tsx` (phase 2's harness, `ownerKey="end-owner"`, `pushState` spied): board, `{ period: { years: [2019] } }`: a button named `/^2019 began on January 5: Istanbul\s→ Tbilisi\.$/` exists, has no `aria-label` attribute, and its text content matches the same pattern (`\s` because `directionText` puts a no-break space before the arrow, the phase-2 test convention); `[data-region="ending"]` is named "Start of 2019"; clicking the button calls `pushState` with a URL whose `flight` param is `4`. With `{ period: { years: [2019] }, airlines: ['BA'] }` the ending is phase 2's first entry (`/^It started on March 28, 2014: Doha\s→ Dubai\.$/`) in a section named "Start of the journal". RU, the year page: `/^2019 год начался 5 января: Стамбул\s→ Тбилиси\.$/` in a section named «Начало 2019 года». With `ownerKey="dev"` the year sentence is a `p`, not a button. These fail before this item.
- Thin years: no new test. The existing `overview-page.test.tsx` case 'keeps a chapter in the grid when only the filter drops it below its gate' already proves that `locked` reads the unfiltered `all` (it filters to BA and checks the full order); a 2014 variant would repeat it and pass before the change, which CODING_STANDARDS.md review call 1 rules out.

Playwright: PW8 in "Playwright cases (written in the final pass)" (ruling R9).

### Contract

- `DESIGN.md` (about line 621), the Overview paragraph that begins "**States.** First run retains a still globe" ("**States.**" alone matches five paragraphs; this is the page-states one after "### Travel patterns and record evidence", not the "### Chapter cards" one at about line 587 that begins "**States.** Loading is one static `Skeleton`"). Append: "A year page (one calendar year, no facet) adds the year line to the lead and names the year's first flight at the ending; a year below a chapter's gate keeps that chapter in its place with its empty state (Gate rule); the year arrows never land on a year where the facets and scope leave nothing."
- `DESIGN.md` (about line 589), paragraph "**Gate rule.**" (one match). Append: "A year chosen with the arrows is a filter like any other."
- `GLOSSARY.md`, under "## Overview vocabulary", directly after phase 3's "### New by air" entry (phase 1's Journal page, Entries and Lead entries follow "### Ghost layer", and phase 3's Seen record and New by air follow Lead; putting Year page after Ghost layer would split them), a new entry:

  > ### Year page
  >
  > Overview with exactly one calendar year as its period and no facet. It lasts for the visit; the next visit opens on All time. Its lead says when the year ran, or that it is still running, and its ending names the year's first flight.
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, new bullet directly after phase 2's "**`JournalEnding`**" bullet (which phase 2 adds after "**Chapter code wait**"):

  > - **Year line, year ending** ([year-line.ts](../../apps/next/src/client/overview/hero/year-line.ts)) — only on a year page (one year, no facet): with a facet the filter line and the journal's first entry stay, so a year never claims to describe a subset. Dates come from the shown scope's `replay`; the first flight on a shared day follows `compareEntries` (date, departure with missing last, id) because `replay` breaks ties by id. Today's year is that of `journalToday(payload)`, the clock the entries use. The year ending reuses the first entry's `EntryLine` with its own template and a day-and-month date, so its button is named by its sentence. Aggregate journals get neither: their replay has months, not days.

### Acceptance

- Brief copy rows "Year line, complete year", "first year adds", "one flight", "current year", "Ending on a year page" render in EN and RU (tests above).
- The year line and the ending use only the shown pair, so they never describe a year the figures do not show (O1 rule; the lead and ending read `useOverview()` only).
- A thin year keeps every chapter in place (the existing 'keeps a chapter in the grid when only the filter drops it below its gate'; P8.5 changes nothing in `locked`).
- Nothing truncates at 320px or 200% text: the year line wraps like the filter line; the ending wraps like phase 2's (check by hand at 320 × 640 and 200% text, EN and RU).

### Edge states

- No flights: first run, no lead, no ending (phase 2).
- One flight: no arrows; if the panel picks that year, the lead reads "2020 was one flight, on {date}. The journal starts here." (or "so far" in the current year), and the ending keeps phase 2's "One entry so far." (`entry.kind === 'one'`, Change 4).
- About 5000 flights: `firstOfYear` filters `payload.rows` once per scope (a few milliseconds), memoised.
- Aggregate: no year line; the ending stays phase 2's aggregate text.
- Zero-result filter: no lead (phase 1 shows the zero line), the ending stays phase 2's; the arrows cannot cause it.
- Ground scope: no journal page and no year line; the ending is the Passport door alone (phase 2).
- All scope, a year with only ground trips: no year line; the ending is phase 2's.
- Dark theme, reduced motion: text only, no motion.
- Russian: forms above; the year never takes a thousands space.
- 320px, 200% text: wraps, never truncated.

### Size and risk

M. Medium: it sits inside two components that phases 1 and 2 write (`JournalPage`, `JournalEnding` / `EntryLine`, named in `interfaces.md`), and it changes two phase-1 test expectations that assumed a lone year shows the filter line. The strings and pure functions are fixed here so the integration is two call sites.

## P8.6 Measuring the step

### Status

- O1 repairs `scripts/performance-audit.mjs`: an Overview-only switch, readiness without `.ov3-hero-flight`, trusted-click passes with Event Timing, `[data-pending]` as "figures caught up". The old year samples drive `.ov3-years button`, which no longer exists, and O1 replaces them with filter, scope and hide samples.
- The synthetic account the script signs up has flights on `(2020 + i % 7)-06-…`: years 2020–2026, so the arrows show.

### Data

The script's own `sample(name, action, done, feedback)` and O1's trusted pass. The expected count of a year is the script's existing formula `Math.floor(count / 7) + (count % 7 > year - 2020 ? 1 : 0)`.

### Change

`scripts/performance-audit.mjs`, after O1's Overview samples:

1. `overview:year-step`, five runs: from All time, a trusted click on `.ov-filter-previous`; feedback: `.ov-filter-period`'s `textContent` starts with "Period: 2026" (the button has no `aria-label` after P8.3; its content starts with the visually hidden "Period: " and the label); done: `.ov3-layout-status` reads "2026: N flights" with N from the formula (P8.4; independent of the figures markup, whose readiness selector O1 sets to `.ov3-hero-lead dd` and phase 1 changes to `[data-record="flights"] dd`) and no `.ov-filter-bar[data-pending]`. Between runs return to All time with a trusted click on `.ov-filter-next` and wait for "Showing T flights" with `T = count.toLocaleString('en-US')` (the seeded account has flights only, so S6 prints no ground part; "Showing 5,000 flights" at 5000) and no `[data-pending]`.
2. `overview:year-burst`, five runs: three trusted clicks on `.ov-filter-previous` within 100 ms; feedback: `textContent` starts with "Period: 2024"; done: the status reads "2024: N flights" and no `[data-pending]`. Record the long tasks between the first click and 150 ms after the last, and after it separately.
3. Write both into the existing output file `.scratch/performance-audit/<phase>-<count>.json` (ruling R3: the repository already commits these dumps, for example `.scratch/performance-audit/after-5000.json`, so committing the new runs follows precedent).

### Copy

None.

### Tests

The script is the test. The implementer writes the two samples and checks the script parses (`node --check scripts/performance-audit.mjs`); the runs need a production build and a browser, which phase implementers cannot do (ruling R9), so they are PW9 in "Playwright cases (written in the final pass)". The year samples exist only after P8.3, so there is no "before" for them: the comparison for the step is the target below, and the "before" of the other Overview samples is O1's.

### Contract

`docs/adr/0010-shared-packages-and-tooling-code-decisions.md`, the `performance-audit` entry (O1 appends to it): add "Overview year samples press the arrows with trusted clicks; a burst is three presses within 100 ms."

### Acceptance

- At 500 flights, median of five: the step's Event Timing processing is under 50 ms, and no long task over 50 ms runs between the first press and the commit 150 ms after the last (the brief's "blocks the main thread for under 50 ms at 500 flights").
- The burst shows one recompute: the long tasks after the commit look like one `overview:year-step`'s, not three.
- The recompute after the commit is recorded for 500 and 5000 flights in the PR, with no target: brief risk 8 accepts it.

### Edge states

Not visible; the script runs English, 1280 × 800, unthrottled (O1's note).

### Size and risk

S. Low; depends on O1's harness repair landing first.

## Shared files

| File | Also edited by | Order that avoids rework |
| --- | --- | --- |
| `apps/next/src/client/overview/store/overview-context.tsx` | O1 (split, `useDeferredValue`, memo); phase 3 makes no code change (its `seen` rides inertly in `prefs` state and `savePrefs` never sends it) | O1, then P8.1. P8.1 edits only the lifetime effect's `schedule` and adds `savedKey`. |
| `apps/next/src/client/overview/store/overview-context.test.tsx` | O1 (`Capture` merges `useOverviewLayout`, three new tests, the bus-snapshot test), phase 3 (a `prefs` parameter on `mount` and one `not.toHaveProperty('seen')` assertion in the default-saver test) | O1, then phase 3, then P8.1. P8.1 extends the default-saver test after phase 3's assertion and keeps it and O1's bus-snapshot test. |
| `apps/next/src/client/overview/filters/filter-bar.tsx`, `filter-bar.test.tsx`, `filters.css` | wave 1 (S1, S5, S10, D9: done), O1 step 2 (`useOverviewFilter`, `data-pending`, `useAppliedFacets(filter)`) | After O1. Keep O1's split: the arrows read the applied filter. |
| `apps/next/src/client/overview/filters/filter-panel.tsx` | wave 1 (done), O1 step 2 | Not edited here. |
| `packages/shared/src/overview/filter.ts`, `filter.test.ts` | none open | Any time. |
| `packages/shared/src/overview/next.ts` | phase 1 (`compareEntries`, `journalToday`, `WINDOW_DAYS`, `daysAgo`) | Read only (phase 1 adds `compareEntries` here and `formatDayMonth` in `format.ts`); phase 8 imports `compareEntries` and `journalToday` and adds nothing. |
| `packages/shared/src/overview/years.ts`, `years.test.ts` (new) | none | Phase 8 creates them. |
| `apps/next/src/client/overview/copy.ts` | wave 2 (now), phases 1 (after `tomorrow`), 2 (after `showAllTravel`) | After them; P8 adds keys only: the six step names after `periodClearName`, the seven year-page keys after phase 2's `endBlank`. Phases 3 and 5 do not edit it. |
| `apps/next/src/client/overview/page/overview-page.tsx`, `overview-page.test.tsx` | wave 2 S6 (now), O1 steps 1, 3, 4, phases 1, 2, 3, 5 | Last of these; P8.4 adds `yearResultLine` beside `resultLine` and one branch in the S6 block; P8.5 changes one expected lead in phase 1's rewritten mobile-order test. Phase 6 copies the result. |
| `OV/hero/journal-page.tsx` (`JournalPage`), `OV/hero/hero-panel.test.tsx` | phases 1 (creates them), 3 (`NewsLead` before the context paragraph) | After phase 3. P8.5 replaces `filterLine(…)` with the context choice in the same `p` and edits phase 1's lead test 3. |
| `OV/page/journal-ending.tsx` (`JournalEnding`, `EntryLine`), `journal-ending.test.tsx` | phase 2 (creates them) | After phase 2. P8.5 reads `filter` and `scope`, passes the year template, the `formatDayMonth` date and `S.yearEndingLabel` on a year page; `firstEntry` and `ending.ts` are not touched. |
| `OV/hero/year-line.ts`, `year-line.test.ts` (new) | none | Phase 8 creates them. |
| `apps/next/src/lib/format.ts`, `format.test.ts` | phase 1 (`formatDayMonth`, `formatWeekdayDate`) | Read only (phase 1 adds `formatDayMonth` here and `compareEntries` in `next.ts`); phase 8 imports `formatDayMonth` and adds no test to `format.test.ts`. |
| `apps/next/src/client/airport-models/overview-restoration.ts` | O1 (guard) | Not edited here; P8 relies on O1's guard. |
| `apps/next/tests/airport-models.test.ts`, new `apps/next/tests/overview-years.test.ts` | none open | Final pass only (PW1 to PW8), after every item of this phase. |
| `scripts/performance-audit.mjs` | O1 (repair), phase 1 (readiness selector `[data-record="flights"] dd`, scope check `[data-region="figures"] [data-scope]`) | O1, then phase 1, then P8.6 (adds `overview:year-step` and `overview:year-burst`, reading `.ov3-layout-status`). |
| `DESIGN.md` (today about lines 536, 538, 550, 589, 619, 621) | wave-2 docs pass (538: S1, S5, S10 sentences; 536: D9 "Period is always listed"), phases 1 to 5 | After them (interfaces.md order: contract pass, 1, 2, 3, 4, 5, 8); edit by quoted sentence, not by line. |
| `docs/adr/0013-overview-journal-and-maps-client-decisions.md` | O1 (after "**Overview prefs saver**", "**`OverviewPage` gates**", status region), wave-2 docs pass (FilterBar bullets), S6 bullet, phases 1 to 5 | After them, before phase 6; append by neighbour. |
| `docs/adr/0010-shared-packages-and-tooling-code-decisions.md` | O1 (`performance-audit` entry) | After O1. |
| `GLOSSARY.md` | phases 1 (Journal page, Entries, Lead after Ghost layer), 3 (Seen record, New by air after Lead), 5 (Sentence headline, Narrator) | After them; Year page goes directly after phase 3's "### New by air". |

## Decisions taken

1. **The brief says the context test assumes saved years; it does not.** `overview-context.test.tsx` contains no `years`; its only saved period is the range in `'default saver uses the existing API transport…'`, which is still dropped. Nothing in it fails; P8.1 adds three tests there. The airport-return restoration that does assume a saved year is the Playwright `airport-models.test.ts` loop, which seeds `period: { years: [2024] }` through the prefs PUT; it is changed to pick the year with the arrows (PW1). Its seed is kept as it is: after P8.1 it stands for a legacy stored year, so the same journey also proves the page ignores one on read.
2. **Visit-only is enforced in one place, `persistentOverviewFilter`**, on save and on read. The server PUT keeps admitting a period (old clients, old rows) and the page ignores it. Default: no server change, no migration.
3. **A period-only change sends no PUT.** The brief is silent. Without it every step would send an unchanged save and make Open in Journal wait for it (`flushPrefs`).
4. **Arrows show when the whole journal has two years** (flights or completed ground trips, any scope, no facet), not when the current facets do. Adding a facet must not make the controls appear and disappear. Under facets with one or no year the arrows stay and step toward All time.
5. **"Empty years" means empty under the current facets and scope**, because brief section 5 says the arrows cannot produce a zero-result page. Computing that costs one pass over the rows per facet change (P8.2), which the brief's "never on a filter change" does not forbid: that sentence is about the journal page's news and firsts (4.3).
6. **The sequence is the years ascending, then All time.** ‹ from All time goes to the latest year (brief name "Latest year"), › from the latest year returns to All time ("Back to all time"); ‹ on the first year and › on All time are disabled (`aria-disabled`, focus kept) with drafted names "Previous year" / "Next year". Home is the first year, End is All time.
7. **A multi-year selection or a range steps from its edges**: ‹ to the year before its earliest year, › to the year after its latest. The brief only defines single years.
8. **The draft lives in FilterBar state, not in the store** (brief 7.1: no state in the page context). A pending step commits when the panel opens or the bar unmounts, and is dropped by Clear, Clear all, or a period changed elsewhere before it lands.
9. **The tint follows the label at once; the second-row note follows the page.** The tint is part of the button. "Filtered by period · Clear" (wave-1 S1) appears with the committed period, so stepping from All time inserts that row 150 ms later and moves the page below by one row. Stepping between years moves nothing. Reserving the row's height at rest would add a blank row to every page.
10. **"Blocks the main thread for under 50 ms at 500 flights" is read as the step and the 150 ms that follow.** Brief risk 8 says the debounce and the scope cache "do not remove a 740 ms compute" at 5000 rows, so the brief does not expect the recompute itself under 50 ms. It is recorded, without a target.
11. **The announcement uses "{year}: {count}" only for a change of period alone to one year.** S6's "Showing 69 flights" stays for All time and every other change, so no S6 test changes. Panel picks of one year use the same form, because the page cannot tell who changed the period without new shared state.
12. **The label slot is hidden text, not `Button`'s `morphText` / `textAlternatives`.** Those route the label through `FeedbackText` and `torph`, which animate a text change; a year step has no motion (brief 4.5). The hidden copies reuse the house class `.ui-button-hidden` that `Button` itself uses for those alternatives (verification: the draft added an equivalent `.ov-filter-period-slot`).
13. **The label no longer truncates.** The old ellipsis on `.ov-filter-period > span` is removed; it would have cut «Всё время» at 320px beside two arrows and Filter.
14. **"Filter is a fixed 104px button" means a 104px minimum.** At 200% text "Фильтр" with its icon is wider than 104px; a fixed width would cut it. At 320px the group and Filter wrap onto two lines rather than cut either.
15. **Desktop keeps Filter beside the period group.** The brief's 1024 and 1440 diagrams show Filter at the far right, but phase 8's scope names only "the phone row"; moving Filter is left out.
16. **English dates follow the app's `en` order ("January 11"), not the brief's ("11 January").** `formatDateOnly` and the wave-1 copy ("last flight Sep 24, 2026") print US order; one page must not use two.
17. **The year line and the year ending appear only on a year page (one year, no facet).** With a facet the lead keeps phase 1's filter line and the ending phase 2's first entry. The brief is silent. Otherwise "2025 began on …" would name the first BA flight of the year as the year's beginning.
18. **On a year page with no year line (aggregate, or only ground trips in All scope) the context slot is empty**, not the filter line: the filter line compares the year with the whole journal ("9 of your 27"), a delta in disguise.
19. **Aggregate journals get no year line and keep the all-time ending.** Their `replay` dates are months, Russian month names after «с … по …» need cases that `Intl` does not give, and the brief already has aggregate text only for the first entry.
20. **The current year reads "so far" even when it has one flight**, and even when it is also the journal's first year ("2026 so far. The journal starts here.").
21. **Several flights on one day get a drafted line** ("2023 was 3 flights, all on March 3.") rather than "ran from March 3 to March 3".
22. **The year ending's first flight uses the entries order** (phase 1's `compareEntries`), not `replay`'s id order, so it agrees with phase 1's rows and phase 2's first entry.
23. **Back from the Journal (or any page other than an airport) opens on All time**, like a date range today (DESIGN.md line 620): only the airport snapshot carries a visit's filter.
24. **A held key steps once** (added in verification). The draft stepped on every keydown, so holding ← flipped years at the key-repeat rate: the "held-key flipping" brief 6.2 cuts, and a keyboard action repeated many times (ruling R6). `onYearKey` ignores `event.repeat` and also prevents a repeated Enter or Space on a focused arrow, which browsers otherwise turn into one click per repeat.
25. **The period button and the arrows change colour without a fade** (added in verification). `.ui-button` fades `background-color` and `color` over 150 ms, so the tint appearing at the first step from All time and the disabled colour at either end were a colour animation on a repeated keyboard action (ruling R6: only transform and opacity animate). Those three buttons keep only the transform transition; the cost is that their hover colour also switches at once. A keyboard press of an arrow does not scale it.
26. **The period button is named by its content, not `aria-label`** (ruling R2). A visually hidden "Period: " precedes the label, so the name is unchanged for years and All time and every existing test holds; a range's long dates move to `aria-describedby`, because "Period: Mar 1, 2024 – Jun 30, 2024" did not contain the visible "03/01–06/30/24".
27. **The year ending's button is named by its sentence alone** (ruling R2; settled in `interfaces.md` as option (a), "visible sentence alone"). The draft's `S.yearBeganName` ("Open the first flight of 2019: …") did not contain the visible sentence; it is dropped. The button is phase 2's `EntryLine`, which adds no `aria-label` and no visually hidden action text: the button role says it acts.
28. **No thin-year page test** (verification). The existing 'keeps a chapter in the grid when only the filter drops it below its gate' already proves the chapter order reads the unfiltered `all`; a 2014 copy passes before and after and repeats it (CODING_STANDARDS.md review call 1).
29. **A step back to the applied period sends nothing** (verification): `commit` compares the target with the applied period, so ‹ then › inside 150 ms makes no `setPeriod` call and no new filter object.
30. **The phone row breaks on the group's natural width** (verification): `flex: 1 1 auto; min-inline-size: 0` on `.ov-filter-year`. The draft's `min(100%, max-content)` is invalid CSS and would have been dropped, leaving the label to wrap instead of Filter.
31. **The year ending replaces only phase 2's `'flight'` entry** (settlement pass). When the whole journal has one counted flight (`'one'`), "One entry so far." stays on its year page as on every page: phase 2 shows no button there because the same flight is the entry at the top of the page. Aggregate (`'month'`), Ground and `null` stay phase 2's as well.
32. **`year-steps.ts` decides All time with `isEmptyFilter({ period })`** (settlement pass), not wave 1's `isPeriodActive`, which lives in a `'use client'` hook module that imports the store; the truth condition is the same (no period, or `{ years: [] }`), and the file stays pure.
33. **Phase 1's two lone-year lead tests change** (settlement pass). After this phase `{ period: { years: [2025] } }` is a year page, so its lead is the year line, not the filter line; phase 1's hero-panel test 3 moves to a year with a facet and its mobile-order test expects the year line (P8.5 Tests).

## Not in this phase

- A year strip, year chips or a slider in place of the period button; holding a key to flip years; precomputing year pages in idle time (brief 6.2).
- Any comparison with the previous year ("fewer flights than 2024"), deltas or "vs {year}" text (brief 6.2; `figures.deltas` is still computed and stays unused).
- Arrows in the phone sheet's filter row (`mobile/section-sheet.tsx`) or inside chapter spreads (phase 7, not built).
- The thin-year tile behaviour of the shelf (phase 7): before phase 7 the desktop cards and phone tiles keep today's empty states.
- New narrator lines for years (brief 4.4: the bank already varies by filter).
- Moving Filter to the right edge on desktop (Decision 15).
- Changing the Period panel (All time, years, "Earlier years", Custom range): it stays as wave 1 built it.
- Any server, payload, prefs-schema or D1 change; the server PUT still admits a period.
- The news, marks and arc (phases 3 and 4): a year page shows the news sentence as phase 3 decides.
- Moving `computeOverview` off the render to shorten the recompute at 5000 rows (O1 "Edge states": a follow-up, not part of O1 or this phase).

## Playwright cases (written in the final pass)

Phase implementers write none of these (ruling R9). They run against the compiled preview (`pnpm next:build`, then the navigation suite), after O1 and every item of this phase. Accounts are created as `apps/next/tests/airport-models.test.ts` does (`fixtureHeaders`, `claimUsername` from `./helpers`, `POST /api/flights/bulk`). Russian is switched the way `navigation.test.ts` does it (Settings, the radio "Русский").

**Fixture Y** (new file `apps/next/tests/overview-years.test.ts`): four flights, `2021-05-01` IST→TBS TK, `2023-04-01` TBS→JFK BA, `2024-03-01` IST→JFK TK, `2024-06-01` JFK→IST BA. Counted years 2021, 2023, 2024; 2022 is empty.

- **PW1, airport return keeps the visit's period** (`airport-models.test.ts`, the loop `airport history, comparison and source-entry return survive reload at ${width}px`, 1440 × 900 and 390 × 844; it must change once P8.3 lands). Keep `account()` and its stored filter `{ period: { years: [2024] }, airlines: ['TK'], months: [3] }` unchanged: after P8.1 it is a legacy stored year. Steps: after `await page.goto('/overview')`, expect the button named "Period: All time" (the stored year is ignored) and `[data-filter-chip="airlines"]` visible; click the button named "Latest year: 2024" (journal years 2023 and 2024; under TK and March only 2024); expect "Period: 2024"; wait for `.ov3-layout-status` to have text "2024: 7 flights" (five IST→JFK, EXACT1, EXACT2), which proves the commit landed (`[data-pending]` absent proves nothing before the commit). Then continue as today. After the first `page.goBack()` to `/overview$`, expect "Period: 2024". At the end, after `page.goto('/journal')` and `page.goto('/overview')`, expect "Period: All time" and `[data-filter-chip="airlines"]` visible.
- **PW2, a year lasts for the visit and facets stay saved** (fixture Y, 1440 × 900). On `/overview` click "Latest year: 2024", wait for status "2024: 2 flights". Open Filter, add the airline Turkish Airlines through the panel, wait for `page.waitForRequest` of `PUT /api/me/overview/prefs`: its `postDataJSON().filter` has `airlines: ['TK']` and no `period` key. Record that no PUT was sent between the arrow click and the airline (collect `request` events). `page.reload()`: "Period: All time" and the airline chip. `page.goto('/overview?year=2023')`: "Period: 2023" (under TK this is the zero card; the label is what is checked).
- **PW3, arrows step years without moving anything** (fixture Y, 1440 × 900). Record the bounding boxes of `.ov-filter-previous`, `.ov-filter-period`, `.ov-filter-next`, `.ov-filter-add` and the first `[data-section]`. In one `page.evaluate`, click ‹ and await one `requestAnimationFrame`: the period button's text starts with "Period: 2024" and all five boxes equal the recorded ones. After the status reads "2024: 2 flights", the four filter-control boxes still equal the recorded ones (the period-only row then moves the sections by one row: Decision 9). Then ‹ → "Period: 2023", ‹ → "Period: 2021" (2022 skipped); ‹ is now named "Previous year" with `aria-disabled="true"` and keeps focus when clicked from the keyboard.
- **PW4, keys act only inside the group, once per press, without a fade** (fixture Y, 1440 × 900). Focus the period button. ArrowLeft → "Period: 2024"; Home → "Period: 2021"; End → "Period: All time"; after each, `document.activeElement` is the period button. Focus Filter, press ArrowLeft: the label stays "All time". Focus the period button, `page.keyboard.down('ArrowLeft')` four times (the later three are repeats), then `up`: "Period: 2024". `getComputedStyle` of `.ov-filter-period` and `.ov-filter-previous`: `transitionProperty` is `transform`.
- **PW5, phone row** (fixture Y). At 390 × 844, EN: the tops of `.ov-filter-year` and `.ov-filter-add` are equal and `.ov-filter-add` is 104px wide. At 320 × 640, EN and RU: `document.scrollingElement.scrollWidth <= innerWidth`; for every button in `.ov-filter-controls`, `scrollWidth <= clientWidth`; if `.ov-filter-add` wrapped, its top is below `.ov-filter-year`'s bottom. Step through All time, 2024, 2023, 2021 at 320px and check that the bounding box of `.ov-filter-year` does not change.
- **PW6, Fullscreen keeps the arrows** (fixture Y, 1440 × 900). Click "Fullscreen"; inside the globe card the group "Period" exists; ‹ steps to "Period: 2024" there; a disabled arrow (step to 2021) has the floating background (`getComputedStyle(…).backgroundColor` equals that of `.ov-filter-add` in the card).
- **PW7, one announcement per burst** (fixture Y, 1440 × 900). Install a `MutationObserver` on `.ov3-layout-status` that records each non-empty `textContent`. Click ‹ three times within 100 ms (from All time: 2024, 2023, 2021). Wait for the status "2021: 1 flight". The observer recorded exactly one non-empty text.
- **PW8, a year page reads its year** (fixture Y, 1440 × 900). Step to 2023 (one flight): the journal page's context paragraph `.ov3-journal-lead:not(.ov3-news-lead)` reads "2023 was one flight, on April 1." (phase 3's news paragraph shares the `.ov3-journal-lead` class); the region `[data-region="ending"]` is named "Start of 2023" and holds a button whose name starts with "2023 began on April 1:" and names the route (no `aria-label` attribute); pressing that button opens the flight sheet (`role="dialog"`), and closing it returns focus to the button. Step to 2021 (the first year): the lead ends with "The journal starts here." In RU at 2023: «2023 год — один перелёт, 1 апреля.»
- **PW9, measuring the step** (P8.6; not a Playwright file but needs the same build). With `KUUKI_PERF_OVERVIEW_ONLY=1` on the compiled preview: `node scripts/performance-audit.mjs after 500`, then `after 5000`. Report the medians of `overview:year-step` and `overview:year-burst` against P8.6's Acceptance; the JSON lands in `.scratch/performance-audit/` (committed by precedent, ruling R3).

## Verification

Date: 2026-12-02. Claims tested against the working tree, `specs/optimize.md`, the brief, the other phase specs and the board, n10, n1 and n5001 fixtures: 96.

Corrections (claim → what the code says → what the spec now says):

- `resultLine(scope, filter, grounded, locale)` → it is `resultLine(scope, filter, locale)`, module-private, reading ground from `groundJourneys` → `yearResultLine(scope, filter, locale)` with the same branches; Data no longer reads `payload.ground.length`.
- "S6 announcements being written now" → built → Depends on says built.
- P8.4 test 3 pressed "Remove last filter" on `{ 2019, BA }` (2 flights) → that button exists only on the zero card (`page-states.tsx`) → the test uses `{ 2019, EK }`, a zero result.
- "The same test the zero state uses" → `isZeroScope` also counts planned ground journeys through `globe.ground` → stated as stricter.
- Phone CSS `min-inline-size: min(100%, max-content)` → invalid (intrinsic keywords are not allowed in `min()`) → `flex: 1 1 auto; min-inline-size: 0`.
- New `.ov-filter-period-slot` → `ui.css` already has `.ui-button .ui-button-hidden` for exactly this → reused.
- Fullscreen disabled arrow "uses `.ui-button[aria-disabled]`" → it ties `(0,2,0)` with the `.globe-card :is(…)` rule, so the result depended on stylesheet order → one explicit `(0,4,0)` rule.
- "A step has no motion" → `.ui-button` fades background and colour over 150 ms, so the tint and disabled colour faded on key steps → those three buttons transition `transform` only, and a keyboard press of an arrow does not scale.
- Keyboard handler stepped on key repeats → brief 6.2 cuts held-key flipping → repeats ignored, repeated Enter and Space prevented.
- P8.6 feedback read `aria-label` "Period: 2026" → after R2 the button has no `aria-label`; readiness read O1's `.ov3-hero-lead dd`, which phase 1 replaces → feedback reads `textContent`, readiness reads the status line.
- P8.6 "run `before 500` before P8.3" → the year samples cannot exist before the arrows → no "before" for them; runs move to PW9.
- PW1 waited on `[data-pending]` count 0 → true before the commit too → waits for the status text "2024: 7 flights".
- Phase 1 and 2 names were left vague → `filterLine`, `places`, `.ov3-journal-lead` (phase 1), `JournalEnding`, `firstEntry`, `S.endFirst`, `S.endLabel` (phase 2). (Superseded by the settlement pass below: phase 1 exports `compareEntries`, `journalToday`, `formatDayMonth`, `directionText`; phase 2's `entryDay` is gone and `EntryLine` takes `date`; phase 8 defines neither `byEntryOrder` nor `formatDayMonth`.)
- ADR S6 bullet quoted as "One status region …" → its heading is "**`OverviewPage` status region**" → quoted by heading.
- P8.5 thin-year test "is the owning-boundary check" → an existing test already proves it and the new one could not fail → dropped.
- DESIGN.md line hints are one lower in today's file (536, 538, 544, 550, 589, 619, 621); every quoted sentence was found verbatim, so edits stay by sentence.

Rulings applied: R1 (dates already month-first; phase 1's `formatDayMonth` on the plain locale, no `en-GB`); R2 (period button named by its content, range dates in its description, `S.yearBeganName` dropped); R3 (perf dumps follow the committed `.scratch/performance-audit/` precedent); R4 (route through `places` and `noBreak`, `→` for one flight; no no-break space pasted); R5 (all keys in `copy.ts` `S`, as DESIGN.md's "inline `{en, ru}` pairs" sentence allows); R6 (no fade, no keyboard scale, no repeat); R7 (draft in FilterBar state; no D1 change); R8 (nothing depends on phase 7); R9 (all browser cases in the section above, items refer to it).

Decisions changed or added: 1 (seed kept as a legacy year), 12 (house class), 24 to 30. RU `yearOneDay` rewritten («все в один день: 3 марта»).

Open (settled): the year-ending button's name is option (a), the visible sentence alone, with no hidden action text and no `aria-label`, as phase 2's first entry (`interfaces.md`, "Edits per phase", phase-8.md item 8; P8.5 Change 4, Decision 27).

### Settlement pass (2026-12-02, against `redesign/interfaces.md`)

Applied (`interfaces.md`, "Edits per phase", phase-8.md items 1 to 8):

1. Depends on 4: names `JournalPage` and its lead slot, `places`, `directionText`, `filterLine` (`OV/hero/entries.ts`), `compareEntries`, `journalToday` (`packages/shared/src/overview/next.ts`) and `formatDayMonth` (`apps/next/src/lib/format.ts`), all phase 1; "Build notes" says to stop and report when one is missing, with one allowed fix (adding `EntryLine`'s `date` prop).
2. P8.5 Status: `JournalEnding` with the private `EntryLine({ template, row, date })`, `firstEntry` in `ending.ts`; no `entryDay`; the first entry's date is `formatDateOnly(locale, row.date, 'long')` and its button has no `aria-label` and no hidden text; phase 1 adds `formatDayMonth`.
3. P8.5 Data: `yearLine`'s `today: number | null`; rule 1 is `today !== null && year === new Date(today).getUTCFullYear()`; `firstOfYear` sorts with `compareEntries`; the `formatDayMonth` export bullet is deleted; the inputs name `journalToday(payload)` and the `firstYear` derivation.
4. P8.5 Change: items 1 and 3 deleted, the rest renumbered 1 to 5. Item 3 (was 5) is the context paragraph `yearPage !== null ? yearLine({ …, today: journalToday(payload) }) : filterLine(scope, all, locale)`, only when `full`, after phase 3's `NewsLead`. Item 4 (was 6) renders `<EntryLine template={fill(t(S.yearBegan, locale), { year: String(year) })} row={yearRow} date={formatDayMonth(locale, yearRow.date)} />` with no hidden text and no `aria-label`, and names the section `S.yearEndingLabel`.
5. P8.5 Tests: the `format.test.ts` bullet is deleted; the `firstOfYear` tie case stays.
6. Shared files: `format.ts` and `next.ts` rows are read only; GLOSSARY Year page goes directly after phase 3's "### New by air" (Contract and Shared files).
7. Interfaces: this spec defines neither `formatDayMonth` nor `byEntryOrder`; `yearLine` takes `today: number | null` (list below).
8. The year-ending name is settled as option (a), the visible sentence alone; "Open" is closed and Decision 27 rewritten.

Also added: the "Build notes" block at the top (prerequisites by canonical name, items that need O1, unit test commands, "Playwright cases are written in the final pass"); Depends on 5 and 6 brought to `interfaces.md` (phase 3's `seen` is never sent by `savePrefs` and the PUT keeps the stored one; P8.4's branch sits beside phase 3's `leadKey` announcement).

Re-tested (claim → what the code says → what changed), the ten costliest first:

1. "Skipping a change whose saved form equals the last scheduled one never drops a real save" → `savePrefs` sends only `version`, `filter` (through `persistentOverviewFilter`), `layout` and `replayPaused`; `version` and `publicSections` in the body come from `runtime.incoming`, not from `prefs`; `OverviewPrefs` has no other field the page changes; `schedule` is defined in the lifetime effect, which is declared before the effect that calls it; every existing saver test changes a different key, and the skip compares with the last scheduled key, not the initial one → holds, no change.
2. "`persistentOverviewFilter` keeps calendar years today; two callers; the airport snapshot never strips" → `filter.ts` returns `filter` unless the period has `from`; callers are `savePrefs` and `app/(member)/overview/page.tsx`; `return-session.ts` stores the full filter, and `captureAirportReturn(owner, filter, ui)`, `markAirportVisit(owner, token)`, `clearAirportReturns()` match P8.1's unit test → holds. Found: phase 3 edits the same default-saver test (`calls[0][1]` has no `seen`) → P8.1 now keeps that assertion.
3. "Phase 1's lead shows the filter line on a lone year" (phase 1's hero-panel test 3 and its rewritten mobile-order test in `overview-page.test.tsx`, both on `{ period: { years: [2025] } }`) → after P8.5 that filter is a year page and its lead is "2025 ran from February 14 to December 23." → both would fail; P8.5 Tests now change them (TK 2025 = 4 flights for the filter-line case) and Decision 33 records it. Phase 3's test 2 on the same filter gets a selector note.
4. "`fill(t(S.yearBegan), { year })` hands `EntryLine` a template it can finish" → `fill` prints an unknown key as `{key}`, so `{date}` and `{route}` survive for `EntryLine`'s own `fill` and split → holds; stated in Change 4.
5. Board facts, recomputed from `board.json`: counted years 2014, 2017, 2018, 2019, 2021 to 2026; LH 2017, 2022, 2023, 2024; BA twice in 2019 and twice in 2025; EK only 2014; 2019 fourteen flights, first id 4 IST→TBS on 2019-01-05, last 2019-11-16; 2023 and 2024 nine each; 2025 twelve from 2025-02-14 to 2025-12-23; 2026 eight from 2026-01-16 to 2026-09-24; TK four in 2025; `generatedAt` 2026-10-07T09:00:00Z; no ground journeys; IST and TBS cities Istanbul and Tbilisi with Russian aliases → every number in P8.2 to P8.5 holds; the new ones are added.
6. "No existing S6 case ends on one year with only the period changed" → walked every `Remove last filter`, `Clear period` and radio press in `overview-page.test.tsx`: each either changes a facet or the scope, or ends on All time → holds; Decision 11 stands.
7. "`year-steps.ts` is pure" while importing `isPeriodActive` → that export lives in the `'use client'` module `use-applied-facets.tsx`, which imports the store, the API client and the airline catalogue → replaced by `isEmptyFilter({ period })` from `@kuuki/shared/overview/filter`, the same truth table (Decision 32).
8. Button and CSS → `disabled` gives `aria-disabled`, a prevented click and kept focus; children sit in one `<span>`; `aria-describedby` is merged; `.ui-button .ui-button-hidden { visibility: hidden }` exists; `.ui-button` transitions transform (`--dur-press` 120 ms), background and colour (`--dur-fast` 150 ms); the quoted specificities hold ((0,2,1) over (0,1,1); (0,3,0) over `.ui-button` and its reduced-motion rule; (0,5,0) over `.ui-button:active:where(…)` (0,2,0); (0,4,0) over the Fullscreen (0,2,0) tie). Found: `.ui-button[aria-haspopup]` never scales, so the period button had no press scale to keep (wording fixed); the new base `.ov-filter-year { flex: none }` has the same specificity as its phone override and must come before the `@media (max-width: 700px)` block (placement stated).
9. DESIGN.md anchors → every quoted sentence is found once (today about lines 532, 536, 538, 544, 550, 619), "**Gate rule.**" once (589), but "**States.**" five times (76, 587, 621, 672, 690) → the Contract now quotes "**States.** First run retains a still globe". ADR 0013 bullets "**Overview prefs saver**", "**`FilterBar`**", "**`OverviewPage` status region**", "**Chapter code wait**" and GLOSSARY "### Ghost layer" exist; phase 3's spec adds "### New by air", the new anchor.
10. P8.3 test 9's "checkbox '2026'" → a year option's name starts with the year (`filter-panel.test.tsx` queries `/^2020/`) → the query is now `{ name: /^2026/ }`.

Five more: `scope.replay` keeps flights under Ground scope (`computeOverview` never applies the travel scope to rows) → Status corrected, no behaviour change. The perf seed has flights only, so the All-time wait needs `count.toLocaleString('en-US')` → stated in P8.6. `next.ts` imports `rowCountries` from `./filter` → the cycle note stands; `years.ts` imports from both. O1 names used (`useOverviewFilter`, the shown `filter`, stable `actions` and `isCurrent`, `data-pending`, `useAppliedFacets(filter)`, `Capture`) match `specs/optimize.md` → holds. No U+00A0 or U+202F is pasted in this file (grep: 0).

Defines for other phases (the interface list; phase 6 copies `yearResultLine`):

- `periodYears(payload: Pick<OverviewPayload, 'rows' | 'ground' | 'refs'>, filter): number[]` in `packages/shared/src/overview/years.ts`.
- `type YearTarget = number | 'all'`, `yearTargets(years, period)`, `stepName(direction, current, target, locale)` in `OV/filters/year-steps.ts`; `usePeriodSteps(applied)` in `OV/filters/use-period-steps.ts` (FilterBar-local state only).
- `yearPageOf(filter)`, `yearLine({ year, replay, flights, today: number | null, firstYear, aggregate, locale })`, `firstOfYear(replay, rows)` in `OV/hero/year-line.ts`.
- Module-private: `yearResultLine(scope, filter, locale)` in `OV/page/overview-page.tsx`; `savedKey(prefs)` in `OV/store/overview-context.tsx`.
- Copy keys in `OV/copy.ts` `S`: `yearLatest`, `yearPrevious`, `yearPreviousNone`, `yearNext`, `yearNextNone`, `yearAllTime`, `yearSoFar`, `yearOne`, `yearOneDay`, `yearRan`, `yearStarts`, `yearBegan`, `yearEndingLabel`.
- CSS: `.ov-filter-year`, `.ov-filter-step`, `.ov-filter-previous`, `.ov-filter-next` in `OV/filters/filters.css`.
- Not defined here: `formatDayMonth`, `byEntryOrder`, `entryDay`, `S.yearBeganName`.

Notes for the builder: when this pass ran, `phase-2.md` still described `EntryLine({ template, row })` and `phase-1.md` may still place `journalToday` in `entries.ts`; both specs take their own settlement edits, and `interfaces.md` wins (the Build notes say what to do if the built code differs). Ruling R2 is met by containment for the period button: its name "Period: 2025" contains the visible "2025" after a visually hidden "Period: " that keeps the name every existing test and `apps/next/tests/capture.test.ts` read; putting the year first would change that name.
