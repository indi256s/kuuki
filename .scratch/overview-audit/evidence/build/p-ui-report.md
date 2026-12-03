# p-ui report

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Nothing committed or staged.

Every part on this area's list is implemented. Nothing was looked at in a browser, so every visual statement below is still to be confirmed. Three things differ from the spec text and are listed under Deviations: the label sizer in S4 is built differently, T1 keeps tabular figures on numeric fields, and the A9.3 test sits in `client/ui`.

## Done

### S4 Segmented control selected state

- `apps/next/src/client/ui/ui.css`
  - The thumb lost its hairline ring. The selected option now carries `color: var(--selection-text)`, `font-weight: 600` and `box-shadow: inset 0 0 0 1px var(--selection-contour)`.
  - `.ui-segment` transitions `color` and `box-shadow` in `--dur-fast`. The reduced-motion block is unchanged, so the ring switches at once there.
  - Both not-ready fallbacks keep their background and no longer set a `box-shadow`, so the ring shows before the thumb is placed. The dense thumb no longer sets `box-shadow: none`.
  - New `.ui-segment-label` rules reserve the weight-600 box of each label (see Deviations for how).
  - Forced colours: every option gets `1px solid ButtonBorder`, the selected one `Highlight`.
  - `.ui-segmented[data-instant] .ui-segment { transition: none }` joins the existing thumb rule, so arrow keys switch the ring without a fade.
- `apps/next/src/client/ui/segmented-control.tsx`: the label is wrapped in `<span class="ui-segment-label" data-text="…"><span>…</span></span>`. `data-text` is set only for a string label. The icon stays outside the wrapper.
- `apps/next/src/client/ui/segmented-control.test.tsx`: two tests added. Each radio's `textContent` and accessible name are the label exactly once and the wrapper carries `data-text`; a label that is not plain text gets no `data-text` and the icon is outside the wrapper. Both fail on the old markup.
- `apps/next/src/client/import/route.css`
  - Removed `box-shadow: none` from the Flew rule (its second selector would have cancelled the ring until the control was ready).
  - Added `.leg-decision:disabled .ui-segment[aria-checked='true'] { box-shadow: inset 0 0 0 1px var(--disabled-text); }`.
  - Removed the `font-weight: 600` rule for By land and Skip, and the same declaration from the Flew rule; the shared rule now sets it.
- `apps/next/src/app/tokens.test.ts`: `--selection-contour` holds 3:1 on `--surface`, `--surface-inset` and `--surface-floating`, for both modes and all five accents.
- Decisions taken as recommended: the ring is `--selection-contour`; the Import "Flew" option takes the contour too and keeps its tint.

### S5 Chip (shared control part)

- `apps/next/src/client/ui/chip.tsx`: optional `popup?: 'dialog'` and `expanded?: boolean`. The body button gets `aria-haspopup={popup}` and `aria-expanded={popup ? !!expanded : undefined}`. The remove button is unchanged.
- New `apps/next/src/client/ui/chip.test.tsx`: with `popup`, the body reports `aria-haspopup="dialog"` and `aria-expanded` false then true, and the remove button carries no `aria-expanded`; without `popup`, the body has neither even when `expanded` is passed.
- `filter-bar.tsx` and `mobile/section-sheet.tsx` already pass both props.

### S7 Scroll padding under the sticky header

- `apps/next/src/app/styles.css`
  - `html` gets `scroll-padding-block-end: calc(var(--tabbar-offset, 0px) + var(--space-4))`.
  - From 701px, `html:has(.site-header)` gets `scroll-padding-block-start: calc(var(--header-block, var(--header-h)) + var(--space-4))`.
  - `:root:has(.member-route[data-airport-focused])` sets `scroll-padding-block-start: 0` (see Deviations).

### T1 Tabular numerals (parts in owned files)

- `apps/next/src/app/styles.css`: removed `font-variant-numeric: tabular-nums` from `body`.
- Tabular figures kept where digits change in place:
  - `apps/next/src/app/styles.css`: one rule after `button, input, select, textarea { font: inherit }` sets `tabular-nums` on `input` of type `date`, `time`, `month`, `number` and on `inputmode` `numeric` or `decimal`.
  - `apps/next/src/client/ui/ui.css`: `.ui-action-bar-count` (the "3 selected" count of the Journal bulk bar and the Import action bars).
- Other owned stylesheets were checked. `ui/slot-text.css`, `ui/flight-controls.css` (calendar days), `ui/multi-select.css`, `ui/gate-tile.css`, `ui/split-flap.css`, `ui/expandable-card.css`, `import/route.css`, `import/import-dock.css`, `import/shared-questions.css`, `import/stamp-strip.css` and `signature/signature.css` already set their own value and are unchanged. The rest hold no number that aligns or ticks.

### A4 Dense Button hit area

- `apps/next/src/client/ui/ui.css`: `.ui-button[data-dense='true']::after` goes from `inset: -4px` to `-5px`, and from `-6px` to `-7px` under `(pointer: coarse)`. The hit area is then 40px and 44px tall on a 32px button.

### A9 Smaller findings (sub-item 3, the 700px breakpoint)

- `@media (min-width: 700px)` became `@media (min-width: 701px)` in `apps/next/src/client/ui/ui.css` (toast region), `apps/next/src/client/import/import-dock.css` (dock width) and `apps/next/src/client/signature/signature.css` (ticket stub).
- New `apps/next/src/client/ui/breakpoints.test.ts`: no stylesheet under `apps/next/src` holds `min-width: 700px`, `max-width: 699px`, `width >= 700px` or `width < 700px`. Confirmed to fail when one file is put back to 700px.
- A9.1, A9.2, A9.4, A9.5 and A9.6 touch no file of this area.

### D1 Region palette deletion

- `apps/next/src/app/styles.css`: the six `--cat-region-*` tokens removed from `:root` and from `:root[data-theme='dark']`.
- `packages/shared/src/theme/palette.ts`: `REGION_KEYS`, `RegionKey` and `REGIONS` removed. This file has no test of its own.
- `apps/next/src/app/tokens.test.ts`: the region imports, the region entries of the 3:1 list and the region equality line removed; the 3:1 test is renamed without "regions".
- `apps/next/src/client/ui/category-mark.tsx`: `RegionSwatch` and its `RegionKey` import removed. `MakerSwatch` and `AllianceMark` are unchanged.
- A search of `apps`, `packages`, `functions`, `workers`, `scripts` and `design-system` finds no remaining `cat-region`, `REGION_KEYS`, `RegionKey` or `RegionSwatch`. The country area had already removed its imports.

### Coverage check: one change found under a finding not on the list

- A6 asks for a guard in `apps/next/src/app/tokens.test.ts`: `--heat-contour` holds 3:1 against `--map-water` and `--map-land`. Added, for both modes and all five accents. It passes today, as the spec says.
- O1 adds a `lazy` prop to `ui/disclosure.tsx`. Not done: O findings are outside this run.
- No other finding changes a file of this area. The other mentions of `ui.css`, `ui/dialog.tsx`, `ui/button.tsx`, `ui/menu.tsx`, `ui/tooltip.tsx`, `ui/bottom-sheet.tsx` and `ui/slot-text.css` in the specs are references, several of them marked "do not edit".

## Deviations from spec

1. **S4 label sizer.** The spec stacks a zero-height bold copy under the label in a column flex box, which reserves width only. Built instead: `.ui-segment-label` is an `inline-grid`, and the visible text (an inner `<span>`) and the hidden weight-600 `::after` share grid cell `1 / 1`.
   - Why: a label that fits on one line at weight 500 but not at 600 would wrap on selection and make the row taller. This can happen wherever option widths come from the grid and not from the label: the standard control (`overflow-wrap: anywhere`; a long RU label such as «Системная» in Settings on a narrow phone is the likely case, estimated and not measured), the Passport "How you entered" control and the Import decision. The grid stack reserves the wrapped height as well, so the Acceptance line "the row height does not change on selection" holds at every width.
   - Cost: one extra `<span>` per option. An anonymous text node cannot be placed in the same grid cell as a pseudo-element, so the inner element is needed.
   - No `min-width: 0` on the label, so a `nowrap` label that does not fit still overflows centred, as before.
   - Contract wording to adjust: DESIGN.md:478 "Each option reserves its weight-600 width" should read "Each option reserves its weight-600 label box (width, and height when the label wraps)". The ADR 0011 bullet "bold width reserved by a pseudo-element" should read "the weight-600 label box is reserved by a hidden pseudo-element stacked on the label in one grid cell".
2. **S4 Import rules.** Also removed the `font-weight: 600` declaration from the Flew rule (the spec names only the By land and Skip rule). Same result, one declaration fewer.
3. **S7 airport screen.** Added `scroll-padding-block-start: 0` for `[data-airport-focused]`. That route renders `.site-header` but hides it at every width, so `html:has(.site-header)` would otherwise reserve 80px for a header that is not shown. The spec's Acceptance asks for no top offset where there is no header.
4. **T1 numeric fields.** The spec deletes the body rule and leaves the at-risk cases to judgement. Numeric fields keep tabular figures (rule above), so date, time, year and coordinate inputs look as they do today. DESIGN.md:213's new list "(tables, chart value columns and legends, counters, the period button)" should add "and date, time and numeric fields". Buttons, selects and text inputs become proportional.
5. **A9.3 test location and scope.** The spec suggests `apps/next/src/app/breakpoints.test.ts`. It is at `apps/next/src/client/ui/breakpoints.test.ts` because new files must sit in an owned directory. It also rejects the three mirror spellings of the same off-by-one, none of which exists today.
6. **S5.** `chip.test.tsx` is an addition; the spec places its assertions in `filter-bar.test.tsx`.

## Exports other areas will consume

| Export | From | Signature | Usage |
| --- | --- | --- | --- |
| `ChipProps['popup']`, `ChipProps['expanded']` | `apps/next/src/client/ui/chip.tsx` | `popup?: 'dialog'`, `expanded?: boolean` | `<Chip … popup="dialog" expanded={panel?.source === 'chip' && panel.facet === facet} />`. Without `popup` neither ARIA attribute is rendered. |
| `.ui-segment-label` | `apps/next/src/client/ui/ui.css`, rendered by `SegmentedControl` | class on the label wrapper, with `data-text` for string labels | Not for styling from outside. Query options by role: `getByRole('radio', { name })`. `getByText(label)` now returns the inner `<span>`, not the button. |

Removed exports: `RegionSwatch` (`ui/category-mark.tsx`); `REGION_KEYS`, `RegionKey`, `REGIONS` (`@kuuki/shared/theme/palette`); CSS tokens `--cat-region-africa`, `-americas`, `-antarctica`, `-asia`, `-europe`, `-oceania`.

## Requests for other areas

- [orchestrator] `DESIGN.md:478` and ADR 0011 (S4): use the wording under Deviations 1.
- [orchestrator] `DESIGN.md:213` (T1): add "and date, time and numeric fields" to the list of places that keep tabular figures.
- [orchestrator] `DESIGN.md:388` and ADR 0011 (S7): add that the airport screen, which hides the header, resets the top scroll padding.
- [orchestrator] `apps/next/src/client/airport-models/airport-screen.css` (no area owns it), `.airport-history-total`: T1 names the history totals as an at-risk case. If a total changes in place when the range changes, add `font-variant-numeric: tabular-nums` to that rule; if it is a static display value, leave it proportional.
- [orchestrator] `apps/next/src/client/journal/ledger.css:53-60` (no area owns it): the ledger's own sticky column header can still cover the top of a focused row. S7 records this as existing and out of scope; it needs its own issue.
- [orchestrator] The T1 visual pass over routes whose stylesheets set no `font-variant-numeric` (list under Browser checks) decides whether any other rule needs `tabular-nums`. Those files belong to no wave-1 area.

No request to a wave-1 or wave-2 area: `filter-bar.tsx` and `section-sheet.tsx` already pass the Chip props, and the country area has removed its region imports.

## Playwright cases the specs ask for

- **S4**, in a signed-in suite under `apps/next/tests`: on Settings (standard control, `account/settings-form.tsx:636`) and on one dense Overview control (Rankings), the checked radio has computed `font-weight: 600` and a `box-shadow` other than `none`; an unchecked radio has `font-weight: 500` and `box-shadow: none`; after choosing another option the bounding boxes of all radios are unchanged. The ring fades in over 150ms, so emulate reduced motion or let `toHaveCSS` retry.
- **S7**, in `apps/next/tests/navigation.test.ts`: with `reducedMotion: 'reduce'`, at 1440×900 on Overview scroll to the bottom and press Shift+Tab 40 times; after each press, unless focus is inside `.site-header` or a dialog, the focused element's top is at or below the header's bottom. At 390×844 with Tab, the focused element's bottom is above the tab bar's top (skip elements inside `.tab-bar`).
- **T1**, in `apps/next/tests/overview-polish.test.ts`: at 1440 computed `font-variant-numeric` on `body` has no `tabular-nums` (the other selectors of that case belong to the layout, hero and charts areas). Worth adding for this area's two keeps: a time or date input is `tabular-nums`, and `.ui-action-bar-count` in the Journal bulk bar is `tabular-nums`.
- **A4**, in `apps/next/tests/overview-adapt.test.ts`: with `hasTouch: true, isMobile: true` at 390×844, assert `matchMedia('(pointer: coarse)').matches`, then for `.replay-start` compute `clientHeight - parseFloat(top) - parseFloat(bottom)` from `getComputedStyle(el, '::after')` and expect at least 44; at 1440×900 without touch expect at least 40.
- **A9.3, S5, D1**: none. A9.3 is owned by the vitest invariant; S5's chip assertions are in vitest.

## Browser checks

Both themes unless noted. Nothing here was run.

**S4, every screen with a segmented control**

- Overview: scope control in the filter bar and inside Fullscreen globe (on the floating surface); dense toggles in Rankings, Continents, Rhythm (both controls) and Aircraft; the Timeline control.
- Passport: the Cards/Map control and the map scope control in the toolbar, at 320px and 390px in RU («Перелёты», «По земле»); the atlas Regions/Years control (dense); "How you entered" in the country sheet.
- Import: File/Text on the source step; the Flew / By land / Skip decision on a leg ticket, including a frozen (disabled) ticket and an undecided one.
- Ground travel form: the mode control.
- Settings: both controls, at 320px, 360px and 390px in RU.
- Leaderboard (public, dense).
- Dev galleries: `/dev/gallery`, the welcome passport gallery, `/dev/stamps`.
- What to look for: a 1px ring and a heavier label on the selected option; a grayscale capture still shows the selection; no option, caption or row moves when the selection changes; the dense thumb lands exactly under the ring; the focus outline is visible outside the ring; with three options the sliding thumb and the fading ring read as one move (if not, remove `box-shadow` from the `.ui-segment` transition); arrow keys switch without animation; under forced colours every option has a border and the selected one is `Highlight`.
- Specific to the sizer: at a width where a label wraps, the row keeps its height whichever option is selected.

**A4, dense Buttons (about 55 files use `dense`)**

- Overview: chapter "Only …" slot, replay transport, Records, travel patterns, missing-aircraft review.
- Journal: header, toolbar, bulk actions, ledger, detail sheet, flight detail, states, shortcuts popover, delete confirmation.
- Passport: page, layout, atlas, country sheet, hidden sheet.
- Capture flight form; Ground page, states, detail sheet and form editors; Import sources, dock, questions, answer chips, manual row, history import, leg ticket, review row, unconfirmed saves.
- Settings, Leaderboard, founding-crew trigger, historical review, cookie notice, date range picker.
- What to look for: no two neighbouring dense buttons have overlapping hit areas; no horizontal scroller that holds dense buttons gained a 1px vertical scroll (the hit area now reaches 4px beyond the border box with a fine pointer, 6px with a coarse one).

**S7, every route with the site header, and the phone tab bar**

- Overview at 1440×900: Shift+Tab from the bottom; the "Peaks and gaps" disclosure and the Replay button sit fully below the header with a 16px gap.
- Journal: arrow-key row navigation upward (`use-journal-keys.ts:66`).
- Passport: the pending jump (`passport-layout.tsx:146`) lands 16px under the header; the atlas `scrollIntoView` (`atlas/index.tsx:438`).
- Import with the focused footer at 390px and 900px: the last field still clears the footer.
- Airport screen: no top offset.
- Signed-out and brand-shell pages (they also render `.site-header`): hash links and focus land below the header.
- Phones: a focused control at the bottom is not under the tab bar; with the keyboard open the padding is 16px.
- Firefox: Page Down distance with the new padding.

**T1, every route (figures are now proportional unless a rule says otherwise)**

- Check that number columns still align and counts do not jitter in: Journal ledger, bulk bar and detail sheet; Leaderboard; Passport; Settings; Import; Capture; Ground; airport screen totals; profile ladders; airport comparison.
- Stylesheets outside Overview with no `font-variant-numeric` of their own, which therefore changed: `auth-card/*`, `stamps/country-stamp.css`, `capture/capture.css`, `passport/atlas/sticker.css`, `kuukies.css`, `welcome/**`, `loading/windsock.css`, `ui/{kbd,swipe-actions,arc-interactions,alert,filter-toolbar,terminal-signs,text-shimmer,empty-state,icon-morph,bottom-sheet.module,ui,checkbox,tooltip,animated-icons}.css`, `airport-models/{viewer/viewer,airport-screen,comparison/comparison,preview}.css`, `profile/ladders/ladders.css`, `profile/founding-crew.css`, `journal/{bulk-actions,journal-page,states,ledger-skeleton,detail-sheet,shortcuts-popover}.css`, `import/lane/security-lane.css`, `import/import-finish.css`, `journal-sections.css`, `app/public.css`, the dev gallery and stamps pages.
- Buttons whose label holds a count that changes (for example an Import save button) and selects with years.
- Date, time, month and numeric fields look as before.

**A9.3**: at a 700px-wide viewport a toast and the import dock sit in the phone position above the tab bar, and a ticket stacks its stub under the route.

**D1**: nothing visible from this area; the palette had one consumer, which the country area replaced.

**S5**: with a screen reader, a filter chip body reads as collapsed or expanded with a dialog popup.

## Copy for the owner to approve

None. No user-visible string was added or changed.

## Checks run

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/ui src/app/tokens.test.ts src/app/side-stripes.test.ts src/app/floating-layers.test.ts src/client/import/source-step.test.tsx src/client/import/import-dock.test.tsx` | 32 files, 282 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/app/tokens.test.ts src/client/ui/breakpoints.test.ts src/client/ui/chip.test.tsx src/client/ui/segmented-control.test.tsx src/client/ui/category-mark.test.tsx src/client/ui/popover.test.tsx` (after the last edit) | 6 files, 151 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/ui src/app src/client/import src/client/passport src/client/account src/client/leaderboard src/client/ground src/client/journal src/client/signature src/client/capture` (consumers of the shared controls) | 127 files: 1347 passed, 1 failed. The failure, `journal/detail-sheet.test.tsx` "findByText('Tbilisi')", was a timeout in the parallel run; the file alone passes 18 of 18 |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview src/client/airport-models src/client/profile src/client/welcome` (to find fallout in other areas) | 638 tests, 6 failed, none from this area: two in `globe/maplibre-globe.test.tsx` (globe area, in progress), one in `store/overview-context.test.tsx` and three in `sections/records/section.test.tsx` (all four already listed in the foundations report) |
| `apps/next/src/client/ui/breakpoints.test.ts` with `import-dock.css` put back to 700px | fails, naming that file; restored afterwards |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors |
| `pnpm --filter @kuuki/next exec tsc --noEmit -p ../../packages/shared/tsconfig.json` | no errors |
| `pnpm exec oxfmt --check <the 13 changed files>` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings <the 12 changed Next files>` | no findings |
| `pnpm exec oxlint -c .oxlintrc.json --deny-warnings packages/shared/src/theme/palette.ts` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |

Not run, as instructed: builds, `pnpm test`, `pnpm lint`, Playwright, any server or browser. The API tests under `functions/` were not run; a search shows none of them uses the removed region exports.

Changed files: `apps/next/src/client/ui/ui.css`, `segmented-control.tsx`, `segmented-control.test.tsx`, `chip.tsx`, `category-mark.tsx`; `apps/next/src/app/styles.css`, `tokens.test.ts`; `packages/shared/src/theme/palette.ts`; `apps/next/src/client/import/route.css`, `import-dock.css`; `apps/next/src/client/signature/signature.css`. New: `apps/next/src/client/ui/chip.test.tsx`, `apps/next/src/client/ui/breakpoints.test.ts`.

## Open risks

- The S4 label sizer is reasoned from the CSS Grid and Flexbox sizing rules and has not been rendered. If it misbehaves in a browser, the spec's column-flex version is a drop-in replacement for the three `.ui-segment-label` rules (the inner `<span>` can stay).
- At a width where only the weight-600 label wraps, an unselected option now shows one line centred in a two-line-high row. That is the price of a row that never changes height.
- The thumb has no outline of its own any more. While it slides it is a 1.07:1 step on the track; the ring on the option carries the state.
- A4: a scroll container that holds dense buttons with less than 4px of padding (fine pointer) or 6px (coarse) gains 1px of scrollable overflow.
- S7 changes every root-level `scrollIntoView`, hash jump and focus scroll in the app, and Firefox shortens Page Down by the padding.
- T1 is app-wide: any number outside Overview that relied on the inherited default and is not in a numeric field or the action-bar count is now proportional. Only the visual pass can find a column or counter that needs its own rule.
- At exactly 700px the toast, the import dock and the ticket stub change position (the intended fix).
- The checkout was changing under other areas while these checks ran; `tsc` was clean at the time of the last run.

## Review

Independent review of the diff against S4, S5, S7, T1, A4, A9.3, D1 and the A6 token guard. One defect found and fixed. No other defect found in code; the visual acceptance of S4, S7 and T1 still needs a browser and is listed under Remains. Nothing was looked at in a browser here either.

### Fixed

- `apps/next/src/client/ui/breakpoints.test.ts`: the four patterns ran over the whole stylesheet text, so a plain declaration such as `.x { min-width: 700px }` or a container query at 700px would have failed a test whose claim is about the shell breakpoint. The patterns now run only over `@media` preludes. Confirmed to fail with `import-dock.css` put back to `@media (min-width: 700px)` (the file is restored) and to pass on the current tree.

### Checked and found correct

- **Completeness.** Every Change item of S4, S5 (chip part), S7, T1 (body rule), A4, A9.3 and D1 that falls in this area's files is present. A search of all six spec files for this area's file names finds no further item apart from the A6 guard (added) and the O1 `lazy` prop (out of this run).
- **S4 cascade.** The reduced-motion rule for `.ui-segment` comes later at equal specificity and drops the `box-shadow` transition. `[data-instant]` outranks both. Import: Flew keeps `--accent-on-tint` (0,4,0 over 0,2,0), and the disabled ring outranks the base ring. `--selection-text` equals `--text` in both themes, so the later hover rule changes nothing on a checked option. Apart from the disabled-ring rule this change adds to `route.css`, no consumer stylesheet sets `box-shadow`, `font-weight` or a child selector on `.ui-segment`.
- **S4 sizer (Deviation 1).** Measured with the shipped fonts (`Commissioner-Medium.woff2`, `Commissioner-SemiBold.woff2`) through `@napi-rs/canvas`: at 15px every label in the app is 0.0 to 0.7px wider at weight 600 than at 500 («Перелёты» 70.8 to 71.2, «Система» 59.8 to 60.0, "Already happened" 123.0 to 123.5).
  - The reservation therefore moves no wrap point by a visible amount in either the spec's or the built version. The case the report gives for the grid stack (a label that wraps only when bold) needs a width inside a window of under 1px; the Settings label is «Система», not «Системная».
  - The grid stack is still valid CSS for the purpose and costs one inner `<span>`. Left as built.
- **S4 accessible name.** Playwright's name computation skips pseudo-element content with `visibility: hidden` (read in `playwright-core` 1.64 `getCSSContent`), so every existing `getByRole('radio', { name, exact: true })` in `apps/next/tests` keeps matching.
- **S4 labels.** Every `SegmentedControl` call site passes string labels (the Leaderboard year is a string), so every option gets `data-text`.
- **S7.** `:root:has(.member-route[data-airport-focused])` (0,3,0) outranks `html:has(.site-header)` (0,1,1). The reset is needed: on a direct load of the airport screen the header is `display: none`, the `ResizeObserver` in `nav.tsx` never reports, `--header-block` stays unset and the fallback would reserve 80px. Both Import rules still override the end padding. No root-level scroll snapping exists, and no code corrects for the header by hand.
- **T1.** `font: inherit` on form controls now carries proportional figures; the `input:is(…)` rule (0,1,1) restores tabular figures on the 15 call sites a search for `inputMode` and `type` finds (date, time, month, numeric and decimal fields; the shared `Field` passes `inputMode` to its `<input>`). `.flight-calendar-grid button` keeps its own declaration after its `font: inherit`. The owned Import and ticket stylesheets already set tabular figures on every rule that holds a time, date, code or count.
- **A4.** Padding box 30px: 30 + 2×5 = 40 and 30 + 2×7 = 44. The only rule that overrides the dense `::after` is still `journal/toolbar.css:179`.
- **D1.** No `cat-region`, `REGION_KEYS`, `RegionKey`, `REGIONS` (the palette one) or `RegionSwatch` in `apps/next/src`, `packages/*/src`, `functions`, `scripts` or `design-system`. `design-system/palette.json` holds no region role, so the palette test is unaffected.
- **Tests.** The two segmented-control tests, the chip test and the breakpoint test fail on the old code; the two token tests are guards that pass today, as the specs say. No comments, no new tokens, no new strings, no accidental edits in the diff.

### Remains (needs a browser; no known defect)

- **S4**, every screen in the implementer's list, both themes: the ring and weight are visible, nothing moves on selection, the dense thumb sits under the ring, and the 200ms thumb slide with the 150ms ring fade reads as one move on three-option controls. Forced colours: every option bordered, the selected one `Highlight`.
- **S7**: the Playwright case in `navigation.test.ts` (desktop Shift+Tab under the header, phone Tab above the tab bar), Journal arrow keys, the Passport pending jump, Import with the focused footer at 390px and 900px, the airport screen.
- **T1**: the visual pass over routes outside Overview whose stylesheets set no `font-variant-numeric` (the implementer's list). No file of this area is expected to need another rule.
- **A9.3**: at a 700px viewport the toast and the import dock sit above the tab bar and the ticket stub stacks under the route.

### Requests

- [orchestrator] Browser pass for S7: three more root-level `scrollIntoView` calls now honour the scroll padding and are not in the implementer's list: the Capture route popover (`apps/next/src/client/capture/route-card.tsx:108`), the Import airport picker (`apps/next/src/client/import/airport-picker.tsx:54`) and the Import unconfirmed-saves jump (`apps/next/src/client/import/unconfirmed-saves.tsx:14`, `block: 'center'`). Look at each on a phone and at 1440px.
- [orchestrator] `apps/next/src/client/airport-models/airport-screen.css`, `.airport-history-total`: this replaces the implementer's conditional request. It is a 28px display value that changes only when the scope button changes, so leave it proportional; no rule to add.
- [orchestrator] DESIGN.md:478 and ADR 0011 (S4): the implementer's wording under Deviation 1 stands. If the contract mentions why the label box is reserved, the measured difference between the two weights is under 1px per label.

### Checks run in review

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/ui src/app/tokens.test.ts src/app/side-stripes.test.ts src/app/floating-layers.test.ts src/client/import/source-step.test.tsx src/client/import/import-dock.test.tsx src/client/overview/filters/filter-bar.test.tsx src/client/overview/mobile/section-sheet.test.tsx` (after the fix) | 34 files, 298 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/passport src/client/account src/client/leaderboard src/client/ground src/client/import src/client/signature src/client/capture src/app` | 78 files, 902 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/filters src/client/overview/sections src/client/overview/mobile src/client/overview/page` | 3 failed, all in `sections/records/section.test.tsx` ("Unable to find … `/^NRT → DOH,/`"), the failures the foundations report already lists; none touches a shared control |
| `breakpoints.test.ts` with `import-dock.css` at 700px | fails, naming the file; restored |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors |
| `pnpm exec oxfmt --check <the 13 files>` | clean |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings <the 7 TypeScript files>`; `pnpm exec oxlint -c .oxlintrc.json --deny-warnings packages/shared/src/theme/palette.ts` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |
