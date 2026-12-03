# Package: State visibility and recovery (impeccable harden) — S1 to S12

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` (branch `worktree-overview-audit-fixes`). All paths below are repo-relative to that worktree. Line numbers are current in the worktree on 2 December 2026.

Conventions that apply to every item:

- No code comments. A non-obvious decision goes into `docs/adr/0013-overview-journal-and-maps-client-decisions.md` (Overview) or `docs/adr/0011-app-shell-and-ui-code-decisions.md` (shared UI, shell CSS) as one bullet.
- New Overview strings go to `apps/next/src/client/overview/copy.ts` (`S` pairs via `p(en, ru)`, plural sets in `forms` as `CountForms`, formatted with `formatCount(locale, n, set)` from `apps/next/src/lib/format`).
- Tokens only from `apps/next/src/app/styles.css`. Every token named here already exists.
- Fixture route, for manual checks only: `/dev/overview?fixture=empty|n1|aggregate|zero` (default is the board), plus `&theme=dark` and `&locale=ru`. It returns `notFound()` in production builds (`apps/next/src/app/dev/overview/page.tsx`), so the Playwright suites, which run signed in against `/overview`, cannot use it. No fixture has ground trips (`ground` is empty in `board`, `n0`, `n1` and `n10` under `packages/shared/src/overview/__fixtures__`), so every Ground state needs an account with ground trips or a unit test that injects a journey.
- Tests assert behaviour, never source text. CODING_STANDARDS.md, review rule 1: "Avoid tests that copy inventories, inspect implementation strings or repeat an existing stronger journey. A regression test must fail against the old behavior." A CSS-only change is covered by a computed-style or visibility assertion in an existing signed-in Overview journey under `apps/next/tests` (`toHaveCSS` is already used in `auth-recovery.test.ts:54-55` and `navigation.test.ts:234`) or, where that is not practical, by the manual acceptance list. `side-stripes.test.ts` and `floating-layers.test.ts` are repo-wide policy scans, not a pattern for asserting one rule of one file. Playwright cases are written with the change and run later.
- Overlap with the numbers package: `specs/numbers.md` adds `!zero &&` guards and a "values are dashes" edge state in `hero/hero-panel.tsx` and quotes DESIGN.md:551 "filtered-zero dashes". S3 removes the hero's zero branches and that clause, so the hero never renders in a zero result; whichever package lands second drops the `zero` guard and the dash wording.
- Nothing was run in this phase (read-only, no tests, no dev server). Contrast numbers come from a WCAG calculator over the hex values in `styles.css`.

Suggested implementation order inside the package (shared files collide): S4 and S7 (global CSS) on their own; then S3 + S2 + S6 together (all edit `overview-page.tsx`); then S1 + S5 + S10 together (filter bar and panel); then S8 + the chapter-card part of S6 together with S12a (both edit `kuuki-chart.tsx`, and the S8 Routes Escape test depends on S12a); then S11, the rest of S12, S9.

---

## S1 — Active period is under-signalled and persists

**Status:** partly_fixed. Persistence is now narrowed and is intentional for calendar years; the missing visual signal and the missing reset are confirmed.

**Evidence — what persists today**

- `packages/shared/src/overview/filter.ts:52-55`: `persistentOverviewFilter` returns the filter without `period` only when the period is a custom range (`'from' in period`, day or month range). Everything else passes through.
- Saved on change: `apps/next/src/client/overview/store/overview-context.tsx:41-51` PUTs `/api/me/overview/prefs` with `filter: persistentOverviewFilter(prefs.filter)` (800 ms debounce at 296-305).
- Applied on load: `apps/next/src/app/(member)/overview/page.tsx:35-36` (`savedFilter = persistentOverviewFilter(preferences.prefs.filter)`; `?year=` seeds `{ years: [year] }` for the visit).

| Filter part | Persists to the account |
| --- | --- |
| `scope` (`flights` / `ground`) | yes |
| `period: { years: [...] }` (the audited "2025") | yes |
| `period: { from, to }` (custom day or month range) | no (dropped on save and on load) |
| every facet array (`countries`, `regions`, `airports`, `airlines`, `aircraft`, `routes`, `alliances`, `families`, `makers`, `bodies`, `depHours`, `arrHours`, `months`, `haul`, `domestic`, `departureBands`) | yes |

- Signal: `apps/next/src/client/overview/filters/filter-bar.tsx:136-143` sets `data-active` on the period button, but `apps/next/src/client/overview/filters/filters.css` has no rule for `.ov-filter-period[data-active]`, so the button is the same neutral outlined `secondary` button in both states (screenshot `a/live-d-period-2025.png`).
- Reset: the chips row is rendered only when `facets.length` (filter-bar.tsx:149) and "Clear all" only when `conditions > 1` (185-198). With a period and no facet there is no row and no reset outside the picker.
- Small bug in the same lines: `data-active={filter.period ? '' : undefined}` (139) and `conditions = facets.length + (filter.period ? 1 : 0)` (22) treat `{ years: [] }` as an active period, while the label reads "All time". The correct predicate already exists at `apps/next/src/client/overview/filters/use-applied-facets.tsx:29`.
- Other filters are already clear: every facet is a chip with × in row 2; in the phone sheet the period is also a chip (`mobile/section-sheet.tsx:209-227` uses `useAppliedFacets()` including `period`).

**Root cause:** the active state was wired in markup but never styled, and row 2 was designed around facets only.

**Tests**

- Existing, stay green: `apps/next/src/client/overview/filters/filter-bar.test.tsx:55-59` ("Period: All time"), `:79-84` (period named on its button, no "Clear all" with a period only), `:86-…` (Clear all keeps scope); `apps/next/tests/capture.test.ts:44`.
- Add to `filter-bar.test.tsx` (each fails on the old code):
  1. `period: { years: [2025] }` → the period button has `data-active`; text "Filtered by period" is in the group; a button named "Clear period" exists (visible text "Clear").
  2. Clicking it sets the filter to `{}`; with `scope: 'flights'` it leaves `{ scope: 'flights' }`; focus is on the period button afterwards.
  3. `period: { years: [] }` → no `data-active`, no note, no reset.
  4. One facet and no period → no note; period plus one facet → "Clear all" and no note.
  5. RU locale: «Фильтр по периоду», button name «Сбросить период» (visible text «Сбросить»).
- The tint itself is CSS and jsdom cannot see it. Cover it in a signed-in Overview journey under `apps/next/tests` (fails on the old CSS): with a year picked, the period button's computed `background-color` differs from the Filter button's (`.ov-filter-add`); after Clear the two are equal again. No source-text test (see the conventions).

**Contract**

- Persistence is intentional — DESIGN.md:620: "Date ranges apply to the current Overview visit, including return from an airport detail opened in that visit. Opening Overview directly or from the main navigation ignores legacy saved date ranges. Calendar years and other filters are still saved to the account." Also DESIGN.md:537: "One filter authority. The account store owns filters and layout, with one 800ms preference saver…". No change.
- The signal needs a contract edit in DESIGN.md:539. Replace the sentence

  > The second row holds the applied facets as chips (not the period, which its button already shows), each with ×, and Clear all / Сбросить всё once two or more conditions (facets plus period) apply; it clears facets and period and keeps the scope.

  with

  > The period button is filled (`--accent-tint`, `--accent-on-tint` text) whenever the period is not All time; its label names the period, so the state never rests on colour alone. The second row holds the applied facets as chips (not the period, which its button already shows), each with ×, and Clear all / Сбросить всё once two or more conditions (facets plus period) apply; it clears facets and period and keeps the scope. When the period is the only condition the second row holds the note Filtered by period / Фильтр по периоду and Clear / Сбросить, which returns the period to All time and keeps the scope; in Fullscreen only the button shows.

  The later sentence `No "All travel, all time" sentence: the controls show the context.` stays: the note exists only in a filtered state.
- The filled state follows DESIGN.md:376 ("Active state never relies on color alone: an `--accent-tint` pill with `--accent-on-tint` text, label weight 600…"). `.ui-button` is already weight 600 in every state (`ui/ui.css:17`), so weight cannot be the second cue here: the cues beside colour are the label itself ("2025" instead of "All time") and the note with Clear. Same tint pair as the existing pressed toggle `.gt-cancelled-toggle[aria-pressed='true']` (`client/ground/ground.css:37-41`).

**Change**

1. `filters/use-applied-facets.tsx`: export `isPeriodActive(filter)` with the predicate from line 29 and use it there.
2. `filters/filter-bar.tsx`
   - `const periodActive = isPeriodActive(filter)`; line 22 → `facets.length + (periodActive ? 1 : 0)`; line 139 → `data-active={periodActive ? '' : undefined}`.
   - Line 149: render the row when `facets.length || periodActive`. When `!facets.length && periodActive`, the row (still `className="ov-filter-chips"`, still `ref={chips}`) contains only
     - `<span className="ov-filter-note">{t(S.periodFiltered, locale)}</span>`
     - `<Button ref={reset} variant="ghost" className="ov-filter-reset" aria-label={t(S.periodClearName, locale)} onClick={…}>{t(S.periodClear, locale)}</Button>` whose handler is `if (!isCurrent()) return; focusAfter.current = 'period'; actions.setPeriod(null)`.
   - Focus effect at 29-40: add the key `'period'` → `bar.current?.querySelector('.ov-filter-period')` (the row unmounts after reset, so focus must be moved).
   - The measure effect (47-109) already copes with zero chips (`items.length === 0`, `more` null).
3. `filters/filters.css`
   ```css
   .ov-filter-bar .ov-filter-period.ui-button[data-active] {
     background: var(--accent-tint);
     color: var(--accent-on-tint);
   }
   .ov-filter-note {
     color: var(--text-muted);
     font-size: 0.8125rem;
     line-height: 1.25rem;
   }
   .globe-card .ov-filter-note {
     display: none;
   }
   .globe-card .ov-filter-bar .ov-filter-reset {
     background: var(--surface-floating);
     box-shadow: var(--shadow-floating), var(--ring-floating);
   }
   ```
   Specificity (0,4,0) of the first rule beats `.ui-button:hover:not([aria-disabled='true'])` (`ui/ui.css:113-116`, 0,3,0) and `.globe-card :is(.ov-filter-period, …)` (filters.css:66-69), so the active button keeps its tint on hover and in Fullscreen; all ten `--accent-tint` values are opaque hex colours (`styles.css:303` to `:725`), so nothing of the map shows through. No `font-weight` line: the button is already 600. The `--control-border` border of the secondary button stays. `.ov-filter-reset` is the class the "Clear all" button already has (filters.css:52-58: 32 px, 13 px, weight 500), so the new button matches it. The last two rules keep the note off the bare map in Fullscreen and give Clear (and the existing "Clear all") the floating surface the other controls already have.
4. `copy.ts` (`S`):
   - `periodFiltered`: "Filtered by period" / «Фильтр по периоду»
   - `periodClear`: "Clear" / «Сбросить»
   - `periodClearName`: "Clear period" / «Сбросить период» (the accessible name; it starts with the visible word, WCAG 2.5.3)

   The earlier draft said "Reset" / "Reset period to All time". Every other clearing control in Overview says "Clear" in English for the Russian «Сбросить» ("Clear all", "Clear filters", "Clear filter", "Clear range": `filter-bar.tsx:196`, `page-states.tsx:72`, the chapter empty states, `timeline/section.tsx:437`), so the new one does too. The class stays `ov-filter-reset`, the existing class of "Clear all".

Edge states: first run has no FilterBar (overview-page.tsx:267). Zero result with a period only shows the note and Clear in the filter bar, and the zero card's own actions in the figures column (S3). Ground scope is not a condition; a period in Ground behaves the same. Phone: at 320 px the note and Clear fit one row in both locales; on phones the period and Filter buttons are equal halves (filters.css `@media (max-width: 700px)`), and the fill changes no size. Dark theme: `--accent-on-tint` on `--accent-tint` is held at 4.5:1 for every accent by `apps/next/src/app/tokens.test.ts:152`. No motion is added.

**Acceptance**

- `/dev/overview` → pick 2025: the period button is tinted and reads "2025" (same weight as before); row 2 reads "Filtered by period  Clear". The fixture route saves nothing (`app/dev/overview/dev-overview.tsx:10`, `saveLocally`), so the two reload checks need a signed-in account: reload there and the same state returns (years persist). Click Clear: the button reads "All time", is outlined again, focus is on it and the row is gone.
- Signed-in account: pick a custom day range, reload: the period is All time (ranges do not persist).
- Add an airline with no period: one chip, no note.
- Fullscreen with a period only: tinted period button, Clear on a floating surface, no loose text over the map.
- Dark theme and `locale=ru` show the same states with the RU strings.

**Size / Risk:** S, low.

**Decision (owner):** (1) keep saving calendar years and facets to the account — recommended: keep, it is DESIGN.md:620; the filled button and the reset are what was missing. (2) Wording of the note — recommended "Filtered by period · Clear" / «Фильтр по периоду · Сбросить» ("Clear", not "Reset": it is the English verb of every other clearing control on the page); the fallback with no sentence is a single ghost button "Clear period" / «Сбросить период».

---

## S2 — Ground scope empties the page

**Status:** confirmed.

**Evidence**

- `apps/next/src/client/overview/page/overview-page.tsx:70` `groundOnly = scope?.figures.scope === 'ground'`; `:78` `visible = groundOnly ? [] : shown(layout)`; `:100` `chaptersShown = !firstRun && !zero && !groundOnly`; the chapter branch at `:290-323` renders nothing.
- The only explanation is the scope announcement (`:83-99`, `S.scopeShownGround` = "Showing ground trips; flight chapters are hidden") rendered in `.ov3-layout-status` (`:346-348`), which `apps/next/src/client/overview/layout/layout.css:140-147` hides visually.
- `apps/next/src/client/overview/layout/flights-only.tsx:8` returns `null` unless the effective scope is `all`.
- Screenshot `a/live-d-ground.png`: globe, one small card, blank page.

**Root cause:** the Ground branch removes the chapters and the only copy about it lives in a screen-reader status node.

**Tests**

- Existing: `apps/next/src/client/overview/page/overview-page.test.tsx:241-285` ("renders no aviation chapter under the ground scope") asserts no `[data-section]` and no `[data-surface]`. Stays true; extend it.
- Add to that test (fails on old code): the text "Sections cover flights only, so Ground has none." is in the document and not inside `.ov3-layout-status`; a button "Show all travel" exists; clicking it makes `[data-surface]` appear, checks the "All" radio and leaves focus on that radio. RU variant for the two strings.
- Add a Ground zero case (guards the S3 ordering): Ground plus a facet that matches nothing shows the zero card and neither the line nor the "Show all travel" button.

**Contract:** no line states what replaces the chapters. ADR 0013:86 only says "По земле describes ground trips only: the next flight and the review queue show under Всё and Перелёты…". The fix adds, it does not contradict. Append to DESIGN.md:535 ("Page and scope"), after "Ground leads with distance and retains geography, without flight-only facts.":

> Sections describe flights only: with ground data under All a muted line above them says "Below: flights only", and under Ground one line in their place says so and offers Show all travel / Показать все поездки.

Visible wording: the page's own noun for these blocks is "section" / «раздел» (`layout/hidden-footer.tsx:25-32`, "2 hidden sections" / «2 скрытых раздела»); "chapter" / «глава» appears only in the screen-reader sentence `S.scopeShownGround`. The new visible line therefore says "Sections", and `S.scopeShownGround` is aligned in the same edit (no test asserts it).

**Change**

1. `layout/flights-only.tsx`: keep the `all` branch; add the Ground branch.
   ```tsx
   if (scope.figures.scope === 'ground')
     return (
       <div className="ov3-flights-only" data-scope="ground">
         <p>{t(S.groundChapters, locale)}</p>
         <Button onClick={onShowAll}>{t(S.showAllTravel, locale)}</Button>
       </div>
     )
   ```
   `onShowAll` comes from the page (prop) so the page can move focus. Place the branch before the existing early return (line 8 returns `null` for every scope but `all`) and read the scope as `scope?.figures.scope`, since `scope` can still be null there. The file gains the `Button` import; the existing call inside the `chaptersOut` branch (`<FlightsOnly />`, All scope) passes no prop and is unchanged.
2. `page/overview-page.tsx:290-323`: after the `chaptersOut` branch add `: groundOnly && !zero ? <FlightsOnly onShowAll={…} /> : null`. The `!zero` is required: S3 removes the `zero ?` arm that today sits in front of this branch, so without it a Ground zero result would show the zero card in the figures region and this line below the globe. `groundOnly` implies ground data (`effectiveScopeFromPresence`, `packages/shared/src/overview/filter.ts`), so it never coincides with first run. Handler: `if (!isCurrent()) return; page.current?.querySelector<HTMLElement>('.ov-filter-bar [role="radio"]')?.focus(); actions.setScope(null)` (the first radio is All; fall back to the `h1` like lines 150 and 341). The button itself unmounts, so focus has to move. Keep the plain `focus()`: it scrolls the scope control into view, so keyboard focus is never left off-screen (with S7 it lands clear of the header); the cost is that the page scrolls back to the filter bar and the chapters appear below the globe as on any visit.
3. `page/page.css:293-298`: add
   ```css
   .ov3-flights-only[data-scope='ground'] {
     display: flex;
     flex-wrap: wrap;
     align-items: center;
     gap: 8px 16px;
     font-size: 0.9375rem;
     line-height: 1.5rem;
   }
   .ov3-flights-only[data-scope='ground'] p {
     margin: 0;
   }
   ```
4. `copy.ts` (`S`):
   - `groundChapters`: "Sections cover flights only, so Ground has none." / «Разделы рассказывают только о перелётах, поэтому в режиме «По земле» их нет.» («По земле» is the scope label, `S.scopeGround`.)
   - `showAllTravel`: "Show all travel" / «Показать все поездки» (same words as the announcement that follows, `S.scopeShownAll` "Showing all travel" / «Показаны все поездки»).
   - `scopeShownGround` (existing, screen-reader only): "Showing ground trips; flight sections are hidden" / «Показаны поездки по земле, разделы о перелётах скрыты», so the spoken and the visible sentence use the same noun.
5. The status announcement logic stays as is; after the button, the existing scope logic announces "Showing all travel" / «Показаны все поездки».

Edge states: no ground data → the scope control does not exist and the effective scope is `all`. Ground with a zero result → zero card only (the `!zero` guard above). Phone: the line sits where the tiles would be; the button is 44 px. Dark theme and reduced motion: nothing specific.

**Acceptance**

- An account with at least one ground trip (no dev fixture has one; the unit test injects a rail journey, `overview-page.test.tsx:251-270`) → Ground: under the globe band a line and a "Show all travel" button are visible; pressing it restores the chapters, and the scope control shows All, has focus and is in view.
- Screen reader: one polite announcement on entering Ground (unchanged) and one on leaving.

**Size / Risk:** S, low.

**Decision (owner):** a line with a way back (recommended, S) or real Ground chapters (L, new data, new sections, new contract). Proceed with the line.

---

## S3 — Zero-result filter shows a card of dashes; message and actions sit below the globe

**Status:** confirmed. The current behaviour is written into the contract, so the fix needs a contract edit.

**Evidence**

- `apps/next/src/client/overview/hero/hero-panel.tsx:57-58` (`zero`, `number = zero ? '—' : …`), `:70` (footer off), `:86-90` (drawing off), `:108-110` (flight time "—"), `:148-150` ("— airports"), `:156-157` (Journal links off).
- `apps/next/src/client/overview/page/overview-page.tsx:273` always renders `<HeroPanel />` outside first run; `<ZeroResult />` is rendered at `:290-291`, after the whole globe band, the country list and the treemap.
- `apps/next/src/client/overview/page/page-states.tsx:37-77`: an unstyled `div.ov3-zero` (`page.css:172-182`, padding only).
- Phone: DESIGN.md:535 orders filters, figures, globe, chapters, so the message lands after the globe (audit: y = 1229 on an 844 px screen). Screenshot `a/zero-d-0.png`.
- `page.css:183-198` (`.ov3-zero-figures`) is dead: no markup uses it.

**Root cause:** the zero state was specified as dashes in the figures card plus a line where the sections were.

**Tests**

- No test asserts the dashes or the position. `filter-bar.test.tsx:50` mounts `<ZeroResult />` on its own (`:71` checks the Ground note); keep those passing.
- Add to `overview-page.test.tsx` (fails on old code): with a filter that matches nothing (for example `airlines: ['ZZ']`),
  1. heading "Nothing matches" is inside `[data-region="figures"]`, and so are "Remove last filter" and "Clear filters"; run it in the desktop and the mobile branch. The figures region already precedes the map region in the DOM in both branches (`overview-page.tsx:271-284`), so this one assertion is what proves the new position; a separate DOM-order assertion would pass on the old code and is not added;
  2. `.ov3-hero-panel` is absent and nothing inside `[data-region="figures"]` has the text "—" (scope the query to the region: the country list and tables elsewhere may print a dash for other reasons);
  3. no `[data-section]` / `[data-surface]`.
- Add a Ground zero case: the card carries `S.groundZero` (or `S.aviationFacetNote` with an aviation facet).
- `filter-bar.test.tsx` and every other test were searched for "Nothing matches", «Ничего не нашлось» and `.ov3-zero`: none asserts the old "Nothing matches: …" prefix, so the split into a title and a conditions line breaks no test.

**Contract — replacements**

- DESIGN.md:622, replace the sentence

  > Filtered zero keeps chips and ghost context, shows em-dashes in figures, and replaces sections with one line naming the conditions ("Ничего не нашлось: Перелёты · Период · 2024 · …"), the narrator and its actions (Remove last filter and Clear filters).

  with

  > Filtered zero keeps chips and ghost context. One card takes the place of the figures card (after the filters and before the globe on phones): the title Nothing matches / Ничего не нашлось, one line naming the conditions ("Перелёты · Период · 2024 · …"), the narrator and its actions (Remove last filter and Clear filters). There are no em-dash figures and no sections.

- DESIGN.md:551, replace "Country source, last-published/pending labels and filtered-zero dashes remain tied to real scoped data." with "Country source and last-published/pending labels remain tied to real scoped data."
- DESIGN.md:590 also describes this state: "A filtered zero (0 flights) keeps the page-level line described under States below." Replace "page-level line" with "page-level card" so the two places agree.
- DESIGN.md:267 "A filtered zero has no illustration." stays true.
- The title "Nothing matches" / «Ничего не нашлось» is the heading Passport already uses for its filtered zero (`client/passport/passport-page.test.tsx:475`); the Journal's is "Nothing matches these filters".

**Change**

1. `page/overview-page.tsx:273` → `{firstRun ? <FirstRun /> : zero ? <ZeroResult /> : <HeroPanel />}`; `:290-292` → drop the `zero ? <ZeroResult /> :` arm (`chaptersOut` is already false when `zero`).
2. `page/page-states.tsx` `ZeroResult`: root becomes `<section className="ov3-zero" aria-labelledby="ov3-zero-title">`; first child `<h2 id="ov3-zero-title">{t(S.zeroTitle, locale)}</h2>`; the context line becomes `<p className="ov3-zero-context">{conditions.join(' · ')}</p>` (drop the "Nothing matches: " prefix, the title carries it); narrator or Ground note and the two buttons unchanged.
3. `page/page.css`
   - add `.ov3-zero` to the card selector list at 49-52 (padding 24 px, `--hairline` border, `--radius-md`, `--surface`);
   - replace `.ov3-zero { padding-block: 24px }` (172-174) with `display: grid; gap: 8px; align-content: start;`
   - reuse the first-run heading rule: `.ov3-first-run h2` (119-125) → `:is(.ov3-first-run, .ov3-zero) h2`;
   - `.ov3-zero-context { margin: 0; color: var(--text-muted); … }` (keep 15/24);
   - `@media (max-width: 1023px) { .ov3-zero { padding: 16px; } }` (same breakpoint as `.ov3-hero-panel`, hero.css:150-154);
   - in the `@media (min-width: 2176px)` block (216-235), where the figures region becomes a grid with a `minmax(0, 1fr)` row, add `& > [data-region='figures'] > .ov3-zero { align-self: start; }`. The hero card has the same rule (`hero/hero.css:12-16`); without it the zero card stretches to the full height of the globe (720 px or more) as an almost empty box;
   - delete the dead `.ov3-zero-figures` rules (183-198).
4. `hero/hero-panel.tsx`: remove the zero branches listed above and the `isZeroScope` import; `number` becomes `formatNumber(locale, n)`.
5. `copy.ts` (`S`): `zeroTitle`: "Nothing matches" / «Ничего не нашлось».

Edge states: first run is tested before zero, so an empty account never shows the zero card. One flight filtered out → zero card. 5000 flights: unaffected. Ground zero: same card with the Ground copy. `NextStrip` stays above the card (upcoming flights are global). Globe keeps `data-globe="ghost"`; country list and treemap stay ("ghost context"). At 2176 px and wider the figures region is a grid row; the card keeps its content height at the top of the column (`align-self: start`, as the hero card does). Dark theme: same card as first run. No motion. The narrator slot `zero` and both action handlers are untouched.

**Acceptance**

- `/dev/overview?fixture=zero` at 1440 × 900: right column shows a card titled "Nothing matches" with "Period · 2016 · Airline · Qatar Airways", the narrator line and both buttons; no dashes in the figures column; nothing below the globe band except country evidence.
- At 390 × 844: the card starts directly under the filter bar and both buttons are inside the first viewport.
- At 2560 × 1440: the card is as tall as its content, not as tall as the globe.
- "Remove last filter" and "Clear filters" behave as before.

**Size / Risk:** M, medium (contract edit, shared `overview-page.tsx`).

**Decision (owner):** approve the DESIGN.md:622, :551 and :590 rewording (recommended: yes; the dashes carry no information).

---

## S4 — Segmented control selected state (shared control)

**Status:** confirmed.

**Evidence** (`apps/next/src/client/ui/ui.css`)

- Track `.ui-segmented` 651-663: `background: var(--surface-inset)`.
- Thumb `.ui-segmented-thumb` 664-673: `background: var(--surface); box-shadow: 0 0 0 1px var(--hairline)`.
- Labels `.ui-segment` 686-703: `color: var(--text-muted); font-weight: 500`; selected 704-706 changes only `color: var(--text)`.
- Not-ready fallback 707-710 repeats the thumb look on the option.
- Dense 716-746: control border `--control-border`, thumb `--surface-inset` with `box-shadow: none` (726-731, 743-746).
- Measured: thumb against track 1.07:1 in both themes; hairline ring against track 1.15:1 light, 1.64:1 dark; dense thumb (inset) against the card surface 1.07:1; selected against unselected label colour 2.21:1 light, 1.60:1 dark. Fails WCAG 1.4.11 and relies on colour alone (1.4.1).
- `apps/next/src/client/ui/segmented-control.tsx:140-142`: the dense thumb keeps the first option's width and is stretched with `scaleX(...)`. A ring drawn on the thumb would stretch with it, so the ring has to be drawn on the option.

**Root cause:** selection is a surface step of about 3 % luminance plus a text colour change.

**Every screen that uses it**

| Screen | File | Variant |
| --- | --- | --- |
| Overview filter bar, scope (also inside the Fullscreen globe on a floating surface) | `apps/next/src/client/overview/filters/filter-bar.tsx:122` | toolbar |
| Overview chapters: Rankings, Continents, Rhythm, Aircraft | `sections/rankings/section.tsx:566`, `sections/crossings/section.tsx:189`, `sections/rhythm/section.tsx:277`, `sections/rhythm/grids.tsx:117`, `sections/aircraft/section.tsx:262` | dense |
| Overview timeline | `sections/timeline/section.tsx:139` | standard |
| Passport toolbar, atlas, country sheet | `apps/next/src/client/passport/passport-toolbar.tsx:91`, `:173`; `passport/atlas/index.tsx:481` (dense); `passport/country-sheet.tsx:645` ("How you entered"; the Year control below it is a `Field`, not a segmented control) | toolbar / dense / standard |
| Import: source step, leg ticket decision | `apps/next/src/client/import/source-step.tsx:155`; `import/leg-ticket.tsx:261` | standard / `equal` |
| Ground travel form | `apps/next/src/client/ground/form/journey-form.tsx:523` | standard |
| Settings | `apps/next/src/client/account/settings-form.tsx:636`, `:648` | standard |
| Leaderboard | `apps/next/src/client/leaderboard/leaderboard.tsx:225` | dense |
| Dev galleries | `gallery.tsx:90`, `:99`, `:552`; `welcome-passport-gallery.tsx:42`; `stamps.tsx:106-151` | all |

CSS that overrides the control and must be re-checked: `overview/sections/aircraft/aircraft.css:23`, `overview/layout/chapter-card.css:151-156`, `overview/filters/filters.css:60-73` and the phone block, `passport/passport.css:170-201` and `642-647`, `account/settings.css:47` and `292`, `import/route.css:374-408`. Two of the Import rules interact with the new ring and are handled in Change step 3: `route.css:397-401` (its second selector sets `box-shadow: none` on the checked option itself while the control is not ready) and `route.css:394-396` (`.leg-decision:disabled .ui-segment` mutes the text only).

The same list is the public surface check: the Leaderboard is the one public screen that uses the control (dense); the public profile uses none.

**Tests**

- Existing `apps/next/src/client/ui/segmented-control.test.tsx` (4 tests) asserts roles, keys and thumb placement, nothing about styling. They stay green if the label sizer below uses a pseudo-element (no duplicated text nodes).
- No CSS-source test file (see the conventions; the earlier draft's `segmented-control.css.test.ts` is dropped). The style is asserted where a browser computes it: add one case to a signed-in Playwright suite under `apps/next/tests` (fails on the old CSS) on a screen that always has the control (Settings, `account/settings-form.tsx:636`, standard; and one dense control on Overview, for example Rankings): the checked radio has computed `font-weight: 600` and a `box-shadow` other than `none`; an unchecked radio has `font-weight: 500` and `box-shadow: none`; after choosing another option the bounding boxes of all radios are unchanged.
- Add to `apps/next/src/app/tokens.test.ts` (next to the 3:1 block at 177): `--selection-contour` holds 3:1 on `--surface`, `--surface-inset` and `--surface-floating` in light and dark (values today: 12.2:1 or more).
- Add to `segmented-control.test.tsx`: each option's label wrapper carries `data-text` equal to a string label (fails on old code), and each radio's accessible name and `textContent` are still the label exactly once (guard: the sizer adds no text node).
- `side-stripes.test.ts` does not trip on `inset 0 0 0 1px` (its pattern needs a non-zero first offset).

**Contract**

- The fix is what the system already asks for — DESIGN.md:104: "`outline` is keyboard focus only: selected, pressed, linked, current and drag-over states draw an inset `box-shadow` (or border) in `--selection-contour`, so focus stays visible on a selected item. Under forced colors the border becomes `Highlight`. … color alone does not signal active state." and DESIGN.md:160 (`--selection-contour` / `--selection-text`). The shared swatch already does exactly this: `.ui-swatch[aria-checked='true'] { border-color: var(--selection-contour); font-weight: 600; box-shadow: inset 0 0 0 1px var(--selection-contour); }` with `border-color: Highlight` under forced colors (`ui/ui.css:894-897`).
- DESIGN.md:478 (SegmentedControl row) needs the new state. Replace

  > 3px padding, container `--radius-md`, thumb `--radius-sm` sliding 200ms. 44px cells. `dense`: a 32px outlined control (1px `--control-border`, radius `--radius-sm`, 2px padding) with content-sized 26px options (12px inline padding, 13/18 500) and a radius-8 `--surface-inset` thumb that keeps the first option's width and scales to the selected one by transform;

  with

  > 3px padding, container `--radius-md`, thumb `--radius-sm` sliding 200ms. 44px cells. In every variant the selected option carries a 1px inset `--selection-contour` ring, `--selection-text` and weight 600; the ring is on the option, not on the thumb, because the dense thumb is scaled. Each option reserves its weight-600 width, so selection never moves its neighbours. Under forced colors every option is bordered and the selected one is `Highlight`. `dense`: a 32px outlined control (1px `--control-border`, radius `--radius-sm`, 2px padding) with content-sized 26px options (12px inline padding, 13/18 500, 600 when selected) and a radius-8 `--surface-inset` thumb that keeps the first option's width and scales to the selected one by transform;

- Add one bullet to ADR 0011 for "ring on the option because the dense thumb is scaled" and "bold width reserved by a pseudo-element".

**Change**

1. `ui/ui.css`
   - `.ui-segmented-thumb` (664-673): `box-shadow: none` (remove the hairline ring).
   - `.ui-segment` (686-703): `transition: color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);`
   - `.ui-segment[aria-checked='true']` (704-706):
     ```css
     .ui-segment[aria-checked='true'] {
       color: var(--selection-text);
       font-weight: 600;
       box-shadow: inset 0 0 0 1px var(--selection-contour);
     }
     ```
   - Fallback 707-710: keep `background: var(--surface)`, drop its `box-shadow` line. Dense 726-731: drop `box-shadow: none`. Dense fallback 743-746: keep the background, drop `box-shadow: none`.
   - New label sizer:
     ```css
     .ui-segment-label {
       display: inline-flex;
       flex-direction: column;
       align-items: center;
       min-width: 0;
     }
     .ui-segment-label::after {
       content: attr(data-text);
       height: 0;
       overflow: hidden;
       visibility: hidden;
       font-weight: 600;
     }
     @media (forced-colors: active) {
       .ui-segment {
         border: 1px solid ButtonBorder;
       }
       .ui-segment[aria-checked='true'] {
         border-color: Highlight;
       }
     }
     ```
     Forced colors: every option gets the 1 px border and the checked one turns `Highlight`, as `.ui-swatch` does. A border on the checked option alone (the earlier draft) would add 2 px to its box (`box-sizing: border-box`, `.ui-segment` has `border: 0`), so a content-sized dense option would grow on selection and push its neighbours.
     Reduced motion needs no new rule: the existing block already limits `.ui-segment` to `transition: background-color var(--dur-fast) linear, color var(--dur-fast) linear` (`ui/ui.css:1202-1209`), which drops the new `box-shadow` transition, so the ring switches at once and the label colour keeps the house linear fade. Do not add `.ui-segment { transition: none }` there; it would fight that rule. Add only `.ui-segmented[data-instant] .ui-segment { transition: none }` next to 1483-1485 (keyboard arrows).
2. `ui/segmented-control.tsx:162-163`: wrap the label: `<span className="ui-segment-label" data-text={typeof option.label === 'string' ? option.label : undefined}>{option.label}</span>`. The icon stays outside the wrapper. This matters for dense controls: options are content-sized and the root `ResizeObserver` (87-88) only re-measures when the root resizes, so an option that grew when it turned bold could leave the thumb at a stale offset.
3. `import/route.css`
   - `:397-401`: delete the `box-shadow: none` line. It is not only a no-op on the thumb: the rule's second selector (`.leg[data-decision='flew'] .ui-segmented:not([data-ready='true']) .ui-segment[aria-checked='true']`) would cancel the new ring on the checked option until the control is ready. The Flew option keeps its `--accent-tint` thumb and `--accent-on-tint` text (`:402-405` out-ranks the base colour) and now also gets the contour (see Decision).
   - after `:394-396` add `.leg-decision:disabled .ui-segment[aria-checked='true'] { box-shadow: inset 0 0 0 1px var(--disabled-text); }` so a disabled decision does not keep a full-strength ring around muted text.
   - `:406-409` (`font-weight: 600` for By land and Skip) becomes redundant; delete it.

Checks per variant: standard and toolbar — ring on a `--surface` thumb inside a `--surface-inset` track (12.2:1 light, 13.7:1 dark against the track). Dense — ring on a `--surface-inset` thumb inside the `--control-border` outline; the two lines are 2 px apart and differ in colour. Fullscreen globe — ring against `--surface-floating` (well above 3:1 in both themes). Focus — `outline` (`ui.css` focus rule, 2 px `--focus`, offset 2 px) stays visible outside the ring. Sliding — the thumb travels for 200 ms while the ring fades onto the new option in `--dur-fast`; check on the three-option controls that the pair reads as one move, and if it does not, drop `box-shadow` from the `.ui-segment` transition so the ring simply appears. Keyboard arrows (`data-instant`) — ring and thumb switch without animation; reduced motion — the ring switches at once, the label colour fades linearly. Undecided `equal` control (`value: null`) — no option is checked, no ring. Disabled Import decision — muted ring. Hit areas — the existing `.ui-segment::after` hit-area rules (`ui.css:752`, `:757`) are on the option; the sizer is on `.ui-segment-label::after`, so they do not collide.

**Acceptance**

- In light and dark, the selected option of every variant has a visible 1 px dark (light theme) or light (dark theme) ring and a heavier label; a grayscale screenshot still shows which option is selected.
- Overview chapters (dense): switching options does not move the other options or the caption row by a pixel; the thumb lands exactly under the ring.
- Passport toolbar at 320 px: labels wrap as before, the row height does not change on selection.
- Import leg ticket: Flew, By land and Skip all show the ring; Flew keeps its tint; a disabled decision shows a muted ring.
- Leaderboard (public, dense): same ring and weight, no shift on selection.
- Forced colors (Windows contrast theme or the browser's forced-colors emulation): every option has a border, the selected one in `Highlight`; selecting does not move the options.

**Size / Risk:** M, medium (one shared control, six product areas; visual review of each screen in both themes is the cost).

**Decision (owner):** ring token — `--selection-contour` (recommended: it is what DESIGN.md:104 and :160 prescribe, and it differs from the dense control's own `--control-border` outline) or the softer `--control-border` (3.3:1 to 4.7:1, passes, but doubles the outline colour in dense). Second: whether the Import "Flew" option also takes the contour (recommended: yes, one rule for every selected option).

---

## S5 — Filter and Period triggers have no aria-expanded / aria-haspopup

**Status:** confirmed.

**Evidence:** `apps/next/src/client/overview/filters/filter-bar.tsx:136-143` (Period), `:144-147` (Filter), `:172-184` (+N), chip bodies through `apps/next/src/client/ui/chip.tsx:18` (no ARIA passthrough), and the phone sheet row `apps/next/src/client/overview/mobile/section-sheet.tsx:212-225` and `:230-239` ("All flights"). They open `FilterPanel`: a Radix popover with `role="dialog"` on desktop (`filter-panel.tsx:375-377`) and a modal Sheet on phones (`:343-358`). No trigger has `aria-haspopup` or `aria-expanded`.

**Root cause:** the panel is opened from local state (`panel`, filter-bar.tsx:41-46) rather than a Radix trigger, so the attributes Radix would add are missing.

A second gap in the same code makes a bare `aria-expanded` dishonest, so it is fixed with it: an expanded trigger cannot collapse its panel. `open()` (filter-bar.tsx:42-46) only ever sets the panel, and the non-modal popover treats its own trigger as "outside" (`FilterPanel` → `onOpenChange(false)` → `close()`, filter-panel.tsx:360-365). With a pointer, the press on the trigger dismisses the panel and the click that follows opens it again, so it closes and reopens. With the keyboard, moving focus back to the trigger dismisses it and Enter opens it again. Either way a trigger that says "expanded" can only re-open, never collapse. (Read from the code and Radix's dismiss behaviour; confirm in the browser before changing it.)

**Tests**

- Add to `filter-bar.test.tsx` (fail on old code): Period, Filter and a chip body have `aria-haspopup="dialog"` and `aria-expanded="false"`; after clicking Period it is `"true"` while Filter stays `"false"`; after closing (Escape) it is `"false"` again; clicking a chip body sets only that chip to `"true"`.
- Add to `filter-bar.test.tsx` (fails on old code): with the Period panel open, activating the Period button again (`user.click`, and Enter with focus on it) closes the panel, leaves `aria-expanded="false"` and keeps focus on the button; clicking Filter while the Period panel is open switches to the Filter panel in one click.
- `mobile/section-sheet.tsx` has no test file. Cover the "All flights" chip and one facet chip in the mobile branch of `overview-page.test.tsx` (open a chapter sheet, read the attributes before opening the filter sheet and after closing it).
- Existing tests query these buttons by name only and stay green.

**Contract:** none covers it; WCAG 4.1.2. Optional addition to DESIGN.md:539 after "The searchable picker uses Popover on desktop and Sheet on mobile.": "Period, Filter, +N and chip bodies expose `aria-haspopup=\"dialog\"` and `aria-expanded`."

**Change**

1. `filter-bar.tsx`: extend the panel state with its source: `{ anchor, facet?, source: 'period' | 'add' | 'overflow' | 'chip' }`, set by `open(anchor, facet, source)`.
   - Period: `aria-haspopup="dialog" aria-expanded={panel?.source === 'period'}`.
   - Filter: `aria-haspopup="dialog" aria-expanded={panel?.source === 'add'}`.
   - +N: `aria-haspopup="dialog" aria-expanded={panel?.source === 'overflow'}`.
   `Button` spreads `...rest` onto the element (`ui/button.tsx:82-84`), so no Button change.
2. `ui/chip.tsx`: optional props `popup?: 'dialog'` and `expanded?: boolean`; on `.ui-chip-body`: `aria-haspopup={popup}` and `aria-expanded={popup ? !!expanded : undefined}`. Callers: `filter-bar.tsx:153` (`popup="dialog" expanded={panel?.source === 'chip' && panel.facet === facet}`), `section-sheet.tsx:212` (same with its own `panel`), and the raw button at `section-sheet.tsx:230` (`aria-haspopup="dialog" aria-expanded={!!panel && !panel.facet}`). The dev gallery chip needs nothing.
3. Make the expanded trigger collapse (desktop popover; the phone sheet is modal and covers its trigger).
   - `filter-bar.tsx` `open()` (42-46): after `anchor.focus()`, `if (panel?.anchor === anchor) { setPanel(null); return }`, then set the panel as today. `section-sheet.tsx` needs no toggle: its row exists only on phones (`overview-page.tsx` renders `SectionSheet` when `mobile === true`), where the panel is the modal sheet.
   - `filters/filter-panel.tsx`, on the desktop `PopoverContent` (375-394): `onInteractOutside={(event) => { const target = event.detail.originalEvent.target; if (target instanceof Node && anchor.contains(target)) event.preventDefault() }}`. A press or focus on the panel's own anchor is then left to the anchor's click handler, which toggles; a press anywhere else dismisses as before, so pressing Filter while Period is open still switches panels in one click.
   - Focus: the toggle closes through `setPanel(null)`; the popover's default close focus returns to the element focused before it opened, which is the anchor (`open()` focuses it first), and `onCloseAutoFocus` (382-393) only steps in when the anchor is gone. Check this once in the browser; nothing was run here.
4. Side effect to accept: `ui/ui.css:53-59` turns off the 0.96 press scale for `.ui-button[aria-haspopup]`, which is the house rule for popup triggers.

Edge states: on phones the sheet is modal and hides the triggers from assistive tech while open; the attributes matter before opening and after closing. First run has no bar. Fullscreen moves the single FilterBar into the dialog; same state. A chip removed while its panel is open: the anchor is gone, `aria-expanded` goes with it, and the existing fallback focus logic applies.

**Acceptance:** with a screen reader, Period reads as "Period: All time, button, collapsed, has popup dialog" (wording varies) and "expanded" while the panel is open; the accessibility tree shows the two attributes on all four trigger kinds. Clicking Period twice opens and then closes the panel without a flash; clicking Period, then Filter, shows the Filter panel after one click.

**Size / Risk:** S to M, low to medium (the toggle touches the popover's dismiss path; `filter-panel.tsx` is shared with S10).

**Decision:** none.

---

## S6 — Live regions: six announcements per filter change, none from the page

**Status:** confirmed.

**Evidence**

- `apps/next/src/client/overview/layout/chapter-card.tsx:141`: `<div className="ov3-card-hero" aria-live="polite">` in every ready chapter. A filter change re-renders every hero, so every visible chapter announces. Only two nodes under `client/overview` set `aria-live` explicitly: this one and the page region (`overview-page.tsx:346`). Other `role="status"` nodes exist and are implicit polite regions, but none of them changes on a filter change while the page is loaded: loading lines (`hero-panel.tsx:56`, `next-strip.tsx:28`, `overview-page.tsx:256`, `:262`, `overview-skeleton.tsx:17`), the globe status (`globe/globe.tsx:52`), the filter panel's own "No results" and range note (`filter-panel.tsx:214`, `:277`), `rankings/section.tsx:427`, `travel-patterns.tsx:121` and `missing-aircraft.tsx`.
- `apps/next/src/client/overview/page/overview-page.tsx:83-99`: the page announcement changes only when the effective travel scope changes, or on reorder (`:155-168`). `:346-348` is the region.
- The hero "rolls" only on a pick: `chapter-card.tsx:88-93` with `rollValue` (every section passes `rollValue={r.picked}`), so the pick signal already exists.

**Root cause:** the hero was made live to voice picks, with no distinction between a pick and a data change; the page region was only ever wired to scope.

**Tests**

- No test asserts either behaviour today.
- `apps/next/src/client/overview/layout/chapter-card.test.tsx`, add (fails on old code): `.ov3-card-hero` has no `aria-live`; the card has one `role="status"` node that is empty with `rollValue={false}`; re-render with a new `hero.value` and `rollValue={false}` (a filter change) → still empty; re-render with `rollValue` → it contains value, unit and caption text.
- `overview-page.test.tsx`, add (fails on old code): after a period or facet change `.ov3-layout-status` reads "Showing N flights" with the scoped count; after a change to a zero result it reads "Nothing matches" (the zero card's title); a scope change still reads the existing scope sentence and nothing else; after any filter change exactly one `[aria-live]` element in the document has text. RU: one case each for `one`, `few`, `many`.

**Contract:** nothing in DESIGN.md or the ADRs describes these regions (searched "aria-live", "status", "announce"). WCAG 4.1.3. Add one bullet to ADR 0013 under `OverviewPage`: "One status region announces a filter change (scope sentence, or the scoped count, or the zero line); chapter cards announce only picks, through their own status node."

**Change**

1. `layout/chapter-card.tsx`
   - line 141: remove `aria-live="polite"`.
   - add, as the last child of `.ov3-card-top` and rendered in every state so it exists before the first pick:
     ```tsx
     <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
       {rollValue && state === 'ready' ? (
         <>
           {hero.value}
           {hero.unit ? ` ${hero.unit}` : ''}. {hero.caption}
         </>
       ) : null}
     </div>
     ```
     `.sr-only` is global (`apps/next/src/app/styles.css:1071`). `picked` resets on a filter change, on leaving the chapter and on a headline change (`use-reading.ts:31-49`), which empties the node silently.
2. `page/overview-page.tsx:83-99`: announce filter changes in the same derive-during-render pattern.
   - Track `const filterKey = JSON.stringify(filter)` beside the announced scope: `const [announced, setAnnounced] = useState({ scope: travelScope, filter: filterKey })`.
   - When `scope` exists and either differs: store the new pair, then
     - no previous scope (first data) → say nothing;
     - effective scope changed → the existing sentence (`S.scopeShownGround` / `S.scopeShownFlights` / `S.scopeShownAll`);
     - otherwise the summary: zero → Ground uses the same choice as `page-states.tsx:59-62` (`S.aviationFacetNote` or `S.groundZero`), any other scope `S.zeroTitle` (added by S3: "Nothing matches" / «Ничего не нашлось», the words the zero card shows); Ground → `formatCount(locale, figures.groundJourneys, forms.shownGround)`; All with ground data (`payload.ground.length > 0`) → `` `${formatCount(locale, figures.flights, forms.shownFlights)}, ${formatCount(locale, figures.groundJourneys, forms.groundTrips)}` ``; else `formatCount(locale, figures.flights, forms.shownFlights)`.
   - Two filter changes can produce the same sentence; keep a counter with the text and render `<span key={tick}>{announcement}</span>` inside the region at `:346-348` so the node is replaced and read again.
   - `scopeFor` runs in the same render as the filter (`overview-context.tsx:365`), so the count is never stale.
3. `copy.ts`
   - No new zero string. The earlier draft added `S.filterZero` ("Nothing matches these filters" / «По этим фильтрам ничего не найдено», the Journal's wording); the card on this page says «Ничего не нашлось», and one state should not be spoken and shown in two wordings.
   - `forms.shownFlights`: EN one "Showing {count} flight", other "Showing {count} flights"; RU one «Показан {count} перелёт», few «Показано {count} перелёта», many «Показано {count} перелётов», other «Показано {count} перелёта».
   - `forms.shownGround`: EN one "Showing {count} ground trip", other "Showing {count} ground trips"; RU one «Показана {count} поездка по земле», few «Показано {count} поездки по земле», many «Показано {count} поездок по земле», other «Показано {count} поездки по земле».
   - `forms.groundTrips`: EN one "{count} ground trip", other "{count} ground trips"; RU one «{count} поездка по земле», few «{count} поездки по земле», many «{count} поездок по земле», other «{count} поездки по земле».

Edge states: first run and the first payload say nothing. One flight → "Showing 1 flight" / «Показан 1 перелёт». 5000 → "Showing 5,000 flights" / «Показано 5 000 перелётов» (`formatCount` groups digits). Zero → the card's title once, from the page region (the zero card itself is not live). Phone sheet and Fullscreen globe are modal dialogs; the page region sits outside them but stays exposed because the focus-scope library does not hide `[aria-live]` nodes (`aria-hidden@1.2.6`, `dist/es2015/index.js:131-133`), so a filter changed from the sheet filter row is announced once. Picks inside the sheet are announced by the card's own node; inactive slides are `inert`. A revalidation that changes data without a filter change says nothing. Reorder announcements keep using the same region.

**Acceptance**

- NVDA or VoiceOver on `/dev/overview`: choosing a year produces one announcement ("Showing 37 flights"), not one per chapter. Clearing it produces one. On an account with ground trips (no fixture has any), switching to Ground produces the scope sentence only. Changing a filter from the phone sheet's filter row is announced once; if it is not, the page region is being hidden behind the modal sheet and has to move inside it (check, do not assume).
- Picking a row in Routes announces that chapter's value and caption once; the next filter change does not re-announce the chapter.
- DOM check: `document.querySelectorAll('.ov3-card-hero[aria-live]').length === 0`.

**Size / Risk:** M, medium (screen-reader behaviour needs a manual pass; shared `overview-page.tsx` and `chapter-card.tsx`).

**Decision:** none. Note for review: the card's status text stays in the node until the reading resets, so a screen-reader user browsing the card can meet the picked value twice; accepted for a reliable announcement.

---

## S7 — Focus hidden under the sticky header

**Status:** confirmed.

**Evidence**

- `apps/next/src/app/styles.css:846-851`: `.site-header { position: sticky; top: 0; z-index: var(--z-header) }` from 701 px; `--header-h` is 64 px (`:166`), 56 px on phones (`:986`), where the header is not sticky.
- `html` (`styles.css:757-762`) has `scroll-behavior: smooth` and no scroll padding. `grep scroll-padding|scroll-margin` over `apps/next/src` finds three rules, none for the header: two root rules for the import footer, `apps/next/src/app/shell.css:619-624` (`html:has(.member-route[data-import-focused])`) and `apps/next/src/app/(member)/import/import.css:1142-1149` (`html:has(.unified-import .ui-action-bar)` at 959 px and below), and one inside the bottom sheet's own scroller (`client/ui/bottom-sheet.module.css:62`).
- The measured header height is already published: `apps/next/src/client/nav.tsx:79-95` sets `--header-block` on the root element, and `apps/next/src/client/overview/layout/chapter-card.css:431-432` already uses `calc(var(--header-block, var(--header-h)) + 24px)`.
- Phones have a fixed tab bar instead: `shell.css:393-398`, with `--tabbar-offset` on `:root:has(.tab-bar)` (`shell.css:520-524`, 0 while the keyboard is open).

**Root cause:** the browser scrolls a focused element to the scrollport edge, and the scrollport does not know about the sticky header or the tab bar.

**Tests**

- None today.
- No CSS-source test (see the conventions; the earlier draft's `scroll-padding.test.ts` is dropped). The behaviour is only observable in a browser.
- Add a Playwright case to `apps/next/tests/navigation.test.ts` (written now, run later; fails on the old CSS): emulate reduced motion (`page.emulateMedia({ reducedMotion: 'reduce' })`) so `scroll-behavior` is `auto` and each scroll has finished before it is measured; at 1440 × 900 on Overview, scroll to the bottom, press Shift+Tab 40 times; after each press, unless the focused element is inside `.site-header` or inside a dialog, `document.activeElement.getBoundingClientRect().top >= document.querySelector('.site-header').getBoundingClientRect().bottom`. At 390 × 844 with Tab: the focused element's bottom is above the tab bar's top (skip elements inside `.tab-bar`).

**Contract:** none mentions scroll padding (DESIGN.md:388 describes the sticky header and nothing else). WCAG 2.4.11. Add to DESIGN.md:388 after "minimum height `--header-h` 64px,": "the page scrollport reserves the header (`scroll-padding-block-start: --header-block + 16px`) so focus and anchors never land under it; on phones it reserves the tab bar the same way at the bottom." One bullet in ADR 0011.

**Change** (`apps/next/src/app/styles.css`)

```css
html {
  background: var(--edge-top-background);
  scroll-behavior: smooth;
  scroll-padding-block-end: calc(var(--tabbar-offset, 0px) + var(--space-4));
  …
}
@media (min-width: 701px) {
  html:has(.site-header) {
    scroll-padding-block-start: calc(var(--header-block, var(--header-h)) + var(--space-4));
  }
}
```

- `:has(.site-header)` keeps the top padding off pages that have no sticky header (the header exists in `client/shell.tsx:53` and `client/brand-shell.tsx:18`; other routes would otherwise get 80 px of dead space on hash links and `scrollIntoView({ block: 'start' })`). `:has()` on the root is already how the two import rules work.
- Both import rules (`shell.css:619-624`, `import.css:1142-1149`) are more specific than `html` and keep overriding the end padding.
- `--tabbar-offset` defaults to `0px` (`styles.css:1212`), so pages without the tab bar get a 16 px end padding and nothing else.
- It also improves the existing `scrollIntoView` calls in the root scroller, none of which compensates for the header: `client/journal/use-journal-keys.ts:66`, `client/passport/passport-layout.tsx:146` (`block: 'start'` now lands 16 px under the header), `client/passport/atlas/index.tsx:438`. Scrollers inside sheets, popovers and lists are separate scroll containers and are unaffected.

Edge states: phone — header not sticky, no start padding; tab bar reserved at the bottom, zero while the keyboard is open. Reduced motion — `scroll-behavior: auto` already (`styles.css:1008-1011`). A header that wraps to two rows is covered because `--header-block` is measured. Dark theme: none.

**Acceptance**

- 1440 × 900, Overview scrolled to the bottom, Shift+Tab: the "Peaks and gaps" disclosure and the Replay button are fully below the header when focused, with a 16 px gap.
- Journal: arrow-key row navigation upward never hides the focused row under the site header. The ledger's own sticky column header (`client/journal/ledger.css:53-60`, a 40 px row pinned under the site header) can still cover the top of a row: that overlap exists today, is not caused by this change and is out of scope; note it for the Journal owner.
- Import with the focused footer, at 390 px and at 900 px wide: the last field still scrolls clear of the footer (both import rules).
- On any route that renders no `.site-header`, a focused field or a hash target gets no extra top offset.

**Size / Risk:** S, low to medium (one global rule; check Journal keys, Passport pending jump and Import once).

**Decision:** none.

---

## S8 — A picked reading has no explicit reset

**Status:** confirmed.

**Evidence**

- `apps/next/src/client/overview/layout/use-reading.ts:54`: `pick` always sets `{ reading: key, picked: true }`; picking the picked key is a no-op. `:61` `reset` exists and has no caller anywhere.
- `apps/next/src/client/overview/charts/kuuki-chart.tsx:225-232` and `:233-241`: click and Enter always call `onPick`; `:308` Escape only dismisses the tooltip (`else if (event.key === 'Escape') dismiss()`, with no `preventDefault`, so the key keeps bubbling to the card).
- Routes: `sections/routes/section.tsx:211` uses `keys[0]` as the headline, so clicking the top row is the only way back. In Clock the headline is `'earliest'` or the busiest hour (`sections/clock/section.tsx:102`), which may not be a mark at all, so there the pointer has no way back short of a filter change or leaving the chapter.

**Root cause:** the pick model defines three automatic returns to the headline and no user-driven one.

**Tests**

- Existing: `layout/use-reading.test.tsx` (5 tests, none picks the same key twice); `sections/routes/section.test.tsx:32-55` clicks the second, third and first rows — still valid; `charts/kuuki-chart.test.tsx`.
- Add (each fails on old code):
  1. `use-reading.test.tsx`: `pick('b')` then `pick('b')` → `reading` is the headline, `isHeadline` true, `picked` true; `pick(headline)` twice stays on the headline; `clear()` from a picked reading returns to the headline.
  2. `routes/section.test.tsx`: click the second row twice → the hero shows the headline value again, the first row has `aria-current`, the "Only …" button is gone.
  3. `layout/chapter-card.test.tsx`: Escape on an element inside the card calls `onClear`; Escape with `defaultPrevented`, or coming from a portalled popover, does not.
  4. `kuuki-chart.test.tsx`: with a focused mark whose tooltip is showing, the first Escape removes the tooltip and the `keydown` reaches a parent listener with `defaultPrevented === true`; a second Escape (no tooltip) reaches it with `defaultPrevented === false`. This is what makes the card clear the reading on the second press, not the first.
  5. `routes/section.test.tsx`: pick the second row, press Escape with focus on it → the headline returns. Routes uses `StageRows`, whose tooltip S12a suppresses for untruncated names (always the case in jsdom), so one press is expected there once S12a has landed; before it, two. Write the test after S12a, or press Escape until the hero shows the headline and assert at most two presses.

  The key hint (Change step 5) is `sr-only` copy; do not assert its sentence in a test (it would only repeat the source string).

**Contract**

- DESIGN.md:592 needs the new return. Replace

  > The reading is local to the chapter: it returns to the headline, without animating, when the chapter stops being the open one, when the headline changes and when a filter removes it.

  with

  > The reading is local to the chapter. Activating the picked mark again, or Escape with focus inside the card, returns it to the headline the way a pick does (the value rolls and the card's status node reads it). It also returns to the headline, without animating, when the chapter stops being the open one, when the headline changes and when a filter removes it.

- DESIGN.md:364 ("…a filter change and a reset to the headline still render without a roll") was written when every reset was automatic. With a user-driven return that rolls, the phrase is ambiguous: change "a reset to the headline" to "an automatic return to the headline" in the same edit.
- ADR 0013:96 (`KuukiChart` selection model) is unchanged: the chart still only reports `onPick`. Add one bullet for `useReading`: "picking the picked key, or Escape in the card, returns to the headline as a pick".

**Change**

1. `layout/use-reading.ts`
   - `pick`: `setState((old) => ({ ...old, reading: key === old.reading && key !== headline ? headline : key, picked: true }))`.
   - replace the unused `reset` (61) with `clear: () => setState((old) => (old.reading === headline ? old : { ...old, reading: headline, picked: true }))`.
   `picked: true` keeps the roll and lets the S6 status node read the headline, exactly as clicking the headline row does today.
2. `layout/chapter-card.tsx`: new optional prop `onClear?: () => void`; on the root `div.ov3-card` (96-108): `onKeyDown={(event) => { if (event.key === 'Escape' && !event.defaultPrevented && card.current?.contains(event.target as Node)) onClear?.() }}`. The `contains` check drops React events that bubble out of portalled menus and popovers; Radix layers also `preventDefault` when they close. The section's ⋯ menu and the header's segmented control sit in `section-frame.tsx`'s header, outside `.ov3-card`, so Escape there never reaches this handler.
3. `charts/kuuki-chart.tsx:308`, the svg key handler: `else if (event.key === 'Escape') { if (selection) event.preventDefault(); dismiss() }`. Without this the layering claimed for Escape holds only for a pinned tooltip, which swallows the key in a window capture listener (`:132-145`). A hover or focus tooltip is dismissed at `:308` and the same event bubbles on to the card, so a keyboard user (a focused mark shows its tooltip) would lose the tooltip and the reading in one press. With the change the first Escape closes whichever tooltip is open and the second clears the reading. The chart still reports nothing new (ADR 0013:96 holds).
4. The seven sections pass `onClear={r.clear}` next to `rollValue={r.picked}`: `sections/routes/section.tsx:310`, and the matching `ChapterCard` in `records`, `crossings`, `rhythm`, `rankings`, `clock`, `aircraft`.
5. `charts/kuuki-chart.tsx:316-320`, the hint for charts with `selected`:
   - EN "Arrow keys move between points. Enter selects the focused point; Enter again returns to the summary."
   - RU «Стрелки переключают точки. Enter выбирает точку в фокусе; повторный Enter возвращает к сводке.»

   This branch of the hint (`onPick && (selected || tapPicks)`) is reached only by charts whose pick goes through `useReading` (`StageRows`, `StageColumns`, `ArcWaffle`, `RankingBars`, `AirlineRing` and the Rhythm month grid; every consumer passes `r.pick`), so "Enter again" is true wherever it is read. Escape is left out of the sentence on purpose: the same charts render inside the phone sheet, where Escape closes the sheet, and the hint cannot tell the two apart.

Edge states: the headline row picked twice stays on the headline. Touch: a second tap on the picked row returns to the headline (`tapPicks`). Phone sheet: Escape belongs to the dialog and closes the sheet, which already resets the reading (leaving the chapter); document this, do not fight it. A shared `Tooltip` open on a card control does not claim Escape (`ui/tooltip.tsx:91-96`), so there one press closes the tooltip and clears the reading; accepted. Reduced motion: `SlotText` already handles it. Zero and Ground: no chapters. The figure button keeps cycling; Escape after cycling returns to the headline.

**Acceptance**

- Routes: click the third row → hero shows that route and "Only …"; click it again → hero shows the route count and the first row is current. Same with Enter. Escape with focus on any mark, the figure button or "Only …" does the same.
- Clock: pick an hour, click it again → the earliest/busiest headline returns.
- Any chart tooltip, pinned or shown by keyboard focus, closes on the first Escape and the reading survives until the second.

**Size / Risk:** S to M, low (seven one-line call sites, one hook change).

**Decision (owner):** whether to add a visible control as well. Recommended: no new control (toggle plus Escape, matching the rest of the pick model). If wanted: a dense ghost button beside "Only …", "Back to summary" / «К сводке», calling `r.clear`.

---

## S9 — Clock is absent without a word; "Add times" is buried

**Status:** intentional for the absent chapter; the weak "Add times" action is confirmed and fixable inside the contract.

**Evidence**

- Gate: `apps/next/src/client/overview/page/overview-page.tsx:71-78` removes sections whose gate is `below` on the unfiltered scope. Test `overview-page.test.tsx:178` is named "omits unavailable chapters without a goal band, keeping the saved layout".
- "Add times": `apps/next/src/client/overview/sections/rankings/travel-patterns.tsx:178-182` — `<Link className="ui-button" data-variant="ghost" href="/journal">`, inside the native `<details>` at `:113-184` (collapsed, summary "Details"), inside the Rankings card's "Travel patterns" disclosure (`sections/rankings/section.tsx:676-678`, `layout/chapter-card.tsx:193-198`). Ghost variant has no border or fill (`ui/ui.css` `.ui-button[data-variant='ghost']`), so it reads as bold text. The link opens the whole Journal, not the flights without times.

**Contract (quotes)**

- DESIGN.md:557: "Every section except Rankings has a coverage gate: … Clock 5 flights with departure times, Aircraft 5 flights with an aircraft. A section below its gate leaves the grid and the tiles (it keeps its place in the saved order) without a replacement goal band. Missing-evidence repair actions stay beside the analysis they support."
- DESIGN.md:612: "Overview has no milestone or automatic goal band."
- DESIGN.md:561: "Aircraft review and Add times stay beside their relevant pattern."
- ADR 0013:70: "a section below its gate with no filter leaves the grid and tiles but stays in the saved order and hidden lists."

So the silent absence and the placement beside the departure pattern are required. Two nested disclosures, the ghost styling and the unfiltered link target are not.

**Root cause:** the repair action was placed in the pattern's secondary details block and styled as the quietest button variant.

**Tests**

- `sections/rankings/travel-patterns.test.tsx` (2 tests) does not assert the link. Add (fails on old code): with unknown departure times, a link "Add times" is present without opening "Details", has `href="/journal?missing=times"` and `data-variant="secondary"`; with no unknown times it is absent; the haul pattern never shows it.
- `overview-page.test.tsx:178` stays as is.

**Change** (`sections/rankings/travel-patterns.tsx`, `sections/rankings/travel-patterns.css`)

1. Move the link out of `<details>`: render it directly after the legend (after line 111, before `{hasDetails && (`) when `unknown > 0 && pattern.id === 'daytime'`, in its own `div.ov3-pattern-actions`. It then no longer depends on `hasDetails`. The "Filter Overview" button stays inside the details block, where the selection lives; the inner `div.ov3-pattern-actions` is rendered only when it has that button, so no empty flex row is left behind.
2. `href="/journal?missing=times"` (`apps/next/src/client/journal/url.ts:14` lists `times` in `MISSING`; `:69` parses it; `journal/filter.ts:114` matches flights with no `departure_time`).
3. `data-variant="secondary" data-dense="true"` so it matches the sibling "Filter Overview" button.
4. `travel-patterns.css`: `.ov3-pattern` is a plain block with no gap (`:5-7`), so the moved row needs its own space: `.ov3-pattern > .ov3-pattern-actions { margin-block-start: var(--space-2); }` (the legend above uses the same step, `:34-37`). The `.ov3-pattern button:active` and `button:hover` rules (`:31-33`, `:113-117`) target `button` elements and do not touch the link.
5. Copy unchanged: "Add times" / «Указать время».

Edge states: no unknown times → no link. The count under the pattern is for the current Overview selection, while the link lists every flight without a departure time in the Journal (the Journal does not take Overview filters); the list can be longer than the count, which is acceptable for a repair action. Ground and zero → no chapters. Phone sheet: the Rankings sheet shows the same block; a dense button has a 44 px hit area on coarse pointers.

**Acceptance:** board fixture with flights missing a time → open Rankings → Travel patterns: an outlined "Add times" button sits under the departure legend without opening "Details"; it opens the Journal filtered to flights without times. With fewer than 5 timed flights the Clock chapter is still absent and no band appears.

**Size / Risk:** S, low.

**Decision (owner):** keep the contract (recommended: yes, ship only the action fix), or allow one muted line in the Hidden-sections footer for gated chapters. That would need DESIGN.md:557 and :612 reworded. Ready copy if chosen: EN "Clock appears once {flights} have a departure time (now {have})." with `{flights}` from `forms.flightsOf` over the gate's `need`; RU «Раздел «Часы» появится, когда время вылета будет указано у {flights} (сейчас — {have}).» (`forms.flightsOf` gives «5 перелётов», «1 перелёта»; «раздел», not «глава», is the page's visible noun, see S2).

---

## S10 — Period button opens "Filters" with the search focused; "All time" is a checkbox

**Status:** confirmed.

**Evidence** (`apps/next/src/client/overview/filters/filter-panel.tsx`)

- `:130` the title is always "Filters" / «Фильтры»; it names the sheet (`:348`) and the popover (`:377`, `:395-400`).
- `:133-135` "Search all filters" label; the input is focused on desktop (`:378-381` `onOpenAutoFocus → input.current?.focus()`) and on phones (`:351` `initialFocusRef={input}`), for every entry point including Period and chips.
- `:242-255` "All time" is a `Checkbox` (`checked={!filter.period}`) in the same list as the year checkboxes (`:256-266`); it cannot be unchecked.
- `:241` `<h3>{facetName(facet, locale)}</h3>` is the only place the word "Period" appears.

**Root cause:** one panel serves search, browse and a single facet, and its title and initial focus were written for the search entry.

**Tests**

- `filters/filter-panel.test.tsx` has two tests (an `it.each` case for IME composition in the search field and the range-draft case); neither touches the title, the initial focus or "All time". Nothing else depends on them (`grep "All filters|Search all filters|All time"` over tests: only the period button name).
- Add (each fails on old code):
  1. opened with `initialFacet="period"` on desktop → the dialog is named "Period"; the search input does not have focus; focus is on the "All time" button; there is no checkbox named "All time".
  2. with `period: { years: [2024] }` → "All time" has no `aria-current`; clicking it clears the period; afterwards it has `aria-current="true"` and no year is checked.
  3. opened from Filter (no facet) on desktop → dialog "Filters", search focused (unchanged).
  4. mobile (`useMobile` true) → after opening, `document.activeElement` is not the search input, for both entry points.
  5. RU: «Период», «Всё время».

**Contract:** DESIGN.md:539 says only "the period picker gains an All time option" and "The searchable picker uses Popover on desktop and Sheet on mobile." Both stay true. Add after the second: "Opened for one facet it is titled with the facet (Period / Период) and focus starts in its options; the search field is focused only on desktop when opened from Filter, never on phones. All time is a button above the years, current when no period applies."

**Change**

1. Title: `const title = facet && !searching ? facetName(facet, locale) : locale === 'ru' ? 'Фильтры' : 'Filters'`; remove the `<h3>` at 241 (the title now says it). "All filters" back button stays and returns the title to "Filters".
2. "All time" (242-255) becomes a button, not a checkbox:
   ```tsx
   <Button
     ref={allTime}
     variant="ghost"
     static
     className="ov-filter-all-time"
     aria-current={periodActive ? undefined : 'true'}
     icon={<Check size={16} aria-hidden="true" />}
     onClick={() => { if (isCurrent() && periodActive) actions.setPeriod(null) }}
   >
     {t(S.all, locale)}
   </Button>
   ```
   with `periodActive = isPeriodActive(filter)` from S1. Three corrections to the earlier draft, all visible in the row:
   - Do not add the class `ov-filter-option`. It and `.ui-button` are single-class rules in two stylesheets that both set `display`, `padding` and `min-height` (`filters.css:106-115`, `ui/ui.css:8-26`), so the result would depend on stylesheet order.
   - The icon is always passed and hidden by CSS when a period is active. A conditional `icon` adds and removes the button's icon column (`ui/ui.css:40-49`), so the label would jump sideways every time a year is ticked.
   - `.ui-button` is weight 600 by default, so `font-weight: 600` on the current state alone changes nothing; the rest state has to be set to 400, like the year labels (`filters.css:128-134`).

   `filters.css`:
   ```css
   .ov-filter-content .ov-filter-all-time.ui-button {
     inline-size: 100%;
     padding: 8px;
     justify-items: start;
     font-weight: 400;
   }
   .ov-filter-content .ov-filter-all-time.ui-button > .ui-button-icon {
     inline-size: 24px;
   }
   .ov-filter-content .ov-filter-all-time.ui-button:not([aria-current]) > .ui-button-icon {
     visibility: hidden;
   }
   .ov-filter-content .ov-filter-all-time.ui-button[aria-current='true'] {
     font-weight: 600;
     box-shadow: inset 0 0 0 1px var(--selection-contour);
   }
   ```
   The 24 px icon column plus the button's 8 px column gap puts the label 40 px from the row edge, where the year labels start (8 px row padding, 24 px checkbox box, 8 px gap: `filters.css:106-111`, `ui/checkbox.css:1-14`). `static` turns off the 0.96 press scale, which no other row in the list has. The contour is the house "current" state (DESIGN.md:104). `Check` is already imported from `@keyline-icons/react` elsewhere in Overview (`globe/country-list.tsx:4`).
3. Initial focus:
   - desktop `onOpenAutoFocus` (378-381): `event.preventDefault(); ((initialFacet ? firstOption() : null) ?? input.current)?.focus()`, where `firstOption()` is the "All time" button for period and otherwise the first `.ov-filter-option input` inside the content. The fallback to the search field covers a facet that currently has no option to focus; without it focus would stay outside the dialog.
   - phone: delete `initialFocusRef={input}` (351). The sheet then focuses its own title/container (`ui/bottom-sheet.tsx:659`), so no keyboard opens until the search field is tapped.
4. No new copy: "Period" / «Период» (`S.period`, `facetName`), "All time" / «Всё время» (`S.all`).

Edge states: a custom range is active → "All time" is not current, the range picker is open (existing `:283`). `{ years: [] }` counts as All time. Chips and the phone "All flights" chip get the same title and focus rules (their facet's name; "Filters" for "All flights"). Fullscreen globe uses the same panel.

**Acceptance**

- Click "All time" (period button): the panel is titled "Period", focus ring is on the "All time" row, typing does nothing until the search is focused. Years are checkboxes; "All time" is a row with a check and a contour.
- Tick 2024: "All time" loses the check; click "All time": the year is unticked.
- 390 × 844 real device or emulation: tapping Period or Filter opens the sheet without the on-screen keyboard.

**Size / Risk:** S to M, low.

**Decision (owner):** whether the Filter button on phones should still focus the search (recommended: no; the keyboard would cover half of the sheet and the facet list).

---

## S11 — Empty account: legend and Fullscreen on a blank globe centred on the Gulf of Guinea

**Status:** confirmed.

**Evidence**

- `apps/next/src/client/overview/page/overview-page.tsx:275-284` renders `<OverviewGlobe>` in every state and marks first run only with `data-globe="blank"`.
- `apps/next/src/client/overview/globe/globe-card.tsx:41-53` builds the legend whenever `bottomRight` is absent and renders it at `:82-84`; the Fullscreen button is always rendered (`:91-102`), with its dialog (`:103-115`).
- `apps/next/src/client/overview/globe/maplibre-globe.tsx:511-513`: `center = globe.centroid ? [lon, lat] : [0, 0]`.
- The replay transport is already absent: `replay-transport.tsx:130` returns `null` with an empty timeline. Screenshot `a/empty-d-0.png`.

**Root cause:** the globe card has no notion of an empty map, and the camera fallback is the coordinate origin.

**Tests**

- `apps/next/tests/map.test.ts:78` clicks Fullscreen on a non-empty account; stays valid. `globe/maplibre-globe.test.tsx:74-100` does not assert `[0, 0]`.
- Add (each fails on old code):
  1. `globe/camera.test.ts`: `restCenter(-180)` → `[45, 20]`; `restCenter(300)` → `[-75, 20]`; `restCenter(-840)` → `[180, 20]`; `restCenter(NaN)` → `[0, 20]`.
  2. `maplibre-globe.test.tsx`: with `globe.centroid` null and `Date.prototype.getTimezoneOffset` mocked to `-180`, the camera is moved to `[45, 20]`.
  3. new `globe/globe-card.test.tsx`: with `bare` there is no button "Fullscreen" and no list named by the legend label; without it both exist; opened in Fullscreen and then re-rendered with `bare`, the dialog is gone and `onFullscreenChange` was last called with `false`.
  4. `overview-page.test.tsx:144` (first run after revalidation). The file has no globe mock (its only `vi.mock` is `next/navigation`), so the real `GlobeCard` renders and the assertion is on the DOM: before the revalidation a button named "Fullscreen" and the legend list (`ul` named by `S.legend`, "Visits per country") exist; after it, once "Import flights" is visible, neither does.

**Contract:** DESIGN.md:622 "First run retains a still globe and Import/Add CTA with a narrator, without figures, filters or sections." Nothing requires the legend or Fullscreen there (DESIGN.md:543 "Card corners hold Fullscreen, replay transport and legend" describes the working map). Replace the first sentence of :622 with:

> First run retains a still globe, without legend or Fullscreen and turned to the visitor's own longitude (from the browser's time zone), and Import/Add CTA with a narrator, without figures, filters or sections.

**Change**

1. `globe/globe-card.tsx`: optional prop `bare?: boolean`. When set: do not build or render the legend (`.globe-bottom-right`), pass no opener to `surface(false)`, do not render the `Dialog`. An account can become empty while the page is open (the existing test at `overview-page.test.tsx:144` does exactly that), possibly with Fullscreen open. The inline surface is only `active` while `!open` (`:59`), so a `bare` card that still believed it was open would show a frozen globe and leave the page's `fullscreen` flag set. Close it: `useEffect(() => { if (bare && open) changeOpen(false) }, [bare, open])` (an effect, because `changeOpen` also sets the parent's state through `onFullscreenChange` and that cannot happen during render), and compute the inline `active` as `fullscreen || !open || bare`.
2. `globe/globe.tsx`: `Props` gains `blank?: boolean` (`:66`); `OverviewGlobe` and `OwnedGlobe` pass it as `bare` to `GlobeCard` (`:118-125`).
3. `page/overview-page.tsx:280`: `<OverviewGlobe blank={firstRun} … />`.
4. `globe/camera.ts`: export
   ```ts
   export function restCenter(offsetMinutes: number): [number, number] {
     const lon = Number.isFinite(offsetMinutes) ? Math.max(-180, Math.min(180, -offsetMinutes / 4)) : 0
     return [lon, 20]
   }
   ```
   and use it at `maplibre-globe.tsx:511-513`: `: restCenter(new Date().getTimezoneOffset())`. It runs inside the camera effect (client only), nothing is sent anywhere, and it also replaces the origin fallback for any other scope without a centroid.

Edge states: zero result keeps legend and Fullscreen (`data-globe="ghost"`, the account has data). Ground uses `fitGround` when it has bounds. Reduced motion: `moveCamera(map, center, reduced)` already cuts. Dark theme: nothing. Phone: the first-run card is above the globe; the globe has no controls to mis-tap.

**Acceptance**

- `/dev/overview?fixture=empty`: the globe has no legend and no Fullscreen button; in a UTC+3 browser it faces the Middle East / East Africa meridian at 20° N, in UTC−5 the Americas. Tab order goes from Import / Add straight past the map.
- Add one flight: legend and Fullscreen return.

**Size / Risk:** S, low.

**Decision (owner):** fallback centre — browser time-zone longitude at 20° N (recommended: shows the visitor's own part of the world with no stored data) or a fixed centre such as `[15, 35]`.

---

## S12 — Hidden affordances

**Status:** partly_fixed. Some cues exist (pointer cursor, hover contour, hover reveal of the scrubber, grip on hover); the rest is confirmed.

### a. Chart bars and the hover tooltip

**Evidence**

- Cues that exist: `apps/next/src/client/overview/charts/chart-theme.css:110-112` (`.kc-svg [role='button'] { cursor: pointer }`), `:75-93` (fine-pointer hover contour on the mark shapes), and the picked row in `charts/stage.css:54-61`, `:86-88` (peak colour, label weight 600). The headline row is picked at rest, so one row always looks current.
- Missing: the row itself does not react; the contour lands on an 8 px bar only. `charts/stage-rows.tsx:66` has a full-row transparent hit rect that is never painted.
- Tooltip: `charts/kuuki-chart.tsx:165-169` places it at `left: box.left, top: box.bottom + 8`, on top of the next row's label (rows are 24 px apart). Every `StageRows` consumer passes a tip that prints the mark label (`routes/section.tsx:341`, `records/section.tsx:534`, `crossings/section.tsx:221`, `aircraft/section.tsx:347`, and Rankings in the phone sheet through `ranking-bars.tsx:14`), and the row already prints name and value. Whether that label only repeats the row differs by chart, so the earlier draft's blanket rule ("every stage row hides its preview unless the name is cut") would have removed facts in two of them:

  | Chart | Label (tooltip) | Row prints | Tooltip adds |
  | --- | --- | --- | --- |
  | Routes (`routes/section.tsx:266`) | route, flights | route, flights | nothing, unless the name is cut by the ellipsis (`stage.css:95-100`, label box 160 px) |
  | Aircraft (`aircraft/section.tsx:99-103`) | name or code, share and flights | name, flights (and share) | nothing, unless cut |
  | Rankings bars (`rankings/section.tsx:232`) | name, count | name, count | nothing, unless cut |
  | Crossings, Flights view (`crossings/section.tsx:117-130`) | name, flights | name, flights | nothing, unless cut |
  | Crossings, Firsts view (same lines) | name, then the year, "not flown" or "first flight undated" | name, the year or "—" | what the dash means |
  | Records (`records/section.tsx:191`) | route, km, flights | route, km | the flight count |

  Screenshot `a/live-d-routes-hover.png` (Routes) is the audited case.
- Desktop Rankings does not use `StageRows`. `sections/rankings/ranking-bars.tsx:13-14` hands only the sheet span to `StageRows`; the full span is its own chart (`:17-69`): 72 px rows, a transparent hit rect (`:40`), the name in a 40 px `foreignObject` that wraps and clips (`:44-49`, `ranking-bars.css:1-5`), and the same repeating tip (`rankings/section.tsx:667`) placed over the next row's name. Airlines use `AirlineRing`, not bars (`rankings/section.tsx:630-670`). The fix below has to cover this chart too.

**Contract:** DESIGN.md:608: "hover is for fine pointers only, the chart tooltip previews and a click or Enter picks." ADR 0013:96: "Hover, focus and pin only describe the tooltip subject". Replace the :608 clause with:

> hover is for fine pointers only: a bar row tints (`--hover-surface`), the chart tooltip previews and a click or Enter picks. Where a bar row already prints everything its preview would say (Routes, Aircraft, Rankings, Crossings by flights), the preview appears only when the label is cut off; a stage-row tooltip opens under the bar, not over the next row's label; the pinned tooltip with actions is otherwise unchanged.

**Change**

1. `charts/stage-rows.tsx:66`: `<rect className="stage-hit" … rx={6} fill="transparent" />`.
2. `charts/stage.css`:
   ```css
   @media (hover: hover) and (pointer: fine) {
     .kc-svg .stage [data-kc-key]:hover > .stage-hit {
       fill: var(--hover-surface);
     }
   }
   .kc-svg .stage [data-kc-key]:focus-visible > .stage-hit {
     fill: var(--hover-surface);
   }
   ```
   (`--hover-surface` is the token the shared button hover uses, `ui/ui.css:113-116`. The contour rule skips `[fill='transparent']`, so the rect gets no stroke.)
3. `charts/kuuki-chart.tsx`
   - optional prop `preview?: (mark: SVGGElement) => boolean`. In `show` (165-169): `if (!pinned && preview && !preview(element)) { if (selection && !selection.pinned) dismiss(); return }`. Pinned tooltips (context menu, Shift+F10, long press) are untouched.
   - tooltip anchor, also in `show`: `const anchor = element.querySelector('[data-kc-tip]')?.getBoundingClientRect() ?? box`, then `left: Math.max(16, anchor.left)` (the `top` stays `box.bottom + 8`). Charts without a `data-kc-tip` child behave exactly as today.
4. `charts/stage-rows.tsx` and `charts/stage-scale.ts`
   - `StageProps` (`stage-scale.ts:4-13`) adds `'preview'` to its `Pick` of `KuukiChartProps`; `StageRows` forwards `preview={props.preview}`.
   - `stage-rows.tsx` exports the predicate `cutName = (row: SVGGElement) => { const name = row.querySelector('.stage-name'); return !!name && name.scrollWidth > name.clientWidth }`.
   - the bar group (`g.stage-bar`, `:77`) gets `data-kc-tip=""`, so every stage-row tooltip, hover or pinned, opens under the start of the bar and leaves the next row's label readable. This is what fixes "covers the next label" for the two charts that keep their preview.
5. Opt in where the label only repeats the row (the table above): `routes/section.tsx:337-341` and `aircraft/section.tsx:343-347` pass `preview={cutName}`; `crossings/section.tsx:220-221` passes `preview={firsts ? undefined : cutName}`. Records passes nothing and keeps its preview.
6. `sections/rankings/ranking-bars.tsx` and `sections/rankings/ranking-bars.css`: Rankings has one consumer and its label always repeats the row.
   - sheet span (`:14`): `<StageRows {...props} preview={cutName} />`.
   - full span, `:40`: `<rect className="ov3-ranking-hit" … rx={6} fill="transparent" />`, and in `ranking-bars.css` the hover and `:focus-visible` rules from step 2 with `.ov3-ranking-bars [data-kc-key]` and `.ov3-ranking-hit`.
   - full span: pass `preview={(row) => { const name = row.querySelector('.ov3-ranking-name'); return !!name && name.scrollHeight > 40 }}` (the name wraps inside a 40 px box, so "cut off" is a height test here, not a width test). No `data-kc-tip` here: the name and the bar share the same left edge (x = 32), so moving the anchor would not uncover the next name; with the preview limited to names longer than two lines the overlap becomes rare, which is the accepted result for this chart.

The tint is a rounded rect as wide as the chart and flush with the label text (the label starts at x = 0 in `StageRows`). Check it against `a/live-d-routes-hover.png`; if the flush edge looks cramped, the alternative is no row tint and the existing bar contour only, not a negative inset (the svg clips at its box).

**Tests:** `kuuki-chart.test.tsx` — with `preview={() => false}` hover and focus render no `role="tooltip"` and the context menu still opens the pinned dialog; with `preview={() => true}` the tooltip appears (both fail or do not compile on old code). `routes/section.test.tsx`: focusing a row renders no `role="tooltip"` (fails on old code); `records/section.test.tsx`: focusing a row still renders one with the flight count (guard for the opt-in). Existing tooltip tests (99, 116, 139-151, 189) use `KuukiChart` directly without `preview` or `data-kc-tip` and stay green; no other test under `client/overview` or `apps/next/tests` mentions a tooltip. jsdom reports 0 for `scrollWidth`, `clientWidth`, `scrollHeight` and every bounding box, so the cut-off case and the tooltip position are manual checks (below).

### b. Replay scrubber

**Evidence:** after Play the transport is play/pause, a month button and a collapsed scrubber (`apps/next/src/client/overview/globe/globe.css:222-235`). On fine pointers it opens on hover or focus inside the transport (`:261-268`); on touch and at 700 px or less only the month button opens it (`:269-284`, `replay-transport.tsx:182-193`, which already sets `aria-expanded`). The month button looks like a plain label. DESIGN.md:543 says only "Play starts the replay and swaps in the full transport with focus on Pause"; it does not require a collapsed scrubber.

**Change:** `globe/replay-transport.tsx:182-193`: add `icon={<ChevronsUpDown size={14} aria-hidden="true" />}` to the month button (exported by the installed `@keyline-icons/react` 1.8.0; not used anywhere yet). Placing it after the text needs grid placement, not `order`: `Button` renders the icon and every label layer as grid items with explicit `grid-area` (`ui/ui.css:40-49`: icon `1/1`, every other `span` `1/2`), and `order` does not move explicitly placed items, so the earlier draft's `.replay-month .ui-button-icon { order: 1 }` would leave the icon on the left. In `globe.css`, after the rule at 208-213:

```css
.replay-transport .replay-month.ui-button {
  grid-template-columns: minmax(0, 1fr) auto;
}
.replay-transport .replay-month.ui-button > span {
  grid-area: 1 / 1;
}
.replay-transport .replay-month.ui-button > span.ui-button-icon {
  grid-area: 1 / 2;
}
```

The month button uses `morphText` with `textAlternatives`, so it holds several hidden sizing spans plus the visible one (`ui/button.tsx:96-113`); the second rule keeps all of them stacked in the first column, as they are today in the second. The button grows by the icon and the 8 px column gap; check the transport against the legend at 701–900 px. Reduced motion never shows the transport (`:130`).

**Tests:** `globe/replay-transport.test.tsx` — the month button contains an `svg` and still toggles `aria-expanded` (new assertion; fails on old code). The icon's side is CSS: manual check.

### c. "Show all years, 2014–2020"

**Evidence:** `apps/next/src/client/overview/sections/rhythm/grids.tsx:274-280` is a bare `<button className="ov3-rhythm-more">` (no `type`), styled as body text in `sections/rhythm/rhythm.css:33-46`.

**Change:** use the shared button: `<Button dense variant="secondary" className="ov3-rhythm-more" onClick={() => setShowAll(!showAll)}>…</Button>`; `grids.tsx` does not import `Button` today, add `import { Button } from '../../../ui/button'`. Reduce the CSS rule to `.ov3-rhythm-more { justify-self: start; }` and delete its focus rule (the shared button has one). Copy unchanged: "Show all years, {first}–{last}" / «Все годы, {first}–{last}»; "Show latest 6 years" / «Последние 6 лет».

**Tests:** the rhythm grids test (or `sections/rhythm/section.test.tsx`) — the control is found by role and name, has `type="button"` (the bare button had no `type`) and `data-variant="secondary"` (fails on old code), and still toggles between the two labels.

### d. Drag-reorder grip

**Evidence:** `apps/next/src/client/overview/layout/section-frame.tsx:50` renders `GripVertical.ov3-grip`; `layout/layout.css:112-117` hides it (`visibility: hidden`), `:118-120` shows it on focus inside the header, `:158-162` on hover (fine pointers), `:163-166` always on coarse pointers. The header has `cursor: grab` (`:29`). Phone tiles have no grip (long press); the ⋯ menu offers Move up / Move down in both places. DESIGN.md:557 describes the gesture and the menu and says nothing about when the grip shows.

**Change:** `layout/layout.css:112-117`: delete `visibility: hidden` (the grip stays `--text-muted`, 18 px, in the header's 24 px left padding) and delete the now redundant rules at 118-120, 158-162 and the `.ov3-grip` part of 163-166.

**Tests:** no CSS-source assertion (see the conventions). In a signed-in desktop Overview journey under `apps/next/tests`: without hovering or focusing anything, `page.locator('.ov3-grip').first()` is visible (`toBeVisible()` honours `visibility: hidden`, so this fails on the old CSS).

**Acceptance (all of S12)**

- Routes on desktop: moving the pointer over a row tints the whole row and shows the pointer cursor; no tooltip appears for "BOS ↔ JFK"; right-click still opens the actions tooltip, now under the bar. Keyboard focus on a row tints it the same way.
- A label that is really cut off still gets its tooltip: in Routes, Aircraft and Crossings (Flights) any name that ends in "…" (a long aircraft type or maker name is the likeliest), and in desktop Rankings a name longer than two lines.
- Desktop Rankings, any category other than Airlines (those are a ring): the 72 px row tints on hover and shows no tooltip for a name that fits in two lines.
- Records and Crossings → Firsts: the tooltip still appears on hover (it carries the flight count, or what "—" means) and sits under the bar; the next row's label stays readable.
- Replay after Play: the month button shows a small up/down chevron to the right of the month; on a phone tapping it opens the scrubber.
- Rhythm with more than 6 years: "Show all years, 2014–2020" is an outlined 32 px button.
- Every desktop chapter header shows a muted grip at rest in light and dark.

**Size / Risk:** M, low to medium (the preview opt-in touches four chapter files and the shared chart).

**Decision (owner):** (1) scrubber — chevron on the month button (recommended, no layout change) or always-open scrubber on fine pointers (delete the hover gate at `globe.css:261-262`; check the legend at 701–900 px). (2) Grip always visible on desktop (recommended) or keep hover-only. (3) Phone tiles stay without a grip (recommended; long press plus the sheet's ⋯ menu). (4) Bar-row preview — hide it only where it repeats the row and keep it, moved under the bar, in Records and Crossings → Firsts (recommended), or hide it in every bar chart and accept that the Records flight count and the meaning of "—" in Firsts are reachable only by picking the row.

---

## Shared files

Files this package edits that other packages are likely to edit too, with the items that touch them:

| File | Items | Note for ordering |
| --- | --- | --- |
| `apps/next/src/client/ui/ui.css` | S4 | Shared control styles for every screen; land early and alone. |
| `apps/next/src/client/ui/segmented-control.tsx` | S4 | Label wrapper only. |
| `apps/next/src/client/ui/chip.tsx` | S5 | Two optional props. |
| `apps/next/src/app/styles.css` | S7 | `html` rule only; tokens untouched. |
| `apps/next/src/client/overview/copy.ts` | S1, S2, S3, S6 | Additive keys: `periodFiltered`, `periodClear`, `periodClearName`, `groundChapters`, `showAllTravel`, `zeroTitle` (also spoken by S6; no `filterZero`); `forms.shownFlights`, `forms.shownGround`, `forms.groundTrips`. One reworded key: `scopeShownGround` (S2, "sections" instead of "chapters"). The copy package edits the same file. |
| `apps/next/src/client/overview/page/overview-page.tsx` (+ test) | S2, S3, S6, S11 | Four items edit lines 83-99 and 270-348; do them in one pass. |
| `apps/next/src/client/overview/page/page-states.tsx`, `page/page.css` | S2, S3 | |
| `apps/next/src/client/overview/hero/hero-panel.tsx` | S3 | Removes the zero branches. The numbers package adds `!zero &&` guards in the same file (see the conventions). |
| `apps/next/src/client/overview/layout/chapter-card.tsx` (+ `.css`, test) | S6, S8 | Status node and `onClear`. |
| `apps/next/src/client/overview/layout/use-reading.ts` (+ test) | S8 | |
| `apps/next/src/client/overview/layout/flights-only.tsx`, `layout/layout.css` | S2, S12 | |
| `apps/next/src/client/overview/filters/filter-bar.tsx` (+ test), `filters/filter-panel.tsx` (+ test), `filters/filters.css`, `filters/use-applied-facets.tsx` | S1, S5, S10 | One pass. |
| `apps/next/src/client/overview/mobile/section-sheet.tsx` | S5 | |
| `apps/next/src/client/overview/charts/kuuki-chart.tsx` (+ test), `charts/stage-rows.tsx`, `charts/stage-scale.ts`, `charts/stage.css` | S8 (hint text, Escape at `:308`), S12 (`preview` prop, `data-kc-tip` anchor, `cutName`) | |
| `apps/next/src/client/overview/sections/rankings/ranking-bars.tsx`, `sections/rankings/ranking-bars.css` | S12 | Desktop Rankings bars: hit-rect class, hover rule, `preview`. |
| `apps/next/src/client/overview/globe/globe-card.tsx` (+ new test), `globe/globe.tsx`, `globe/maplibre-globe.tsx` (+ test), `globe/camera.ts` (+ test), `globe/replay-transport.tsx` (+ test), `globe/globe.css` | S11, S12 | |
| `apps/next/src/client/overview/sections/*/section.tsx` (seven chapters; + tests for routes and records) | S8, S12 | S8: `onClear` on each `ChapterCard`. S12: `preview={cutName}` in routes, aircraft and crossings only. |
| `apps/next/src/client/overview/sections/rankings/travel-patterns.tsx` (+ test), `sections/rankings/travel-patterns.css`, `sections/rhythm/grids.tsx`, `sections/rhythm/rhythm.css` | S9, S12 | |
| `apps/next/src/client/import/route.css` | S4 | Lines 394-409: one declaration removed, one disabled-state rule added, one redundant rule removed. |
| `apps/next/tests/navigation.test.ts` and one signed-in Overview journey (for example `read-journeys.test.ts` or `map.test.ts`) | S1, S4, S7, S12 | Computed-style, focus-position and visibility checks that replace the CSS-source tests of the earlier draft. Written with the change, run later. |
| `DESIGN.md` | S1 (:539), S2 (:535), S3 (:551, :590, :622), S4 (:478), S5 (:539), S7 (:388), S8 (:364, :592), S10 (:539), S11 (:622), S12 (:608) | Lines 539 and 622 are each edited by more than one item; merge the wording in one edit. Never read the file whole. |
| `docs/adr/0011-…`, `docs/adr/0013-…` | S4, S6, S7, S8 | One bullet each. |
| `apps/next/src/app/tokens.test.ts` | S4 | One added assertion. |

Not edited by this package but read for it: `packages/shared/src/overview/filter.ts`, `apps/next/src/client/overview/store/overview-context.tsx`, `apps/next/src/app/(member)/overview/page.tsx`, `apps/next/src/app/shell.css`, `apps/next/src/client/nav.tsx`.
