# Phase 6. Board prototype

Implementation spec for phase 6 of the brief `.scratch/overview-opens-at-today/spec.md` (approved 2026-12-02; the owner took option (a) on all four questions of section 7.3, so the board starts at 701px). Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Paths are relative to the worktree. `OV` = `apps/next/src/client/overview`. `DEV` = `apps/next/src/app/dev/overview`. Code is located by quoted content; line numbers are a hint only.

## Build notes

- **Starts after:** the audit repairs in the working tree (waves 1 and 2), O1 (steps 1 to 5 of `specs/optimize.md`) and O2, then phases 1, 2, 3, 4, 5 and 8 in that order (`interfaces.md`, "Build order"). Phase 6 is the last redesign phase built; it copies `PageContent` as those phases leave it.
- **Names it uses** (exactly as `interfaces.md` defines them). If one is missing, the phase that owns it has not landed: stop and report it; do not create it here and do not fall back to an older name.

  | Name | File | Owner | Used by |
  | --- | --- | --- | --- |
  | `useOverviewLayout()`, `useOverviewFilter()`; in `overview-page.tsx` `chaptersMounted` / `chaptersVisible` and the module-scope `memo` wrappers with the hoisted `globeTopLeft`; `Disclosure` `lazy` | `OV/store/overview-context.tsx`, `OV/page/overview-page.tsx`, `apps/next/src/client/ui/disclosure.tsx` | O1 | P6.2, P6.4 |
  | `JournalPage` (and `const Journal = memo(JournalPage)`), inside `[data-region="figures"]` | `OV/hero/journal-page.tsx`, `OV/page/overview-page.tsx` | 1 | P6.2 (copied band), P6.5 |
  | `JournalEnding`, `endingOut` | `OV/page/journal-ending.tsx`, `OV/page/overview-page.tsx` | 2 | P6.2 |
  | `OverviewPrefs.seen?: SeenRecord` | `packages/shared/src/overview/prefs.ts` | 3 | P6.1, P6.2 |
  | `NewsProvider`, `useNewsView`, `useNewsLeadText` | `OV/news/news-context.tsx` | 3 | P6.2 |
  | `markReason` (read by the copied `markFor`) | `OV/news/news-copy.ts` | 3 | P6.2 |
  | `SectionTile` prop `mark?: string` | `OV/mobile/section-tile.tsx` | 3 | P6.3 |
  | `fixture === 'news'` branch | `DEV/page.tsx` | 3 | P6.1 (kept), P6.2 test 1b, P6.5 matrix E |
  | `fixture === 'news-seen'` branch | `DEV/page.tsx` | 4 | P6.1 (kept) |
  | `ChapterIdContext` | `OV/layout/chapter-context.ts` | 5 | P6.4 |
  | `yearResultLine` and the `rest` key of the `announced` state | `OV/page/overview-page.tsx` (module-private) | 8 | P6.2 (copied) |

- **Needs O1:** P6.2 (it copies `PageContent` with O1's hooks, wrappers and deferred release) and P6.4 (it is fed by P6.2's `move`, `hide` and `say`, and hosts `FilterBar`, which reads `useOverviewFilter()`). P6.1 and P6.3 read no O1 name, but the files import one another (`DEV/page.tsx` → `BoardOverview` → `Shelf`, `Spread`), so build P6.1 to P6.4 as one change, then the ADR bullet (P6.6 Change 3).
- **Unit tests** (vitest only; run from the workspace root): `pnpm --filter @kuuki/next exec vitest run src/app/dev/overview` (runs `DEV/page.test.tsx` and `DEV/_board/board-overview.test.tsx`); then `pnpm --filter @kuuki/next exec vitest run src/client/overview/page/overview-page.test.tsx src/client/overview/mobile` as a guard that the production files phase 6 reads still pass unchanged; `pnpm typecheck` and `pnpm lint`.
- Playwright cases are written in the final pass. So are the capture harness (P6.5), its run and P6.6 Changes 1 and 2.

## Summary

After this phase the owner can open `/dev/overview?board=1` on a local `next dev` server and see the page phase 7 would ship above 700px: the journal page and globe exactly as production draws them, then a **shelf** of chapter tiles (the phone tiles, laid out 3, 4 or 7 to a row by viewport), the countries disclosure under the shelf, the ending and hidden-section restore. Pressing a tile opens a **spread**: a large dialog with a pinned header (Previous, chapter name with "2 of 7", Next, ⋯, Close), a pager bar, the filter bar and the chapter in today's wide card anatomy with its Details open. Previous and Next, and ← → on them, turn chapters; Escape returns to the tile of the chapter showing.

Who builds what (ruling R9): the phase implementer writes P6.1 to P6.4, their vitest tests and the ADR bullet of P6.6. The capture harness (P6.5), its run, the measured rewrite of the brief and the sign-off note (P6.6 Changes 1 and 2) are done in the final pass, from the section "Playwright cases (written in the final pass)" at the end of this spec.

How production stays untouched: `/dev/*` routes are kept out of production only by the runtime gate `if (process.env.NODE_ENV === 'production') notFound()` at the top of each dev page (`DEV/page.tsx`, `apps/next/src/app/dev/gallery/page.tsx`, `apps/next/src/app/dev/stamps/page.tsx`; the stamps review route returns a bare 404 the same way). There is no `next.config.ts`, `worker.ts` or middleware exclusion, so OpenNext still compiles the dev route and its client chunks into the Worker build; they are unreachable because the page throws `notFound()` before rendering anything. Everything phase 6 adds lives under `DEV/` (`dev-shell.tsx`, `_board/*`) or `apps/next/tests/prototype/`, and no file outside those folders imports it (acceptance in P6.2: `git grep -n "_board\|dev-shell" -- apps/next/src ':!apps/next/src/app/dev'` prints nothing).

The owner also gets, for the four fixtures `board`, `n1`, `aggregate` and `zero` at 1024 × 720, 1440 × 900, 1920 × 1080 and 2560 × 1440, in EN and RU, light and dark (and the `news` fixture at 1024 × 720 and 1440 × 900, EN light, for the news day): screenshots of the board beside screenshots of today's page in the same shell, a JSON file of measured heights, the brief's section 4.2 rewritten with those measurements, and a note in `docs/plans` that asks for a sign-off or a decline. Phase 7 starts only after the owner writes that decision.

What stays exactly as it is: every production file under `apps/next/src/client/**`, `apps/next/src/app/(member)/**`, `packages/**`, `functions/**`; `/overview`; `DESIGN.md`; `GLOSSARY.md`; `/dev/overview` without `board=1` still renders today's `OverviewPage` with the same fixtures, theme and locale switches (it gains the header stand-in and page gutter described in P6.1, so it looks like production). `/dev/overview` still returns 404 in a production build.

### What the prototype must let the owner judge

The brief calls phase 7 a one-way door (risk 1: the desktop face loses every chart, the masonry and its tests go, a recorded decision is reversed). The prototype must make each of these a thing seen, not argued:

| # | Judgement | Where it is seen |
| --- | --- | --- |
| J1 | At 1440 × 900 on a rest day the filters, journal page, globe and all seven tiles fit one viewport; what a news day adds. | `board-board-1440x900-*.png`; `shelf.bottom` against 900 in `measurements.json`; news day: `board-news-1440x900-en-light.png` and its `shelf.bottom` (matrix E) |
| J2 | At 1024 × 720 the first tile row's names are above the fold. | `board-board-1024x720-*.png`; `firstRowNamesBottom` against 720 |
| J3 | Short values and figures read at 137 × 112 in seven columns, and tile heights are even in EN and RU. | 1440 and 1920 captures, tile heights in `measurements.json` |
| J4 | The 196 × 160 figure box (3/4-column tiers and ≥1800px) is worth its height. The box is reserved; the figure inside is today's 137 × 112 drawing (Decision D5). | 1024, 1920, 2560 captures |
| J5 | The spread: its size, the reading column (headline, narrator, chart, details), paging by name, focus and Escape. | spread captures; keyboard run in P6.5 |
| J6 | What is lost: no chart on the desktop face. | `today-…` captures beside `board-…` at the same size |
| J7 | Whether tablets (701–1023) want the board (open question 3, answered (a), "pending the prototype"). | the extra 768 × 1024 capture |
| J8 | Russian lengths in tiles, spread header and pager names. | `…-ru-…` captures |
| J9 | Page length against today. | `pageHeight` for `board` and `today` |

## Depends on

Build order is 1, 2, 3, 4, 5, 8, 6. Phase 6 reads production code and copies a part of it, so it is built last, against the tree as those phases and the repairs leave it.

| Dependency | What phase 6 uses from it |
| --- | --- |
| Repair O1, store split (`specs/optimize.md` "Step 1", not in the tree yet: `grep -rn useOverviewLayout apps/next/src` finds nothing today) | `useOverviewLayout()` returning `{ layout, replayPaused, setLayout, setReplayPaused }`; `useOverview()` without `layout`/`setLayout`. Step 3's `memo` wrappers on `SECTIONS[id].Tile` and `chapter()`, and its module-scope page wrappers and hoisted `globeTopLeft` in `overview-page.tsx` (module-private, so P6.2 copies them). Step 4's `const chaptersMounted = useDeferredValue(chaptersOut)` and `const chaptersVisible = chaptersOut && chaptersMounted`. `useAppliedFacets(filter)` taking the filter (only matters because `SectionSheet` is reused). O1 lands before every redesign phase, so these exist when phase 6 is built. |
| Repair O1 step 5, lazy Details | `Disclosure` `lazy` on `ChapterCard`'s Details: the spread's Details open (P6.4) then mounts the band's content on first open. Nothing in phase 6 depends on it being on or off. |
| Wave 2 of the audit repairs (`impl/requests-wave2.md`, q-hero-page items 4, 5, 6) | In `OV/page/overview-page.tsx`: the page status region and its `say` logic (S6), `HiddenFooter` with `flights`/`since` (T9; phase 2 removes those two props), `FlightsOnly onShowAll` in Ground (S2), `blank={firstRun}` on the globe (S11). P6.2 copies them as they stand after phases 1 to 8. |
| Phase 1, entries on the face | `JournalPage` (`OV/hero/journal-page.tsx`, root `section.ov3-journal-page`) rendered inside `[data-region="figures"]`, which phase 1 keeps with its `data-first-run` attribute (its children become `JournalPage` plus `FirstRun`, `ZeroResult` or, in Ground, `HeroPanel`; `NextStrip` is deleted); `const Journal = memo(JournalPage)` beside O1's wrappers; the left column from 1024px; the globe's first centre. P6.2 copies whatever `PageContent` renders in `.ov3-globe-band`. |
| Phase 2, an ending | `JournalEnding` (`OV/page/journal-ending.tsx`, root `section.ov3-journal-end[data-region="ending"]`), rendered as `<JournalEnding ground={groundOnly} />` before `HiddenFooter` when `endingOut = !firstRun && (!chaptersShown \|\| chaptersVisible)`. Copied as rendered. |
| Phase 3, Since and New | `NewsProvider`, `useNewsView`, `useNewsLeadText` (`OV/news/news-context.tsx`) and `markReason` (`OV/news/news-copy.ts`): `BoardOverview` wraps `BoardContent` in `<NewsProvider seen={prefs.seen ?? null} live={false}>` as `OverviewPage` wraps `PageContent`, and `BoardContent` copies the lead announcement (`useNewsLeadText`, `leadKey`) and `markFor`. `SectionTile`'s `mark?: string` prop, which the `Shelf` fills from `markFor` (P6.3). `OverviewPrefs.seen`. The `fixture === 'news'` branch in `DEV/page.tsx` (kept; measured in matrix E, Decision D19). |
| Phase 4, one arc | The `fixture === 'news-seen'` branch in `DEV/page.tsx` (kept). Nothing else: the arc lives inside `OverviewGlobe`, which the board renders unchanged. |
| Phase 5, sentence headlines | The sentence hero inside each chapter (seen in the spread) and the tile's accessible description. `ChapterIdContext` (`OV/layout/chapter-context.ts`, P5.5), which the spread provides so `ChapterCard` draws the narrator (Decision D13). |
| Phase 8, year arrows | `yearResultLine(scope, filter, locale)` (module-private beside `resultLine` in `overview-page.tsx`) and the `rest` key of `PageContent`'s `announced` state, both copied by P6.2. The arrows live in `FilterBar` and appear in the page's bar and in the spread's bar. |

## P6.1 The board switch and a production-like shell on `/dev/overview`

### Status

`DEV/page.tsx` is the route. It is gated and picks a fixture:

```tsx
export const dynamic = 'force-dynamic'
export default async function DevOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ fixture?: string; theme?: string; locale?: string }>
}) {
  if (process.env.NODE_ENV === 'production') notFound()
```

Fixtures: `fixture === 'empty'` → `n0.json`, `'n1'` → `n1.json`, `'aggregate'` → `n5001.json`, anything else → `board.json`; `fixture === 'zero'` keeps `board.json` and sets `prefs.filter = { period: { years: [2016] }, airlines: ['QR'] }`. All under `packages/shared/src/overview/__fixtures__/`. Phases 3 and 4 add two branches beside the `zero` line, both on `board.json` (the payload branch already picks it for any unknown fixture): `fixture === 'news'` sets `prefs.seen = { through: { date: '2026-07-23', ids: [68] }, from: null, until: null }`, so flight 69 (TBS → IST, 2026-09-24, 13 days before `generatedAt` `2026-10-07T09:00:00Z`) is the one new flight (phase 3, P3.11); `fixture === 'news-seen'` sets `prefs.seen = { through: { date: '2026-09-24', ids: [69] }, from: { date: '2026-07-23', ids: [68] }, until: '2026-10-07T21:00:00.000Z' }` (phase 4, P4.6). If either branch is missing when phase 6 starts, its phase has not landed: stop.

`DEV/dev-overview.tsx` renders `<main id="main"><OverviewPage … ownerKey="dev" name="" saver={saveLocally} live={false} /></main>` and calls `setTheme(theme)` in an effect; `const saveLocally = async (prefs: OverviewPrefs) => prefs` is module-private.

The route has no `layout.tsx`, so it renders under the root layout only: no `.site-header`, no `.page-shell`. Production `/overview` renders inside `MemberShell` (`apps/next/src/client/shell.tsx`): `<header className="site-header member-header">` (min height `--header-h`, 64px, 56px at ≤700) and `<PageShell>`, which is `<main id="main" className="page-shell" data-wide={pathname === '/overview' || undefined}>` (`apps/next/src/client/page-shell.tsx`). `.page-shell` pads `clamp(32px, 5vw, 48px) var(--page-gutter) 80px` (`apps/next/src/app/styles.css`), and `.page-shell[data-wide]` sets `--content-width: 2560px` and from 701px `--page-gutter: clamp(24px, calc(24px + (100vw - 1280px) / 40), 48px)` (`apps/next/src/app/shell.css`). Measurements taken on today's dev route would therefore miss the header and gutter that every number in brief section 4.2 assumes.

Locale on the client comes from `document.documentElement.lang` (`localeSnapshot` in `apps/next/src/client/preferences.tsx`), which the root layout sets from the `kuuki_locale` cookie (`apps/next/src/server/locale.ts`). `?locale=ru` alone renders Russian on the server and flips to English at hydration; the capture harness sets the cookie (P6.5).

The root layout also mounts `<Kuukies />` (`apps/next/src/client/kuukies.tsx`), which opens the cookie notice 800 ms after load unless `localStorage['kuuki-kuukies'] === '1'` (`kuukies-storage.ts`). The dev route shows it too; the default Playwright config seeds that key through `storageState`, and the capture harness must do the same (P6.5).

### Data

The fixtures above; `DEFAULT_PREFS` from `@kuuki/shared/overview/prefs`. No new data.

### Change

1. New `DEV/dev-shell.tsx` (`'use client'`):
   `export function DevShell({ theme, children }: { theme: 'light' | 'dark'; children: ReactNode })`. Moves the `useEffect(() => { setTheme(theme) }, [theme])` from `dev-overview.tsx` here. Renders
   `<><div className="site-header member-header" aria-hidden="true"><div className="site-header-inner" /></div><main id="main" className="page-shell" data-wide="">{children}</main></>`.
   The empty header reserves `--header-h` with production classes; it has no wordmark or controls.
2. `DEV/dev-overview.tsx`: export the saver (`export const saveLocally = async (prefs: OverviewPrefs) => prefs`); remove the effect, the `setTheme` import, the `theme` prop and the `<main>` wrapper; return `<OverviewPage payload prefs ownerKey="dev" name="" locale saver={saveLocally} live={false} />`.
3. `DEV/page.tsx`: add `board?: string` to the `searchParams` type; keep the `notFound()` gate first and the fixture selection unchanged, including the `news` (phase 3) and `news-seen` (phase 4) branches; return
   `<DevShell theme={…}>{board === '1' ? <BoardOverview payload={…} prefs={prefs} locale={…} /> : <DevOverview payload={…} prefs={prefs} locale={…} />}</DevShell>`
   with `BoardOverview` from `./_board/board-overview` (P6.2). The `_board` folder is a Next private folder, so it is never a route segment.

### Copy

None. The header stand-in has no text.

### Tests

New `DEV/page.test.tsx` (patterns: `apps/next/src/app/dev/stamps/page.test.tsx` calls the async page and reads `page.props`; `apps/next/src/app/dev/stamps/review/route.test.ts` stubs `NODE_ENV` to `'production'` for its 404 case; `afterEach(() => vi.unstubAllEnvs())`), with `vi.mock('next/navigation', () => ({ notFound: () => { throw new Error('NEXT_NOT_FOUND') } }))`, and `vi.mock('./_board/board-overview', () => ({ BoardOverview: () => null }))` and `vi.mock('./dev-overview', () => ({ DevOverview: () => null, saveLocally: async (prefs: unknown) => prefs }))`. The tests read which view the page returns and its props, never render it; the stubs keep the whole Overview client graph out of vitest's default `node` environment, and `type === BoardOverview` compares against the imported stub:

1. Production gate: with `NODE_ENV=production`, `DevOverviewPage({ searchParams: Promise.resolve({ board: '1' }) })` rejects with `NEXT_NOT_FOUND`. Regression for "never ships to production users".
2. Board switch: with `development` and `{ board: '1', fixture: 'n1' }`, the returned element's child has `type === BoardOverview` and `props.payload.rows` has length 1 (n1 holds one row, `TBS → IST`, 2020-01-01).
3. Today's page unchanged: with `{ fixture: 'aggregate' }` (no `board`), the child is `DevOverview` and `props.payload.mode === 'aggregate'`.
4. Zero: `{ board: '1', fixture: 'zero' }` passes `prefs.filter` equal to `{ period: { years: [2016] }, airlines: ['QR'] }`.
5. Theme: `{ theme: 'dark' }` gives `DevShell` `theme === 'dark'`; anything else `'light'`.
6. News fixtures kept: `{ board: '1', fixture: 'news' }` passes `prefs.seen` equal to `{ through: { date: '2026-07-23', ids: [68] }, from: null, until: null }` and a payload whose `generatedAt` is `2026-10-07T09:00:00Z` (`board.json`); `{ fixture: 'news-seen' }` (no `board`) passes `prefs.seen.through` equal to `{ date: '2026-09-24', ids: [69] }` to `DevOverview`. Regression for "phase 6 keeps both fixture branches".

Playwright: case PW-1 in "Playwright cases (written in the final pass)".

### Contract

None here (P6.6 holds the ADR bullet).

### Acceptance

- `/dev/overview` without `board=1` renders today's page, now under a 64px header band and the wide page gutter (test 3; PW-1 in the final pass).
- `/dev/overview?board=1` renders the board for every fixture (test 2; the final pass's capture matrix).
- With `NODE_ENV=production` the page throws `notFound()` before rendering either view (test 1). This is the only thing that keeps the route out of production; the route stays compiled into the Worker, as `/dev/gallery` and `/dev/stamps` are today.

### Edge states

No flights (`fixture=empty`): both views render first run (P6.2 keeps production's first-run branch). One flight, aggregate, zero: by fixture. Ground scope: no fixture has ground data (`ground` is `[]` in all four); covered by a unit test in P6.2. Dark theme: `theme=dark`. Reduced motion, Russian, 320px, 200% text: unaffected by this item; at ≤700 the header stand-in is `--header-h` 56px plus the 12px `.site-header` top padding (`padding-block-start: max(12px, env(safe-area-inset-top))`), 68px in all, like production's header. The stand-in has no tab bar, so on phones the page lacks production's `:root:has(.tab-bar) .page-shell` bottom padding; no capture is taken below 768px except the 320px overflow check.

### Size and risk

S. Low. Risk: agents that read `/dev/overview` for manual checks now see a header band and gutter; their selectors are unchanged.

## P6.2 Board page composition

### Status

`OV/page/overview-page.tsx` holds `OverviewPage` (provider + `PageContent` + `OverviewFlightSheet`). `PageContent` is not exported. It is being edited by wave 2 now and by O1 next; its shape at base, quoted:

- gates: `const locked = all ? layout.order.filter((id) => id !== 'rankings' && SECTION_GATES[id].gate(all).status === 'below') : []`, `const shown = ({ order, hidden }: typeof layout) => order.filter((id) => !hidden.includes(id) && !locked.includes(id))`, `const visible = groundOnly ? [] : shown(layout)`;
- states: `firstRun` (flights 0, empty filter, `derivedReady`, no ground, empty passport), `const zero = scope ? isZeroScope(scope, filter) : false`, `const groundOnly = scope?.figures.scope === 'ground'`, `const chaptersShown = !firstRun && !zero && !groundOnly`;
- the workspace: `<div className="ov3-overview-workspace">` with `.ov3-common-controls` (`<FilterBar />` unless fullscreen), `.ov3-globe-band` (`[data-region="figures"]`, the globe `<section className="ov3-globe-region ov-globe" …><OverviewGlobe … /></section>`, `<CountryList />`), then `<CountryRanks key={ownerKey} />`;
- chapters: `{chaptersOut ? (<><FlightsOnly />{mobile ? <tiles> : <bento>}</>) : groundOnly && !zero ? <FlightsOnly onShowAll={showAllTravel} /> : null}`, `SectionSheet` when `mobile === true`, the status region `.ov3-layout-status`, `HiddenFooter`;
- desktop-only machinery: `ChapterPreloads`, the 250 ms `chaptersHeld` timer, `useLanes`, `useReorder`, `useAirportOverviewRestoration`, `restoreMenuFocus`.

`OverviewProvider`, `useOverview` are exported from `OV/store/overview-context.tsx`; `OverviewFlightSheet` from `OV/store/open-flight.tsx`.

By the time phase 6 is built, O1, then phases 1, 2, 3, 5 and 8 have changed this file as `interfaces.md` ("Shared files", row `OV/page/overview-page.tsx`) lists: O1 reads `layout`/`setLayout` from `useOverviewLayout()`, adds module-scope `memo` wrappers, the hoisted `globeTopLeft` and `chaptersMounted`/`chaptersVisible`; phase 1 puts `JournalPage` (as `Journal`) into the figures region; phase 2 adds `endingOut` and `<JournalEnding ground={groundOnly} />` and drops `HiddenFooter`'s `flights`/`since`; phase 3 adds the `seenWriter` prop, the `NewsProvider` wrap in `OverviewPage`, the `useNewsLeadText`/`leadKey` announcement and `markFor`; phase 5 removes `SectionFrame`'s `narrator` prop; phase 8 adds `yearResultLine` and the `rest` key. The copy follows that tree, not the base quoted above.

### Data

From `useOverview()`: `scope`, `all`, `payload`, `filter`, `locale`, `ownerKey`, `isCurrent`, `actions`, `revalidate`. From `useOverviewLayout()` (O1): `layout`, `setLayout`. `SECTION_GATES` (`packages/shared/src/overview/goals.ts`), `isZeroScope` (`OV/store/scope-state.ts`), `isEmptyFilter` (`@kuuki/shared/overview/filter`), `useMobile()` (`apps/next/src/client/ui/use-mobile.ts`, `null` on the server and during hydration), `moveSection` (`OV/layout/reorder.ts`), `SECTIONS` (`OV/sections/registry.ts`). From phase 3: `NewsProvider`, `useNewsView()`, `useNewsLeadText()` (`OV/news/news-context.tsx`), `markReason` (`OV/news/news-copy.ts`), `prefs.seen`. No new derivation; nothing is added to any context (`NewsProvider` is phase 3's own context, mounted exactly as `OverviewPage` mounts it).

### Change

1. New `DEV/_board/board-overview.tsx` (`'use client'`):
   ```tsx
   export function BoardOverview({ payload, prefs, locale }: { payload: OverviewPayload; prefs: OverviewPrefs; locale: Locale }) {
     return (
       <OverviewProvider payload={payload} prefs={prefs} ownerKey="dev" locale={locale} saver={saveLocally} live={false}>
         <NewsProvider seen={prefs.seen ?? null} live={false}>
           <BoardContent />
         </NewsProvider>
         <OverviewFlightSheet />
       </OverviewProvider>
     )
   }
   ```
   `saveLocally` from `../dev-overview`; `NewsProvider` from `OV/news/news-context` (phase 3). The wrap mirrors phase 3's `OverviewPage` (`NewsProvider` inside `OverviewProvider`, around the page content only, so its deferred writes see `isCurrent()`); `live={false}` means it never writes, as on today's dev view. Without it the copied `JournalPage`, entries and `markFor` would read phase 3's inert defaults and `?fixture=news&board=1` would show no lead and no marks while today's view shows them. `ownerKey` must be exactly `"dev"`, as today's view passes: production code reads that value as "no account behind this page" and turns off everything that would call the API or open a flight (`OV/store/open-flight.tsx` "`ownerKey === 'dev'`", today's `OV/hero/next-strip.tsx` "`const interactive = !aggregate && ownerKey !== 'dev'`" (phase 1 deletes the strip and its `EntryRow` in `OV/hero/entry-list.tsx` keeps the same test), `OV/sections/records/section.tsx`, `OV/sections/timeline/section.tsx`, `OV/sections/manufacturers/aircraft-review.tsx`; phases 1 and 2 copy the same test for entries and the ending). Any other key would make the board's entries and records into buttons that today's view draws as text, so the two captures would differ in more than the board, and clicks would request `/api/…` routes that `next dev` does not serve. The two views never share a page load, so they need no separate key.
   `board-overview.tsx` imports `OV/page/page.css` itself: `BoardContent` does not import `overview-page.tsx`, which is where that stylesheet is imported today, and `.ov3-page`, `.ov3-globe-band` and `.ov3-section` live there.
2. `BoardContent` in the same file is a copy of `PageContent` as it stands when phase 6 is built, with these differences and no others:
   - root: `<div ref={page} className="ov3-page ov-board" lang={locale}>`;
   - keep verbatim: the module-private helpers above `OverviewPage`, which `BoardContent` cannot import: `resultLine(scope, filter, locale)` and phase 8's `yearResultLine(scope, filter, locale)` beside it (the filter `say` uses both), and O1's module-scope `memo` wrappers with the hoisted `globeTopLeft`, plus phase 1's `const Journal = memo(JournalPage)` (copy each wrapper the copied JSX uses; same names); then the sr-only `h1`, the aggregate exact-day alert, the loading branch, the `derivedReady` note, `firstRun`/`zero`/`groundOnly`/`locked`/`shown`/`visible`, the announcement state and its filter/scope `say` logic with phase 8's `restKey` and `announced.rest`, phase 3's lead announcement (`const lead = useNewsLeadText()`, `const [leadKey, setLeadKey] = useState(lead.key)` and the render-time `if (lead.key !== leadKey) { … }` that says `lead.text` outside Ground), phase 3's `const view = useNewsView()` and `markFor`, `announce`, `move`, `hide`, `show`, `restoreMenuFocus` with `pendingFocus` and its focus effect (after the hidden footer's "Show" removes its own trigger, that effect moves focus to the shown chapter's `[data-section-tile]`, which the shelf carries; without it focus falls to `body`), `showAllTravel`, the `.ov3-common-controls` block, the whole `.ov3-globe-band` element (journal page, globe region with its props, `CountryList`), `FlightsOnly` above the chapters, the Ground `FlightsOnly onShowAll` branch, the status region, phase 2's `endingOut` and `<JournalEnding ground={groundOnly} />`, `HiddenFooter`;
   - move `<CountryRanks key={ownerKey} />` from after the band to directly after the shelf (brief 4.2 diagram, "Countries on the map ▸" under the tiles). It still renders only when `!firstRun`;
   - replace the chapters region (`mobile ? tiles : bento`) with `<Shelf visible={visible} mobile={mobile === true} onOpen={…} mark={markFor} />` (P6.3), rendered where production renders its chapters, under `chaptersVisible`; `markFor` is the copied phase 3 function, so the shelf shows the marks production's phone tiles show;
   - replace `SectionSheet` with: `mobile === true ? <SectionSheet …same props as production… /> : mobile === false ? <Spread …/> : null` (P6.4), both fed by one `openId` state. The sheet keeps production's `opener` ref (set in the shelf's `onOpen`) and its `onCloseAutoFocus` unchanged (D16: phones are production's phone). The spread's `onCloseAutoFocus` focuses `[data-section-tile="<id of the chapter showing>"]`, falling back to the `h1`. `openId` is already `null` when Radix calls `onCloseAutoFocus` (the close sets it first), so keep `const lastOpen = useRef<SectionId | null>(null)` and set `lastOpen.current = openId` in an effect whenever `openId` is not `null`; the focus target is `lastOpen.current`;
   - O1 step 4 has landed: the copy keeps `const chaptersMounted = useDeferredValue(chaptersOut)` and `const chaptersVisible = chaptersOut && chaptersMounted` and every use of `chaptersVisible` (the shelf, `HiddenFooter`, phase 2's `endingOut`), with `chaptersOut = chaptersShown && mobile !== null` (no hold);
   - the close rule becomes `if (openId && (!scope || firstRun || zero || !visible.includes(openId))) setOpenId(null)` (production's minus `mobile === false`, so a resize across 700px keeps the chapter open in the other surface);
   - drop: `ChapterPreloads` for all chapters, `chaptersHeld` and its 250 ms timer, `useChaptersLoaded`, `useLanes`, `useReorder` (the shelf passes a still `drag`), `useAirportOverviewRestoration`, and `frame` with its `SectionFrame` (no bento). `hide` from the spread moves `openId` to the neighbour exactly as production's `hide` does when `openId === id`.
3. No production file changes. No new React context, store field or prefs field.

### Copy

All strings are production's, copied with the code (`S.*` and `forms.*` from `OV/copy.ts`, the inline `announce` pair "`{title} moved to position {n} of {count}`" / «`{title}: позиция {n} из {count}`»). P6.3 and P6.4 hold the new strings.

### Tests

New `DEV/_board/board-overview.test.tsx` (first line `// @vitest-environment jsdom`, as `OV/page/overview-page.test.tsx`; copy from that file the `next/navigation` mock, the `IntersectionObserver` stub, the `matchMedia` stub `matches: phone && query === '(max-width: 700px)'` and the `withGround` payload literal, which that file does not export; `vi.mock` the module `OV/globe/globe` with `OverviewGlobe: () => <div data-globe-stub="" />` so both trees are deterministic; `OverviewGlobe` is that module's only export):

1. **Band drift guard.** Render production `<OverviewPage payload={board} prefs={DEFAULT_PREFS} ownerKey="dev" name="" locale="en" live={false} saver={saveLocally} />` (the same key as the board, so the entries render alike) and `<BoardOverview payload={board} prefs={DEFAULT_PREFS} locale="en" />` in two containers (desktop `matchMedia`). Normalise React ids in each band's `outerHTML` separately: replace each distinct match of `/_r_[0-9a-v]+_/g` (React 19.3's client `useId` form) with `id1`, `id2`, … in order of first appearance. This also renames ids that an attribute inside the band references but that are defined outside it. The two normalised `.ov3-globe-band` strings are equal. Fails as soon as a later change to `PageContent`'s band is not carried into the prototype.
1b. **Band drift guard on news.** The same comparison with `prefs = { ...DEFAULT_PREFS, seen: { through: { date: '2026-07-23', ids: [68] }, from: null, until: null } }` (the `news` fixture's record) passed to both trees, so the lead (`.ov3-news-lead`) and the marked entry for flight 69 (`.ov3-new-mark`) render and match. Also assert the board's band contains one `.ov3-news-lead` and one `.ov3-new-mark`, so the guard cannot pass on two bands that both lost the news.
2. **Same chapters.** On `board`, the ids of `[data-section-tile]` in the shelf, in order, equal the `data-section` ids of `[data-surface="sections"] > [data-section]` in production's desktop bento (wait for both with `findAll`, timeout 3000 as the page tests do). Same on `n1` and on `n5001` (aggregate). This is the regression for the copied gate rule.
3. **Countries under the shelf.** On `board`, `.globe-country-evidence` (CountryRanks' root) follows `[aria-label="Chapters"]` in document order and is not inside `.ov3-overview-workspace`.
4. **Zero.** With `filter = { period: { years: [2016] }, airlines: ['QR'] }` there is no `[aria-label="Chapters"]` and no dialog; production's zero-result content is present (`ZeroResult`'s `section.ov3-zero` inside `[data-region="figures"]`; phase 1 keeps it, below `JournalPage full={false}` when that renders).
5. **First run.** `n0.json`: no shelf, no filter bar (`[aria-label="Overview filters"]` absent), first-run content present.
6. **Ground.** The `withGround` payload of `overview-page.test.tsx` with `filter = { scope: 'ground' }`: no shelf; a button that shows all travel exists (S2).
7. **Hide and restore.** Open Rankings (P6.4), choose "Hide" from the menu (drive the menu as `apps/next/src/client/ui/menu.test.tsx` does): the spread shows Routes and no `[data-section-tile="rankings"]` exists. Press Escape (the page behind a modal is `aria-hidden`, so role queries cannot reach the footer while the spread is open); the hidden footer then offers Rankings, and its "Show" brings the tile back in first position; then `await waitFor` that `[data-section-tile="rankings"]` has focus (the copied `restoreMenuFocus` path: the "Show" trigger is gone once nothing is hidden).
8. **Russian.** With `locale="ru"` the `h1` reads «Обзор» (copied branch intact).

Playwright: none beyond P6.5.

### Contract

None here.

### Acceptance

- Tests 1, 1b and 2 to 8 pass.
- `git diff --stat -- apps/next/src/client packages functions` shows no change made by this phase.
- `git grep -n "_board\|dev-shell" -- apps/next/src ':!apps/next/src/app/dev'` prints nothing: no production module imports the prototype.

### Edge states

- No flights: first-run branch copied; no shelf (test 5).
- One flight (`n1`): shelf holds only chapters past their gates, Rankings always (test 2).
- About 5,000 flights, aggregate (`n5001`, `mode: 'aggregate'`): shelf renders, spreads open (test 2, P6.4 test 9).
- Zero-result filter: shelf and spread absent, ending stays (test 4).
- Ground scope: shelf absent, the Ground card and "show all" as production (test 6).
- Dark, reduced motion, Russian, 320px, 200% text: as production for everything copied; ≤700 the board view is production's phone (tiles in the phone pack, `SectionSheet`).

### Size and risk

M (most of it is copying with care). Risk: the copy drifts from production. Tests 1 and 1b catch drift in the band, news included; tests 2 to 6 catch drift in gates and states. A phase that changes `PageContent` after phase 6 must update the copy or the guard fails, which is intended while the prototype exists.

## P6.3 The shelf

### Status

Phone tiles exist. `OV/mobile/section-tile.tsx`:

```tsx
export function SectionTile({ id, span, onOpen, children, drag: { ref, onPointerDown, onClickCapture, active } }: Props) {
  …
    <button ref={ref} type="button" className="ov3-section ov3-tile" data-section={id} data-section-tile={id} data-tile-span={span} … aria-label={title} aria-describedby={preview} … onClick={(event) => onOpen(id, event.currentTarget)}>
```

That is the tree today. Phase 3 adds `mark?: string` (with a mark: `aria-describedby={`${preview} ${reason}`}` and `<span className="ov3-tile-mark"><NewMark /><span id={reason} hidden>{mark}</span></span>` after the preview); phase 5 replaces `aria-label={title}` with `aria-labelledby` on the visible `.ov3-tile-title` and keeps that describedby order. `drag.ref` is `Ref<HTMLButtonElement>`, which in `@types/react` 19.3 includes `null`.

`OV/mobile/tiles.ts`: `TILE_FIGURE_WIDTH: Record<TileSpan, number> = { half: 137, full: 148 }`, `TILE_FIGURE_HEIGHT = 112`, `packTiles(visible)` (halves in pairs, an odd half and Aircraft become `full`). Each `SECTIONS[id].Tile` (`OV/sections/registry.ts`) takes `{ span: TileSpan }` and draws its figure through `useFigure(size, …)` (`OV/iso/use-figure.ts`), which fits the figure into `TILE_FIGURE_WIDTH[size] × TILE_FIGURE_HEIGHT`. There is no 196 × 160 tile size in production code.

Tile CSS: `.ov3-section` (padding 24px, `--hairline` border, `--radius-md`, `--surface`; `OV/page/page.css`), `.ov3-tile*` (`OV/mobile/mobile.css`, title 1.375rem/28px 600), `.ov3-cookie*` (`OV/sections/cookie.css`; `.ov3-tile[data-tile-span='half'] .ov3-cookie-figure { min-height: 114px; align-items: flex-end; }`, `.ov3-cookie-figure { display: flex; justify-content: center; padding-top: 2px; }`). Phone rules live under `@media (max-width: 700px)` on `.ov3-sections[data-surface='tiles']` (two columns, tile padding 16px, title 1.0625rem). `.ov3-sections[data-surface='tiles'] .ov3-tile-heading { margin: 0 0 16px; }` applies at every width.

`ChapterPreloads({ ids })` (registry) mounts each chapter's `Preload` inside its own `Suspense`.

### Data

`visible: SectionId[]` from P6.2 (production's gate rule, in the saved order). `mobile` from `useMobile()`. `mark` from P6.2: the copied phase 3 `markFor`. `SECTIONS[id].Tile`, `SECTIONS[id].title`. No new derivation.

### Change

1. New `DEV/_board/shelf.tsx` (`'use client'`):
   ```tsx
   export function Shelf({ visible, mobile, onOpen, mark }: { visible: SectionId[]; mobile: boolean; onOpen: (id: SectionId, opener: HTMLButtonElement) => void; mark: (id: SectionId) => string | undefined })
   ```
   - `const { locale } = useOverview()` (the props carry no locale).
   - `const tiles = mobile ? packTiles(visible) : visible.map((id) => ({ id, span: 'half' as const }))`.
   - Renders `<ul className="ov3-sections ov-shelf" data-surface="tiles" aria-label={t({ en: 'Chapters', ru: 'Главы' }, locale)}>`, one `<li data-chapter={id} data-tile-span={span}>` per tile holding `<SectionTile id={id} span={span} onOpen={onOpen} drag={STILL} mark={mark(id)}><Tile span={span} /></SectionTile>` (`Tile` is `SECTIONS[id].Tile`).
   - `const STILL = { ref: null, onPointerDown: () => {}, onClickCapture: () => {}, active: false }` at module scope: no drag on the prototype (Decision D17).
   - Prefetch on intent: `const [warm, setWarm] = useState<SectionId[]>([])`; on the `li`, `onPointerEnter` and `onFocus` add the id if absent; render `<ChapterPreloads ids={warm} />` after the list. No preload of every chapter, no 250 ms hold.
2. New `DEV/_board/board.css`, imported by `shelf.tsx`. Tokens only (`--space-*`, the existing tile classes for colour and type):
   ```css
   .ov-shelf { margin: 0; padding: 0; list-style: none; }
   .ov-shelf > li { display: flex; min-inline-size: 0; }
   .ov-shelf > li > .ov3-tile { flex: 1; min-inline-size: 0; padding: var(--space-4); }
   @media (max-width: 700px) { .ov-shelf > li[data-tile-span='full'] { grid-column: 1 / -1; } }
   @media (min-width: 701px) {
     .ov3-sections.ov-shelf { --shelf-cols: 3; grid-template-columns: repeat(var(--shelf-cols), minmax(0, 320px)); justify-content: start; gap: var(--space-4); }
   }
   @media (min-width: 701px) and (max-width: 1343px) { .ov-shelf > li[data-chapter='aircraft'] { grid-column: span 2; } }
   @media (min-width: 1024px) { .ov3-sections.ov-shelf { --shelf-cols: 4; } }
   @media (min-width: 1344px) { .ov3-sections.ov-shelf { --shelf-cols: 7; } }
   @media (min-width: 776px) and (max-width: 1343px), (min-width: 1800px) {
     .ov-shelf .ov3-tile[data-tile-span='half'] .ov3-cookie-figure { min-block-size: calc(160px + 2px); min-inline-size: 196px; align-items: flex-end; }
   }
   @media (min-width: 1024px) and (max-width: 1343px) { .ov-board .ov3-globe-band { --ov-globe-h: clamp(440px, calc(100svh - 260px), 560px); } }
   @media (min-width: 1344px) and (max-width: 2175px) { .ov-board .ov3-globe-band { --ov-globe-h: clamp(460px, calc(100svh - 366px), 720px); } }
   @media (min-width: 2176px) { .ov-board:has(.ov3-globe-band > [data-region='figures']:not([data-first-run])) > .globe-country-evidence { display: none; } }
   ```
   (The figure-box selector must out-rank `sections/cookie.css` "`.ov3-tile[data-tile-span='half'] .ov3-cookie-figure { min-height: 114px; …}`": `min-block-size` and `min-height` are the same property in horizontal writing, so the shorter selector `.ov-shelf .ov3-cookie-figure` (0,2,0) would lose to that rule (0,3,0) and the 196 × 160 box would never be reserved; the selector above is (0,4,0). The last rule copies production's `page.css` rule "`.ov3-overview-workspace:has(…) > .globe-country-evidence { display: none; }`" for the moved disclosure: from 2176px production shows the countries as the band's third card (`CountryList`, `.globe-country-card`) and hides `CountryRanks`; without it, the 2560 captures would show the countries twice. `2px` is `.ov3-cookie-figure`'s own top padding; `--ov-globe-h` is read by `OV/globe/globe.css` from 1024px as `block-size: var(--ov-globe-h, 520px)`; from 2176px production's three-column rule in `page.css`, which is more specific, keeps its own height.)
3. The shelf renders the New mark through `SectionTile`'s `mark` prop exactly as production's phone tiles do; sentences come from the `Tile` components unchanged. The shelf adds no mark, sentence or value of its own.

Resulting tiers (brief 4.2 table; widths from the shell gutter `clamp(24px, …, 48px)`):

| Viewport | Columns | Aircraft | Figure box reserved | Tile width (arithmetic) |
| --- | --- | --- | --- | --- |
| ≤700 | 2, `packTiles` | full row | 137 × 112 / 148 × 112 (production) | as production |
| 701–775 | 3 | spans 2 | 137 × 112 | (vw − 48 − 32) / 3 |
| 776–1023 | 3 | spans 2 | 196 × 160 | e.g. 768: 229 |
| 1024–1343 | 4 | spans 2 | 196 × 160 | 1024: 232 |
| 1344–1799 | 7 in one row | 1 column | 137 × 112 | 1440: 184 |
| ≥1800 | 7 in one row | 1 column | 196 × 160 | 1920: 249; 2560: 320 cap |

### Copy

| String | EN | RU | Where | Source |
| --- | --- | --- | --- | --- |
| Shelf list name | Chapters | Главы | `aria-label` of the `ul` | brief 4.4 |
| Tile names | Rankings, Routes, Records, Continents, Rhythm, Clock, Aircraft | Рейтинги, Маршруты, Рекорды, Континенты, Ритм, Часы, Самолёты | tile title and name | exists (`SECTIONS`) |
| Tile loading | Loading… | Загружаем… | tile skeleton | exists (`TileLoading`) |
| Tile value, label, detail | today's per tile | today's per tile | tile body | exists |

No string here carries a count, so there are no plural forms. Russian uses no form of address here.

### Tests

In `DEV/_board/board-overview.test.tsx`:

1. On `board` (desktop): a list named "Chapters" holds one `listitem` per visible chapter; each holds a button named by its chapter (`getByRole('button', { name: 'Routes' })`); every tile has `data-tile-span="half"`.
2. Phone (`matchMedia` phone): the same list exists and `data-tile-span` values equal `packTiles(visible)` spans (Aircraft `full`). Regression for D4/D16.
3. RU: the list is named «Главы».
4. Prefetch: partially mock the registry module (`vi.mock(path, async (load) => ({ ...(await load()), ChapterPreloads: vi.fn(() => null) }))`); before any pointer, `vi.mocked(ChapterPreloads).mock.lastCall?.[0]` equals `{ ids: [] }` (React passes props as the first argument); after `fireEvent.pointerEnter` on the Routes `li`, `{ ids: ['routes'] }`; a second enter adds nothing. The mock is file-wide; production's `ChapterPreloads` sits outside the band, so tests 1 and 2 are unaffected.
5. Marks pass through. Render `<Shelf visible={['rankings', 'routes']} mobile={false} onOpen={vi.fn()} mark={(id) => (id === 'routes' ? 'Reason for Routes' : undefined)} />` inside `OverviewProvider` (`board`, `ownerKey="dev"`, `live={false}`). The Routes tile contains a `.ov3-tile-mark`, its `aria-describedby` holds two ids and the second names an element whose text is the reason; the Rankings tile has no `.ov3-tile-mark` and one id. A stub `mark` is used because no dev fixture produces a chapter mark: on `news` the one new flight (69, TBS → IST) repeats a known route and known countries (phase 3, P3.11).

Playwright: cases PW-2 to PW-5 in "Playwright cases (written in the final pass)".

### Contract

None here (D5, D6, D7 go into the sign-off note so phase 7 can write them into `DESIGN.md`: the figure-box paragraph that ends "so strokes stay 1px and CSS never scales a figure", and the gutter paragraph "Gutter `--page-gutter` is 24px, 16px at 700px and below").

### Acceptance

- Unit tests 1 to 5 pass.
- `board.css` holds the figure-box rule with the (0,4,0) selector above and the 2176px rule.
- Measured in the final pass (PW-2 to PW-5): at 768, 1024, 1440, 1920 and 2560 the shelf has 3, 4, 7, 7 and 7 grid columns; no tile is wider than 320px, and with fewer than seven chapters tiles keep their seven-column width and start at the left edge (`n1`); at 776–1343 and ≥1800 every half tile's `.ov3-cookie-figure` box is at least 196 × 162, at 1344–1799 it is today's (min height 114); at 2560 `.globe-country-evidence` is not displayed while `.globe-country-card` is.

### Edge states

- No flights, zero filter, Ground: no shelf (P6.2).
- One flight: only gated-in chapters, left-aligned at seven-column width.
- Aggregate: tiles render from `scope` as on phones.
- Dark: tile surfaces and borders are the existing `.ov3-section` tokens (`--surface`, `--hairline`; dark keeps production's inset highlight rule).
- Reduced motion: tile pose keeps only lighting (existing `iso.css` rules).
- Russian: longest title «Континенты»; the title row has `min-width: 0` and balances; nothing truncates.
- 320px: phone pack, production rules.
- 200% text: tile heights grow with their text; the reserved figure box is a minimum, not a fixed height, so nothing overlaps.

### Size and risk

S. Risk: the 196 × 160 box shows today's 137 × 112 drawing with space around it (D5); the owner judges the box, not the final drawing. The sign-off note says so in its first lines.

## P6.4 The spread

### Status

Nothing like it exists above 700px. Pieces that exist:

- `Dialog` (`apps/next/src/client/ui/dialog.tsx`) wraps `@radix-ui/react-dialog` (a dependency of `apps/next`, `1.1.15`) with `useKeyboardMotion(open)` (`ui/use-keyboard-motion.ts`) and `useTransitionPresence(content, open, keyboard)` (`ui/use-transition-presence.ts`), the classes `ui-overlay ui-dialog-overlay` and `ui-dialog`, `data-instant` when opened from the keyboard, focus to the title on open (`onOpenAutoFocus`). Its header is fixed (`.ui-panel-header`: title, then Close) and has no slot for Previous, Next or a menu.
- `.ui-dialog` CSS (`ui/ui.css`): `width: min(520px, calc(100vw - 32px)); max-height: min(calc(100dvh - 48px), 680px)`, `--radius-lg`, `--surface-floating`, `--shadow-modal`, `--ring-floating`; opens 200 ms from `scale(0.96)` and closes 150 ms with `--ease-out`; under `prefers-reduced-motion: reduce` `.ui-dialog[data-state], .ui-dialog-overlay[data-state] { transition: opacity var(--dur-fast) linear; transform: none }`; `.ui-dialog[data-instant], .ui-overlay[data-instant] { animation: none !important; transition: none !important; }`.
- `SectionSheet` (`OV/mobile/section-sheet.tsx`): the strings for Previous/Next, position, options and Close; the chapter rendered today as `<ChapterContext.Provider value={…}><Section span="sheet" />{scope ? <Narrator slot={id} /> : null}</ChapterContext.Provider>`, which phase 5 (P5.5) replaces with `<ChapterIdContext.Provider value={id}><ChapterContext.Provider value={…}><Section span="sheet" /></ChapterContext.Provider></ChapterIdContext.Provider>`; pager markup `.ov3-sheet-pager` with an indicator moved by `transform: translateX(calc(${index} * (100% + 4px)))`.
- `ChapterContext`, `FULL_CARD` (`OV/layout/chapter-context.ts`); `ChapterCard`'s Details: `<div className="ov3-card-details"><Disclosure summary={…}>…</Disclosure></div>` (`OV/layout/chapter-card.tsx`), closed by default; `Disclosure`'s trigger is `button.ui-disclosure-trigger[aria-expanded]` (`ui/disclosure.tsx`).
- `Menu`, `MenuItem` (`ui/menu.tsx`); `Button` (`ui/button.tsx`, `disabled` renders `aria-disabled` and keeps focus); `FilterBar` (`OV/filters/filter-bar.tsx`, no props; the scope segment exists only with ground data).

### Data

From P6.2: `openId`, `visible` (the order), `move`, `hide`, `say`. From `useOverview()`: `locale`, `scope`. `SECTIONS[id].Section` and `.title`; `formatNumber` (`apps/next/src/lib/format.ts`). No new derivation.

### Change

1. New `DEV/_board/spread.tsx` (`'use client'`):
   ```tsx
   type Props = { openId: SectionId | null; order: SectionId[]; onNavigate: (id: SectionId) => void; onClose: () => void; onMove: (id: SectionId, index: number) => void; onHide: (id: SectionId) => void; onCloseAutoFocus: (event: Event) => void; announcement: { text: string; tick: number }; onAnnounce: (text: string) => void }
   export function Spread(props: Props)
   ```
   - `const [shown, setShown] = useState(openId)`; `if (openId && openId !== shown) setShown(openId)`. Header, pager and body render from `shown`, so during the 150 ms close the dialog keeps its last chapter instead of flashing empty (`openId` is already `null` then).
   - `const open = !!openId && order.includes(openId)`; `const keyboard = useKeyboardMotion(open)`; `const content = useRef<HTMLDivElement>(null)`; `const present = useTransitionPresence(content, open, keyboard)`; `const [instantTurn, setInstantTurn] = useState(false)`.
   - Each open starts from the open's own input: `const [wasOpen, setWasOpen] = useState(open)`; `if (open !== wasOpen) { setWasOpen(open); if (open) setInstantTurn(false) }`. Without it a keyboard turn in one visit would leave `instantTurn` true and make the next pointer open instant (`useKeyboardMotion` alone already resets on a pointer press made while closed).
   - Reopen during the exit: copy `Dialog`'s guard from `MountedDialogContent` (`apps/next/src/client/ui/dialog.tsx`): a `useLayoutEffect` on `open` with a `wasOpenRef` that focuses `title.current` when `open` turns true while the content is still mounted from its 150 ms exit. Radix runs `onOpenAutoFocus` only when its focus scope mounts, so a tile pressed during the exit would otherwise leave focus on the tile behind the modal.
   - `<RadixDialog.Root open={open} onOpenChange={(next) => { if (!next) onClose() }}><RadixDialog.Portal forceMount={present || undefined}><RadixDialog.Overlay className="ui-overlay ui-dialog-overlay" data-instant={keyboard || instantTurn ? '' : undefined} /><RadixDialog.Content ref={content} className="ui-dialog ov-spread" inert={!open || undefined} data-instant={…same…} onOpenAutoFocus={(e) => { e.preventDefault(); title.current?.focus() }} onCloseAutoFocus={onCloseAutoFocus}>`.
   - Header, pinned, DOM order = reading order = tab order:
     `<div className="ov-spread-header">` Previous `Button variant="ghost"` with no `aria-label` (ruling R2: the visible text names it). Content: `<ChevronLeft size={18} aria-hidden="true" />`, then, with a previous chapter, `<span>{previous title}</span><span className="sr-only">{t({ en: ', previous chapter', ru: ', предыдущая глава' }, locale)}</span>`, and on the first chapter `<span>{t({ en: 'Previous chapter', ru: 'Предыдущая глава' }, locale)}</span>`; `disabled` on the first chapter. The accessible name therefore starts with the printed text: "Rankings, previous chapter", or "Previous chapter". `<RadixDialog.Title ref={title} tabIndex={-1} className="ui-panel-title ov-spread-title">{name}</RadixDialog.Title>` with `<RadixDialog.Description className="ov3-sheet-position">{position} of {count}</RadixDialog.Description>` beside it inside `.ov-spread-heading`, Next `Button` (mirror: `{next title}` + sr-only ", next chapter" / «, следующая глава», then `<ChevronRight size={18} aria-hidden="true" />`; on the last chapter "Next chapter" / «Следующая глава», `disabled`), the options `Menu` (icon-only, so it keeps its name: trigger `Button variant="ghost" className="ov3-options"` with `MoreHorizontal`, `aria-label={t({ en: `${title} options`, ru: `Настройки: ${title}` }, locale)}`; items Move earlier, Move later, Hide), `<RadixDialog.Close className="ui-icon-button" aria-label={t({ en: 'Close', ru: 'Закрыть' }, locale)}><X size={20} strokeWidth={2} aria-hidden="true" /></RadixDialog.Close>` (icon-only).
     Then the pager bar, also pinned: `<div className="ov-spread-pager" aria-hidden="true" style={{ '--count': order.length }}>{order.map((id) => <span key={id} />)}<i className="ov-spread-pager-indicator" style={{ transform: `translateX(calc(${index} * (100% + var(--space-1))))` }} /></div>`.
   - Body, the only scroller: `<div ref={body} className="ov-spread-body">` holding `<div className="ov-spread-filters"><FilterBar /></div>` and `<div className="ov-spread-chapter" data-spread-chapter={shown}><ChapterIdContext.Provider value={shown}><ChapterContext.Provider value={FULL_CARD}><Section span="full" /></ChapterContext.Provider></ChapterIdContext.Provider></div>`. Phase 5 (P5.5) moves the narrator into `ChapterCard`, which reads the chapter id from `ChapterIdContext` (`OV/layout/chapter-context.ts`, added by phase 5); without that provider the spread would show no narrator at all (D13).
   - Inside the content: `<div className="sr-only" role="status" aria-live="polite" aria-atomic="true"><span key={announcement.tick}>{announcement.text}</span></div>`, fed by `BoardContent`'s one `announcement` state. The page's `.ov3-layout-status` renders the same state, but while the dialog is open Radix sets `aria-hidden` on everything outside it, so only this copy is heard: page turns, moves and filter results made inside the spread are all announced once (D11).
   - Turning: `turn(step: -1 | 1, instant: boolean)` returns when there is no neighbour; otherwise sets `instantTurn` to `instant`, calls `onNavigate(neighbour)` and `onAnnounce(t({ en: `${title}, ${position} of ${count}`, ru: `${title}, ${position} из ${count}` }, locale))` with numbers through `formatNumber`. Previous/Next `onClick={(event) => turn(±1, event.detail === 0)}`; `onKeyDown`: `ArrowLeft` → `turn(-1, true)`, `ArrowRight` → `turn(1, true)`, both `preventDefault()`. No other element handles arrows. Focus stays on the pressed button (both buttons persist across chapters; an end button becomes `aria-disabled` and keeps focus).
   - `useLayoutEffect(() => { if (body.current) body.current.scrollTop = 0 }, [openId])`. Not `scrollTo`: jsdom 30 (the unit tests' environment) defines no `Element.prototype.scrollTo`, so `body.current?.scrollTo(…)` would throw in every spread test; assigning `scrollTop` is the same instant jump in a browser.
   - Details open by default (D12): `useEffect` keyed on `openId` finds `.ov3-card-details > .ui-disclosure > .ui-disclosure-trigger[aria-expanded="false"]` inside `body.current`; if present, `.click()` it once; otherwise observe `body.current` with a `MutationObserver` (`childList`, `subtree`) until it appears, click once, disconnect; disconnect on cleanup.
   - Menu: Move earlier `onSelect={() => onMove(openId, index - 1)}` disabled at index 0; Move later disabled at the last index; Hide `onSelect={() => onHide(openId)}`.
2. `DEV/_board/board.css` (same file as P6.3), spread rules:
   ```css
   .ov-spread.ui-dialog { width: min(1120px, calc(100vw - 2 * var(--space-8))); height: min(calc(100dvh - 2 * var(--space-8)), 880px); max-height: none; }
   @media (min-width: 1600px) { .ov-spread.ui-dialog { width: 1280px; } }
   .ov-spread-header { flex: none; display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto auto; align-items: center; gap: var(--space-2); padding: var(--space-4) var(--space-6) 0; }
   .ov-spread-heading { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: center; gap: 0 var(--space-3); min-inline-size: 0; text-align: center; }
   .ov-spread-header .ui-button { min-block-size: 44px; white-space: nowrap; }
   .ov-spread-header .ui-icon-button { margin: 0; }
   .ov-spread-header :is(.ui-button, .ui-icon-button) { transition-property: transform; }
   .ov-spread-pager { position: relative; flex: none; display: flex; gap: var(--space-1); margin: var(--space-3) var(--space-6) 0; }
   .ov-spread-pager span { flex: 1; block-size: 2px; background: var(--control-border); }
   .ov-spread-pager-indicator { position: absolute; inset-block-start: 0; inset-inline-start: 0; inline-size: calc((100% - (var(--count) - 1) * var(--space-1)) / var(--count)); block-size: 2px; background: var(--accent); transition: transform var(--dur-sheet) var(--ease-drawer); }
   .ov-spread[data-instant] .ov-spread-pager-indicator { transition: none; }
   @media (prefers-reduced-motion: reduce) { .ov-spread-pager-indicator { transition: none; } }
   .ov-spread-chapter .ov3-card-details > .ui-disclosure > .ui-disclosure-panel > .ui-disclosure-inner { transition: none; }
   .ov-spread[data-instant] .ov-spread-chapter *, .ov-spread[data-instant] .ov-spread-chapter *::before, .ov-spread[data-instant] .ov-spread-chapter *::after { animation: none !important; transition: none !important; }
   .ov-spread-body { flex: 1 1 auto; min-block-size: 0; overflow-y: auto; overscroll-behavior: contain; padding: var(--space-4) var(--space-6) var(--space-6); }
   .ov-spread-filters { margin-block-end: var(--space-4); }
   ```
   `--dur-sheet` is 300 ms and `--ease-drawer` is `cubic-bezier(0.32, 0.72, 0, 1)` (`apps/next/src/app/styles.css`): the brief's "pager bar slides 300 ms `--ease-drawer`". Open and close motion, scrim and reduced motion come from the reused `ui-dialog` classes. The header rule follows `interfaces.md` ("Motion on new buttons"): `.ui-button` and `.ui-icon-button` fade `background-color` (and `color`) in `ui/ui.css`, and every pressable button the redesign adds keeps only its `transform` press (ruling R6). The two still-turn rules keep turns still (ruling R6, brief 4.5 "Spread opened or paged from the keyboard: none"): the Details band that the prototype opens on every turn (D12) would otherwise fade in for 150 ms (`ui.css` `.ui-disclosure-inner` transition) on each of many repeated ← → presses, and a chapter's own CSS entrance motion would replay on each keyboard turn. The first rule also drops the fade when the reader opens or closes the spread's top Details band by hand, which the prototype accepts. Chart motion that is driven from script rather than CSS (`LazyChart` gives charts an `inView` flag; some charts start their own motion from it) is not stopped by these rules; the final pass records any that plays on a keyboard turn as a finding for phase 7 in the sign-off note. No `transition: all`, no ease-in.
3. `BoardContent` (P6.2) passes `openId`, `order={visible}`, `onNavigate={(id) => { if (isCurrent() && visible.includes(id)) setOpenId(id) }}`, `onClose={() => setOpenId(null)}`, `onMove` (production's `move` then `announce`), `onHide={hide}`, `announcement`, `onAnnounce={say}`, and `onCloseAutoFocus` that calls `event.preventDefault()` and focuses `[data-section-tile="${lastOpen.current}"]` (the chapter showing at close; P6.2) or the `h1`.

### Copy

| String | EN | RU | Where | Source |
| --- | --- | --- | --- | --- |
| Dialog name | the chapter title, e.g. Routes | Маршруты | `RadixDialog.Title` (H2) | exists (`SECTIONS`) |
| Position | {n} of {count}, e.g. 2 of 7 | {n} из {count}, e.g. 2 из 7 | `RadixDialog.Description`, beside the H2 | exists (`section-sheet.tsx`) |
| Previous, visible | the previous chapter's title, e.g. Rankings; on the first chapter: Previous chapter | название предыдущей главы, e.g. Рейтинги; на первой главе: Предыдущая глава | header button text | new (R2) |
| Previous, hidden part of the name | , previous chapter (name: "Rankings, previous chapter") | , предыдущая глава («Рейтинги, предыдущая глава») | `sr-only` span inside the button, only when a previous chapter exists | new (R2) |
| Next, visible | the next chapter's title, e.g. Routes; on the last chapter: Next chapter | название следующей главы, e.g. Маршруты; на последней главе: Следующая глава | header button text | new (R2) |
| Next, hidden part of the name | , next chapter (name: "Routes, next chapter") | , следующая глава («Маршруты, следующая глава») | `sr-only` span inside the button, only when a next chapter exists | new (R2) |
| Options | Routes options | Настройки: Маршруты | ⋯ button `aria-label` (icon-only) | exists (`section-sheet.tsx`) |
| Move earlier | Move earlier | Ближе к началу | menu | brief 4.4 (EN); RU rewritten, D28 |
| Move later | Move later | Ближе к концу | menu | brief 4.4 (EN); RU rewritten, D28 |
| Hide | Hide | Скрыть | menu | exists |
| Close | Close | Закрыть | close button | exists |
| After a page turn | Routes, 2 of 7 | Маршруты, 2 из 7 | spread status region | brief 4.4 |
| After a move | Routes moved to position 3 of 7 | Маршруты: позиция 3 из 7 | the shared announcement, heard from the spread's region while it is open | exists (`announce`) |

Numbers go through `formatNumber(locale, …)`. "{n} of {count}" and «{n} из {count}» do not inflect, so no plural forms apply (checked for 1, 2, 5, 11, 21: «1 из 7», «21 из 21»). The Russian menu items are adverbial phrases («Ближе к началу», «Ближе к концу»), like production's «Выше» / «Ниже», so they need no verb and no «вы». «Глава» is feminine, so the end labels are «Предыдущая» / «Следующая глава», not production's masculine «Предыдущий» / «Следующий», which agreed with nothing. Strings are inline `{ en, ru }` pairs through `t` from `OV/copy.ts`, which `DESIGN.md` allows ("Every string is written in RU and EN together with real plural forms (inline `{en, ru}` pairs or `locale-en` / `locale-ru` spans …)") and `section-sheet.tsx` already does (ruling R5).

### Tests

In `DEV/_board/board-overview.test.tsx` (desktop `matchMedia`, `board` unless named):

1. Opening: click the Rankings tile → a dialog named "Rankings" whose description is `1 of ${n}` (`n` = shelf item count); the H2 has focus; `[data-spread-chapter="rankings"]` exists.
2. Label in name: the button named "Routes, next chapter" has no `aria-label` attribute and its visible text (the content outside `.sr-only`) is "Routes"; the button named "Previous chapter" has `aria-disabled="true"`. Regression for ruling R2.
3. Turn by click: click Next → dialog name "Routes", description `2 of ${n}`, the status region inside the dialog reads `Routes, 2 of ${n}`, focus is still on the Next button (now named "Records, next chapter").
4. Arrows only on the pager: with focus on Next, `ArrowRight` → "Records"; with focus on the H2, `ArrowRight` changes nothing. Regression for "arrow keys act only on Previous or Next".
5. Ends: on the last chapter Next is `aria-disabled` and `ArrowRight` on it changes nothing and makes no announcement.
6. Escape: open Rankings, turn to Routes, press Escape → no dialog; focus is on `[data-section-tile="routes"]`. Regression for "returns focus to the tile of the chapter showing", not to the opener.
7. Details open: after the Rankings chapter has loaded (`findBy`, timeout 3000), `.ov3-card-details .ui-disclosure-trigger` has `aria-expanded="true"`; after Next, the Routes Details trigger is `true` as well; closing it by click leaves it closed (the effect clicks once per chapter shown).
8. Move: on Rankings, menu "Move later" → the `[data-section-tile]` ids in DOM order start `routes, rankings` (query the DOM, not roles: the shelf is `aria-hidden` behind the modal); the description reads `2 of ${n}`; the status region inside the dialog holds `Rankings moved to position 2 of ${n}`.
9. Aggregate: on `n5001`, the first tile opens a dialog whose chapter element exists; no error is thrown.
10. Russian: `locale="ru"`, open Rankings → dialog «Рейтинги», description `1 из ${n}`, a button named «Маршруты, следующая глава» and one named «Предыдущая глава»; menu items «Ближе к началу», «Ближе к концу», «Скрыть»; after Next the region reads `Маршруты, 2 из ${n}`.
11. Phone: with phone `matchMedia`, clicking a tile opens `SectionSheet` (dialog named `/^Rankings, \d+ of \d+$/`, the C9 name) and no `.ov-spread`; Escape returns focus to the pressed tile (production's `opener`, D16).
12. Zero closes the spread: open Rankings, then drive the spread's `FilterBar` to a zero result as PW-12 does (year 2014, then airline QR; the filter panel is a Radix popover and works in jsdom as `filter-panel.test.tsx` drives it). Expected: no dialog, no `[aria-label="Chapters"]`, focus on the `h1`. If driving the panel proves too brittle in jsdom, keep only PW-12 and say so in the test file's describe name.
13. Narrator: with phase 5's `ChapterIdContext` in place, open Rankings → after the chapter loads (`findBy`, timeout 3000) the dialog contains a `.narrator` inside `.ov3-card-head` whose text equals what production's desktop card shows for Rankings on `board` (read it from a separate production render in the same test). Regression for D13.
14. Exit keeps its chapter: open Rankings, press Escape; until `[role="dialog"]` leaves the DOM, the dialog's H2 still reads "Rankings" (with `useTransitionPresence` and jsdom's empty `getAnimations`, the content may unmount at once; then the assertion is that it never rendered an empty H2, checked with a `MutationObserver` on `document.body` recording H2 texts).
15. Turn scroll and next open: scroll `.ov-spread-body` (`scrollTop = 200`), press Next → `scrollTop` is 0 (the `scrollTop` reset runs in jsdom). Then open Rankings with the keyboard (focus the tile, `keyDown` Enter, click), press `ArrowRight` on the Next button, Escape, and open Rankings again with a pointer (`pointerDown` then click on the tile): the dialog has no `data-instant`. Regression for the `instantTurn` reset.

Playwright: cases PW-6 to PW-12 in "Playwright cases (written in the final pass)".

### Contract

None here (P6.6).

### Acceptance

- Unit tests 1 to 15 pass.
- `board.css` holds the spread rules above, including the two still-turn rules and the header's `transition-property: transform`.
- Measured in the final pass: spread outer size 960 × 656 at 1024 × 720, 1120 × 836 at 1440 × 900, 1280 × 880 at 1920 × 1080 and 2560 × 1440, 704 × 880 at 768 × 1024 (PW-6); keyboard open is instant and pointer open animates (PW-7, PW-8); reduced motion fades only (PW-8); no horizontal scroll inside the spread at any capture size (PW-6).

### Edge states

- Loading: the spread opens at once with its header and pager; the body shows the chapter's own loading bands (the `dynamic` loading view each `SECTIONS[id].Section` carries) until its code lands, as the brief's Loading row asks. Tiles hovered or focused first have their code warm (P6.3).
- Error: a chapter whose code fails to load behaves as it does in production's desktop card (the prototype adds no error boundary); paging and Close still work because the header is outside the chapter. Not captured.
- No flights, zero, Ground: there is no shelf, so no spread; a zero filter applied while open closes it (test 12, PW-12).
- One flight: Previous and Next are both `aria-disabled` when one chapter is visible; the pager bar has one segment.
- Aggregate: chapters render their aggregate states (test 9).
- News day: a marked chapter shows its New mark on the shelf tile (P6.3); the spread renders no `SectionFrame`, so its H2 carries no mark (production's desktop heading does, through `SectionFrame`'s `mark`). Phase 7 decides whether the spread header shows it; the sign-off note lists it under "Findings for phase 7".
- Dark: `.ui-dialog` and scrim tokens (`--surface-floating`, `--shadow-modal`, `--ring-floating`, `--scrim`); pager `--control-border` and `--accent`.
- Reduced motion: dialog and scrim fade 150 ms linear (reused rule); the pager bar jumps; the Details band appears without a fade.
- Keyboard: open by Enter or Space on a tile, focus on the H2; Tab reaches Next, Shift+Tab Previous; ← → turn only from those two; turning moves no focus and nothing animates (`data-instant` and the still-turn rules); Escape closes and focuses the tile of the chapter showing.
- Screen reader: a dialog named by the chapter and described by "2 of 7"; Previous and Next names start with the printed chapter title; each turn, move or filter result is announced once from the spread's own region.
- Russian: header labels «Континенты», «Самолёты» fit without truncation at 960px; the heading wraps under the title if it must.
- 320px and ≤700: the phone sheet, not the spread (test 11).
- 200% text: header rows grow and wrap (`flex-wrap` in the heading, buttons `nowrap` but the grid's middle track is `minmax(0, 1fr)`); the body scrolls; nothing is clipped because only the body scrolls.
- Airport links inside a chapter leave the prototype (sign-in wall); returning does not reopen the spread (D18).

### Size and risk

M. Risks: the details-open effect depends on `ChapterCard`'s markup (`.ov3-card-details > .ui-disclosure > .ui-disclosure-trigger`); test 7 fails if it changes. A Radix dialog hosting the `FilterBar` popover and chart popovers: the phone sheet already hosts the same popovers inside a Radix dialog, so layering is proven there (the sheet hosts `FilterPanel`, a Radix popover, through `SheetFilterRow`; the spread hosts it through `FilterBar`); PW-11 opens the filter panel from inside the spread once.

## P6.5 Capture and measurement harness

Built and run in the final pass, not by the phase implementer (ruling R9: implementers write vitest only and cannot run Playwright). This item describes the harness; its cases are PW-1 to PW-13 in "Playwright cases (written in the final pass)". Its config, `apps/next/tests/prototype/dev.config.ts`, is the one dev-server config of the redesign (`interfaces.md`): the same config runs phase 2's `overview-ending.proto.ts`, phase 3's `overview-news.proto.ts` and phase 4's `overview-arc.proto.ts`, all in `apps/next/tests/prototype/`.

### Status

`apps/next/tests/playwright.config.ts` runs `pnpm next:preview` (a production build) at `http://127.0.0.1:<port>` with `testMatch: '**/*.test.ts'`. A production build answers 404 on `/dev/overview`, so no existing suite can reach the prototype. `apps/next/tests/performance.config.ts` is the precedent for a second config beside it (its own `testMatch: '**/*.bench.ts'`, so the default suite skips it). The fixture route hydrates only on `http://localhost:<port>` under `next dev`, not on `127.0.0.1` (the owner's memory note "viewing-kuuki-pages"; not written in the repository). `scripts/free-port.ts` exports `freePort(preferred = 0)`. `@playwright/test` `1.64.0` is a dev dependency of `apps/next`; vitest includes only `src/**/*.test.{ts,tsx}` and excludes `tests/**`, so harness files are never picked up by `pnpm test`. The dev-kuuki skill (`docs/skills/dev-kuuki/SKILL.md`) names `pnpm --filter @kuuki/next dev` as the server for "pure layout or styling on pages that render without the API", which is this route, and its Gotchas say `next dev` rewrites the managed block in `apps/next/AGENTS.md`; that it also rewrites `apps/next/next-env.d.ts` is from the memory note, not the skill. The skill's "build current" step applies to the compiled preview only: this harness needs no production build.

### Data

The DOM of both views. Selectors (all exist today unless marked): `.site-header` (P6.1), `.ov3-common-controls`, `[data-region="figures"]` (phase 1 keeps it), `.ov3-journal-page` (phase 1's `JournalPage` root; `journalPage` in the measurements is its box), `.ov3-news-lead` (phase 3's `NewsLead`, first child of the journal page on a news day; matrix E), `.ov3-globe-region .globe-card`, `[data-surface="sections"]` (today's bento), `[data-surface="tiles"]`, `ul.ov-shelf` (new), `[data-section-tile]`, `.ov3-tile-title`, `.ov3-cookie-figure`, `.ov3-tile .ui-skeleton`, `[data-webgl-ready="true"]` (`OV/globe/globe.tsx`), `.ov-spread`, `.ov-spread-header`, `.ov-spread-body` (new), `.ov3-card-chart` (`ChapterCard`).

### Change

1. New `apps/next/tests/prototype/dev.config.ts`:
   `process.env.KUUKI_DEV_PORT ??= String(freePort())` (import from `../../../../scripts/free-port`; `<port>` below is that value); `defineConfig({ testDir: '.' /* the config's own folder, apps/next/tests/prototype: Playwright resolves testDir against the config file */, testMatch: '**/*.proto.ts', fullyParallel: false, workers: 1, timeout: 120_000, use: { baseURL: 'http://localhost:<port>', deviceScaleFactor: 1, storageState: { cookies: [], origins: [{ origin: 'http://localhost:<port>', localStorage: [{ name: 'kuuki-kuukies', value: '1' }] }] } }, reporter: 'list', webServer: { command: 'pnpm exec next dev -p <port>', cwd: <apps/next>, url: 'http://localhost:<port>/dev/overview', timeout: 240_000, reuseExistingServer: false } })`. The `.proto.ts` suffix keeps every file under `prototype/` out of the default suite (`tests/playwright.config.ts` has `testDir: '.'` and `testMatch: '**/*.test.ts'`, so it walks `prototype/` but matches nothing there) and out of `performance.config.ts` (`**/*.bench.ts`). The `storageState` seeds the cookie-notice key exactly as `tests/playwright.config.ts` does for `127.0.0.1`, so no capture shows the notice that `<Kuukies />` opens after 800 ms.
2. New `apps/next/tests/prototype/board.proto.ts`. Output root `OUT = <repo>/.scratch/overview-opens-at-today/board-prototype`. One test per combination; results gathered in a module array and written in `test.afterAll` to `OUT/measurements.json`.
   - **Load.** For locale `ru` add the cookie `kuuki_locale=ru` for `localhost` and pass `&locale=ru`; for `en` neither. Go to `/dev/overview?fixture=<f>&theme=<t>&locale=<l>` plus `&board=1` for the board view. Wait for `.ov3-page`, then (except `zero`) for at least one `[data-section-tile]` (board) or `[data-section]` (today), for `.ov3-tile .ui-skeleton` count 0, for `document.fonts.ready`, and up to 30 s for `[data-webgl-ready="true"]` (record `globeReady: false` on timeout instead of failing). Collect `pageerror` events and `console` messages of type `error`.
   - **Matrix A, viewport captures** (128): view ∈ {today, board} × fixture ∈ {board, n1, aggregate, zero} × viewport ∈ {1024×720, 1440×900, 1920×1080, 2560×1440} × locale ∈ {en, ru} × theme ∈ {light, dark}. File `OUT/captures/<view>-<fixture>-<w>x<h>-<locale>-<theme>.png`, `fullPage: false`.
   - **Matrix B, full-page** (8): both views, `board` fixture, the four viewports, EN light. File `…-full.png`.
   - **Matrix C, spreads** (16): board view, `board` fixture, the four viewports, {EN light, RU dark}; open Rhythm by clicking its tile, wait for `[data-spread-chapter="rhythm"] .ov3-card-chart` or 5 s, capture `OUT/captures/spread-rhythm-<w>x<h>-<locale>-<theme>.png`; then press Next once and capture `spread-clock-…`.
   - **Matrix D, tablet** (4): both views, `board` fixture, 768×1024, EN light and dark.
   - **Matrix E, news day** (4): both views, `news` fixture (phase 3: `board.json` with a seen record, flight 69 new), 1024×720 and 1440×900, EN light. Before capturing, wait also for `.ov3-news-lead`. File `OUT/captures/<view>-news-<w>x<h>-en-light.png`. Entries carry `fixture: 'news'` and add `lead {y, h}` (the `.ov3-news-lead` box).
   - **Measure** (every A, D and E run, at `scrollY = 0`, values rounded to whole px, page coordinates): `pageHeight` (`documentElement.scrollHeight`), `horizontalOverflow` (`scrollWidth > innerWidth`), `header.h`, `filtersBottom`, `journalPage {x, y, w, h}`, `globe {y, w, h}`, `shelf {top, bottom, columns}` (columns = `getComputedStyle(shelf).gridTemplateColumns.split(' ').length`) or `null`, `tiles [{ id, x, y, w, h }]`, `figureBox {w, h}` of the first non-Aircraft tile, `firstRowNamesBottom` (largest `.ov3-tile-title` bottom among tiles whose top equals the first tile's top), `bento {top, bottom}` or `null`, `globeReady`, `errors`. For matrix C: `spread {w, h}`, `header.h` (`.ov-spread-header` plus `.ov-spread-pager`), `body {clientHeight, scrollHeight}`, `chartTop` (top of `.ov3-card-chart` minus the body's top).
   - **Assertions**: PW-1 to PW-13 in "Playwright cases (written in the final pass)", as separate tests in the same file.
3. New `.scratch/overview-opens-at-today/board-prototype/captures/.gitignore` containing `*` and `!.gitignore`. After a run, the builder copies 18 captures into `.scratch/overview-opens-at-today/board-prototype/selected/` (committed): `today-` and `board-board-` at the four viewports in `en-light` and `ru-dark` (16), and `spread-rhythm-1440x900-en-light.png`, `spread-rhythm-1024x720-ru-dark.png`. `measurements.json` sits beside `captures/` and is committed too. Ruling R3 allows this: the repository already keeps such captures (`docs/user-journeys/2026-10-03/*/images/*.png`, `docs/design/font-specimen.png`, and under `.scratch/` `color-system-audit/qa/*.png` with `color-system-audit/palette-measurements.json`, `leaderboard-lanes/fleet-shots/`). The 18 files are written at `deviceScaleFactor: 1`, so the largest is a 2560 × 1440 PNG; if `selected/` would exceed 20 MB, the final pass commits the 1440 and 1024 files only and lists the rest by name in the sign-off note.
4. Run command, from the workspace root, with no other server using this checkout's `.next`: `pnpm --filter @kuuki/next exec playwright test --config tests/prototype/dev.config.ts board.proto.ts` (the file filter keeps the other phases' `.proto.ts` files out of this run; without it the config runs them all). Before it, record `git status --short apps/next/AGENTS.md apps/next/next-env.d.ts`; after it, restore those two files only if they were clean before (AGENTS.md: shared-checkout rules).

### Copy

None user-visible.

### Tests

This item is the browser test; its cases are PW-1 to PW-13 at the end of this spec. Unit tests: none.

### Contract

None here.

### Acceptance

- The run writes 128 + 8 + 16 + 4 + 4 = 160 PNGs and one `measurements.json` with 136 page entries (A, D and E) and 16 spread entries, and PW-1 to PW-13 pass.
- `selected/` holds the 18 files named above.

### Edge states

Covered by the fixtures (board, one flight, aggregate, zero, and news at two sizes), both themes, both locales and the 320px overflow check. Not covered by captures: Ground (no fixture), no flights (not in the brief's list; unit-tested), reduced motion (PW-8), 200% text (checked by hand once at 1440×900 with Chrome's text size at 200% on `board`, EN; a note in the sign-off file).

### Size and risk

M. Risks: WebGL in headless Chromium may never report ready, so the globe shows "Loading globe…" in captures (recorded as `globeReady: false`; then capture with `--headed` or `PWDEBUG=0` and `chromium --use-gl=angle`, noted in the sign-off file). The run takes 15 to 25 minutes. `next dev` compiles on first hit, hence the 240 s server timeout.

## P6.6 Measured heights, sign-off note, ADR rule

### Status

The brief states its sizes are arithmetic, line 3: "Sizes in section 4.2 are arithmetic from the stylesheets and are measured in phase 6." Section 4.2 (lines 214, 244, 248) holds the claims. `docs/plans/` holds dated plan notes (`2026-12-01-trips-core.md`, …). `docs/adr/0013-overview-journal-and-maps-client-decisions.md` has the section "### Overview data, filters and page layout" (ending before "### Overview charts").

### Data

`OUT/measurements.json` from P6.5.

### Change

Changes 1 and 2 need the capture run, so the final pass writes them after PW-1 to PW-13 pass (R9). The phase implementer writes Change 3 only.

1. `.scratch/overview-opens-at-today/spec.md` (the brief; values in braces come from `measurements.json`, `board` view, `board` fixture, EN light unless stated):
   - Line 3, replace "Sizes in section 4.2 are arithmetic from the stylesheets and are measured in phase 6." with "Sizes in section 4.2 were measured on the phase 6 prototype on {date}; see `docs/plans/{date}-overview-board-prototype.md`. News-day figures come from the `news` dev fixture (one new flight, no chapter mark)."
   - Line 214, replace "Journal page 360px, left. Globe height `clamp(440px, 100svh − 260px, 560px)`. Cards hug their content (`DESIGN.md:549`), so the journal page runs past the globe's lower edge. At 1024 × 720 the names of the first tile row are above the fold. The page is under two viewports tall, against 4,808px today." with "Measured at 1024 × 720: journal page {journalPage.w} × {journalPage.h}px, left; globe {globe.w} × {globe.h} (`clamp(440px, 100svh − 260px, 560px)`); the journal page {runs past | ends above} the globe's lower edge. The first tile row's names end at {firstRowNamesBottom}px, {above | below} the 720px fold (RU: {ru.firstRowNamesBottom}px). The page is {pageHeight}px tall, against {today.pageHeight}px for today's page in the same shell."
   - Line 244, replace "Journal page 454px (`clamp(360px, 33%, 480px)`, unchanged). Globe height `clamp(460px, 100svh − 366px, 720px)`. At 1440 × 900 on a rest day the filters, journal page, globe and all seven objects are one viewport. On a news day the lead and the question add about 110px and the tiles' label line sits under the fold." with "Measured at 1440 × 900: journal page {journalPage.w} × {journalPage.h}px; globe {globe.w} × {globe.h} (`clamp(460px, 100svh − 366px, 720px)`). On a rest day the shelf ends at {shelf.bottom}px (RU {ru.shelf.bottom}px) against the 900px fold, so the filters, journal page, globe and all seven objects {are | are not} one viewport. On a news day (`news` fixture) the lead adds {news.journalPage.h − journalPage.h}px to the journal page, the shelf ends at {news.shelf.bottom}px and the first tile row's names at {news.firstRowNamesBottom}px, {above | below} the fold."
   - Line 248, the table header "| Viewport | Columns | Tile figure box |" gains a fourth column "Measured tile (EN / RU)", with "{w} × {h} / {w} × {h}" per row from the 768, 1024, 1440 and 1920 runs ("—" for ≤700 and for 701–775, not captured).
2. New `docs/plans/{date}-overview-board-prototype.md` (`{date}` = the day the captures were taken, `YYYY-MM-DD`), with these sections:
   - "What this is": two sentences; the prototype is dev-only, at `/dev/overview?board=1`, and the 196 × 160 box is reserved around today's 137 × 112 figures.
   - "How to open it": `pnpm --filter @kuuki/next dev`, then `http://localhost:<port>/dev/overview?board=1&fixture=board|n1|aggregate|zero&theme=dark`; Russian needs the `kuuki_locale=ru` cookie; the capture command from P6.5.
   - "What to judge": the J1 to J9 table from this spec's Summary, each row linked to its files in `selected/`.
   - "Measurements": per viewport (768, 1024, 1440, 1920, 2560), `board` fixture, EN and RU: header, journal page height, globe height, shelf top and bottom, tile size, first-row names bottom, page height; today's page height beside it; spread size, header height and `chartTop`.
   - "200% text": the one hand check (P6.5 Edge states).
   - "Findings for phase 7": anything PW-7 recorded as moving on a keyboard turn (script-driven chart motion, P6.4), any `globeReady: false` runs, and that the spread's H2 carries no New mark (P6.4 Edge states).
   - "Candidate": the commit or patch identity the captures were taken from (`docs/agents/issue-tracker.md`, Plans and handoffs).
   - "Decision": `Owner decision: pending` followed by two lines for the owner, "Signed off on YYYY-MM-DD: …" or "Declined on YYYY-MM-DD: …", and "Changes asked for before phase 7:". Phase 7 starts only when this reads signed off.
3. `docs/adr/0013-overview-journal-and-maps-client-decisions.md`: add as the last bullet of "### Overview data, filters and page layout" (insert directly before the line "### Overview charts"; no existing sentence is replaced):
   "- **`BoardOverview`, `Shelf`, `Spread`** ([board-overview.tsx](../../apps/next/src/app/dev/overview/_board/board-overview.tsx)) — the phase 6 board prototype, served only by `/dev/overview?board=1`, whose page throws `notFound()` when `NODE_ENV` is `production`, like the other dev routes. It renders with `ownerKey="dev"`, the value production code reads as "no account", so nothing in it calls the API or opens a flight. It copies `PageContent` instead of adding a slot to `OverviewPage`, so production code is untouched, and mounts the same `NewsProvider` (`live={false}`) around the copy; a unit test keeps the copied `.ov3-globe-band` identical to production's, on a rest day and on the `news` fixture's record. The spread is a Radix dialog beside `Dialog` because its pinned header holds Previous, the H2, Next, the menu and Close in reading order; Previous and Next are named by their printed chapter title with the direction in visually hidden text. Its Details are opened by the prototype once per chapter shown, without a fade, since `ChapterCard` has no open-by-default switch before phase 7. Shelf figure boxes of 196 × 160 are reserved in CSS around figures drawn at today's tile size; CSS never scales them. Both dev views render a header stand-in and `.page-shell[data-wide]`, so measurements match `/overview`."

### Copy

None user-visible.

### Tests

None (prose). Verify each number written into the brief and the note against `measurements.json` (`CODING_STANDARDS.md`, "Prose only").

### Contract

- `DESIGN.md`: none (brief 6.1, phase 6). The measured numbers go into phase 7's contract text.
- `GLOSSARY.md`: none ("Shelf" and "Spread" enter with phase 7 at `GLOSSARY.md:324`, "Bento").
- ADR 0013: the bullet in Change 3.
- The brief: the four replacements in Change 1.

### Acceptance

- Phase implementer: the ADR bullet exists and names only files that exist.
- Final pass: the brief's line 3 sentence, the two 4.2 paragraphs and the 4.2 table carry measured values, each traceable to `measurements.json` (the edits locate the text by the quoted sentences; the line numbers may have moved).
- Final pass: the sign-off note exists with all sections and `Owner decision: pending`; phase 6 is closed when the owner replaces it with a dated sign-off or decline.

### Edge states

Not applicable (documents). The note's measurement table covers EN and RU; dark theme does not change geometry and is shown by captures only.

### Size and risk

S. Risk: the owner reads the reserved 196 × 160 box as the final drawing; the note's first lines say otherwise.

## Shared files

| File | Also edited by | Order |
| --- | --- | --- |
| `apps/next/src/client/overview/page/overview-page.tsx` (read and copied, not edited) | wave 2 (S2, S6, S11, T9), O1 steps 1, 3, 4, phases 1, 2, 3, 5, 8, later phase 7 | Phase 6 copies it last. Any later edit to its band breaks P6.2 test 1 until the copy follows. |
| `apps/next/src/client/overview/mobile/section-sheet.tsx`, `section-tile.tsx`, `OV/sections/registry.ts`, `OV/store/overview-context.tsx`, `OV/layout/chapter-context.ts`, `OV/news/news-context.tsx`, `OV/news/news-copy.ts` (used, not edited) | wave 2, O1, phases 3, 5, 7 | Used as they stand when phase 6 is built. |
| `apps/next/tests/prototype/dev.config.ts` (new, final pass) | phases 2, 3 and 4 add their `.proto.ts` files beside `board.proto.ts` | One config for every `/dev/overview` case (`interfaces.md`); whoever writes it first in the final pass writes it as P6.5 Change 1 describes. |
| `docs/adr/0013-overview-journal-and-maps-client-decisions.md` | wave 1 and 2 contract work, O1, every phase | Phase 6 appends one bullet at the end of its section after all earlier phases have added theirs; it rewrites nothing. |
| `.scratch/overview-opens-at-today/spec.md` | the orchestrator (status lines), phase 7 (reads 4.2) | Phase 6 edits only line 3, 214, 244 and the 4.2 table, after the capture run. |
| `apps/next/src/app/dev/overview/page.tsx`, `dev-overview.tsx` | phase 3 (`fixture === 'news'`), phase 4 (`fixture === 'news-seen'`), both in `page.tsx` | Phase 6 is built last (3 → 4 → 6); it keeps both fixture branches, every existing param and the `notFound()` gate first. |
| `apps/next/AGENTS.md`, `apps/next/next-env.d.ts` | `next dev` rewrites them | Restore after the capture run only if clean before. |

## Decisions taken

- **D1. Composition: copy, not a seam.** `PageContent` is not exported and the brief says production is untouched, so the prototype copies it into `DEV/_board/board-overview.tsx` and a unit test pins the copied band to production's. Rejected: an optional prop on `OverviewPage` (a production change); a second `OverviewProvider` for the shelf under today's page (two filter states, two filter bars that disagree).
- **D2. `?board=1` on the existing route, and a shell for both views.** The dev route has no header or `.page-shell`, while every height in brief 4.2 assumes a 64px header and the wide gutter. Both views get a header stand-in and `main.page-shell[data-wide]`, so today's page and the board are captured in the same frame as `/overview`.
- **D3. Shelf tile padding is 16px (`--space-4`) above 700px.** The brief's 232px tile at 1024px cannot hold a 196px figure box with `.ov3-section`'s 24px padding (232 − 48 = 184). 16px gives 200px, which fits, and matches the phone tile's padding. Brief and code disagree; the brief's box wins because it is what is being judged.
- **D4. One tile anatomy above 700px.** Every shelf tile uses `span="half"` (figure above value). Aircraft spans two columns in the 3- and 4-column tiers by CSS only. A viewport-dependent `full` anatomy would need a JavaScript tier and could jump at hydration.
- **D5. The 196 × 160 box is reserved; the drawing stays 137 × 112.** Figure size is fixed in production (`useFigure`, `TILE_FIGURE_WIDTH`) and CSS may never scale a figure (`DESIGN.md`, "so strokes stay 1px and CSS never scales a figure"; about line 280, the line moves). The owner judges the box and the tile height; phase 7 draws into it.
- **D6. Globe height breakpoints.** The brief gives a 1024 formula and a 1440 formula without a boundary. The prototype uses the 1024 formula for 1024–1343 (two tile rows) and the 1440 formula for 1344–2175 (one row); from 2176 production's three-column rule stands.
- **D7. Fewer chapters keep seven-column widths.** `repeat(7, minmax(0, 320px))` with `justify-content: start` leaves tiles the width they have with seven chapters, left-aligned, never wider than 320px. "Natural width" in the brief is read this way.
- **D8. Header order and the "one Tab" rule.** DOM order is Previous, H2, Next, ⋯, Close, so reading and tab order match the visual line. Focus lands on the H2; one Tab reaches Next and one Shift+Tab reaches Previous. Script B's "Tab reaches Next" agrees.
- **D9. What is pinned.** Header and pager bar are pinned; the filter bar and the chapter scroll in the body. The brief lists them in that order and pins only "the header"; the 2px pager bar is kept with it so it stays visible.
- **D10. The spread's accessible name.** Named by the chapter and described by "2 of 7" (brief section 5), not "Rankings, 2 of 7" as the phone sheet's name after C9. Both are kept: the sheet is production, the spread follows the brief.
- **D11. The spread announces in its own polite region, fed by the page's one announcement state.** The page's region is outside the modal and `aria-hidden` while the dialog is open. Changed in verification: the spread no longer keeps a separate turn-only state, because a move or a filter result made inside the spread went to the page's hidden region and was never heard.
- **D12. Details open by a click in the prototype, without a fade.** `ChapterCard` has no switch for open-by-default Details; the prototype clicks the Details trigger once per chapter shown, and `board.css` removes that band's 150 ms fade inside the spread so repeated turns do not flash it (R6). Phase 7 adds the real switch.
- **D13. Narrator in the spread through `ChapterIdContext`.** Phase 5 (P5.5) moves the narrator into `ChapterCard`, which reads the chapter id from `ChapterIdContext`; the spread wraps the Section in that provider. Changed in verification: the original "the spread adds nothing" would have left the spread without a narrator, since only `SectionFrame` and the sheet slide provide the id.
- **D14. The shelf appears after hydration**, like production's chapters (`mobile !== null`). Whether tile boxes belong in the server HTML is phase 7's decision.
- **D15. Prefetch on intent only.** No all-chapter preload and no 250 ms hold; a hovered or focused tile mounts its `Preload`. This previews phase 7's "prefetched on tile hover or focus".
- **D16. Phones on the board view are production's phone.** ≤700 uses `packTiles` and `SectionSheet`; one `openId` drives both surfaces, so a resize across 700px keeps the chapter open.
- **D17. No drag on the shelf.** Reorder is by the spread's menu (Move earlier, Move later) and Hide; the dev saver keeps layout for the visit only. Drag on tiles is phase 7.
- **D18. No airport-return restoration.** Airport links leave the prototype (they need sign-in); restoring the spread is phase 7.
- **D19. News day from phase 3's `news` fixture.** Changed in the interface settlement. Phase 3 adds `fixture=news` (`board.json` with a real `seen` record through 2026-07-23, so flight 69 is new) and `BoardOverview` mounts `NewsProvider` as `OverviewPage` does, so `?fixture=news&board=1` shows the lead and the marked entry exactly as today's view. Matrix E measures it at 1024 × 720 and 1440 × 900 and the brief's news-day sentence is rewritten from those numbers. The fixture has no chapter mark (its one new flight repeats a known route and countries), so tile marks are covered by a unit test with a stub `mark` (P6.3 test 5), not by a capture. Was: "No fixture carries a `seen` record; the news-day delta stays arithmetic."
- **D20. Captures.** The full 160-file set stays local (`captures/` is git-ignored, reproducible by one command); 18 chosen files and `measurements.json` are committed in the brief's folder. Ruling R3 was checked: the repository keeps comparable captures (`docs/user-journeys/…/images/`, `.scratch/color-system-audit/qa/` with its measurements JSON), so committing a selection follows precedent. A 768 × 1024 pair is added to the brief's list because open question 3 was "pending the prototype".
- **D21. Playwright on `next dev`.** The compiled preview returns 404 for `/dev/*`, so the harness has its own config, its own server at `localhost` (hydration needs it) and a `.proto.ts` suffix that the default suite ignores. No new dependency. Changed in the interface settlement: the config is `apps/next/tests/prototype/dev.config.ts` (was `board.config.ts`, port variable `KUUKI_BOARD_PORT`, now `KUUKI_DEV_PORT`), shared by every `/dev/overview` case of phases 2, 3, 4 and 6.
- **D22. Sign-off note name.** `docs/plans/<capture date>-overview-board-prototype.md`; there is no adjacent handoff because phase 6 has no follow-on work of its own.
- **D23. The spread's filter bar is `FilterBar` as is.** Its scope segment exists only with ground data, which no fixture has; hiding it by CSS would be a hack for a case the prototype cannot show. This departs from the brief ("the one active FilterBar without the scope control"); phase 7 settles it.
- **D24. Two filter bars while open.** The page's bar stays mounted under the modal; Radix marks everything outside the dialog `aria-hidden`, traps focus in the dialog and blocks outside pointer events, so it is unreachable (it is not `inert`). Both read the same store.
- **D26. `ownerKey="dev"` for the board.** Added in verification. The spec chose `"dev-board"`; production code treats only `"dev"` as "no account", so the board would have drawn entries and records as buttons that call `/api/…` and differed from today's capture for a reason unrelated to the board.
- **D27. Previous and Next named by their printed title (R2).** Added in verification. The phone sheet's `aria-label` "Next: Routes" puts the visible "Routes" second; the spread drops the `aria-label` and appends ", next chapter" / «, следующая глава» as visually hidden text. The first and last buttons print "Previous chapter" / "Next chapter" (RU «Предыдущая глава» / «Следующая глава»), since «глава» is feminine and the sheet's masculine «Предыдущий» / «Следующий» agree with nothing.
- **D28. Russian menu verbs.** Added in verification. The brief's draft «Раньше» / «Позже» read as time, not order («раньше» alone in a menu says "before"); «Ближе к началу» / «Ближе к концу» name the position the chapter moves towards. English keeps "Move earlier" / "Move later". Phase 7 should adopt the Russian pair when it replaces Move up / Move down at every width.
- **D29. Keyboard turns are still.** Added in verification. With `data-instant` on the spread, `board.css` removes CSS animations and transitions inside the chapter, so repeated ← → presses replay no entrance motion (R6, brief 4.5). Script-driven chart motion is recorded by the final pass, not suppressed.
- **D25. Craft floor, "same-size cards".** The shelf is a row of same-size tiles, which the floor lists as a default to refuse; the brief earns it explicitly ("one anatomy at every width: objects that open").

## Not in this phase

- Any production change: tiles above 700px on `/overview`, the spread in production, deleting the masonry, `useLanes`, `ChapterPreloads` for all chapters or the 250 ms hold (phase 7).
- A 196 × 160 figure drawing, a `FigureSize` for it, or changes to `useFigure`/`tiles.ts` (phase 7).
- Drag reorder on tiles; airport-return reopening of a spread; a countries disclosure moved in production (phase 7).
- "Move earlier" / "Move later" replacing "Move up" / "Move down" in production menus (phase 7: "at every width").
- Open-by-default Details in `ChapterCard` (phase 7).
- `DESIGN.md` edits (`:277`, `:94`, `:557`, `:608`, `:739`, `:571`–`:578`, `:475`, `:476`, …) and the `GLOSSARY.md` terms Shelf and Spread (phase 7).
- New fixtures (the `news` and `news-seen` branches belong to phases 3 and 4 and are only kept); the arc (phase 4).
- Tiles in the server HTML; deep links to a spread (cut, brief 6.2).
- Tests in `apps/next/tests/*.test.ts` (the default suite cannot reach `/dev`).
- Any D1 migration, API or payload change.

## Playwright cases (written in the final pass)

All cases live in `apps/next/tests/prototype/board.proto.ts` and run under `apps/next/tests/prototype/dev.config.ts` (P6.5; the same config runs phases 2, 3 and 4's `.proto.ts` files, so this phase's run passes `board.proto.ts` as a file filter) against `next dev` at `http://localhost:<port>`, with the `kuuki-kuukies` storage key seeded. No production build is needed. "Load" means the P6.5 load step: `/dev/overview?fixture=<f>&theme=<t>&locale=<l>` (plus `&board=1` for the board view), the `kuuki_locale=ru` cookie for Russian, then wait for `.ov3-page`, at least one `[data-section-tile]` or `[data-section]` (not for `zero`), no `.ov3-tile .ui-skeleton`, `document.fonts.ready`, and up to 30 s for `[data-webgl-ready="true"]`. Defaults: board view, `board` fixture, EN, light.

- **PW-1 Shell.** Fixture `board`, 1440 × 900. Load today's view, then the board view. Expected in both: `.site-header` is 64px tall, `main.page-shell[data-wide]` exists, and the shelf's left edge (board) or the bento's (today) is at x = 28 (the gutter `24px + (1440px − 1280px) / 40`).
- **PW-2 Shelf columns.** Fixture `board`; viewports 768 × 1024, 1024 × 720, 1440 × 900, 1920 × 1080, 2560 × 1440. Load. Expected `getComputedStyle(ul.ov-shelf).gridTemplateColumns` track counts 3, 4, 7, 7, 7.
- **PW-3 Tile widths.** Fixture `board` at 2560 × 1440: every `[data-section-tile]` is at most 320px wide. Fixture `n1` at 1440 × 900: the first tile's left edge equals `ul.ov-shelf`'s left edge and its width equals the `board` fixture's tile width at the same size (±1px).
- **PW-4 Figure boxes.** Fixture `board`; the first tile other than `aircraft`. Expected `.ov3-cookie-figure` at least 196 × 162 at 768 × 1024, 1024 × 720, 1920 × 1080 and 2560 × 1440; at 1440 × 900 at least 114 tall and under 162.
- **PW-5 Overflow and countries.** Fixture `board`; viewports 320 × 640, 768 × 1024, 1024 × 720, 1440 × 900, 1920 × 1080, 2560 × 1440. Expected `document.documentElement.scrollWidth <= innerWidth` at each. At 2560 × 1440 also: `.globe-country-card` is displayed and `.ov-board > .globe-country-evidence` has computed `display: none`; at 1440 × 900 `.globe-country-evidence` follows `ul.ov-shelf` in document order and is displayed.
- **PW-6 Spread size.** Fixture `board`; viewports 1024 × 720, 1440 × 900, 1920 × 1080, 2560 × 1440, 768 × 1024. Click the Rankings tile; wait for `.ov-spread[data-state="open"]` and 400 ms. Expected `.ov-spread` box 960 × 656, 1120 × 836, 1280 × 880, 1280 × 880 and 704 × 880 (±1px), and `.ov-spread-body` `scrollWidth <= clientWidth`.
- **PW-7 Keyboard path.** Fixture `board`, 1440 × 900. Focus `[data-section-tile="rankings"]`, press Enter. Expected: `.ov-spread[data-instant]`, its computed `transition-duration` is `0s`, the H2 is focused. Press Tab: the focused element is the button named "Routes, next chapter". Press ArrowRight three times quickly. Expected, with `ids` the `data-section-tile` values in shelf order and `n` their count (`ids[3]` is `crossings`, titled Continents, if all seven pass their gates on `board`): the H2 reads the title of `ids[3]`, focus is still on the Next button, the dialog's status region reads `${title}, 4 of ${n}`, and `document.getAnimations()` filtered to targets inside `.ov-spread` is empty 50 ms after the last press (record any that is not, with its target's class, for the sign-off note's findings). Press Escape: focus is on `[data-section-tile="${ids[3]}"]`.
- **PW-8 Pointer and reduced motion.** Fixture `board`, 1440 × 900. Click the Rankings tile. Expected `.ov-spread` has no `data-instant`. Close; `page.emulateMedia({ reducedMotion: 'reduce' })`; click the tile again. Expected computed `transform` of `.ov-spread` is `none` and `transition-timing-function` is `linear`; after clicking Next, `.ov-spread-pager-indicator` has computed `transition-duration` `0s`.
- **PW-9 Details open.** Fixture `board`, 1440 × 900. Open Rhythm by click; wait for `[data-spread-chapter="rhythm"] .ov3-card-chart`. Expected `.ov3-card-details .ui-disclosure-trigger` has `aria-expanded="true"` and its `.ui-disclosure-inner` has computed `opacity` 1 within one frame of the attribute changing.
- **PW-10 No leak.** Fixture `board`, 1440 × 900. Load today's view. Expected `[data-surface="sections"]` exists and `ul.ov-shelf` and `.ov-spread` do not.
- **PW-11 Filter inside the spread.** Fixture `board`, 1440 × 900. Open Rankings; click the spread's `.ov-filter-add`. Expected the filter panel is visible above the dialog; Escape closes the panel and the dialog stays open; a second Escape closes the dialog.
- **PW-12 Zero from inside.** Fixture `board`, 1440 × 900. Open Rankings; through the spread's filter panel choose the year 2014 (one flight in the fixture, EK 100 DOH → DXB), then the airline QR (Qatar Airways; 12 flights in the fixture, none in 2014; the panel lists every airline of the payload whatever the filter). Expected after the second choice: no `[role="dialog"]`, no `ul.ov-shelf`, focus on the page's `h1`, and the zero-result content in `[data-region="figures"]`. (`fixture=zero` uses the year 2016, which has no flights and so cannot be picked in the panel.)
- **PW-13 Matrices and errors.** Matrices A to E of P6.5 (160 captures) with their measurements; for matrix E also: the board's `.ov3-news-lead` text equals today's view's at the same size. Expected: no `pageerror` in any run (console errors are recorded in `measurements.json`, not asserted), and every entry has `horizontalOverflow: false`.

## Verification

Verified on 2026-12-02 against the working tree at `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` (base `f9c7bd31` plus the uncommitted repairs), `specs/optimize.md` for O1 names, and the phase 1, 2 and 5 specs. 96 claims tested.

Corrections:
- `ownerKey="dev-board"` → `"dev"`: production code treats only `"dev"` as "no account" (`open-flight.tsx`, `next-strip.tsx`, records, timeline, aircraft review); band drift test 1 now renders production with `"dev"` too.
- Figure-box selector `.ov-shelf .ov3-cookie-figure` (0,2,0) lost to `cookie.css`'s `min-height: 114px` (0,3,0), since `min-block-size` and `min-height` are one property; now `.ov-shelf .ov3-tile[data-tile-span='half'] .ov3-cookie-figure`.
- Moving `CountryRanks` out of `.ov3-overview-workspace` escaped production's ≥2176px hide rule; the 2560 captures would show the countries twice. Added the matching `.ov-board` rule and a PW-5 check.
- D13: phase 5 moves the narrator into `ChapterCard` through `ChapterIdContext`; the spread must provide it, not "add nothing".
- `onCloseAutoFocus` focused `[data-section-tile="${openId}"]`, but `openId` is `null` by then; now a `lastOpen` ref.
- The spread rendered from `openId`, which empties during the 150 ms close; now from a kept `shown` state.
- Move and filter announcements went to the page's region, which is `aria-hidden` behind the modal; the spread now renders the page's one announcement state.
- `BoardContent` must import `OV/page/page.css` and copy the module-private `resultLine`.
- Shelf read `locale` that its props do not carry; now from `useOverview()`.
- The cookie notice (`<Kuukies />`, 800 ms) would appear in every capture; the harness seeds `kuuki-kuukies` like the default config.
- The dev-kuuki skill names only `apps/next/AGENTS.md` as rewritten by `next dev`; `next-env.d.ts` comes from the memory note.
- Zero-from-inside picked the year 2016, which has no flights in `board.json` and so is not offered; now 2014 plus QR (computed from the fixture).
- Header stand-in at ≤700 is 68px (56px plus 12px top padding), not 56px.
- "Inert" page behind the modal: Radix sets `aria-hidden` and traps focus; it does not set `inert`.
- `DESIGN.md:281` and `:549` citations are now at about :280 and :548; cited by phrase.
- How dev routes stay out of production stated: only the runtime `NODE_ENV` gate; the route is still compiled into the Worker.
- Hide-and-restore test queried the hidden footer by role while the modal hid it; it now closes the spread first. Move test reads the shelf order from the DOM.

Rulings applied: R2 (Previous and Next lose `aria-label`; visually hidden direction after the printed title; tests 2, 3, 10 and PW-7 renamed), R3 (precedent found under `docs/user-journeys/` and `.scratch/color-system-audit/`; selection and `measurements.json` committed), R5 (inline pairs allowed by `DESIGN.md`'s "Every string is written in RU and EN together … (inline `{en, ru}` pairs …)" and done by `section-sheet.tsx`), R6 (Details fade and CSS motion removed on keyboard turns), R9 (every Playwright case moved to the section above; P6.5 run and P6.6 Changes 1 and 2 belong to the final pass). R1, R4: phase 6 adds no dates or route pairs in UI. R7, R8: no context state, no MapLibre change, no migration, nothing depends on phase 7.

Decisions changed: D11 (shared announcement), D12 (no fade), D13 (`ChapterIdContext`), D20 (R3 precedent), D24 (aria-hidden, not inert); added D26 to D29.

Open:
- Script-driven chart entrance motion on keyboard turns cannot be stopped without a production change; PW-7 records it for phase 7.
- Whether the spread's `FilterBar` should hide its scope segment (brief) is left to phase 7 (D23).
- The 20 MB ceiling for committed captures is a default, not a rule from the repository.

### Interface settlement pass (2026-12-03)

Brought into agreement with `interfaces.md` and re-tested against the working tree (`f9c7bd31` plus the uncommitted repairs), `specs/optimize.md` and the phase 3, 4, 5 and 8 specs.

Applied from `interfaces.md` "Edits per phase / phase-6.md":
- P6.2 Change 1: `BoardOverview` renders `<OverviewProvider …><NewsProvider seen={prefs.seen ?? null} live={false}><BoardContent /></NewsProvider><OverviewFlightSheet /></OverviewProvider>`; `NewsProvider` added to the imports, Data and Depends on.
- P6.2 Change 2: the keep-verbatim list now names `yearResultLine` (phase 8) beside `resultLine`, the `rest` key, phase 3's `useNewsLeadText`/`leadKey` announcement and `useNewsView`/`markFor`, phase 1's `Journal` wrapper, O1's module-scope wrappers and `globeTopLeft`, phase 2's `endingOut` and `JournalEnding`. O1 step 4 is stated as landed (`chaptersMounted`, `chaptersVisible`), not conditional.
- P6.3: `Shelf({ visible, mobile, onOpen, mark })` with `mark: (id: SectionId) => string | undefined`; each tile gets `mark={mark(id)}`; Change 3 replaced; new test 5.
- P6.2 tests: test 1b, the band drift guard on the `news` fixture's seen record.
- P6.1: the `news` (phase 3) and `news-seen` (phase 4) branches are stated in Status, kept in Change 3 and pinned by new test 6; Shared files row updated.
- P6.5 and the Playwright section: `board.config.ts` → `apps/next/tests/prototype/dev.config.ts` (`testDir: '.'`, the config's own folder; `testMatch: '**/*.proto.ts'`; port variable `KUUKI_DEV_PORT`), which also runs phases 2, 3 and 4's `.proto.ts` files; the run command filters to `board.proto.ts`.
- Build notes added at the top. Depends on rows for phases 1 to 4 and 8 now name `JournalPage`, `JournalEnding`, `NewsProvider`, `useNewsView`, `useNewsLeadText`, `markReason`, `SectionTile` `mark`, `ChapterIdContext`, `yearResultLine` exactly as `interfaces.md` does, and the Build notes say to stop if one is missing.

Re-tested (the ten claims whose failure would cost most at build time):
1. Spread scroll reset `body.current?.scrollTo({ top: 0 })`: **false in tests.** jsdom 30.1.2 (the installed version) defines `scrollTop` on `Element` but no `Element.prototype.scrollTo` (only `window.scrollTo`, as a not-implemented stub), so the layout effect would throw in every spread unit test. Now `body.current.scrollTop = 0`; test 15 pins it.
2. `instantTurn` is reset by nothing: **defect.** A keyboard turn left it true, so the next pointer open was instant (`useKeyboardMotion` resets only `keyboard` on a pointer press made while closed). Now reset when the spread opens; test 15.
3. Spread focus on open: Radix runs `onOpenAutoFocus` only when its focus scope mounts, and `forceMount={present}` keeps the content mounted through the 150 ms exit; `Dialog` covers a reopen during the exit with a layout effect in `MountedDialogContent` that the spread lacked. Copied.
4. Dropping `restoreMenuFocus`/`pendingFocus`: **focus loss.** The hidden footer's "Show" is a `Menu` whose trigger disappears when nothing is left hidden; production's effect then focuses `[data-section-tile="<id>"]`, which the shelf carries. Kept verbatim; P6.2 test 7 asserts the focus.
5. Band drift guard normalisation: React 19.3's client `useId` is `_r_<base32>_` (checked in `react-dom-client.development.js`); normalising only `id="…"` values would leave references to ids defined outside the band unnormalised. Now a token regex. Holds otherwise; 1b added for news.
6. `SectionTile` contract with the still drag: `drag.ref` is `Ref<HTMLButtonElement>`, which `@types/react` 19.3 defines as `RefCallback<T> | RefObject<T | null> | null`, so `ref: null` type-checks; `mark?: string` and the describedby order (preview, then reason) are phase 3's, `aria-labelledby` is phase 5's. Holds.
7. Header motion (R6): `.ui-button` transitions `background-color` and `color`, `.ui-icon-button` `background-color` (`ui/ui.css`); the spread's new header buttons faded colours. Added `transition-property: transform` per `interfaces.md` "Motion on new buttons".
8. Details-open path and the no-fade rule: `ChapterCard` renders `div.ov3-card-details > Disclosure`, whose root is `div.ui-disclosure > button.ui-disclosure-trigger[aria-expanded] + div.ui-disclosure-panel > div.ui-disclosure-inner`; phase 5 does not touch `.ov3-card-details`. The spread rule (0,5,0) out-ranks `.ui-disclosure-panel[data-open='true'] > .ui-disclosure-inner` (0,3,0). Holds. The figure-box selector (0,4,0) still out-ranks `cookie.css`'s (0,3,0) `min-height: 114px`. Holds.
9. Fixture facts: `n1.json` one row, `TBS → IST`, 2020-01-01; `board.json` 71 rows, `generatedAt` `2026-10-07T09:00:00Z`, one 2014 flight (EK 100 DOH → DXB), 12 QR flights in 2019 and 2021 to 2026, no 2016 flight, rows 67 to 69 awaiting (69 on 2026-09-24), ground `[]` in every fixture, `n5001.json` `mode: 'aggregate'`; the filter panel's options come from `buildFacetIndex(payload, …)`, not the filter, so QR is offered after 2014; `DEFAULT_ORDER[3]` is `crossings`. Holds. With the `news` record only flight 69 is new and it repeats a known route, so no chapter mark exists on any fixture: P6.3 test 5 uses a stub `mark`.
10. Spread and tile geometry: `--space-8` is 32px, so PW-6's 960 × 656, 1120 × 836, 1280 × 880 and 704 × 880 hold; the wide gutter `clamp(24px, 24px + (100vw − 1280px) / 40, 48px)` with `.page-shell`'s `max-width: var(--content-width)` (2560px) gives tiles of 232 (1024), 229 (768), 184 (1440), 249 (1920) and the 320 cap (2560). Holds. `styles.css` and `shell.css` are imported by the root layout, so `DevShell`'s classes apply on the dev route. Holds.

Also fixed: D19's premise ("no fixture carries a `seen` record") is false once phase 3 lands; the news day is now measured (matrix E, 4 captures; totals 160 PNGs and 136 page entries), and the brief's line 3 and 244 replacements use those numbers. P6.1's tests stub the two views so the page test stays in vitest's default `node` environment. The phone sheet keeps production's `opener` focus return (D16); only the spread returns to the chapter showing. The misordered spread tests 11 to 14 are in order; tests 15 (scroll reset, `instantTurn`) added. P6.2's zero test names `section.ov3-zero`. New P6.4 edge state: the spread's H2 shows no New mark (no `SectionFrame`), listed for phase 7.

Interfaces this phase defines (for `interfaces.md`): `DevShell({ theme, children })` in `DEV/dev-shell.tsx`; `BoardOverview({ payload, prefs, locale })` in `DEV/_board/board-overview.tsx`; `Shelf({ visible, mobile, onOpen, mark })` in `DEV/_board/shelf.tsx`; `Spread(props)` in `DEV/_board/spread.tsx`; the exported `saveLocally` in `DEV/dev-overview.tsx`; `apps/next/tests/prototype/dev.config.ts` (final pass) and `board.proto.ts`. Nothing outside `DEV/` and `apps/next/tests/prototype/` imports them.

Remaining open: none blocking. The three items under "Open" above stand.
