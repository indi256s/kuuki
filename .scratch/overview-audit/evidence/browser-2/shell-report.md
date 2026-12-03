# QA pass 2: filters, globe notes, the dev route and the Capture picker (key "shell")

Worktree: /home/indi256/kuuki/.claude/worktrees/overview-audit-fixes (base f9c7bd31, uncommitted).
Browser sessions:
- `shell2`: dev server http://localhost:3000/dev/overview.
- `shell2p`: compiled preview http://127.0.0.1:8800, signed in once as <preview account>.

The viewport was always set with `agent-browser set viewport`. No text zoom was used.
Screenshots: <scratch>/qa2/shell/ (01 to 17, PNG at viewport size).
Scripts and raw measurements: <scratch>/qa2/shell-tools/ (before-*.txt, after-*.txt, preview-*.txt).

## 1. Shared-control overrides win by specificity

### Cause, measured

On :3000, `ui.css` is loaded twice:
- once at the top of the client chunk (`apps_next_src_client_19-…css`), before `globe.css` and `filters.css`;
- again in a later chunk (`apps_next_src_client_1zgkcogz2m5il._.css`, holding ui.css and kuukies.css).

That second copy is what wins ties on the dev server. On :8800 the build has one copy, in `chunks/0_wcsic9vbn95.css`, ahead of globe.css (sheet 7) and filters.css (sheet 11).

### Method

`cascade.mjs` reads every computed property of every element under the filter bar, popover, sheet, globe card and fullscreen dialog. It reads them twice on the same page: once as is (dev order), and once with the late ui.css copy disabled (build order). It then lists what differs.

### Diff by state, before and after the fix

| State | Before | After |
|---|---|---|
| 1440×900, three filters | 6 elements differ | 0 |
| 1440×900, Add popover | 4 | 0 |
| 390×844 page | 9 | 0 |
| 390×844 sheet: search, All filters, Country, Period with Custom range, Airline | 0 | 0 |
| 390×844 Fullscreen | 11 | 0 |
| 390×844 with touch emulation (pointer: coarse) | – | 0 |

### Overrides found, and the selector each now uses

All of them were order-dependent.

- **`.ov-filter-popover` max height** (lost to `.ui-popover`). Now `.ov-filter-popover.ui-popover`.
- **`.ov-filter-reset` size, padding and font** (lost to `.ui-button`). Now `.ov-filter-reset.ui-button`, also in the coarse-pointer block.
- **`.ov-filter-overflow` min height and block padding** (lost to `.ui-button`). Now `.ov-filter-overflow.ui-button`. The re-check's separate `padding-inline` rule is folded in as `padding: 5px var(--space-2)`.
- **Period label `display: block`** (lost to `.ui-button > span { display: inline-flex }`). Now `.ov-filter-period.ui-button > span`.
- **Filter button icon gap of 6px** (lost to `.ui-button > span` gap 8px). Now `.ov-filter-add.ui-button > span`.
- **At ≤700px, Period and Filter `padding-inline: 12px`** (lost to `.ui-button` 18px). Now `.ov-filter-period.ui-button, .ov-filter-add.ui-button`.
- **globe.css, at ≤700px, `.globe-fullscreen`: 44px icon button with no padding and a transparent border and background** (lost to `.ui-button`). Now `.globe-fullscreen.ui-button`.
- **`.ov-filter-option` over `.ui-checkbox`** (display, align-items and gap). It already looks the same on both servers, because checkbox.css happens to load first in both. It still won only by order, so it is now `.ov-filter-content .ov-filter-option`.

The diff found no other order-dependent rule. Every other override in both files either outranks the ui.css rule it overrides (for example `.globe-route-card.ui-popover`, `.replay-transport .replay-month.ui-button` and `.ov-filter-sheet.ui-sheet[data-side='bottom']`), or sets properties no rule of equal rank in ui.css sets (`.ov-filter-facets .ui-button` against the ghost variant).

### Measurements

The preview column is the build from before the browser pass. Its account has its own data, so text widths can differ; the style values are what count.

| Control | Viewport | :3000 before | :3000 after | :8800 preview |
|---|---|---|---|---|
| Filter popover max-height | 1440×900 | 840px | 640px | 640px |
| Clear all | 1440 and 390 | 93×44, padding 10px 18px, 15px/600 | 85.4×32, 5px 18px, 13px/500 | 85.4×32, 5px 18px, 13px/500 |
| Filter button | 1440 | 98.9 wide, span gap 8px | 96.9, gap 6px | 96.9, gap 6px |
| Period label span | all | display flex | block | block |
| Period and Filter padding-inline | 390 | 18px | 12px | 12px |
| "+N" overflow | 390 page and Fullscreen | 51.3×44, min-height 44, padding 10px 8px | 51.3×32, min-height 32, padding 5px 8px | 51.3×52, padding 5px 18px * |
| Fullscreen and Close icon buttons | 390 | padding 10px 18px, border rgb(131,123,116), background rgb(250,250,250) | padding 0, border and background transparent | padding 0, border and background transparent |
| Facet checkbox row | 1440 | flex, center, gap 8, padding 0 8 | same | same |
| Search option row | 1440 | flex, center, gap 8, padding 8, 44 / 56 tall | same | same |
| Overflow and Clear all, coarse pointer | 390 | 44px | 44px | – |

\* The preview predates the re-check's fix (`padding-inline: var(--space-2)`), which stops "+3" breaking onto two lines. Every value after the fix equals the preview except this intended inline padding, which equals the source's build-order value.

Screenshots:

| | :3000 before | :8800 preview | :3000 after |
|---|---|---|---|
| 1440 popover | 03 | 04 | 07 |
| 390 filter bar | 02 | 05 | 08 |
| 390 Fullscreen | 01 | 06 | 09 |

Files: apps/next/src/client/overview/filters/filters.css, apps/next/src/client/overview/globe/globe.css.

## 2. Country evidence note uses the note style

- **Change.** Both paragraphs inside "Countries from completed flights" now carry `globe-country-note`: the explanation, and the empty line "No countries from completed flights.". This is the class the country card already uses for the same kind of note: muted, 13/20, margin 0, `text-wrap: pretty`. Its peers on the page measure the same, for example `.ov3-ranking-gap` and `.ov3-card-coverage` at 13px/20px in rgb(102,96,91). The 60ch measure (`.globe-country-evidence p`) and the breadcrumb nav's `margin-block: var(--space-3)` are unchanged.
- **Before.** At 390 EN light: rgb(48,45,42) (`--text`), 15px/24px, max 587px (60ch at 15px), 3 lines. Note to breadcrumb 12px, breadcrumb to list 12px. Screenshot 10.
- **After.** Gaps and the empty-line edge are unchanged:

  | Viewport | Colour | Type | Measure | Note → breadcrumb | Breadcrumb → list or empty line | Empty line → panel end |
  |---|---|---|---|---|---|---|
  | 390 EN light | rgb(102,96,91) `--text-muted` | 13px/20px | 508.9px (60ch at 13px), 3 lines | 12px | 12px | – |
  | 1440 `?fixture=zero` | muted | 13/20 | – | 12px | 12px | 4px |
  | 320 RU dark | rgb(196,190,183) (`--text-muted` dark #c4beb7) | 13/20 | 5 lines | 12px | 12px | – |

  Screenshots 11 and 17.
- **File:** apps/next/src/client/overview/globe/country-ranks.tsx. No unit test: the change is a class name, not behaviour.

## 3. /dev/overview honours `?locale=`

**Cause.** The page passed the parameter to `OverviewPage`, but `useLocale` and the `.locale-*` CSS follow `<html lang>` and `data-locale`. The root layout renders those from the kuuki_locale cookie, so a parameter that disagreed with the cookie was overridden after hydration. The first-pass re-check recorded the same: `?locale=ru` alone left the page in English.

**Change (dev folder only).**
- `page.tsx` takes `locale=en|ru` as a pinned locale. Without the parameter (or with an unknown value), it falls back to `getRequestLocale()`, the cookie or Accept-Language the layout already used. This keeps the cookie route working, and the server render now matches it.
- `DevOverview` pins `<html lang>` and `data-locale` in a layout effect, so it runs before the store's first snapshot check and leaves no English frame. It signals `kuuki:appearance` and restores both attributes when it unmounts.
- Unlike the theme parameter, it writes no cookie and no localStorage, so production routes in the same browser are untouched.

**Verified** on :3000 (raw HTML from a request with the session's cookies, then the hydrated page):

| Case | html lang in the server render | Server-rendered text | Hydrated lang / data-locale | Cookie after | "Filter" button |
|---|---|---|---|---|---|
| cookie en, `?locale=ru` | en | RU | ru / ru | en | Фильтр |
| cookie en, no parameter | en | EN | en / en | en | Filter |
| cookie ru, no parameter | ru | RU | ru / ru | ru | Фильтр |
| cookie ru, `?locale=en` | ru | EN | en / en | ru | Filter |
| cookie en, `?locale=xx` | en | EN | en / en | en | Filter |
| cookie en, `?locale=ru&theme=dark` | en | RU | ru / ru, theme dark | en | Фильтр |

The console shows no hydration warnings. The only errors are the dev server's existing 404s for /api/auth/me. Screenshot 12 is 1440 RU via the parameter.

**Tests.** New apps/next/src/app/dev/overview/dev-overview.test.tsx:
- the parameter is read, with the request-locale fallback;
- a pinned locale reaches `useLocale`, writes no cookie and is restored on unmount;
- without a pin, the saved locale stays in charge.

## 4. Capture route picker: breathing room under the highlighted option

**Reproduced on :8800** (RU UI, /add, From):
- Russian queries match only the airports that have Russian aliases ("а" finds 5 and "мо" finds 3), so the list never scrolls with a Cyrillic query on this data. I used the RU UI with the empty query, which lists 50 rows.
- At 390×844, from the 5th ArrowDown on, the highlighted option's bottom equals the bottom of the sheet scroller (0.0 to 0.5px), which is the bottom of the screen (screenshot 13).
- At 1400×900 the desktop popover shows the same thing: 0.5 to 1.4px from its edge (screenshot 14).

**Cause.**
- `ChoiceOptions` scrolls the active row with `scrollIntoView({ block: 'nearest' })`.
- On phones the scroller is the bottom sheet's body. Its `scroll-padding-bottom` is only the peek term (`--sheet-peek × viewport`), which is 0px at the full detent.
- On desktop the scroller is `.flight-search-popover.route-picker`, which has no scroll padding.

Elsewhere the page scrollport reserves `--space-4` past the bottom chrome (`html { scroll-padding-block-end: calc(var(--tabbar-offset) + var(--space-4)) }`, the rule DESIGN.md describes). The defect is not specific to the compiled build: the CSS is the same on both servers. /add returns 500 on the dev server, so the result was checked on the preview by injecting the same two rules.

**Change.**
- apps/next/src/client/ui/bottom-sheet.module.css: `.body { scroll-padding-bottom: calc(var(--space-4) + var(--sheet-peek) * var(--sheet-viewport, 100dvh)) }`. This shared control had to change because the zero padding comes from the shared sheet itself. A picker-only override would have to restate the sheet's private peek formula, and every other list in a bottom sheet would still land on the edge.
- apps/next/src/client/capture/capture.css: `.flight-search-popover.route-picker { scroll-padding-block-end: var(--space-4) }`.

**After** (preview with the identical rules injected):
- 390: the highlighted option stays 15.6 to 16.5px above the sheet's bottom edge on every step (screenshot 16).
- 1400: 16.5 to 17.4px (screenshot 15).
- On :3000, the filter sheet's body now computes `scroll-padding-bottom` as 16px plus its peek. Going back from Departure hour leaves that row 20px above the screen edge. The before value was not measured.

No unit test: jsdom does not lay out scroll padding.

## Requests

1. **Moving up hides the highlighted option under the sticky search field** (Capture route picker, and very likely the Combobox sheets, which use the same sticky `.flight-search-input`). Measured on :8800, unchanged by this pass:
   - at 390 the option scrolls to the scroller top (165.5) under the field (173.5 to 235.5), 70px hidden;
   - at 1400 the result is the same (261 under 269 to 331).

   This is the top-edge version of task 4, but the fix needs the field's height. CSS has no token for it: the field is 50px from padding, line height and border, plus the 12px wrapper padding. I left it unchanged.

   Proposed owner: `ChoiceOptions` in apps/next/src/client/ui/combobox.tsx. Exact edit: replace `node?.scrollIntoView?.({ block: 'nearest' })` with a helper that sets the nearest scroll container's `scrollTop` so the row clears the bottom of the `.flight-search-input` sibling, plus `var(--space-2)`. Alternatively, make the list its own scroller under a non-sticky field.

2. **Dev page gutter** (apps/next/src/app/dev/overview, inside this area but not one of these tasks). The page has no side gutter, so the disclosure's −4px inner margin still shows a horizontal scrollbar at 320 (screenshot 17). Wrapping the page in the app's page gutter would make dev measurements of edge spacing match /overview. Not changed.

## Design notes

- **Specificity is now the contract** for every override of a shared control in these two files: the override names the ui class it beats (`.x.ui-button`, `.x.ui-popover`). Any new override of a ui-* class elsewhere should follow the same rule. The dev server keeps loading ui.css twice, so a rule that wins only by order will always look different on :3000.
- **The country evidence block now reads as supporting text** under its 15px disclosure summary, matching the country card's note. It no longer competes with the region rows.
- **The picker's 8px strip above the sticky search field** (the sheet body's top padding) shows scrolled content through it at 390: the "Откуда/Куда" row text peeks above the field in screenshot 16. Giving `.flight-search-input` a background that covers the scroller's top padding would close it. Not changed: the cause is in the shared flight-controls.css, outside this task.
- **Desktop Combobox popovers** (airline, aircraft; `.flight-search-popover` in flight-controls.css) probably sit flush at the bottom the same way. They were not measured and not changed.

## Preview account state

<preview account>: the three filters added for measurement were cleared with Clear all and confirmed after a reload ("All time", no chips, scope All). My preview session's locale was set back to en.

## Checks run

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/filters src/client/overview/globe src/app/dev/overview src/client/capture src/client/ui`: 49 files, 317 tests passed.
  - The "Could not parse CSS stylesheet" jsdom notices come from the capture tests and predate this pass: 42 with or without my two CSS lines.
- `pnpm --filter @kuuki/next exec vitest run src/client/overview/filters src/client/overview/globe src/app/dev/overview src/app/tokens.test.ts src/app/floating-layers.test.ts`: 20 files, 238 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: clean.
- `pnpm exec oxfmt` on the 8 changed files: clean (`--check` reports the correct format).
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/app/dev/overview src/client/overview/globe src/client/overview/filters src/client/capture`: exit 0.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".

## Review

Reviewer's browser sessions:
- `shellrev` on :3000.
- `shellrevp` on :8800, signed in as <preview account>. That account has no flights, so it was used only for the Capture picker. Its RU locale came from a browser cookie only.
- `shellreva` on :8800, signed in as <preview account>. Used for the filter controls; its filters were cleared afterwards.

Viewports were always set with `agent-browser set viewport`. 200% text means `document.documentElement.style.fontSize = '200%'`.
- Screenshots: <scratch>/qa2/shell/rv-*.png.
- Scripts: <scratch>/qa2/shell-rv/. They are read-only page scripts, run over CDP.

### Code review

1. **Overrides.** Every rule in filters.css and globe.css that touches an element carrying a `ui-*` class was compared by hand against ui.css, checkbox.css and bottom-sheet.module.css.
   - Each changed selector now outranks the ui.css rule it overrides.
   - The equal-rank pairs that remain set different properties. For example, the ghost variant's background against `.ov-filter-reset.ui-button`, and `.ui-segmented[data-toolbar='true'] .ui-segment` `padding-block` against the filter bar's `padding-inline`.
   - `.ov-filter-option.ui-checkbox { padding-block: 0 }` now ties with `.ov-filter-content .ov-filter-option` and wins because it comes later. Both rules are in the same file, so the order is the same on both servers.
   - The change is the smallest that meets the ruling.
   - No test was added. A test that reads the CSS would be an implementation-string test, which CODING_STANDARDS rules out.
2. **Country note.** Using the class the country card already uses (`globe-country-note`) is the right peer. It matches `.ov3-card-coverage` and `.ov3-ranking-gap`: muted, 13/20.
3. **Dev locale.**
   - The cause is right: `useLocale` follows `<html lang>`.
   - The fix stays in the dev folder. It pins `lang` and `data-locale` in a layout effect, before the store's post-hydration check, writes no cookie, and restores both attributes on unmount.
   - The new test fails without the fix: the old page returned `en` without the parameter, and the old component never touched `lang`.
4. **Picker.**
   - The cause is right: the bottom sheet's `scroll-padding-bottom` is only the peek term, and the desktop popover has none.
   - Changing ui/bottom-sheet.module.css is justified, because the fix needs the sheet's private peek formula.
   - Both values use `--space-4`.
   - There are no no-break spaces and no comments in the changed files.

### Re-tests

| Task | Where | Result |
|---|---|---|
| 1 Overrides | :3000, cascade diff (dev order against build order): 1440 bar, Add popover, Add with three filters and All filters, 1440 RU dark Period popover, 390 page and sheet with three filters, 390 Fullscreen, 320 page | 0 differing elements in every state |
| 1 Values | :3000 against :8800 (a@), 1440×900 and 390×844 | Equal: popover max 640px; Clear all 85.4×32, 5px 18px, 13/500; Filter span gap 6px; Period span block; ≤700 inline padding 12px; Fullscreen 44px, padding 0, transparent. "+N": 32px tall with 5px 8px padding on :3000, and 52px with 5px 18px on :8800. That is the re-check's intended inline padding, which the preview predates. |
| 2 Note | :3000, 390 EN light, 320 RU dark, 390 at 200% text (not named) | Muted (rgb(102,96,91) light, rgb(196,190,183) dark), 13/20, 60ch measure. 3, 5 and 9 lines. Note to breadcrumb 12px, breadcrumb to list 12px. At 200% the note scales to 26/40 and the measure to 1017.9px. |
| 3 Locale | :3000: cookie en with `?locale=ru`; cookie ru with `?locale=en&theme=dark`; cookie ru with no parameter | ru/ru, en/en and ru/ru on `lang`/`data-locale`. The `.locale-*` spans follow. The cookie is never rewritten. No hydration warnings in the console. |
| 4 Picker | :8800 (b@, RU UI, /add, From, empty query, 50 rows) | Before: 390 gap −0.2px, 1440 gap −0.8px. With the two rules injected: 390 gap 16.0px, 1440 gap 15.4px. :3000 filter sheet in the peek detent, 390, search "a" plus eight ArrowDown: option 16.2px above the screen edge, scroll padding 16px + peek. |
| Neighbours | :3000 1280 and 390 with three filters and the evidence block open; 1440 RU dark | Filter bar, globe card, hero tile and Rankings card are unchanged. |

### Fixed in review

- **The filter popover ran off the bottom of the screen on short viewports.** The specificity fix made 640px win on :3000 too, which dropped the Radix available-height cap that ui.css's `.ui-popover` had been applying there by accident.
  - On :8800 (a@, 1280×720, Filter → All filters): the popover runs from 164 to 804 against a 720px viewport, 84px cut off, while Radix reports 548px available (screenshot rv-05).
  - On :3000 at 1280×600, it ended at 620.
  - Change (filters.css): `max-block-size: min(640px, var(--radix-popover-content-available-height, calc(100dvh - 32px)))`.
  - After: 1440×900 is still 640px, the same as :8800. 1280×600 is 540px, ending at 592. Fullscreen All filters at 1280×600 is 520px, ending at 592 (rv-06).
  - The cascade diff with the popover open is still 0.

### Confirmed, not fixed (outside the tasks or the area)

- **Request 1 is confirmed** on :8800 at 390. After moving back up, the highlighted option's top is 70px under the sticky search field (option top 165.5, field bottom 235.5). Owner: ui/combobox.tsx or flight-controls.css.
- **Request 2 is confirmed at every width.** With the evidence disclosure open, `.ui-disclosure-inner` (margin-inline −4px) overflows the gutterless dev page: scrollWidth 379 against 375 at 390, and a scrollbar at 1280 too. Not changed here: re-wrapping /dev/overview would move every element under the two other agents measuring on the shared server. The fix is to render the dev page inside `page-shell` with `data-wide`, as `PageShell` does for /overview, once they are done.
- **Dead rule (filters.css).** `.ov-filter-sheet.ui-sheet[data-side='bottom']` (0,3,0) always loses to bottom-sheet.module.css `.sheet:global(.ui-sheet.ui-bottom-sheet[data-side='bottom'])` (0,4,0). It loses the same way on both servers, so it is not a parity defect. The filter sheet's measured height comes from the module.
- **Disclosure alignment.** The disclosure summary text starts at 4px (button padding), while its content (note, breadcrumb) starts at 0 and the region rows' text at 8. This is the shared Disclosure primitive's geometry and was not changed.
- **Capture copy (date-tiles.tsx:87–88, not the picker).** The third date tile's accessible name reads "Другая календарь" / "Other calendar": the title and date lines are concatenated. Suggested edit: give that tile the existing `'Другая дата'` / `'Other date'` string as its accessible label.

### Checks after the review fix

- `vitest run src/client/overview/filters src/client/overview/globe src/app/dev/overview src/client/capture src/client/ui/bottom-sheet.test.tsx src/client/ui/sheet.test.tsx`: 24 files, 199 tests passed.
- `vitest run src/app/tokens.test.ts src/app/floating-layers.test.ts`: 2 files, 129 tests passed.
- `tsc --noEmit`: clean.
- `oxfmt --check` on the 8 changed files: clean.
- `oxlint --deny-warnings` on the area: exit 0.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".

### Preview account state

- <preview account>: three filters were added for measurement, then cleared with Clear all. A reload confirmed it: All time, no chips, scope All.
- <preview account>: nothing was saved. The Capture form was opened and left without saving.
