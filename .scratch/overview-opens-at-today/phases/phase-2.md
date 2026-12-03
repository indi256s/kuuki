# Phase 2. An ending

Implementation spec for phase 2 of the brief `.scratch/overview-opens-at-today/spec.md` (approved 2026-12-02, option (a) on all four questions of 7.3; phase 7 is not being built). Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. `OV` = `apps/next/src/client/overview`. Code is located by quoted content; line numbers are a hint only and are those of the working tree on 2026-12-02. Where this file and `redesign/interfaces.md` disagree, `interfaces.md` wins.

## Build notes

**Must exist before this phase starts** (build order: O1, O2, then phases 1, 2, 3, 4, 5, 8, 6):

- The audit repairs as they stand in the working tree, in particular T9 (`HiddenFooter`'s `flights` / `since` props, `.ov3-ending`, `S.inJournal`, `S.since`, `S.sinceSecond`) and q-hero-page (`PageContent`'s `chaptersShown`, `chaptersOut`, `groundOnly`, `zero`, `firstRun`).
- **O1** (`specs/optimize.md` "## O1"): `const chaptersVisible = chaptersOut && chaptersMounted` in `PageContent`; `useOverview()` still returns `payload`, `all`, `locale`, `aggregate`, `ownerKey`, `navigation`.
- **O2-1**: `NavigationLink` (`apps/next/src/client/navigation-link.tsx`) in place of `next/link` everywhere under `OV/`.
- **Phase 1**: `compareEntries(a: OverviewRow, b: OverviewRow): number` exported from `packages/shared/src/overview/next.ts` (import `@kuuki/shared/overview/next`); `places(row, refs, locale): Places` and `directionText(p: Places): string` exported from `OV/hero/entries.ts`. Phase 1 has already rewritten the four region queries of `OV/page/overview-page.test.tsx`.
- If any of these is missing (`grep -n "export function compareEntries" packages/shared/src/overview/next.ts`, `grep -n "export function places\|export function directionText" apps/next/src/client/overview/hero/entries.ts`, `grep -n "chaptersVisible" apps/next/src/client/overview/page/overview-page.tsx`, `grep -rn "from 'next/link'" apps/next/src/client/overview` printing anything), stop and report: the earlier step has not landed. Do not write a local substitute.

**Items that need O1:** P2.3 (`chaptersVisible` in the mount condition). P2.1 and P2.2 do not read any O1 name; P2.2 needs O2-1's `NavigationLink`.

**Unit tests for the files this phase touches** (from the workspace root):

```sh
pnpm --filter @kuuki/next exec vitest run src/client/overview/page/ending.test.ts src/client/overview/page/journal-ending.test.tsx src/client/overview/page/overview-page.test.tsx src/client/overview/layout/hidden-footer.test.tsx
pnpm typecheck
pnpm lint
```

Add `src/client/overview/page/overview-ending-mount.test.tsx` to the first command only if P2.3's "the ending waits for the chapters" case had to take its fallback file.

Playwright cases are written in the final pass.

## Summary

**What the owner sees after this phase that they do not see before.**

- Below the last chapter card (desktop) or the last tile (phone), one row ends the page:
  - the journal's first flight as one sentence, "It started on March 28, 2014: Doha → Dubai." / «Всё началось 28 марта 2014 г.: Doha → Dubai.» (dates through the app's `formatDateOnly(locale, date, 'long')`, ruling R1), a button whose accessible name is that sentence as printed (ruling R2), which opens that flight in the existing flight sheet;
  - one door to Passport with the pressed-stamp total, "Passport · 14 countries and territories" / «Паспорт · 14 стран и территорий».
- When nothing is booked, a line under that row: "Nothing booked. The next line is blank." / «Ничего не забронировано. Следующая строка пуста.» with Import flights and Add manually.
- A journal with exactly one counted flight reads "One entry so far." instead of the sentence. An aggregate journal (over 5,000 flights) reads "The first entry: January 2020." as plain text.
- The ending stays under a filter that matches nothing (it is the whole journal's first flight, not the filter's). Under Ground scope only the Passport door is shown.
- The audit repair T9's line "69 flights in your journal since March 28, 2014" at the head of the hidden-sections footer is gone: the page has one ending, and it is this one.

**What stays exactly as it is.** The hidden-sections control ("2 hidden sections · Show") keeps its markup, menu, focus handling and place, now directly after the ending. First run has no ending. The chapters, tiles, sheet, globe, figures/journal page, Next and the narrator are untouched. No server, payload, prefs, migration or store change.

## Depends on

| Needs | What exactly this phase uses |
| --- | --- |
| Audit repair wave 2, q-hero-page (done; report `scratchpad/impl/q-hero-page-report.md`) | `OV/page/overview-page.tsx` as it stands now: `chaptersShown`, `chaptersOut`, `groundOnly`, `zero`, `firstRun`, the `<FlightsOnly onShowAll={showAllTravel} />` Ground branch, and the `HiddenFooter` mount that passes `flights={all.figures.flights}` and `since={all.figures.firstDate}` (T9 step 3). This phase removes those two props. |
| Audit repair wave 1, p-layout T9 (done; `scratchpad/impl/p-layout-report.md`) | `OV/layout/hidden-footer.tsx` with the optional `flights` / `since` props and `<p className="ov3-ending">`, `.ov3-ending` and the T9 additions to `.ov3-hidden` in `OV/layout/layout.css`, `S.inJournal`, `S.since`, `S.sinceSecond` in `OV/copy.ts`, and the five ending tests in `OV/layout/hidden-footer.test.tsx`. This phase deletes all of it except the `.ov3-hidden` rule. |
| Contract agent of the repairs (has run for T9: `DESIGN.md` holds the paragraph "The page ends with one muted 13/20 line under the last chapter, …" on its own line right after the "**Narrator is a product pillar.**" paragraph, checked 2026-12-02) | P2.3 deletes that paragraph. Find it by its text, not by line number. |
| Performance repair O2-1 (`scratchpad/specs/optimize.md` "O2-1"; lands before any redesign phase) | Links on Overview use `NavigationLink` from `apps/next/src/client/navigation-link.tsx` (`export function NavigationLink`, same props as `next/link` with `href: string`); O2's acceptance is that `grep -rn "from 'next/link'" apps/next/src/client/overview` prints nothing. Every link this phase adds uses `NavigationLink` (path from `OV/page/`: `../../navigation-link`). |
| Performance repair O1 (follows wave 2; `scratchpad/specs/optimize.md` "## O1") | Step 1: `useOverview()` keeps `payload`, `all`, `locale`, `aggregate`, `ownerKey`, `navigation` (only `layout`, `setLayout`, `replayPaused`, `setReplayPaused`, `retired` leave it), so the ending's reads do not change. Step 4: `const chaptersVisible = chaptersOut && chaptersMounted` replaces `chaptersOut` at the chapters branch and at the `HiddenFooter` mount. The ending uses the same name (see P2.3). O1 lands before every redesign phase (`interfaces.md`, "Shared files and edit order"); if `chaptersVisible` is absent from `PageContent`, stop (Build notes). |
| Phase 1 (built first) | Three names, exactly as `interfaces.md` "Canonical names" defines them: `compareEntries(a: OverviewRow, b: OverviewRow): number` in `packages/shared/src/overview/next.ts` (the Journal's firsts order: date string ascending, then `departureUtc` with equal strings tying and `null` after any string, then `a.id - b.id`; exactly `compareFlights` in `functions/api/_services/firsts.ts`); `places(row: Pick<OverviewRow, 'origin' \| 'destination'>, refs: OverviewPayload['refs'], locale: Locale): Places` with `type Places = { from: string; to: string; codes: boolean }` (the brief's City names rule 4.3 through `cityNames` in `OV/labels.ts`); and `directionText(p: Places): string` = `` `${p.from}${noBreak(' →')} ${p.to}` ``, both in `OV/hero/entries.ts`. This phase imports `compareEntries` from `@kuuki/shared/overview/next` and `places`, `directionText` from `../hero/entries`, and writes no copy of any of them; if one is missing, stop (Build notes). Nothing else: phase 2 does not read the entries, the lead, the question or the journal page markup. Phase 1 moves Next into the entries (and deletes `OV/hero/next-strip.tsx`) but `all.next` (the data) is unchanged, and that is what the blank-line state reads. |

No dependency on phases 3 to 9.

---

## P2.1 First entry, derived once per payload

**Status.** Nothing computes the journal's first flight as a row today.

- `packages/shared/src/overview/figures.ts`, `figures()`: `firstDate: dates[0] ?? null` is only a date string (the minimum of `rows.map((row) => row.date)` filtered by `calendarDay`), with no id, route or order beyond the date. T9 prints it.
- `packages/shared/src/overview/next.ts`: `const chronological = (a: OverviewRow, b: OverviewRow) => a.date.localeCompare(b.date) || a.id - b.id` (date then id; no departure instant) and `calendarDay(label: string): number | null` (exported).
- The Journal's firsts order is `compareFlights` in `functions/api/_services/firsts.ts`: date, then `departure_utc` with null last (`if (a.departure_utc === null) return 1`), then `a.id - b.id`. The brief's "Order of entries" rule (4.3) is this order, and phase 1's `compareEntries` in `packages/shared/src/overview/next.ts` is its client copy.
- City names: `refs.airports[code].city` in the payload and `airportAliases` in `packages/shared/src/airportSearch.ts` (SVO, DME, VKO, TBS, IST have a Russian `city`). The rule lives in phase 1's `cityNames` / `places`; this file does not use it (P2.2 does, through `places`).

**Data.**

| Input | Proof it exists |
| --- | --- |
| `payload.rows: OverviewRow[]` with `id`, `date`, `state: 'upcoming' \| 'awaiting' \| 'logged'`, `departureUtc: string \| null`, `origin`, `destination` | `packages/shared/src/overview/model.ts`, `interface OverviewRow` |
| `payload.mode: 'flights' \| 'aggregate'` | same file, `interface OverviewPayload` |
| `payload.refs.airports` | same |
| `calendarDay` | `packages/shared/src/overview/next.ts`, `export function calendarDay` |
| `compareEntries` | phase 1, `packages/shared/src/overview/next.ts` (Build notes) |

New file `OV/page/ending.ts` (new), no React:

```ts
export type FirstEntry =
  | { kind: 'flight'; row: OverviewRow }
  | { kind: 'one'; row: OverviewRow }
  | { kind: 'month'; month: string }
export function firstEntry(payload: OverviewPayload): FirstEntry | null
```

Rules, in order:

1. Counted rows are those with `state === 'logged' || state === 'awaiting'` (the brief's "Counted flight"; the same filter as `computeOverview`'s `counted` in `packages/shared/src/overview/compute.ts`). Upcoming rows never count, even when dated before every counted row.
2. No counted row: `null`.
3. `payload.mode === 'aggregate'`: `{ kind: 'month', month }` where `month` is the smallest `row.date.slice(0, 7)` among counted rows whose date matches `/^\d{4}-\d{2}/`; `null` if none does. Aggregate rows are groups (`aggregateRows` in `packages/shared/src/overview/aggregate.ts` sets `group.id = Math.min(group.id, row.id)`), so no row stands for one flight, whatever `aggregateResolution` says.
4. Flight mode: consider counted rows with `calendarDay(row.date) !== null`. None: `null`.
5. The earliest of them by `compareEntries` (phase 1): `date` ascending (string compare of the ISO day), then `departureUtc` ascending with `null` after any instant, then `id` ascending. Found by one linear pass keeping the current minimum (`if (best === null || compareEntries(row, best) < 0) best = row`): no sort, no copy of `payload.rows`, no mutation.
6. If the counted rows (rule 1, all of them, dated or not) number exactly one: `{ kind: 'one', row }`; otherwise `{ kind: 'flight', row }`.

Place names are not this file's concern: P2.2 prints the route with phase 1's `directionText(places(row, payload.refs, locale))` from `OV/hero/entries.ts`, and phase 1's tests own the City names rule.

Dates (ruling R1: no new formatter, no `en-GB`). The day is the existing `formatDateOnly(locale, row.date, 'long')` from `apps/next/src/lib/format.ts`: "March 28, 2014" / «28 марта 2014 г.» (its own tests: `formatDateOnly('ru', '2026-01-05', 'long')` is «5 января 2026 г.»). It is the formatter the Journal prints the same flight with. The month is the existing `formatMonthYear(locale, month)`, which accepts a `YYYY-MM` string: "January 2020" / «январь 2020 г.» (its tests: `formatMonthYear('ru', '2026-01', 'long')` is «январь 2026 г.»). No date helper is added to this file.

The component (P2.2) calls `firstEntry` inside `useMemo(() => …, [payload])`. Nothing is added to the page context or the store, and a filter change does not recompute it (rule 7.1 of the brief).

**Change.**

1. Create `OV/page/ending.ts` with `FirstEntry` and `firstEntry`, nothing else. Imports: `calendarDay`, `compareEntries` from `@kuuki/shared/overview/next`; the types `OverviewPayload`, `OverviewRow` from `@kuuki/shared/overview/model`. The order in rule 5 is `compareEntries` from `@kuuki/shared/overview/next` (phase 1): `firstEntry` keeps the row with the lowest `compareEntries` result in one pass. No comparator of its own. No comments.

**Copy.** None in this item (the strings are in P2.2).

**Tests.** New `OV/page/ending.test.ts` (node environment; fixtures imported as `OV/page/overview-page.test.tsx` imports `board.json`, from `packages/shared/src/overview/__fixtures__/`):

| Case | Fixture facts it rests on | Expectation |
| --- | --- | --- |
| board | `board.json`: mode `flights`, 69 counted rows; earliest counted is id 1, `2014-03-28`, `departureUtc` `2014-03-28T05:00:00.000Z`, DOH → DXB; the only row on that date | `{ kind: 'flight', row }` with `row.id === 1` |
| one flight | `n1.json`: one row, id 1, `2020-01-01`, TBS → IST, state `awaiting`, `departureUtc` null (so this case also proves an awaiting flight counts) | `{ kind: 'one', row }`, `row.id === 1` |
| empty | `n0.json`: no rows | `null` |
| only bookings (regression: upcoming never counts) | board rows mapped to `state: 'upcoming'` | `null` |
| a booking dated before the first flight (regression) | board plus `{ ...rows[0], id: 900, date: '2010-01-01', state: 'upcoming' }` | still id 1 |
| awaiting counts | board with row id 1 set to `state: 'awaiting'` | still id 1 |
| same day, earlier departure on a higher id (regression: departure orders a day, not id as `nextFlights`' `chronological` does) | board plus `{ ...rows[0], id: 901, departureUtc: '2014-03-28T03:00:00.000Z' }` | id 901 |
| same day, missing departure goes last | board plus `{ ...rows[0], id: 902, departureUtc: null }` and, separately, row 1 itself changed to `departureUtc: null` beside `{ ...rows[0], id: 906 }` (instant kept) | id 1; then id 906 |
| same day and instant, lower id wins | board plus `{ ...rows[0], id: 903 }` and row 1 changed to id 904 | id 903 |
| invalid date skipped | board plus `{ ...rows[0], id: 905, date: '2013-02-30' }` | id 1 |
| one counted flight among bookings | `n1.json` plus an upcoming row | `kind: 'one'` |
| aggregate | `n5001.json`: mode `aggregate`, no `aggregateResolution`, earliest counted date `2020-01-01` | `{ kind: 'month', month: '2020-01' }` |
| aggregate at day resolution (regression: never a flight) | n5001 with `aggregateResolution: 'day'` | still `kind: 'month'` |
| no mutation | board | `payload.rows` is the same array with the same order after the call |

Playwright: none for this item.

**Contract.** Covered in P2.3 (ADR bullet names `firstEntry`).

**Acceptance.**

- `firstEntry` returns the earliest counted flight by date, departure instant (missing last) and id, and every regression row above passes.
- It is called once per payload: the P2.2 test "a filter change keeps the first entry" passes, and `firstEntry` is referenced only from `OV/page/journal-ending.tsx` (search).
- An aggregate payload never yields a row.

**Edge states.**

- No flights: `null`; the page is first run anyway (no ending, P2.3).
- One flight: `kind: 'one'`.
- About 5,000 per-flight rows: one linear pass over `payload.rows` per payload, no allocation per row beyond the comparison.
- Aggregate: month only.
- Zero-result filter, Ground scope: not this function's concern; it reads the payload, never the filter.
- Dark theme, reduced motion, Russian, 320px, 200% text: no visual output.

**Size and risk.** S. Low. The one judgement call (what counts as "one entry") is fixed by rule 6.

---

## P2.2 The ending component

**Status.**

- No component renders a first entry, a Passport door or a blank-line state on Overview. Search: no `/passport` link anywhere under `OV/` (`grep -rn "/passport" apps/next/src/client/overview` finds only the `REGION_LABELS` imports from `../../passport/model`). `OV/copy.ts` has no Passport string at all (no `mapLink`; the wave-2 integrator deleted the unread keys). The app's Passport name is "Passport" / «Паспорт» (`apps/next/src/client/nav.tsx`: `{ href: '/passport', label: 'Passport', ru: 'Паспорт' }`).
- The flight sheet is opened by `useOpenFlight()` in `OV/store/open-flight.tsx`: `return (id: number) => { if (aggregate || ownerKey === 'dev' || !Number.isSafeInteger(id) || id <= 0) return; navigation.captureOpener(); change(String(id), 'push') }`. `captureOpener()` (`OV/store/overview-context.tsx`) stores `document.activeElement`; `restoreFocus()` returns focus to it when the sheet closes, or to `main h1` when it is gone.
- `OV/hero/next-strip.tsx` (working tree; phase 1 deletes it and its rows move to `EntryRow` in `OV/hero/entry-list.tsx`, which keeps the same `interactive` rule) is the precedent for a flight button: `const interactive = !aggregate && ownerKey !== 'dev'`; interactive renders `<Button variant="ghost" static className="ov3-next-flight" aria-label={…} …>` with `<ChevronRight size={16} aria-hidden="true" />` (from `@keyline-icons/react`); otherwise a `<div className="ov3-next-flight" tabIndex={0}>` (focusable for its globe preview). Its `aria-label` ("Open flight · …") is the label-in-name pattern ruling R2 retires for new controls; this phase does not copy it. `Button` (`apps/next/src/client/ui/button.tsx`) wraps its children in one `<span>`, which `.ui-button > span` in `apps/next/src/client/ui/ui.css` makes `inline-flex` with `gap: var(--space-2)` and `justify-content: center`; `.ui-button` itself is `display: inline-grid; place-items: center; padding: 10px 18px; font-weight: 600; font-size: 0.9375rem; line-height: 1.25rem` with a 1px border, and the ghost variant is transparent with `color: var(--text)` and a `--hover-surface` background on hover.
- `OV/page/page-states.tsx` `FirstRun` renders Import and Add as `<Link className="ui-button" data-variant="primary" href="/import">{t(S.import, locale)}</Link>` and `<Link className="ui-button" data-variant="secondary" href="/add">{t(S.add, locale)}</Link>`. `S.import` = "Import flights" / «Импортировать перелёты», `S.add` = "Add manually" / «Добавить вручную» exist in `OV/copy.ts`.
- `forms.countries` in `OV/copy.ts`: en `{ one: '{count} country or territory', other: '{count} countries and territories' }`, ru `{ one: '{count} страна или территория', few: '{count} страны и территории', many: '{count} стран и территорий', other: '{count} страны и территории' }`.
- The pressed total: `functions/api/_services/overviewData.ts` sends `passport: { countries: data.pressedCountryCount, … }`; `functions/api/_services/passport.ts` sets `pressedCountryCount: allPressed.length` with `const allPressed = rows.filter((row) => row.status === 'pressed')` (hidden countries included, pending excluded). The Passport page shows the same number: `apps/next/src/client/passport/passport-page.tsx` passes `visited={data.pressedCountryCount}`. On Overview it is `payload.passport.countries` (`OverviewPayload.passport: { countries: number; regions: number; countryCodes: string[] }`).
- Bookings: `all.next: NextFlight[]` (`OverviewScope.next`, built by `nextFlights(payload, counted)` in `packages/shared/src/overview/next.ts` from every `state === 'upcoming'` row, unfiltered). `NextStrip` renders the Next row iff `all.next[0]` exists.

**Data.**

| Value | Source | Proof |
| --- | --- | --- |
| `payload`, `all`, `locale`, `aggregate`, `ownerKey` | `useOverview()` | fields of the context value in `OV/store/overview-context.tsx` (`payload`, `all: scopeFor(store, {})`, `locale`, `ownerKey`, `aggregate: payload?.mode === 'aggregate'`); `payload` and `all` are nullable; O1 keeps all five in the data context |
| First entry | `useMemo(() => (payload ? firstEntry(payload) : null), [payload])` | P2.1 |
| Door count | `payload.passport.countries` | see Status |
| Nothing booked | `all.next.length === 0` | see Status |
| Open the flight | `useOpenFlight()` | `OV/store/open-flight.tsx` |

The component reads no filter and no scope figures, and adds no state to any context.

**Change.**

1. `OV/copy.ts`, add to `S` (after `showAllTravel`):
   - `endLabel: p('Start of the journal', 'Начало журнала')`
   - `endFirst: p('It started on {date}: {route}.', 'Всё началось {date}: {route}.')`
   - `endOne: p('One entry so far.', 'Пока одна запись.')`
   - `endMonth: p('The first entry: {month}.', 'Первая запись: {month}')` (no Russian full stop: the month already ends in «г.»)
   - `passport: p('Passport', 'Паспорт')`
   - `endBlank: p('Nothing booked. The next line is blank.', 'Ничего не забронировано. Следующая строка пуста.')`
2. Create `OV/page/journal-ending.tsx` (new), `'use client'`, exporting `JournalEnding({ ground }: { ground: boolean })`:
   - Reads `payload`, `all`, `locale` from `useOverview()`; `const entry = useMemo(() => (payload ? firstEntry(payload) : null), [payload])`. Returns `null` when `!payload || !all`. (`aggregate`, `ownerKey` and `useOpenFlight()` are read inside `EntryLine`, below.)
   - Root: `<section className="ov3-journal-end" data-region="ending" aria-label={ground ? undefined : t(S.endLabel, locale)}>`. Under Ground the section has no name, so it is not a landmark for a lone link.
   - Row: `<div className="ov3-journal-end-row">` holding, in this order, the first entry (omitted when `ground` or `entry === null`) and the door.
   - First entry by kind:
     - `'flight'`: `<EntryLine template={t(S.endFirst, locale)} row={entry.row} date={formatDateOnly(locale, entry.row.date, 'long')} />`, where `EntryLine({ template, row, date }: { template: string; row: OverviewRow; date: string })` is a module-private component in the same file; the caller passes the formatted date (here `formatDateOnly(locale, row.date, 'long')`; phase 8 passes `formatDayMonth(locale, row.date)` with its year template), so nothing in it is ending-specific:
       - It reads `payload`, `locale`, `aggregate`, `ownerKey` from `useOverview()` itself and calls `const openFlight = useOpenFlight()` itself (its only props are the three above); it returns `null` when `!payload`.
       - `const p = places(row, payload.refs, locale)`; `date` is the prop; split `template` at `'{route}'` into `before` and `after` (both still go through `fill(…, { date })`, so a template may place `{date}` on either side).
       - The route is `directionText(p)` (phase 1; the same characters as `` `${p.from}${noBreak(' →')} ${p.to}` ``, ruling R4: the arrow never starts a line; the line may break after it, as the brief's "wraps at the arrow" asks). When `p.codes`, it is wrapped in `<span className="ov3-journal-end-codes">`.
       - All of it sits in one `<span className="ov3-journal-end-text">{fill(before, { date })}{route}{fill(after, { date })}</span>`, so the flex container around it has one text child and the gap never lands between the sentence, the mono codes and the full stop.
       - If `!aggregate && ownerKey !== 'dev'`: `<Button variant="ghost" static className="ov3-journal-end-first" onClick={() => openFlight(row.id)}>` holding the text span and `<ChevronRight size={16} aria-hidden="true" />`. **No `aria-label` and no visually hidden text** (ruling R2): the accessible name is the visible sentence exactly as printed, "It started on March 28, 2014: Doha → Dubai."; the button role says it acts, and nothing else is added. Otherwise `<p className="ov3-journal-end-first">` with the text span and no chevron.
     - `'one'`: `<p className="ov3-journal-end-first">{t(S.endOne, locale)}</p>`. No button: the same flight is the entry at the top of the page.
     - `'month'`: `<p className="ov3-journal-end-first">{fill(t(S.endMonth, locale), { month: formatMonthYear(locale, entry.month) })}</p>`.
   - Door: `<NavigationLink className="ov3-journal-end-door" href="/passport">` (`import { NavigationLink } from '../../navigation-link'`; O2-1) with the text `payload.passport.countries > 0 ? `${t(S.passport, locale)} · ${formatCount(locale, payload.passport.countries, forms.countries)}` : t(S.passport, locale)` and `<ChevronRight size={16} aria-hidden="true" />`. No `aria-label`: the visible text is the name.
   - Blank-line state, after the row, only when `!ground && all.next.length === 0`: `<div className="ov3-journal-end-blank"><p>{t(S.endBlank, locale)}</p><div className="ov3-journal-end-actions"><NavigationLink className="ui-button" data-variant="secondary" href="/import">{t(S.import, locale)}</NavigationLink><NavigationLink className="ui-button" data-variant="ghost" href="/add">{t(S.add, locale)}</NavigationLink></div></div>`.
   - Imports: `useMemo` from `react`; `ChevronRight` from `@keyline-icons/react`; `type OverviewRow` from `@kuuki/shared/overview/model`; `Button` from `../../ui/button`; `NavigationLink` from `../../navigation-link`; `formatCount`, `formatDateOnly`, `formatMonthYear` from `../../../lib/format`; `useOverview` from `../store/overview-context`; `useOpenFlight` from `../store/open-flight`; `S`, `fill`, `forms`, `t` from `../copy`; `firstEntry` from `./ending`; `places`, `directionText` from `../hero/entries` (phase 1); `./journal-ending.css`. No `next/link`; `noBreak` is not imported (it comes through `directionText`).
3. Create `OV/page/journal-ending.css` (new). Tokens only; no animation; the only transition is the press scale on the two blank-line links (ruling R6: `transition: none` in the `.ov3-journal-end-first.ui-button` rule and the last rule, `.ov3-journal-end-actions .ui-button`):
   ```css
   .ov3-journal-end {
     display: grid;
     gap: var(--space-2);
     margin-block-start: var(--space-2);
     padding-inline: var(--space-1);
     color: var(--text);
     font-size: 0.9375rem;
     line-height: 1.5rem;
   }
   .ov3-journal-end-row {
     display: flex;
     flex-wrap: wrap;
     align-items: center;
     gap: 0 var(--space-6);
   }
   .ov3-journal-end-first {
     margin: 0;
     min-block-size: 44px;
     margin-inline-end: auto;
   }
   p.ov3-journal-end-first {
     display: flex;
     align-items: center;
   }
   .ov3-journal-end-first.ui-button {
     border: 0;
     padding: 0;
     justify-items: start;
     text-align: start;
     font-weight: 400;
     font-size: inherit;
     line-height: inherit;
     transition: none;
   }
   .ov3-journal-end-first.ui-button > span {
     justify-content: flex-start;
   }
   .ov3-journal-end-first svg,
   .ov3-journal-end-door svg {
     flex: none;
   }
   .ov3-journal-end-first svg {
     color: var(--text-muted);
   }
   .ov3-journal-end-codes {
     font-family: var(--font-mono);
   }
   .ov3-journal-end-door {
     min-block-size: 44px;
     display: inline-flex;
     align-items: center;
     gap: var(--space-2);
     color: var(--accent-text);
     font-size: 0.875rem;
     line-height: 1.5;
     font-weight: 600;
     text-decoration: none;
   }
   .ov3-journal-end-first.ui-button:focus-visible,
   .ov3-journal-end-door:focus-visible,
   .ov3-journal-end-actions a:focus-visible {
     outline: 2px solid var(--focus);
     outline-offset: 2px;
   }
   @media (hover: hover) and (pointer: fine) {
     .ov3-journal-end .ov3-journal-end-first.ui-button:hover {
       background: transparent;
     }
     .ov3-journal-end-first.ui-button:hover .ov3-journal-end-text,
     .ov3-journal-end-door:hover {
       text-decoration: underline;
       text-underline-offset: 3px;
     }
   }
   .ov3-journal-end-blank p {
     margin: 0;
     color: var(--text-muted);
   }
   .ov3-journal-end-actions {
     display: flex;
     flex-wrap: wrap;
     gap: var(--space-2) var(--space-3);
     margin-block-start: var(--space-2);
   }
   .ov3-journal-end-actions a {
     min-height: 44px;
     text-decoration: none;
   }
   .ov3-journal-end-actions .ui-button {
     transition-property: transform;
   }
   ```
   No `border`, `box-shadow`, background or pseudo-element on `.ov3-journal-end` (no hairline, no "pass tokens"). The door's 14/21 600 `--accent-text` (`font-size: 0.875rem; line-height: 1.5`) and its chevron in the link colour match `.ov3-hero-journal a` in `OV/hero/hero.css`, so the page has one link style for its two doors; without the `line-height` it would inherit the section's 24px. The button keeps `.ui-button`'s own `display: inline-grid` (this file never sets `display` on a class the primitive also styles, so no cascade order between `ui.css` and this file decides the layout); `justify-items: start` and the `> span` rule left-align its one flex row of text span and chevron. Motion (ruling R6: only transform and opacity animate in what the redesign adds): `.ui-button` in `apps/next/src/client/ui/ui.css` transitions `transform` (`--dur-press`), `background-color` and `color` (`--dur-fast`), and its reduced-motion rule keeps the `background-color` and `color` fades; the first-entry button is static (`data-static` stops the press scale), so it sets `transition: none`, and the Import and Add links keep only the press scale through `transition-property: transform` (under reduced motion the primitive's `.ui-button:active { transform: none }` leaves them still). Both selectors have two classes and win over the primitive's one-class rules in either media state, whatever order the two stylesheets load in. Hover: the ghost primitive paints `--hover-surface` on hover (`.ui-button:hover:not([aria-disabled='true'])`, three-part specificity); on a button with no padding that fill would hug the glyphs, so the four-part `.ov3-journal-end .ov3-journal-end-first.ui-button:hover` keeps it transparent and the sentence underlines instead, as the door does. The underline is set on `.ov3-journal-end-text` itself rather than relying on propagation through the button's grid and flex boxes. `.ov3-page` (`OV/page/page.css`) is a flex column with `gap: 16px` and `overflow-wrap: anywhere`, so the ending sits 16 + 8 = 24px under the tiles (phone) or under a one-lane bento; on two desktop lanes (`.ov3-bento[data-lanes='2']`, bento width at least 1360px) each card's grid span rounds its height plus 16px up to a 4px row (`laneSpan` in `OV/layout/use-lanes.ts`) and the bento has `margin-block-end: calc(-1 * var(--space-4))`, so the gap under the tallest card is 24 to 27px. Long words wrap at 320px.

**Copy.**

| Where shown | Key | EN | RU | Origin |
| --- | --- | --- | --- | --- |
| Ending region name (not under Ground) | `S.endLabel` | Start of the journal | Начало журнала | brief |
| First entry, visible and as the button's name | `S.endFirst` | It started on March 28, 2014: Doha → Dubai. | Всё началось 28 марта 2014 г.: Doha → Dubai. (with aliases: Всё началось 14 марта 2019 г.: Москва → Стамбул.) | brief; EN date order by ruling R1 |
| First entry, IATA fallback | `S.endFirst` | It started on March 28, 2014: DOH → DXB. (codes in mono) | Всё началось 28 марта 2014 г.: DOH → DXB. | brief rule; example drafted |
| One counted flight | `S.endOne` | One entry so far. | Пока одна запись. | brief |
| Aggregate journal | `S.endMonth` | The first entry: January 2020. | Первая запись: январь 2020 г. | brief |
| Door, count 1 / 2 / 5 / 11 / 21 | `S.passport` + `forms.countries` (exists) | Passport · 1 country or territory / Passport · 2 countries and territories / … 5, 11, 21 countries and territories | Паспорт · 1 страна или территория / Паспорт · 2 страны и территории / Паспорт · 5 стран и территорий / Паспорт · 11 стран и территорий / Паспорт · 21 страна или территория | brief (door), plural forms exist |
| Door, count 0 | `S.passport` | Passport | Паспорт | drafted |
| Nothing booked | `S.endBlank` | Nothing booked. The next line is blank. | Ничего не забронировано. Следующая строка пуста. | brief |
| Its actions | `S.import`, `S.add` (exist) | Import flights · Add manually | Импортировать перелёты · Добавить вручную | exists |

No string addresses the owner, so no «вы» form arises; none uses a count except the door. Russian place names stay nominative after the colon and around the arrow, as the brief requires. A date never needs «с»/«со» (T9's `sinceSecond` problem does not arise). The brief's button name "Open the first flight: 14 March 2019, Moscow to Istanbul" / «Открыть первый перелёт: …» is not used: ruling R2 makes the visible sentence the name. The arrow in the visible route is preceded by a no-break space (from `directionText`, which uses `noBreak`); tests match it with `\s` or `toHaveTextContent`, or write it as the escape ` `, never with a pasted character.

**Tests.** New `OV/page/journal-ending.test.tsx` (`// @vitest-environment jsdom`). Harness: `vi.mock('next/navigation', …)` exactly as `OV/page/overview-page.test.tsx` does (`usePathname: () => '/dev/overview'`, `useSearchParams: () => new URLSearchParams()`, `useRouter`), then render `<OverviewProvider payload={…} prefs={{ ...DEFAULT_PREFS, filter }} ownerKey="end-owner" locale={…} live={false} saver={async (prefs) => prefs}><JournalEnding ground={…} /></OverviewProvider>` (`OverviewProvider` from `../store/overview-context`; the provider props are those `OverviewPage` forwards). Spy `window.history.pushState` for the open.

| Case | Fixture facts | Expectation |
| --- | --- | --- |
| EN sentence is the name (ruling R2) | board: id 1, 2014-03-28, DOH → DXB, cities Doha, Dubai | `getByRole('button', { name: /^It started on March 28, 2014: Doha\s→ Dubai\.$/ })` exists and has no `aria-label` attribute; its text content matches the same pattern |
| Opens its flight | same | clicking calls `pushState` with a URL whose `flight` param is `1` |
| RU fallback to catalogue cities | board in `ru`; DOH, DXB have no alias | button named /^Всё началось 28 марта 2014 г\.: Doha\s→ Dubai\.$/ |
| RU aliases | board with row id 1 set to IST → TBS (both aliased) | button named /^Всё началось 28 марта 2014 г\.: Стамбул\s→ Тбилиси\.$/ |
| RU never mixes scripts (regression) | row id 1 set to IST → DOH | name ends /Istanbul\s→ Doha\.$/ |
| IATA fallback in mono | refs copy with `DXB.city: null` | button named /^It started on March 28, 2014: DOH\s→ DXB\.$/; `.ov3-journal-end-codes` has text content matching /^DOH\s→ DXB$/ |
| One counted flight | `n1.json` (1 awaiting row, no booking, `passport.countries` 1) | "One entry so far." as text; no button inside the ending; link "Passport · 1 country or territory" with `href="/passport"`; "Nothing booked. The next line is blank."; links "Import flights" `/import` and "Add manually" `/add` |
| Same in RU | `n1.json`, `ru` | «Пока одна запись.», «Паспорт · 1 страна или территория», «Ничего не забронировано. Следующая строка пуста.», «Импортировать перелёты», «Добавить вручную» |
| Door plurals | board with `passport.countries` 2, 5, 11, 21 (en and ru) and 1 (en) | the strings in the Copy table |
| Door at zero | board with `passport.countries: 0` | link text exactly "Passport" / «Паспорт» |
| Door is the pressed total (regression) | board (`passport.countries` 14, `countryCodes` without `CL`) plus `refs.airports.SCL = { lat: -33.39, lon: -70.79, country: 'CL', city: 'Santiago', name: 'Arturo Merino Benítez' }` and an awaiting row `{ ...rows[0], id: 907, date: '2026-10-01', state: 'awaiting', destination: 'SCL' }` | door still reads "Passport · 14 countries and territories" |
| Bookings hide the blank line | board: two upcoming rows (ids 70, 71) | no "Nothing booked" text |
| Aggregate | `n5001.json` (mode `aggregate`, earliest 2020-01-01, 174 upcoming rows) | text "The first entry: January 2020."; no first-flight button; RU «Первая запись: январь 2020 г.» |
| Dev route opens nothing | board, `ownerKey="dev"` | the sentence is a `p`, not a button; no chevron in it |
| Ground | board, `ground` true | only the Passport link; no "It started"; no "Nothing booked"; `section` has no accessible name (`queryByRole('region')` is null) |
| Region name | board | `getByRole('region', { name: 'Start of the journal' })`; RU «Начало журнала» |
| A filter does not move it (regression: global, per payload) | board with `filter: { airlines: ['BA'] }` (row 1 is EK, so the filter excludes it) | still the button named /^It started on March 28, 2014: / |

Playwright: see "Playwright cases (written in the final pass)" at the end, cases E1 to E9.

**Contract.** Covered in P2.3.

**Acceptance.**

- The first entry opens its flight through `useOpenFlight`, and focus returns to it when the sheet closes (Playwright E8).
- The first entry's accessible name is its visible sentence as printed, with no `aria-label` (unit "EN sentence is the name").
- `grep -rn "from 'next/link'" apps/next/src/client/overview` prints nothing new (O2-1).
- An aggregate journal shows the month as text and offers no button.
- The door's count is `payload.passport.countries`; an awaiting flight to a new country does not raise it (unit regression above).
- Every string in the Copy table renders in EN and RU, with the five Russian plural checks.
- No border, shadow, background or animation on the ending (Playwright E1, E7).

**Edge states.**

- No flights: not mounted (first run; P2.3). With manual Passport visits and no flight, the page is not first run: no first entry, the door with its count, and the blank line when nothing is booked.
- One flight: "One entry so far.", door, blank line if nothing is booked (Script C).
- About 5,000 per-flight rows: one memoised pass per payload; the component renders at most nine elements.
- Aggregate: month in plain text; door; blank line only when no upcoming group exists (n5001 has bookings, so none).
- Zero-result filter: unchanged ending (the component reads no filter).
- Ground scope: door alone, unnamed section.
- Dark theme: every colour is a token (`--text`, `--text-muted`, `--accent-text`, `--focus`), each redefined under the dark theme in `apps/next/src/app/styles.css`.
- Reduced motion: nothing moves; the static button has no press scale (`data-static`) and no transition; the Import and Add links lose their press scale through the primitive's reduced-motion `:active` rule and fade nothing (their `transition-property` is `transform` only).
- Russian: longest line «Ничего не забронировано. Следующая строка пуста.» wraps freely.
- 320px: the row wraps, the door drops under the sentence at the start edge; `overflow-wrap: anywhere` on `.ov3-page` breaks long Latin city names; nothing is `nowrap`, clamped or truncated.
- 200% text: sizes are rem, line heights follow, the 44px minimums grow with content.

**Size and risk.** S to M. Risk: low once phase 1's `places` and `directionText` exist with the `interfaces.md` signatures (Build notes); if they do not, stop rather than adapt.

---

## P2.3 Mount the ending, retire T9's line, write the contract

**Status.**

- `OV/page/overview-page.tsx` (q-hero-page done; O1 pending) ends with:
  ```tsx
  <div className="ov3-layout-status" role="status" aria-live="polite" aria-atomic="true">
    <span key={announcement.tick}>{announcement.text}</span>
  </div>
  {chaptersOut ? (
    <HiddenFooter
      hidden={layout.order.filter((id) => layout.hidden.includes(id))}
      onShow={show}
      flights={all.figures.flights}
      since={all.figures.firstDate}
    />
  ) : null}
  ```
  with `const chaptersShown = !firstRun && !zero && !groundOnly`, `const chaptersHeld = mobile === false && chaptersShown && !chaptersReleased`, `const chaptersOut = chaptersShown && mobile !== null && !chaptersHeld`. The Ground branch is `) : groundOnly && !zero ? ( <FlightsOnly onShowAll={showAllTravel} /> ) : null}`.
- `OV/layout/hidden-footer.tsx` renders `<footer className="ov3-hidden" data-region="hidden">` with `{ending ? <p className="ov3-ending">{ending}</p> : null}` first, built from `flights`, `since`, `S.inJournal`, `S.since`, `S.sinceSecond` and `const SECOND_DAY = /^\d{4}-\d{2}-02$/`, then the hidden-sections span and `Menu`.
- `OV/layout/layout.css`: `.ov3-hidden { display: flex; align-items: center; flex-wrap: wrap; row-gap: var(--space-1); margin-block-start: var(--space-2); padding-inline: var(--space-1); }` and `.ov3-ending { margin: 0; margin-inline-end: auto; padding-inline-end: var(--space-4); line-height: 1.25rem; }`.
- `OV/layout/hidden-footer.test.tsx`: five tests of the T9 line (`'ends the page with the journal extent…'`, `'counts one, a few and thousands…'`, `'writes the Russian preposition as «со»…'`, `'drops the date when the journal holds months only'`, `'has no ending without a flight count'`) and `'keeps the hidden sections control after the ending'`.
- `OV/page/overview-page.test.tsx`: `expect(screen.queryByText(/in your journal/)).toBeNull()` in `'shows the first-run state after revalidation removes the last flight'`, `'renders no aviation chapter under the ground scope'` and `'puts a filter that matches nothing where the figures were on %s'`; `expect(screen.getByText(/^69 flights in your journal since /)).toBeVisible()` in `'announces a filter change once, from the page region'`.
- `DESIGN.md` (working tree, already edited by the repairs' contract agent): T9's paragraph "The page ends with one muted 13/20 line under the last chapter, the journal's extent (N flights in your journal since DATE), sharing its row with the Hidden sections control. It is a fact, not a narrator line, and is absent on first run, on a zero result and in Ground scope." stands alone on the line after the "**Narrator is a product pillar.**" paragraph (line 625 on 2026-12-02). The "**Bento and sheets.**" paragraph (line 556) is followed by the section table and `### Chapter cards` (line 568). Line 9 already bans hairlines "above the narrator or Hidden sections". No "Page ending" text exists.
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md`: "### Overview data, filters and page layout" lists page bullets (`**`OverviewPage` gates**`, `**Chapter code wait**`, …).

**Data.** `firstRun`, `zero`, `groundOnly`, `chaptersShown` are locals of `PageContent` today (quoted above); `chaptersVisible` is O1's (`const chaptersMounted = useDeferredValue(chaptersOut)`, `const chaptersVisible = chaptersOut && chaptersMounted`, already used at the chapters branch and the `HiddenFooter` mount once O1 has landed). Nothing new.

**Change.**

1. `OV/page/overview-page.tsx`:
   - `import { JournalEnding } from './journal-ending'`.
   - After O1's `chaptersVisible` line add `const endingOut = !firstRun && (!chaptersShown || chaptersVisible)`. On desktop and phone the ending therefore appears in the same render as the chapters (never in the server HTML, where `useMobile()` and `useChaptersLoaded()` return their server snapshots `null` and `false`, nor during the 250 ms hold, above chapters that would push it down). Under a zero result or Ground (`chaptersShown` false) it is in the first render, server HTML included.
   - Immediately before the `HiddenFooter` block (after the `.ov3-layout-status` div, which is `position: absolute` in `OV/layout/layout.css` and takes no flex gap) add `{endingOut ? <JournalEnding ground={groundOnly} /> : null}`. It sits inside the branch that renders only when `scope`, `all` and `payload` exist (not under the loading skeleton or the aggregate exact-day alert).
   - In the `HiddenFooter` element delete `flights={all.figures.flights}` and `since={all.figures.firstDate}`.
   - DOM and tab order become: chapters or tiles (or the Ground line), ending, hidden-sections control.
2. `OV/layout/hidden-footer.tsx`: remove the `flights` and `since` props from the signature and type, `SECOND_DAY`, the `ending` constant, the `<p className="ov3-ending">` line, and the now unused imports: `formatDateOnly` and `noBreak` (the import becomes `import { formatCount } from '../../../lib/format'`) and `S`, `fill`, `forms` (it becomes `import { t } from '../copy'`; the hidden-sections strings are inline pairs and the menu reads `SECTIONS[id].title`). The footer returns to `{ hidden, onShow }`.
3. `OV/layout/layout.css`: delete the `.ov3-ending { … }` rule. Keep `.ov3-hidden` as it is (its 8px top margin plus the page's 16px gap puts the control 24px under the ending).
4. `OV/copy.ts`: delete `inJournal`, `since`, `sinceSecond` from `S` (no other reader: before this phase `grep -rnE "\binJournal\b|\bsinceSecond\b|S\.since\b" apps/next/src` finds only `hidden-footer.tsx` and the three definitions in `copy.ts`; the unrelated `inJournalControls` in `apps/next/src/client/journal/use-journal-keys.ts` does not match `\binJournal\b`).
5. `OV/layout/hidden-footer.test.tsx` (new in T9; not at the base commit): delete the five T9 tests, the `ending` helper and the now unused `Locale` import and `cleanup` import if unused; keep `'keeps the hidden sections control after the ending'`, renamed `'offers the hidden sections and nothing else'`, rendering `<HiddenFooter hidden={['rankings', 'routes']} onShow={() => {}} />` and asserting `footer` text matches `/^2 hidden sections ·\s*Show$/` and the "Show" button exists (the `^` makes it fail if any text precedes the control). No "empty footer" test: it would pass against T9's code too (no `flights` prop, no line), so it proves nothing (CODING_STANDARDS.md review call 1).
6. `DESIGN.md`: the Contract edits below.
7. `docs/adr/0013-overview-journal-and-maps-client-decisions.md`: the ADR bullet below.

**Copy.** No new strings (P2.2 holds them). Removed: "in your journal" / «в вашем журнале», "since {date}" / «с {date}», «со {date}».

**Tests.**

`OV/page/overview-page.test.tsx` (edit the four T9 lines, add three cases):

| Case | Expectation |
| --- | --- |
| first run after revalidation (existing test) | replace the T9 line with `expect(screen.queryByRole('region', { name: 'Start of the journal' })).toBeNull()` and `expect(screen.queryByRole('link', { name: /^Passport/ })).toBeNull()`. Also replace its wait `await waitFor(() => expect(screen.getByRole('link', { name: 'Import flights' })).toBeVisible())` with `await waitFor(() => expect(screen.queryByRole('button', { name: 'Fullscreen' })).toBeNull())` followed by `expect(screen.getByRole('link', { name: 'Import flights' })).toBeVisible()`: its one-row payload has no booking, so once the chapters are out (chapter code is cached by earlier tests in the file) the ending's blank line shows its own "Import flights" link before the revalidation lands, and the old wait would pass on that link and leave the next assertion to fail. The globe's Fullscreen button goes only on first run. |
| Ground (existing test) | replace the T9 line with: the `[data-region="ending"]` element contains exactly one link, `/^Passport · 14 countries and territories$/`, no text "It started", no "Nothing booked" |
| zero result, desktop and phone (existing `it.each`) | replace the T9 line with: `getByRole('region', { name: 'Start of the journal' })` contains the button named /^It started on March 28, 2014: Doha\s→ Dubai\.$/ and the Passport link (the ending stays under a zero-result filter) |
| filter announcement (existing test) | replace the "69 flights in your journal" line with `expect(screen.queryByText(/in your journal/)).toBeNull()` (regression: one ending) and `expect(screen.getByRole('region', { name: 'Start of the journal' })).toBeVisible()` |
| new: order on desktop | `viewport(false)`, board, no filter; await `[data-surface="sections"]`; the last `[data-section]` precedes `[data-region="ending"]`, which precedes `[data-region="hidden"]` (`compareDocumentPosition`) |
| new: order on the phone with a hidden section | `viewport(true)`, prefs `layout: { ...DEFAULT_PREFS.layout, hidden: ['clock'] }`; `[data-surface="tiles"]` precedes the ending, which precedes the footer reading "1 hidden section · Show" |
| new: the ending waits for the chapters | Server render, so the result does not depend on which chapter modules earlier tests in the file have loaded (`useChaptersLoaded` keeps a module-level set, so a client render in a later test can release the chapters in its first pass). `import { renderToString } from 'react-dom/server'` (precedent: `OV/store/overview-context.test.tsx`). `viewport(false)`; `renderToString(<OverviewPage payload={payload} prefs={DEFAULT_PREFS} ownerKey="ending-ssr-owner" name="" locale="en" live={false} saver={saver} />)` contains neither `data-surface=` nor `data-region="ending"`; the same with `prefs={{ ...DEFAULT_PREFS, filter: { airlines: ['BA'], period: { years: [2014] }, departureBands: ['night'] } }}` (a zero result) contains `data-region="ending"` and `It started on March 28, 2014`. Then a client `render` of the unfiltered page: `await waitFor` for `[data-surface="sections"]`, and `[data-region="ending"]` exists. Fails against `endingOut = !firstRun` (the ending would be in the first server HTML). If the whole page cannot be server-rendered under vitest (an error from a browser-only module), put this case alone in a new file `OV/page/overview-ending-mount.test.tsx` with the same `next/navigation` mock and `matchMedia` stub (vitest loads each file's modules afresh, so its first desktop render precedes any chapter load): right after `render`, before any `await`, `[data-surface="sections"]` and `[data-region="ending"]` are both absent; after `await waitFor`, both exist |

Unit tests of P2.1 and P2.2 cover the rules.

Playwright: none written in this phase (ruling R9). The cases are E1 to E9 in "Playwright cases (written in the final pass)" at the end of this spec.

**Contract.**

`DESIGN.md`:

- Insert a new paragraph after the section table that follows the "**Bento and sheets.** …" paragraph, immediately before `### Chapter cards` (find both by text):

  > **Page ending.** After the chapters (under a zero result, after the zero page; under Ground, after its flights-only line) and before Hidden sections, one row ends the page, with no hairline, card, fill or motion of its own (its Import and Add buttons keep only the shared press scale). It holds the journal's first counted flight (logged or awaiting, the earliest by date, then departure instant with a missing one last, then id) as one 15/24 sentence, "It started on March 14, 2019: Moscow → Istanbul." / «Всё началось 14 марта 2019 г.: Москва → Стамбул.» (the date in the app's `formatDateOnly` long form, as the Journal prints that flight), one button whose name is that sentence as printed, which opens the existing flight sheet; and one door, Passport · 9 countries and territories / Паспорт · 9 стран и территорий, a 14/21 600 `--accent-text` link to `/passport` whose count is the pressed total (`payload.passport.countries`, the Passport page's visited total), so a country awaiting its stamp does not raise it; at zero it reads Passport alone. City names follow the entries' rule, with IATA codes in mono when a place has no city. The first entry is the whole journal's: filters and a zero result leave it in place. One counted flight reads "One entry so far." / «Пока одна запись.» without a button; an aggregate journal prints "The first entry: March 2004." / «Первая запись: март 2004 г.» as plain text; the dev fixture route opens nothing. When nothing is booked, a muted line under the row reads "Nothing booked. The next line is blank." / «Ничего не забронировано. Следующая строка пуста.» with Import flights and Add manually. Ground scope shows the door alone. First run has no ending. The ending mounts with the chapters, so it never shows above chapters that then push it down. There is no Journal link here: Open in Journal is the page's one.

- Delete T9's paragraph, which the repairs' contract agent added on its own line after the "**Narrator is a product pillar.**" paragraph (line 625 on 2026-12-02; find it by text), together with one of the blank lines around it. The paragraph to delete: "The page ends with one muted 13/20 line under the last chapter, the journal's extent (N flights in your journal since DATE), sharing its row with the Hidden sections control. It is a fact, not a narrator line, and is absent on first run, on a zero result and in Ground scope."
- Nothing existing changes otherwise (the brief: "Nothing existing changes"). Line 9's hairline list stays as it is; the new paragraph states the ending's own "no hairline".

`docs/adr/0013-overview-journal-and-maps-client-decisions.md`, under "### Overview data, filters and page layout", after the `**Chapter code wait**` bullet:

> - **`JournalEnding`** ([journal-ending.tsx](../../apps/next/src/client/overview/page/journal-ending.tsx), [ending.ts](../../apps/next/src/client/overview/page/ending.ts)) — the first entry is derived in the component with `useMemo` on the payload, never on a filter change and never in the page context; `firstEntry` keeps a running minimum instead of sorting, so a 5,000-row journal costs one pass. Order is the Journal's firsts order (date, departure instant with missing last, id), not `nextFlights`' date-then-id, so two legs on one day name the earlier departure. Aggregate rows are groups whose id is the smallest member's, so the ending prints a month and opens nothing whatever `aggregateResolution` says. The ending mounts with the chapters (`!chaptersShown || chaptersVisible`, O1's name) so the server HTML and the desktop hold never show it above chapters that then push it down. The first entry's button has no `aria-label`: its name is the printed sentence (label in name). It replaced T9's extent line in `HiddenFooter`: one ending per page. The door reads `payload.passport.countries` (`pressedCountryCount`, hidden countries included, as the Passport page counts them), not the scoped geography figure.

`GLOSSARY.md`: none (the brief names no term for this phase; "Stamp" and "Passport" already define the pressed total).

**Acceptance.** The brief's list for phase 2, each with its check:

- It renders after the chapters and before hidden sections with no hairline: page tests "order on desktop" and "order on the phone"; Playwright E1.
- The first entry opens its flight: P2.2 unit "Opens its flight"; Playwright E8.
- It stays under a zero-result filter: edited zero test; Playwright E3.
- An aggregate journal shows the month as text: P2.2 unit "Aggregate"; Playwright E4.
- Ground scope shows the door alone: edited Ground test; P2.2 unit "Ground".
- The door's count is the pressed total: P2.2 unit "Door is the pressed total".

Added:

- One ending per page: no text "in your journal" anywhere (edited announcement test); `S.inJournal`, `S.since`, `S.sinceSecond` and `.ov3-ending` no longer exist: `grep -rnE "\binJournal\b|\bsinceSecond\b|S\.since\b|ov3-ending\b" apps/next/src` prints nothing.
- First run has no ending: edited first-run test; Playwright E4.
- The ending never appears before the chapters on desktop: page test "the ending waits for the chapters".
- Nothing truncates at 320px or 200% text: Playwright E5.
- `DESIGN.md` holds exactly one paragraph about the page ending (`grep -c "Page ending" DESIGN.md` is 1 and "N flights in your journal" does not occur).

**Edge states.**

- No flights: first run, no ending, no Passport link (edited test).
- One flight: Script C's ending (Playwright E2).
- About 5,000 per-flight rows: as on board; one pass per payload.
- Aggregate: month text, door, no button (Playwright E4).
- Zero-result filter: whole ending, after the zero page (edited test, Playwright E3).
- Ground scope: door alone after "Sections cover flights only, so Ground has none." and its "Show all travel" button; Ground with a zero result: the door alone after the zero card (no flights-only line, as today).
- Dark theme, reduced motion, Russian, 320px, 200% text: Playwright E2, E5, E6, E7.
- Hidden sections: the footer follows the ending; when nothing is hidden the footer is an empty `footer` element as before T9.

**Size and risk.** S. Risk: `overview-page.tsx` and its test are edited by O1 and phase 1 first (see Shared files); the condition uses O1's `chaptersVisible`, which must already exist (Build notes).

---

## Shared files

| File | Also edited by | Order that avoids rework |
| --- | --- | --- |
| `OV/page/overview-page.tsx` | q-hero-page (done), O1 steps 3–4 (`chaptersVisible`, memo wrappers, `useOverviewLayout`), phase 1 (figures region becomes the journal page), phase 3 (news), phase 8 (year announcement), phase 6 (reads and copies `PageContent`) | O1 → 1 → 2 → 3 → 5 → 8 (`interfaces.md`). Phase 2 touches only the end of the JSX and one new local, `endingOut`, and leaves `<JournalEnding ground={groundOnly} />` before `HiddenFooter` for phase 6 to copy. |
| `OV/page/overview-page.test.tsx` | q-hero-page (done), O1 (its page test), phase 1 (order and entries tests), phases 3, 5, 8 (append) | O1 → 1 → 2 → 3 → 5 → 8. Phase 1 renames the four region queries to "Latest in the journal" and rewrites the order test at `'reads mobile controls and facts before the map…'`; phase 2 then edits only the four T9 lines and the first-run test's wait (P2.3 Tests), and appends three cases. |
| `OV/copy.ts` | phase 1 (after `tomorrow`), phase 8 (year keys); phases 3 and 5 do not edit it | 1 → 2 → 8. Phase 2 adds six keys after `showAllTravel` (`endLabel`, `endFirst`, `endOne`, `endMonth`, `passport`, `endBlank`) and deletes three (`inJournal`, `since`, `sinceSecond`). Phase 8 adds its year keys (`yearBegan`, `yearEndingLabel` among them; no `yearBeganName`, ruling R2). |
| `OV/layout/hidden-footer.tsx`, `hidden-footer.test.tsx` | T9 (done) | After T9 (it is). No later phase touches them. |
| `OV/layout/layout.css` | T9, S12 (done) | After them; phase 2 deletes one rule. |
| `DESIGN.md` | repairs' contract agent (has added T9's paragraph, now line 625), phase 1 (:535–:551 at the base), phase 3, phase 8 ("**States.**", "**Gate rule.**"), phase 7 would edit "Bento and sheets" (not built) | After the contract agent (done for T9). Insert the new paragraph by its neighbours (after the section table, before `### Chapter cards`), not by line number. |
| `docs/adr/0013-overview-journal-and-maps-client-decisions.md` | the contract agent, every phase | Append the bullet by its neighbour (`**Chapter code wait**`), not by line number. |
| `OV/page/ending.ts`, `OV/page/journal-ending.tsx`, `journal-ending.css` (new) | phase 8 P8.5 (year ending); phase 6 copies `JournalEnding`'s mount | 2 → 8. Phase 8 does not touch `firstEntry`: its `firstOfYear` lives in its own `OV/hero/year-line.ts`. It edits `JournalEnding` to read `filter` and `scope`, and on a year page renders the same module-private `EntryLine` with `template={fill(t(S.yearBegan, locale), { year: String(year) })}`, the year's first row and `date={formatDayMonth(locale, row.date)}`, and `t(S.yearEndingLabel, locale)` as the section name. Phase 2 must leave `EntryLine({ template, row, date })` taking exactly those three props. |
| `packages/shared/src/overview/next.ts`, `OV/hero/entries.ts` | phase 1 (creates `compareEntries`, `places`, `directionText`) | Read only here. |

## Decisions taken

1. **T9's line is replaced, not kept or extended.** The brief wants one ending ("without two endings on one page") that stays under a zero result; T9's line is absent at zero by construction (it lives in `HiddenFooter`, mounted only when `chaptersOut`) and duplicates the totals in the journal page. Phase 2 deletes the line, its props, keys, CSS and tests, and keeps the hidden-sections control unchanged after the new ending.
2. **Where the ending mounts.** It is its own component outside `HiddenFooter`, because the footer is mounted only with chapters while the ending must show under zero and Ground.
3. **When it mounts.** `!firstRun && (!chaptersShown || chaptersVisible)` (O1's name; O1 lands first): with chapters, in the same render as them (no jump under the 250 ms hold or before hydration, where `mobile` is `null`); without chapters, at first paint. The brief's "first paint is final" is kept by never showing something that will move.
4. **English date order (changed by ruling R1).** Was: day first through a new `en-GB` formatter, following the brief's drafts and the Next strip. Now: the app's `formatDateOnly(locale, date, 'long')`, "March 14, 2019", the order the Journal prints the same flight in; no new formatter (`entryDay` is gone). Russian is unchanged («14 марта 2019 г.»).
5. **Button name (changed by ruling R2).** Was: `aria-label` "Open the first flight: {date}, {from} to {to}", which does not contain the visible sentence. Now: no `aria-label`; the name is the visible sentence as printed, and `S.endFirstName` is not added. No visually hidden suffix either: the button role already says it acts, and a suffix would make the name longer than the line a speech user reads. The Next strip's own `aria-label` is phase 1's to change, not this phase's.
6. **"One entry so far." has no button.** The one flight is already the top entry of the journal page; a second button for it at the foot adds a tab stop with nothing new.
7. **Aggregate prints a month even at day resolution.** The brief says aggregate has "no exact dates", but the server sends `aggregateResolution: 'day'` with day dates (`functions/api/_services/overviewData.ts`). The code wins on the facts, the brief on the behaviour: aggregate rows are groups (`group.id = Math.min(…)`), so none is one flight; `useOpenFlight` and `NextStrip` already refuse aggregate. The month is the earliest group's.
8. **Door at zero stamps reads "Passport" alone,** so a new journal is not told "0 countries and territories".
9. **The door's count is not scoped and has no "last published" note.** It is the same number the Passport page shows, from the same read; the hero keeps its own source note.
10. **The door's style** copies Open in Journal (`.ov3-hero-journal a`: 14/21 600 `--accent-text`, chevron), so the page's two doors read as one kind.
11. **Import is secondary and Add is ghost** in the blank-line state (the zero page's Button + ghost pair), because at the foot of a full page neither is the page's primary action; first run keeps primary + secondary.
12. **No globe hover from the first entry.** The globe is far above the ending; highlighting a route off screen helps nobody, and the brief's hover rule is for the entries.
13. **Ground scope section has no name,** so a lone Passport link is not a landmark called "Start of the journal".
14. **Dev fixture route.** The first entry is text there, as Next is (`ownerKey === 'dev'`), so opening is tested in the signed-in Playwright suite. The fixture route returns 404 in a production build (`apps/next/src/app/dev/overview/page.tsx`: `if (process.env.NODE_ENV === 'production') notFound()`), so the fixture cases run under `next dev` on `http://localhost`, never in the `pnpm next:preview` suite.
15. **Place names and order** (changed by `interfaces.md`). Phase 1 owns the City names rule (`cityNames`, `places`), the one-flight route string (`directionText`) and the entry order (`compareEntries`); phase 2 imports all three and keeps no fallback copy. If one is missing at build time, phase 1 has not landed: stop.
16. **"Nothing booked"** means `all.next.length === 0`: the same test that decides whether Next renders, so the page never shows both a Next row and "Nothing booked". A past-dated booking still counts as booked, as it does for Next.
17. **The ending's first entry is the whole journal's at every filter,** as T9's line was (`all`), until phase 8 adds "Ending on a year page".
18. **No memo wrapper.** `JournalEnding` reads `useOverview()` and so re-renders with the data context anyway; its derived value is memoised on the payload, which is what matters.
19. **Links are `NavigationLink`** (new). O2-1 lands before any redesign phase and its acceptance is that no Overview file imports `next/link`; the door and the two blank-line actions would break it.
20. **The first-entry line is a reusable private `EntryLine({ template, row, date })`** (changed by `interfaces.md`). Phase 8 prints its year ending "as the same button phase 2 uses" with a day-and-month date ("January 5"), which `formatDateOnly(…, 'long')` cannot print; so the caller formats the date and `EntryLine` takes it as a string, beside the template and the row.
21. **The sentence sits in one text span** (new). Both `.ui-button > span` and the `p` are flex containers with a gap; without one wrapping span the gap would split "…2014:", the mono codes and the full stop.
22. **The door's chevron keeps the link colour** (changed). The spec muted it, while Open in Journal, which the door copies, keeps its chevron in `--accent-text`; only the first entry's chevron is muted (a quiet affordance on a `--text` sentence; Next's chevron takes the button's `--text`, so this is a choice, not a copy).
23. **No regression test for «со»** (changed). The ending has no preposition, so a second-day test could not fail against any old behaviour.
24. **Transitions follow ruling R6** (changed by `interfaces.md`, conflict 16). Was: the button primitive's `transform`, `background-color` and `color` transitions kept on the first entry and the two links. Now: the first-entry button `transition: none`; Import and Add `transition-property: transform` (their press scale only). No background or colour fade anywhere in the ending.
25. **No hover fill on the first entry** (new). The ghost primitive's `--hover-surface` fill on a button with zero padding would sit flush against the letters; the sentence underlines on hover instead, as the Passport door and Open in Journal do.

## Not in this phase

- "Ending on a year page" ("2025 began on 11 January: Moscow → Tbilisi.") and the year arrows: phase 8.
- Moving "Countries on the map" under the shelf, above the ending, as the brief's diagrams draw it: phase 7, not being built. The countries disclosure stays in the globe band.
- A second Journal link at the ending: cut by the brief (6.2).
- News, "New" marks, the seen record: phase 3. The ending never says what is new.
- Any motion: the ending has none (4.5, "Lead, marks, entries, pills, totals…": none).
- Next moved to the page's end: cut (6.2). Next stays the top entry; the blank-line state is the ending's only reference to bookings.
- A narrator line in the ending: none is added (4.4).
- Trips: when Trips lands, the first entry may become a trip; not now (7.1).
- Ground trips as first entries: entries are flights (6.2 "Ground trips interleaved in the entries").
- Changing `DESIGN.md:9`'s hairline list or any other existing `DESIGN.md` sentence besides deleting T9's.
- Any server, payload, prefs or D1 change.

## Interfaces for other phases

- Creates `OV/page/ending.ts`: `export type FirstEntry = { kind: 'flight'; row: OverviewRow } | { kind: 'one'; row: OverviewRow } | { kind: 'month'; month: string }` and `export function firstEntry(payload: OverviewPayload): FirstEntry | null` (`month` is `YYYY-MM`).
- Creates `OV/page/journal-ending.tsx`: `export function JournalEnding({ ground }: { ground: boolean })`, root `<section className="ov3-journal-end" data-region="ending">`, named by `S.endLabel` except under Ground; module-private `EntryLine({ template, row, date }: { template: string; row: OverviewRow; date: string })`, which prints `template` with `{date}` (the already formatted day its caller passes: `formatDateOnly(locale, row.date, 'long')` here) and `{route}` (`directionText(places(row, payload.refs, locale))`, codes in mono), reads `useOverview()` and `useOpenFlight()` itself, and is a button opening `row.id`, with no `aria-label` and no hidden text, when `!aggregate && ownerKey !== 'dev'`, else a `p`. Phase 8 P8.5 edits this file to pass its year template, the year's row, `formatDayMonth(locale, row.date)` and its own label. Under ruling R2 phase 8's `yearBeganName` has no use: the year button's name is its visible sentence.
- Creates `OV/page/journal-ending.css` classes: `ov3-journal-end`, `ov3-journal-end-row`, `ov3-journal-end-first`, `ov3-journal-end-text`, `ov3-journal-end-codes`, `ov3-journal-end-door`, `ov3-journal-end-blank`, `ov3-journal-end-actions`.
- Copy keys in `S`: `endLabel`, `endFirst`, `endOne`, `endMonth`, `passport`, `endBlank`. Deletes `inJournal`, `since`, `sinceSecond`.
- `HiddenFooter` returns to `({ hidden, onShow }: { hidden: SectionId[]; onShow: (id: SectionId | 'all') => void })`.
- Consumes: phase 1's `places`, `directionText` (`OV/hero/entries.ts`) and `compareEntries` (`packages/shared/src/overview/next.ts`), O1's `chaptersVisible`, O2-1's `NavigationLink`, existing `useOpenFlight`, `formatDateOnly`, `formatMonthYear`, `formatCount`, `forms.countries`, `S.import`, `S.add`.

## Playwright cases (written in the final pass)

Runner. The fixture route `/dev/overview` answers 404 in a production build (`if (process.env.NODE_ENV === 'production') notFound()` in `apps/next/src/app/dev/overview/page.tsx`), and the default suite (`apps/next/tests/playwright.config.ts`) runs `pnpm next:preview` at `http://127.0.0.1`. Cases E1 to E7 and E9 therefore run against `next dev` at `http://localhost:<port>` (the route hydrates only on `localhost`), in `apps/next/tests/prototype/dev.config.ts` (the one dev-server config, written in the final pass: `testDir` `apps/next/tests/prototype`, `testMatch` `'**/*.proto.ts'`, `storageState` seeding `kuuki-kuukies=1`). The fixture route renders with `ownerKey="dev"` (`apps/next/src/app/dev/overview/dev-overview.tsx`), so its first entry is always a `p`, never a button; fixtures are `board` (default), `n1`, `zero` (board filtered to 2016 and QR), `aggregate` (`n5001`) and `empty` (`n0`), with `&theme=dark` and `&locale=ru`. For Russian also set the cookie `kuuki_locale=ru` for `localhost`. E8 runs in the default suite (`apps/next/tests/playwright.config.ts`, `testMatch '**/*.test.ts'`, production preview), signed in. Files: `apps/next/tests/prototype/overview-ending.proto.ts` (E1 to E7, E9) and a case in `apps/next/tests/overview-ending.test.ts` (E8). Match the no-break space before the arrow with `\s`, never a pasted character. No capture is committed (ruling R3); any screenshot taken while writing these cases stays in the scratchpad `proto/` folder.

- **E1 Place and no hairline.** Fixture `board`, light, EN; viewports 1440×900, 1024×720, 390×844. Steps: wait for `[data-region="ending"]`, scroll to the bottom. Expected: the ending's top minus the largest bottom of any `[data-section]` (desktop; the last one in DOM order can sit in the shorter lane) is 24 to 27px at 1440×900 when the bento has `data-lanes="2"` (lane spans round up to 4px, P2.2 Change 3) and 24px ±1 at 1024×720 (`data-lanes="1"`); the ending's top minus the bottom of `[data-surface="tiles"]` (390) is 24px ±1; the ending precedes and sits above `[data-region="hidden"]`; on the ending `border-top-style` is `none`, `box-shadow` is `none`, `background-color` is `rgba(0, 0, 0, 0)`.
- **E2 Content.** Fixture `board` at 1440×900 EN: a `p` inside the ending has text matching `/^It started on March 28, 2014: Doha\s→ Dubai\.$/` and the ending has no button (dev route opens nothing); link "Passport · 14 countries and territories" has `href="/passport"`; no text "Nothing booked". Fixture `n1` at 390×844 EN: "One entry so far.", link "Passport · 1 country or territory", "Nothing booked. The next line is blank.", links "Import flights" (`/import`) and "Add manually" (`/add`); RU: «Пока одна запись.», «Паспорт · 1 страна или территория», «Ничего не забронировано. Следующая строка пуста.», «Импортировать перелёты», «Добавить вручную».
- **E3 Zero result.** Fixture `zero` at 1440×900 and 390×844 EN. Expected: heading "Nothing matches" is visible, and the ending, after it in document order, holds the first-entry sentence and the Passport link.
- **E4 Aggregate and first run.** Fixture `aggregate` at 1440×900 EN: the ending reads "The first entry: January 2020." and contains no `button`; no "Nothing booked" (n5001 has 174 upcoming rows). Fixture `empty`: no `[data-region="ending"]` and no link named /^Passport/.
- **E5 Narrow and large text.** Fixtures `n1` and `board`, EN and RU, at 320×640 and at 390×844 with `document.documentElement.style.fontSize = '200%'`. Expected: `document.documentElement.scrollWidth <= innerWidth`; every element inside the ending has `scrollWidth <= clientWidth` (nothing clipped); no element in it has `text-overflow: ellipsis`, a `-webkit-line-clamp` other than `none`, or `white-space: nowrap`.
- **E6 Dark.** Fixtures `board` and `n1` with `&theme=dark`, 390×844, EN. Expected: the door's computed `color` equals the computed `--accent-text` on `:root`; the blank line's equals `--text-muted`; each has a contrast ratio of at least 4.5:1 against the computed `body` background.
- **E7 Motion.** Fixture `n1` at 390×844 with `reducedMotion: 'reduce'` and with `'no-preference'`. Expected: every element inside the ending has `animation-name: none`; the Import and Add links have `transition-property: transform`; every other element inside the ending (the Passport door included) has every `transition-duration` value at `0s`. The first-entry button does not exist on this route (`ownerKey="dev"`); its check, `transition-property: none` or a zero duration, is in E8.
- **E8 Opens the flight (signed in, default suite).** `signIn(page, baseURL)` (a@example.test) from `apps/next/tests/helpers.ts`; open `/add`, `fillManualFlight(page)`, then fill "Other date" with `2001-01-01` and save the flight as the existing capture tests do; go to `/overview` at 1440×900; wait for the ending. Expected: a button named /^It started on January 1, 2001: / exists and has no `aria-label` attribute; its computed `transition-property` is `none` or every `transition-duration` is `0s` (ruling R6); focus it with the keyboard and press Enter: a `dialog` opens; press Escape: the dialog closes and the same button has focus. A date before any fixture flight keeps this independent of what other tests add to the shared account. `fillManualFlight` (`apps/next/tests/helpers.ts`) fills "Other date" with `2025-06-01` and the route JFK → BOS; overwrite the date after it.
- **E9 Keyboard order.** Fixture `board` at 1440×900 EN. Steps: hide one chapter through its options menu ("Hide") and wait for "1 hidden section"; focus the Passport link. Expected: Shift+Tab moves focus into the last `[data-section]` (the first entry is a `p` on this route); Tab from the Passport link lands on the button with `data-section-show` ("Show").

## Verification

Date: 2026-12-02. Claims tested: 82 (file paths, names, signatures, CSS rules and tokens, copy keys, fixture facts computed from `board`, `n1`, `n0`, `n5001`, handler behaviour in `passport.ts` and `overviewData.ts`, DESIGN.md, GLOSSARY.md and ADR 0013 text, the dev route and the Playwright runner).

Corrections:

- `S.mapLink` ("Open Passport map") does not exist in `OV/copy.ts`; the Status line now says so.
- `n1.json`'s row is `awaiting` with a null departure, not `logged`.
- DESIGN.md already holds T9's paragraph (line 625, added by the contract agent); the "pending / if added" wording is replaced by a definite delete. "Bento and sheets" is line 556 and `### Chapter cards` line 568, not 557 and 569.
- The non-interactive Next row is a focusable `div`, not "a plain element".
- `Link` from `next/link` would break O2-1's acceptance (no `next/link` under Overview); every link is now `NavigationLink`.
- The door CSS lacked `line-height`, so it would have been 14/24, not the claimed 14/21 of `.ov3-hero-journal a`; `line-height: 1.5` added. Its chevron was muted while the Journal link's is not.
- `display: flex` on `.ov3-journal-end-first` competed with `.ui-button`'s `inline-grid` at equal specificity; `display` now applies to the `p` only.
- The flex gap of `.ui-button > span` and of the `p` would have split the sentence around the mono codes and before the full stop; the sentence now sits in one `.ov3-journal-end-text` span.
- Playwright on `/dev/overview` "after `pnpm next:build`" cannot run: the route is `notFound()` in production and the suite runs the production preview at 127.0.0.1. Moved to the final section with a `next dev` localhost runner; the signed-in case no longer assumes an empty account ("One entry so far." after one added flight) and uses an early-dated flight instead.
- Test label "same day, later departure" described an earlier departure; renamed.
- Phase 1's spec exports `places` with this phase's exact signature from `OV/hero/entries.ts`; the conditional "if phase 1 exported" is now a direct import with a fallback. (Superseded in the second pass: no fallback; `places`, `directionText`, `compareEntries` are imported, and a missing one stops the build.)
- Phase 8 does not "extend `firstEntry` with an optional period"; it adds `firstOfYear` in its own file and reuses the ending's button. Shared-files row corrected; `EntryLine` is the attachment point.
- Copy keys added are six, not seven (`endFirstName` dropped).
- Removal of T9 confirmed safe: `inJournal`, `since`, `sinceSecond` and `.ov3-ending` have no reader outside `hidden-footer.tsx`, `hidden-footer.test.tsx`, `layout.css` and the four lines of `overview-page.test.tsx`; ADR 0013 and GLOSSARY.md never mention them; `all.figures.firstDate` stays (phase 8 reads it).

Rulings applied: R1 (dates through `formatDateOnly` long; `entryDay` and its `en-GB` formatter removed; every example and test string rewritten), R2 (no `aria-label` on the first entry; its name is the printed sentence; `S.endFirstName` removed; tests assert the name), R4 (no-break space before the arrow through `noBreak`), R5 (strings stay in `OV/copy.ts`, which DESIGN.md "Every string is written in RU and EN together with real plural forms (inline `{en, ru}` pairs …)" and CODING_STANDARDS.md review call 6 allow), R6 (no animation; superseded below: the first-entry button `transition: none`, Import and Add `transition-property: transform`), R7 (no context state, no migration), R8 (nothing depends on phase 7), R9 (Playwright moved to the final section).

Decisions changed: 3 (O1's `chaptersVisible`), 4 (date order), 5 (button name), 14 (where fixture cases run), 15 (direct import of `places`), 22 (door chevron colour), 23 (no «со» test); added 19 to 21 (`NavigationLink`, reusable `EntryLine`, one text span). The "empty footer" unit test was dropped because it passes against the old code.

Open: none. The comparator question is settled in `interfaces.md`: `compareEntries` in `packages/shared/src/overview/next.ts` (phase 1).

### Second pass (2026-12-02, against `interfaces.md` and the working tree)

Applied from `interfaces.md` "Edits per phase / phase-2.md":

1. P2.1 Change 1: `firstEntry` keeps the lowest `compareEntries` result (`@kuuki/shared/overview/next`) in one pass; the `places` fallback paragraphs, its `airportAliases` Data row and its test row are deleted.
2. P2.2 Change 2: `EntryLine({ template, row, date }: { template: string; row: OverviewRow; date: string })`; the caller passes `formatDateOnly(locale, row.date, 'long')`; the route is `directionText(places(row, payload.refs, locale))`; `noBreak` is no longer imported, `directionText` and `type OverviewRow` are.
3. P2.2 Change 3: `.ov3-journal-end-first.ui-button` gets `transition: none`; `.ov3-journal-end-actions .ui-button { transition-property: transform; }` added (R6).
4. E7 rewritten (links `transition-property: transform`); the first-entry button's check moved to E8, because the fixture route never renders that button.
5. Runner: `apps/next/tests/prototype/dev.config.ts`; file `apps/next/tests/prototype/overview-ending.proto.ts`.
6. Interfaces for other phases: `EntryLine({ template, row, date })`; consumes `places`, `directionText`, `compareEntries`.
7. "Open" settled. Depends on, Shared files, Decisions 3, 15, 20 and the Build notes now name phase 1's and O1's exports exactly and say to stop when one is missing.

Re-tested (ten claims with the highest build cost), with what was found:

1. `useOpenFlight()` (`OV/store/open-flight.tsx`): returns `(id: number) => void`, refuses `aggregate`, `ownerKey === 'dev'` and non-positive ids, calls `navigation.captureOpener()` then `pushState` with `flight=<id>`. Holds; `EntryLine` now calls it itself because its props are only `template`, `row`, `date`.
2. `Button` (`apps/next/src/client/ui/button.tsx`): non-string children in one `<span>`, `static` sets `data-static="true"`, `aria-label` only if passed. Holds. `ui.css`: `.ui-button` transitions `transform`, `background-color`, `color`, and the reduced-motion rule keeps the two fades; ghost hover paints `--hover-surface` at specificity (0,3,0). Found: with `padding: 0` that fill would hug the glyphs and the spec's equal-specificity hover rule would depend on stylesheet order. Fixed with a (0,4,0) `background: transparent` hover rule and the underline set on `.ov3-journal-end-text`.
3. `formatDateOnly('en'|'ru', …, 'long')` gives "March 28, 2014" / «28 марта 2014 г.» with ordinary spaces (bytes checked in `format.test.ts`); `formatMonthYear(locale, 'YYYY-MM')` defaults to `'long'` ("January 2020" / «январь 2020 г.»); `formatCount` with `forms.countries` gives the five Russian forms in the Copy table. Holds.
4. Fixtures (computed): board has 71 rows, 69 counted, upcoming ids 70 and 71; the earliest counted row is id 1 (2014-03-28, 05:00Z, DOH → DXB, EK, alone on its date) and `rows[0]` is id 1; four BA rows exist; `passport.countries` 14 without `CL`; DOH Doha, DXB Dubai, IST Istanbul, TBS Tbilisi. `n1`: one awaiting row (TBS → IST, null departure), `passport.countries` 1, no booking. `n0`: no rows, passport zero, `derivedReady` true. `n5001`: `aggregate`, no `aggregateResolution`, 467 counted, 174 upcoming, earliest 2020-01-01. `airportAliases`: SVO, DME, VKO, TBS, IST. Holds.
5. `all.next` for aggregate: `nextFlights` has no aggregate guard and `computeOverview` passes it every upcoming row, so n5001 has 174 bookings and no blank line. Holds. `scopeFor(store, {})` is non-null for any payload.
6. `PageContent` (`OV/page/overview-page.tsx`): `chaptersShown`, `chaptersHeld`, `chaptersOut`, `groundOnly`, `zero`, `firstRun` as quoted; `.ov3-layout-status` is `position: absolute`; `HiddenFooter` gets `flights` and `since`; the main branch renders only with `scope`, `all` and `payload`. O1's `chaptersVisible` is defined in `specs/optimize.md` step 4. Holds.
7. `hidden-footer.tsx` imports: found `noBreak` also unused after the line goes, and `S`, `fill`, `forms` all unused (the control's strings are inline pairs). P2.3 Change 2 now names the two resulting import lines.
8. Page test edits: found the first-run test's `waitFor(getByRole('link', { name: 'Import flights' }))` would pass early on the ending's own blank-line link (its one-row payload has no booking, and `useChaptersLoaded` keeps a module-level set, so chapters can be out at once in a later test). Fixed: wait for the Fullscreen button to go. Found the "ending waits for the chapters" case vacuous for the same reason; rewritten as a server render (no ending in the unfiltered HTML, the ending in the zero-result HTML) with a fresh-file fallback. The zero, Ground (`withGround`, `passport.countries` 14) and announcement edits hold.
9. Spacing: `.ov3-page` gap 16px plus 8px margin is 24px under tiles and a one-lane bento, but `.ov3-bento[data-lanes='2']` (bento width at least 1360px) rounds each span up to 4px and has a -16px bottom margin, so the gap under the tallest card is 24 to 27px. Fixed in P2.2 Change 3's note and E1 (largest `[data-section]` bottom, not the last one in DOM order).
10. Fixture route (`apps/next/src/app/dev/overview/page.tsx`, `dev-overview.tsx`): `notFound()` in production, `ownerKey="dev"`, fixtures `empty`, `n1`, `aggregate`, `zero` (2016, QR), default board, `theme`, `locale`. So no case on that route can see the first-entry button: E7's button check moved to E8 (signed in). The default Playwright config matches only `**/*.test.ts`, so `.proto.ts` files never run in it. `fillManualFlight` fills `2025-06-01`, JFK → BOS, so E8 overwrites the date.

Also checked: DESIGN.md still holds T9's paragraph at line 625 (after the Narrator paragraph, before `## Journal redesign`), "**Bento and sheets.**" at 556, `### Chapter cards` at 568, and no "Page ending"; ADR 0013's `**Chapter code wait**` bullet is under "### Overview data, filters and page layout"; `S` has no `passport` key yet; the removal grep is now `\binJournal\b` so `inJournalControls` in `journal/use-journal-keys.ts` does not match.
