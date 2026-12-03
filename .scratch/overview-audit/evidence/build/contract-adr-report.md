# contract-adr report

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Documents only; no file under `apps/`, `packages/`, `functions/`, `workers/`, `scripts/` or `db/` was touched, and no changing git command was run. `DESIGN.md` and `GLOSSARY.md` were not touched. `oxfmt --check` is clean on all six changed tracked documents (`.scratch/` is outside oxfmt's targets).

Files changed: `docs/adr/0010-shared-packages-and-tooling-code-decisions.md`, `docs/adr/0011-app-shell-and-ui-code-decisions.md`, `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, `docs/skills/glados-copy/PHRASES.md`, `docs/skills/glados-copy/SKILL.md`, `docs/research/2026-10-08-arc-source-inventory.md`. `docs/skills/deploy-kuuki/SKILL.md` shows as modified but was modified before this pass (owner decision 14). `docs/README.md` needed no edit: every file its behavioural map links still exists.

## Checklist

ADR = an ADR edit was due under the spec or the requests; "none" = the finding's Contract part has no ADR, phrase-bank or skill sentence (its contract is `DESIGN.md`/`GLOSSARY.md`, the other writer's).

- N1 — done: ADR 0013 bullet "`CountryRanks` values" (row, not tile; `CountryRanks`, not `CountryTreemap`).
- N2 — done: ADR 0013 `HeroPanel` bullet next to the ground-scope bullet, with the last-published case the code has.
- N3 — done: ADR 0013 "Rhythm History headline" bullet, "(tile, Seasonality, Details)".
- N4 — none (DESIGN only).
- N5 — done: ADR 0013 "`shareBase`, share captions" bullet; names Rankings, Rhythm and Aircraft Makers and the scoped Makers title.
- N6 — done: ADR 0010 `longestRoutes` bullet after the `records.ts` bullet, as the spec words it.
- N7 — none (DESIGN only; Routes case gone with D3).
- C1 — PHRASES synced (see C2, C6 and the new "Shipped lines awaiting approval" section); ADR none (copy.md: no edit to L132/L135).
- C2 — done: PHRASES "Continent majority" first line replaced, marked draft.
- C3 — done: `docs/skills/glados-copy/SKILL.md` "Clear all" → "Clear filters". ADR 0013 FilterBar "Clear all" stays (chip row keeps it).
- C4 — none (DESIGN only).
- C5 — none (DESIGN only).
- C6 — done: two sub-bullets under ADR 0013 "Narrator triggers" ("airlines or airports", bus publication and reset; `rankings:airline-spread`). PHRASES: Rankings intro sentence and the new "Airline spread" entry.
- C7 — done: ADR 0010 `import-openflights` sentence worded so it promises only `PRIORITY_AIRLINES` rows (with FX4).
- C8 — PHRASES `records:longest-distance` lines with →; ADR none.
- C9 — none.
- S1 — ADR 0013 FilterBar/filters.css bullets cover the decisions found in review (keyed rows, reset selector); DESIGN otherwise.
- S2 — none (DESIGN only).
- S3 — none (DESIGN only).
- S4 — done: ADR 0011 bullet `.ui-segment[aria-checked='true']`, `.ui-segment-label` (ring on the option because the dense thumb is scaled; weight-600 label box reserved by a hidden pseudo-element in one grid cell; under 1px measured difference).
- S5 — done: ADR 0013 FilterBar sentence on `openFrom`.
- S6 — done: ADR 0013 "`OverviewPage` status region" bullet.
- S7 — done: ADR 0011 "`html` scroll padding" bullet, with the airport-screen reset; ledger header filed as issue 04.
- S8 — done: ADR 0013 `useReading` bullet; ChapterCard "Only …" sentence extended to Escape.
- S9 — none (requests: no contract edit).
- S10 — ADR 0013 filters.css bullet (All time border); DESIGN otherwise.
- S11 — none in ADRs (DESIGN only); first-run globe tab stop is in the A3 ADR sentence.
- S12 — none (DESIGN only; ADR 0013:96 unchanged).
- A1 — done: ADR 0013 ChapterCard sentence on line units.
- A2 — done: ADR 0013 `attachGlobeGestures` sentence replaced; gap filed as issue 01.
- A3 — done: ADR 0013 Map provider sentence replaced; gap filed as issue 02.
- A4 — none (ADR 0011 dense-button bullet already true).
- A5 — none (DESIGN only).
- A6 — none (DESIGN only).
- A7 — done: ADR 0013 Card reorder last sentence replaced.
- A8 — done in the sweep: ADR 0013 `OverviewGlobe` bullet (reduced-motion scrubber, transport after the motion read).
- A9 — A9.2 done: ADR 0013 "Airline legend" bullet; A9.1, A9.3, A9.4, A9.5, A9.6 none in ADRs.
- D1 — done: ADR 0013 "Treemap label plate" bullet and the `arc-treemap.tsx` provenance row deleted; "Country list and country ranks" and "`UNKNOWN_REGION`, `countryEvidence`" rewritten (variant without `regionKey`); arc inventory row updated.
- D2 — none (ADR 0013:90-91 unchanged).
- D3 — done through C6/FX2 (no ADR sentence named the Routes view); PHRASES Rankings intro says there is no Routes view.
- D4 — none.
- D5 — done: ADR 0013 Stage columns and rows sentence on `stageTicks` (the narrow-track rule the build added).
- D6 — none (ADR 0013:93 unchanged).
- D7 — done: ADR 0013 `planDotRing` sentence on `labelled` with `dotRingSize(span, true)`.
- D8 — none in ADRs.
- D9 — none in ADRs.
- D10 — none.
- D11 — none in ADRs.
- T1 — none in ADRs.
- T2 — none (superseded).
- T3 — none in ADRs.
- T4 — none.
- T5 — done: ADR 0013 `useLanes` sentence (1360).
- T6 — done: ADR 0013 camera sub-bullet sentence on the first framing and the interrupted resize.
- T7 — none.
- T8 — done: ADR 0013 ChapterCard sentence on the ready chart band.
- T9 — none.
- T10 — T10c: ADR 0013 MaplibreGlobe sub-bullet on country fills and `OverviewGlobe` Ground sentence; T10b step 2 filed as issue 03.
- FX1 — done: ADR 0013 `FilterPanel` bullet (`landing`, `onInteractOutside`).
- FX2 — done: C6 sub-bullets say "airlines or airports"; route-leader lines were not in the bank; PHRASES says they were deleted.
- FX3 — PHRASES/issue 06 only (Welcome line); ADR 0013 Welcome bullet still true.
- FX4 — done: ADR 0010 `import-openflights` sentence.
- FX5 — done: ADR 0013 country ranks bullet (one toggle, focus kept, no `aria-pressed`).

## Edits

ADR 0013 (`docs/adr/0013-overview-journal-and-maps-client-decisions.md`):

1. After "…the chapter says so itself." (OverviewPage gates) — new bullet: "**`OverviewPage` status region** … one status region announces a filter change (scope sentence, or the scoped count, or the zero line); chapter cards announce only picks, through their own status node. The first payload and first run say nothing, and each sentence is a new keyed node so a repeated sentence is read again."
2. FilterBar, after "…so nothing collapses." — added: "A filter trigger reads expanded only while its own element is still in the bar (`openFrom`), so a chip re-created by a change in its panel reads collapsed and one press opens its panel. The two second-row variants (facet chips, or the period-only note with Clear) are keyed so React does not reuse +N as Clear."
3. New bullets after FilterBar: "**`FilterPanel`** … `onInteractOutside` … `landing` … a facet row lands on that facet's first option, and All filters on the row of the facet just left (the first row when none was open)." and "**Filter bar and panel CSS** … `.globe-card button.ov-filter-reset` is written to beat the ghost background and lose to the shared hover rule in any stylesheet order … All time drops the button border so its label and contour line up with the checkbox rows."
4. ChapterCard, located by "never move what is below." — old: "Applying "Only ..." removes its own button, which would drop focus to `<body>`, so focus goes to the picked mark (or the figure button)." New: "The hero's box is fixed in line units (one value line, two or three caption lines) rather than px, so it grows with the reader's text size and spacing instead of clipping, and is the same for every chapter and state at any one setting. On desktop a ready chart band hugs a shorter row chart; only the sheet needs equal bands for the swipe. Applying "Only ...", or pressing Escape on it, removes the button, which would drop focus to `<body>`, so focus goes to the picked mark (or the figure button)."
5. After WIDE_STEPS — new bullet "**`useReading`** … picking the picked key, or Escape in the card, returns to the headline as a pick (`clear`), so the value rolls and the card's status node reads it. The chart marks an Escape it used to close a tooltip as handled and the card ignores it, so the first Escape closes the tooltip and the second returns to the headline."
6. `useLanes`, after "…inside the cards." — added the T5 sentence ("Lanes start at a 1360px container: …").
7. Card reorder — old: "Section headers keep interactive children `touch-action: auto` because native touch dragging requires the handle to be reserved before `pointerdown`." New: "Section headers and tiles use `touch-action: pan-y`, so a swipe that starts on one scrolls the page and cancels the hold; once the 400ms hold activates the drag, the window `touchmove` listener prevents scrolling."
8. After "Ground scope and the next strip" — new bullets "**`HeroPanel`** … never leaves the country source blank: the unfiltered All scope reads the Passport total and says so (or names the last published total while the derived data is pending) … computed from the two rounded figures so the three scope readings add up." and "**`shareBase`, share captions** … names the filtered base ("in this selection") whenever `isEmptyFilter` is false; the travel-scope segment is not a filter for this purpose. Rankings, Rhythm and Aircraft Makers follow the rule, and Makers also titles its chart with the selection."
9. After the heatmap known/missing rule — new bullet "**Rhythm History headline** … (tile, Seasonality, Details) is a different measure and says "all years"."
10. `planDotRing`, after "…are never dimmed." — added: "Wedge labels are switched on by the caller through the `labelled` prop together with the padded `dotRingSize(span, true)`, not by the span alone, so an existing ring keeps its size until its owner opts in; a segment `code` without the flag draws nothing."
11. Deleted bullet "**Treemap label plate** ([arc-treemap.tsx] …) — region colours are mid-tone in both themes, …"; added "**Airline legend** ([airline-ring.tsx]) — the airline legend is `aria-hidden` and its rows are a pointer-only shortcut to picking the same airline on the ring; the ring's key stops and the chapter table (name, flights and share) are the keyboard and screen-reader path."
12. Stage columns and rows, after "…do not belong in `points`." — added the `stageTicks` sentence (6px clearance, centred fallback, later labels dropped).
13. Narrator triggers, after `rankings:tbilisi-half` — two sub-bullets: "Rankings triggers carry the view they describe (airlines or airports); the narrator offers only those for the view on screen, beside untagged lines, and otherwise the slot's generic line. The Rankings section publishes its view on the UI bus (`rankingsView`) and resets it to Airlines when it unmounts." and "`rankings:airline-spread`: three or more airlines and no airline above half of the flights with a known airline."
14. Map provider — old: "The canvas gets `tabIndex` -1: keyboard users have the country and route lists and the canvas must not be an unnamed tab stop." New: the A3 sentence as the spec words it.
15. `attachGlobeGestures` — old: "A one-finger drag turns the globe both ways, also on touch, so the page scrolls only from outside it and the canvas disables browser touch scrolling." New: the A2 sentence as the spec words it (with `touch-action: pan-y` in code font).
16. `OverviewGlobe` — old: "Every visit opens on a still map; replay runs only after the member presses Play and keeps its state across filters." New: "Every visit opens on a still map; replay runs only after the member presses Play (under reduced motion, opens the month scrubber) and keeps its state across filters. The transport renders only once the motion preference is read, so server HTML and the first paint carry none. Under reduced motion the scrubber starts on the last month, and a new timeline seeks to its own last month before paint. Ground scope gets an empty timeline, so a replay started in another scope neither flies planes nor drives country fills there and the map shows the totals."
17. MaplibreGlobe camera sub-bullet, after "…so they are fitted at 0 degrees." — added the T6 sentence ("The first framing of an instance is a jump: …"); new sub-bullet "Country fills follow the replay like the routes (`replayVisits`); a still or finished map shows the totals."
18. "**Country list and treemap**" bullet rewritten as "**Country list and country ranks**" (links `country-ranks.tsx`), with D1's ranked-list reason, `canFilterRegion` and ground null kept, plus "Its breadcrumb button is one toggle (Add filter / Remove filter) on the same element, so focus stays on it; it carries no `aria-pressed`, because the changing label already names the state." New bullet "**`CountryRanks` values** — values are labelled as visits because a region row is the sum of its countries and can exceed the flight count; Continents counts flights per airport on a different taxonomy, so the two are never meant to match."
19. "**`UNKNOWN_REGION`, `regionKey`, `countryEvidence`**" → "**`UNKNOWN_REGION`, `countryEvidence`** — a country whose airports carry no region lands in the Unknown bucket. Each logged flight contributes its weight once per unsuppressed country, both countries for an international flight."
20. Provenance table: row `[arc-treemap.tsx] | Arc UI Treemap | SHA256 80615b99…` deleted.

ADR 0011 (`docs/adr/0011-app-shell-and-ui-code-decisions.md`):

21. After the `.ui-segmented` bullet — new bullet "**`.ui-segment[aria-checked='true']`, `.ui-segment-label`** — the selected option carries the inset `--selection-contour` ring itself, not the thumb, because the dense thumb is scaled by transform and would scale the ring with it. The weight-600 label box is reserved by a hidden pseudo-element stacked on the label in one grid cell, so selection moves neither the neighbours nor the row height: the box keeps the bold width, and the bold height when the label wraps. The measured difference between the two weights is under 1px per label. The visible text needs its own inner element, because an anonymous text node cannot share a grid cell with the pseudo-element."
22. Before the `.tab-bar` bullet — new bullet "**`html` scroll padding** ([styles.css]) — the page scrollport reserves the sticky header from 701px (`scroll-padding-block-start: --header-block + 16px`, falling back to `--header-h` until `Nav` measures it) and the floating tab bar at the bottom (`--tabbar-offset + 16px`), so focus and anchor scrolling never land under either. The airport screen hides the header at every width and resets the top padding to 0, because `--header-block` is never measured there and the fallback would reserve room for a header that is not shown."

ADR 0010 (`docs/adr/0010-shared-packages-and-tooling-code-decisions.md`):

23. After `latestDeparture, recordFlights` — new bullet "**`longestRoutes`**" with the N6 text verbatim.
24. `import-openflights`, after "…outside the raw import regions." — added: "Existing airline rows survive a re-import only when their code is in `PRIORITY_AIRLINES`, so a hand-added airline (flydubai, `FZ`) is listed there; a catalog row whose code is outside the set is dropped by the next import."

`docs/skills/glados-copy/SKILL.md`:

25. "Beside actions" — old: `zero` sits next to "Remove last filter" and "Clear all". New: … "Remove last filter" and "Clear filters".

`docs/skills/glados-copy/PHRASES.md`:

26. "Time zones reached" — description gains "The zones are the hourly UTC offsets of the airports flown, not zones overflown, so the lines say "your airports". These three are the `crossings:zones` corpus lines as shipped; they are drafts until the owner approves them."; the three bank lines ("Clocks set to {zones} different hours…", "{zones} time zones in…", "{zones} zones down…") replaced by the three corpus lines.
27. "Continent majority" — first line "{percent}% of flights start or end on the same continent…" replaced by "{percent}% of flights take off or land on your main continent. The rest of the tray is for visits. / {percent}% перелётов начинаются или заканчиваются на вашем основном континенте. Остальные — для визитов."; description says why and that it is a draft.
28. Rankings intro, after "the leader tile already prints them." — added: "The chapter shows Airlines or Airports, and each Rankings trigger carries the view it describes; the narrator shows only lines for the view on screen. Rankings has no Routes view, so a route line belongs to the Routes slot."
29. New entry "**Airline spread** (`rankings:airline-spread`, Airlines view)" after "Airline tourist", with the three corpus lines, marked draft.
30. New subsection "### Shipped lines awaiting approval" at the end of "Narrator: sections": the corpus lines rewritten on 2026-12-02 for `records:longest-distance`, `manufacturers:unknown`, `fleet:narrow-majority`, `fleet:top-family` (lines 2-3), `fleet:untyped` (lines 1, 3), `rhythm:every-july`, `rankings:tbilisi-half`, `rankings:airport-leader`, `rankings:airline-leader`, all marked drafts; notes the deletion of `rankings:route-leader`.

`docs/research/2026-10-08-arc-source-inventory.md`:

31. "Required addition" table, Treemap row — old: "`charts/arc-treemap.tsx`; GlobeCard country-evidence disclosure | Upstream squarify geometry; logged-only weighted …". New: "Removed 2026-12-02; country evidence moved to the ranked list `globe/country-ranks.tsx` | —" (same column widths, like the Donut row).

## Conflicts

- N1 spec ADR text names `CountryTreemap` and "a region tile"; the code has `CountryRanks` rows. Wrote "a region row" and `CountryRanks` (as the requests ask).
- D1 spec's rewrite of ADR 0013:161 keeps "takes the Unknown role" only in the `regionKey` variant; `regionKey` is deleted, so the short variant was used.
- N3 spec ADR bullet says "(tile, Seasonality)"; the Rhythm Details label now follows the same "all years" rule (q-rhythm-clock deviation 7). Wrote "(tile, Seasonality, Details)".
- N5 spec bullet covers only the caption rule; the build applies it in Rankings, Rhythm and Aircraft and adds the scoped Makers title. Wrote both.
- N2 spec bullet says the All scope "reads the Passport total and says so"; the code names "last published" while derived data is pending. Added that clause.
- C6 spec says "(airlines, airports or routes)"; the view type is `'airlines' | 'airports'`. Wrote "(airlines or airports)", and "beside untagged lines" because `pickLine` keeps triggers with no view.
- S4 spec's ADR wording "bold width reserved by a pseudo-element" — built as a grid-cell stack that reserves width and wrapped height; wrote the p-ui wording.
- C7 spec says a hand-added airline row survives a re-import; true only for codes in `PRIORITY_AIRLINES` (FZ is now there). Wrote the narrower sentence.
- D5: the spec's Contract has no ADR sentence for the narrow-track tick rule the build added; recorded it in ADR 0013 (Stage columns and rows) as built.
- Pairs for the DESIGN.md checker (ADR sentence and the DESIGN.md sentence that must agree): A2 (ADR 0013 `attachGlobeGestures` with DESIGN.md:541 and :555); A3 (ADR 0013 Map provider with DESIGN.md:541 tab-stop sentence and S11's first-run sentence at :622, globe still one tab stop); T6 (ADR 0013 camera sub-bullet with DESIGN.md:541/:543); T10c and the Ground replay (ADR 0013 `OverviewGlobe` and fills sub-bullet with DESIGN.md:543 "A still or finished map shows the totals" and the Ground sentence); A8 (ADR 0013 `OverviewGlobe` with DESIGN.md:543); T5 (ADR 0013 `useLanes` 1360 with DESIGN.md:557, :575, :608); A1 and T8 (ADR 0013 ChapterCard with DESIGN.md:576-577); S8 (ADR 0013 `useReading` with DESIGN.md:592 and :364); S4 (ADR 0011 with DESIGN.md:478, "weight-600 label box"); S7 (ADR 0011 scroll padding with DESIGN.md:388); D1/FX5/N1 (ADR 0013 country ranks with DESIGN.md:616); C6/D3 (ADR 0013 narrator sub-bullets with DESIGN.md:561/:596); N5 (ADR 0013 share captions with DESIGN.md:561 and :567); N6 (ADR 0010 `longestRoutes` with DESIGN.md:563); S1/S5/S10/FX1 (ADR 0013 filter bullets with DESIGN.md:539); C3 (glados SKILL.md with DESIGN.md:588/:622).

## Stale sentences found by the sweep

- ADR 0013 `OverviewGlobe`: "replay runs only after the member presses Play" did not cover reduced motion (no Play); fixed (edit 16).
- ADR 0013 Card reorder: the `touch-action: auto` sentence described removed CSS; replaced (edit 7).
- `docs/README.md:85` says Rankings has "ratios with lifetime context"; the UI now calls the baseline "Whole journal". Not a file name, so not edited (outside this pass's README scope).
- `docs/adr/0011-app-shell-and-ui-code-decisions.md` links `apps/next/src/client/capture/passport-manage.tsx`, which does not exist; it predates this pass and is unrelated, not edited.
- `docs/research/2026-10-08-arc-source-inventory.md` still lists `treemap` in the fetch catalog, the verified-facts table and the hash appendix; those are fetch-date evidence and stay.
- PHRASES.md "Repeat route" sits under Rankings although Rankings has no Routes view; the bank's Rankings intro now says a route line belongs to the Routes slot. The entry itself was left (bank suggestion, not a corpus line).
- PHRASES.md "Airline tourist" already has "Airlines flown: {count}…", and the new `rankings:airline-spread` corpus line reuses "Airlines flown: {airlines}…". Recorded, not changed (the corpus is the truth).

## Skipped

- `DESIGN.md` and `GLOSSARY.md`: another writer owns them.
- `docs/README.md`: no file in its behavioural map was renamed or deleted.
- ADR sentences for findings whose Contract part names only `DESIGN.md`/`GLOSSARY.md` (listed as "none" above).
- A1 carried gap (`.ov3-card-chart-header { height: 32px }`): the spec says to file it only if the 200% Playwright run shows overflow; no such run exists, so no issue.
- Owner decision 14 of the requests file (`.airport-history-total`): recorded only, mentioned at the end of issue 05, no issue.
- A6's optional antimeridian outline source and A9.5's spacing sweep: not built by decision; no issue.
- `.scratch/overview-audit/` is outside `oxfmt`'s targets, so it was not format-checked.

## New files

- `.scratch/overview-audit/spec.md` (index: the audit, 2 December 2026, one line per finding with its status as built, FX1-FX5, O1/O2 not built, links to issues)
- `.scratch/overview-audit/numbers.md`, `copy.md`, `state.md`, `adapt.md`, `distill.md`, `polish.md`, `optimize.md` (copied with `cp`; optimize.md marked "not built yet" in the index)
- `.scratch/overview-audit/issues/01-globe-touch-laptop-drag.md` (A2 carried gap, needs-triage)
- `.scratch/overview-audit/issues/02-globe-route-card-keyboard.md` (A3 carried gap, needs-triage)
- `.scratch/overview-audit/issues/03-one-globe-instance-for-fullscreen.md` (T10b step 2, ready-for-agent)
- `.scratch/overview-audit/issues/04-journal-ledger-header-covers-focus.md` (S7 follow-up, needs-triage)
- `.scratch/overview-audit/issues/05-owner-decisions.md` (14 decisions with file paths, ready-for-human)
- `.scratch/overview-audit/issues/06-copy-to-approve.md` (wave-1 and wave-2 copy with file paths, narrator drafts by reference to PHRASES.md, ready-for-human)

## Check

Second reader, same rules (documents only, no changing git command, `DESIGN.md`/`GLOSSARY.md` untouched).

Verified against the code: every added ADR 0013 sentence (status region in `overview-page.tsx`; `openFrom` and keyed second rows in `filter-bar.tsx`; `onInteractOutside` and `landing` in `filter-panel.tsx`; `.globe-card button.ov-filter-reset` and All time `border: 0` in `filters.css`; hero `--hero-line`/`1lh` boxes and the full-card ready band rule in `chapter-card.css`; Escape in `chapter-card.tsx` and `clear` in `use-reading.ts`, the chart's `preventDefault` in `kuuki-chart.tsx`; `LANES_MIN_WIDTH = 1360`; `touch-action: pan-y` on `.ov3-section-header` and `.ov3-tile` with the 400ms coarse hold; `HeroPanel` source and ground km; `shareBase`, Rhythm and Makers scoped title; `labelled`/`dotRingSize(span, true)` and the `pad > 0` code rule; `aria-hidden` airline legend; `stageTicks` with `TICK_CLEAR = 6`; `rankingsView` bus, `pickLine` view filter, untagged generic triggers, `rankings:airline-spread`; mapcn keyboard label, role application, Globe/Глобус; `gestureAxis` 10px, `dragPan` off when coarse and not fullscreen; reduced-motion scrubber, `motion.read`, last-month seek in a layout effect, empty Ground timeline; `replayVisits`; the first-framing jump and interrupted-resize logic; `CountryRanks` toggle without `aria-pressed`, `canFilterRegion`, ground null; `countryEvidence` without `regionKey`). ADR 0011 scroll padding (701px, `html:has(.site-header)`, airport reset) and segmented ring/label grid; ADR 0010 `longestRoutes` (tie to the outbound/smaller origin) and `PRIORITY_AIRLINES` with `FZ`. Every new or changed PHRASES line matches `corpus.ts` EN and RU (checked by script); every corpus line changed by the build is in the bank. Copied specs are byte-identical (`cmp`, all seven). Issue files follow `issue-tracker.md` (numbered `NN-slug.md`, `Status:` with a `triage-labels.md` role). `oxfmt --check` clean on all six tracked documents after the edits below.

Fixed:

- ADR 0013 `stageTicks`: "anchors axis labels at the track ends" was wrong for interior labels (centred in both placements). Now "anchors the first and last axis labels inside the track ends while every label clears its neighbour by 6px".
- ADR 0013 `FilterPanel`: the All filters landing also falls back to the first row when the facet just left has no row (`?? root.querySelector('[data-facet]')`); added "or that facet has no row".
- ADR 0013 Rhythm History bullet: "says 'all years'" is conditional in `tile.tsx` and `section.tsx` (`years.length > 1`); added "whenever the scope spans more than one year".
- ADR 0013 `ChapterCard`: the build also drops the chart band on a full card with no plot and no view toggle (`chapter-card.tsx`), which contradicts "every band has a fixed box" unless stated; added "and a card with no plot and no view toggle has no chart band".
- PHRASES.md: "Repeat route" (a route line) sat under Rankings right after the new intro sentence saying route lines belong to the Routes slot; moved the entry unchanged to the end of `### Routes`.

Left as recorded by the writer (outside this pass): `docs/README.md:85` "ratios with lifetime context" (prose, not a file name; Rankings now says "Whole journal"); `rankings:airline-spread` line 2 "Airlines flown: {airlines}" repeats the Airline tourist joke, which the bank's "a joke used here is taken" rule forbids — the corpus is the truth, so it is now listed as an owner copy point in issue 06; `fleet:top-family` line 1 and `records:longest-distance` line 2 still say "in this view"/"leads this view" (unchanged corpus lines).

DESIGN.md pairs for the checker, in addition to the writer's list: T8 (ADR 0013 `ChapterCard` no-band clause with DESIGN.md:571/:577 "fixed box"), D5 (ADR 0013 `stageTicks` with DESIGN.md:564 narrow-track clause, if written).
