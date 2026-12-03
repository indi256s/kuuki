# qa4 · shared (Shared controls, Capture and Import leftovers)

Worktree: /home/indi256/kuuki/.claude/worktrees/overview-audit-fixes. Wave base 2a77e70d; nothing in this area had changed since the wave began when this run started.
Note: <scratch>/qa3/shared-report.md did not exist (lost in a reset); worked from the task text and the code.
Screenshots: <scratch>/qa4/shared/

## Status

| # | Task | State |
|---|------|-------|
| 1 | AsyncCombobox reveals the active option | done (unit tests) |
| 2 | Dead .flight-full-sheet bottom rule | done (measured on 8800 by deleting the rule from the CSSOM) |
| 3 | import.css question trigger / dead inner rule | done (gallery route with injected class and rules) |
| 4 | Dense segments shrink and wrap at 200% text | done (hot reload, Overview; leaderboard A/B on 8800) |
| 5 | Date tiles label in name | done (unit tests; Chrome names on 8800 with injected DOM) |

## Checks (final)

- `pnpm --filter @kuuki/next exec vitest run src/client/ui src/client/capture`: 32 files, 217 tests pass. Also src/app/side-stripes, floating-layers, tokens tests (they scan CSS): 130 pass.
- `tsc --noEmit`: clean. `oxfmt` on the 9 changed files: clean. `oxlint --deny-warnings src/client/ui src/client/capture`: clean. `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".
- flight-form.test.tsx prints "Could not parse CSS stylesheet" 42 times from jsdom; combobox, async-combobox and date-tiles tests print none, and nothing in this change adds a stylesheet to the DOM, so it predates this wave.
- Browser session qa4-shared closed.

## Files changed

- apps/next/src/client/ui/combobox.tsx (task 1)
- apps/next/src/client/ui/async-combobox.test.tsx (task 1)
- apps/next/src/client/ui/flight-controls.css (task 2)
- apps/next/src/app/(member)/import/import.css (task 3)
- apps/next/src/client/ui/ui.css (task 4)
- apps/next/src/client/capture/date-tiles.tsx (task 5; the Other tile's name now travels as an optional `name` on its tile entry)
- apps/next/src/client/capture/date-tiles.test.tsx (task 5, untracked file from an earlier wave)
- apps/next/src/client/capture/flight-form.test.tsx (task 5)

## Task 4 · Dense segments shrink and wrap (done)

Change (apps/next/src/client/ui/ui.css): the dense group is an `inline-grid` of `repeat(var(--n, 2), auto)` columns (`justify-content: start`, gap 0) instead of an `inline-flex` row of `flex: none` segments; dense segments drop `white-space: nowrap` / `overflow-wrap: normal` (so the shared `.ui-segment` `overflow-wrap: anywhere` applies), add `hyphens: auto`, and take `padding: 0.25rem 12px` (one line still equals the `calc(1lh + 0.5rem)` minimum, 26px at 100% text; a wrapped label keeps 4px, 8px at 200%, clear of the ring). Auto grid tracks start at their minimum and share free space equally, freezing each at its max-content, so a short label («Парк», «Компании», «Перелёты») stays whole and only the longest one wraps. The label stays centred (`text-align: center`, centred label grid), the selected ring sits inside the group, the thumb follows the taller segment (ResizeObserver on the root).

Measured with a CDP driver on http://localhost:3000/dev/overview (board fixture), every dense control (Рейтинг по / Rank by, Континенты, Вид ритма, Накопленный показатель, Вид самолётов; on the page at 1440, inside the chapter sheets at 390/320):

- 1440 RU, 1440 EN, 390 RU (all sheets, Rhythm on Годы with disclosures open): before and after files are byte-identical (`diff` empty): <scratch>/qa4/shared/t4-before-1440-390.txt vs t4-after-1440-390.txt. 390 EN before: t4-before-320-390.txt (all fit at 100%).
- 320 RU, 200% text (document.documentElement.style.fontSize = '200%'), group content box 284px:
  - Рейтинг по before: Компании 140.97 + Аэропорты 156.06, Аэропорты 10.03px past the group edge, scrollWidth 299 > clientWidth 288. After: 140.97 + 143.03, Аэропорты wraps to two lines (88px tall segments), right edge 3px inside, scrollWidth 288 = clientWidth 288, label inset 8/8 (centred).
  - Накопленный показатель before: 157.30 + 139.36, 9.66px past. After: Расстояние 144.64 (wraps) + Перелёты 139.36 (whole), 3px inside, scroll = client.
  - Вид самолётов before: 210.66 + 78.73, 2.39px past. After: Производители 205.27 (wraps) + Парк 78.73 (whole), 3px inside, scroll = client.
  - Континенты, Вид ритма: unchanged (they fit).
- 320 EN 200%: every control fits; before = after.

Files: t4-before-320-200.txt, t4-after-320-200.txt. Screenshots (320×700, 200% text): t4-rankings-ru-320-200-before.png / -after.png, t4-aircraft-ru-320-200-before.png / -after.png.
Note: headless Chrome on Linux has no hyphenation dictionary, so «Аэропорты» breaks as «Аэропорт / ы» there; where the platform hyphenates (Safari, Chrome on Android/macOS) `hyphens: auto` breaks at a syllable first. `text-wrap: balance` was tried and does not change a mid-word break, so it was not added.

Contract sentence to change (DESIGN.md, SegmentedControl row):
- Current: "`dense`: a 32px outlined control (1px `--control-border`, radius `--radius-sm`, 2px padding) with content-sized 26px options (12px inline padding, 13/18 500, 600 when selected) and a radius-8 `--surface-inset` thumb that keeps the first option's width and scales to the selected one by transform; coarse pointers get a 44px hit area per option."
- New: "`dense`: a 32px outlined control (1px `--control-border`, radius `--radius-sm`, 2px padding) with content-sized 26px options (12px inline padding, 13/18 500, 600 when selected) and a radius-8 `--surface-inset` thumb that keeps the first option's width and scales to the selected one by transform; when the group runs out of room (200% text at 320px) the longest option shrinks first and wraps its label inside the option, centred, hyphenated where the platform can, and the ring stays inside the group; coarse pointers get a 44px hit area per option."

## Task 1 · AsyncCombobox reveals the active option (done)

Change (apps/next/src/client/ui/combobox.tsx): AsyncCombobox's option `<li>` takes `ref={index === current ? revealOption : undefined}`, the same helper ChoiceOptions uses: `scrollIntoView({ block: 'nearest' })` keeps the option above the bottom edge, then it is lifted out from under the sticky `.flight-search-input` (keeping its 8px scroll margin) when the list scrolls in the sheet. While a query loads `current` is -1, so a stale option is never revealed.

Tests (apps/next/src/client/ui/async-combobox.test.tsx), modelled on the revealOption tests in combobox.test.tsx:
- "scrolls each option the arrow keys reach into view": two ArrowDowns call scrollIntoView on Karsiyaka then Karshi, last with `{ block: 'nearest' }`.
- "lifts the active option out from under the pinned search field in the sheet": mobile sheet, field pinned (sticky, bottom 70), option top 40 with 8px scroll margin, scrollTop 300 → 262 after ArrowDown.
Both fail with the ref removed (checked) and pass with it.
Browser: AsyncCombobox is only used by the ground place picker, which is not on the hot-reload server; verified by unit test.

## Task 2 · Dead .flight-full-sheet bottom rule (code done, see measurement below)

Change (apps/next/src/client/ui/flight-controls.css): deleted `.flight-full-sheet.ui-sheet[data-side='bottom'] { height; max-height: calc(100dvh - var(--sheet-kb)); border-radius: 0 }`. Specificity 0,3,0 against the bottom sheet module's `.sheet:global(.ui-sheet.ui-bottom-sheet[data-side='bottom'])` 0,4,0, which sets height, max-height and the top radius, so it never applied; side sheets carry `data-side='right'`.

## Task 3 · Import question trigger (done)

Change (apps/next/src/app/(member)/import/import.css):
- deleted `.import-question .ui-disclosure-inner { padding: 3px; margin: -3px }` (open: loses to the shared `.ui-disclosure-panel[data-open='true'] > .ui-disclosure-inner`, 0,3,0; closed: an invisible 6px box with -3px margins inside a 0px row);
- `padding-inline: 0` moved into `.import-question .ui-disclosure[data-layout='inline'] > .ui-disclosure-trigger` (0,4,0, beats the shared inline trigger 0,3,0 by specificity) together with `margin-inline-start: 0` and `max-inline-size: 100%`, which undo the shared inline trigger's -4px pull; colour and size stay on `.import-question .ui-disclosure-trigger` exactly as at f9c7bd31, so its hover behaviour is unchanged.

Verified in the browser on the gallery route (http://localhost:3000/dev/gallery, the shared Disclosure "More details"), import.css is not loaded there, so its parent got the `import-question` class and the import rules were injected as a style tag in three variants; f9c7bd31 = old import rules with the shared inline trigger rule deleted from the CSSOM (the ui.css of f9c7bd31 had no such rule). Results identical at 1440 and 390:

| variant | trigger left vs content | padding (T R B L) | margin-left | max-inline-size | width | text left | closed inner box |
|---|---|---|---|---|---|---|---|
| before (current) | -4 | 8 0 8 4 | -4px | calc(100% + 4px) | 115.73 | 0 | 6px, margin -3 |
| after | 0 | 8 0 8 0 | 0 | 100% | 111.73 | 0 | 0 |
| f9c7bd31 | 0 | 8 0 8 0 | 0 | 100% | 111.73 | 0 | 6px, margin -3 |

Open inner panel is the same in every variant (shared 4/8 padding, height 232 in a 224 row). Colour rgb(174, 78, 59) (--accent-text), 15px in all. File: <scratch>/qa4/shared/t3-gallery.txt; screenshots t3-gallery-{1440,390}-{before,after,f9c7bd31}.png.

## Task 5 · Date tiles, label in name (done)

Change (apps/next/src/client/capture/date-tiles.tsx): the Other tile without a date reads "Other" / "date" (RU «Другая» / «дата»; was "calendar" / «календарь») and has no aria-label, so its name is its visible text, "Other date" / «Другая дата». With a date it still shows "4 Mar" / "Tue 2025" and is named `aria-label` = the full date in reading order, "Tue 4 Mar 2025" / «вт 4 мар 2025»; the hidden description span and its aria-describedby are gone (the error description is unchanged: every tile points at the error while the calendar is closed). Today and Yesterday keep their label-text names. The inline Calendar keeps its "Other date" / «Другая дата» field label.

Tests: date-tiles.test.tsx (visible-text name and no aria-label before a date, full-date name and no description after, RU both states, Today/Yesterday names untouched); flight-form.test.tsx "shows a date chosen under Other on the Other tile" now finds «Другая дата» unchecked, then «вт 4 мар 2025» checked with no description. 39/39 pass.

Browser (compiled preview http://127.0.0.1:8800/add at 390×844, signed in as the synthetic account, old build): Chrome's accessibility tree names the old tiles "Today Thu 3 Dec", "Yesterday Wed 2 Dec", "Other calendar" (label text, spans joined by the space). With the new DOM injected (date line "date", no aria-label) Chrome names it "Other date"; with the picked-state DOM injected (aria-label "Tue 4 Mar 2025") it names it "Tue 4 Mar 2025". Tiles stay 114×56. Screenshots: t5-tiles-en-390-before.png, t5-tiles-en-390-after-empty.png, t5-tiles-en-390-after-picked.png.

Contract sentence to change (DESIGN.md, Manual flight entry):
- Current: "Departure date is a `fieldset` of three native radios styled as tiles on an inset track (Today, Yesterday, Other, each with its local date via `Intl`, mono 12): no default, `required`, native arrow keys."
- New: "Departure date is a `fieldset` of three native radios styled as tiles on an inset track (Today and Yesterday with their local date via `Intl`, mono 12; Other reads Other / date, «Другая» / «дата»): no default, `required`, native arrow keys. Each tile is named by its visible text; Other with a picked date is named by the full date in reading order (Tue 4 Mar 2025, «вт 4 мар 2025»), with no separate description."
- Current: "Other opens the Calendar inline and then shows the chosen date." (unchanged)

Request (apps/next/tests/helpers.ts, not my area): `fillManualFlight` checks `getByRole('radio', { name: 'Other calendar', exact: true })`, a name the live code had already dropped ("Other date" via aria-label before this wave); with this change the radio's name is "Other date". Line 40 should be `page.getByRole('radio', { name: 'Other date', exact: true }).check()`, and line 41 should target the field by role, `page.getByRole('textbox', { name: 'Other date', exact: true }).fill(...)`, because `getByLabel('Other date')` matches both the radio and the calendar field (it already did with the old aria-label).

### Task 2 measurement (done)

Compiled preview http://127.0.0.1:8800/add at 390×844 (old build, rule still shipped), From row tapped to open the route search sheet (`flight-search-sheet flight-full-sheet route-picker`) over the Add a flight sheet (`flight-full-sheet`). Measured both sheets, then deleted the rule from the page's CSSOM (1 rule found and removed) and measured again:

| sheet | before | after |
|---|---|---|
| Add a flight | top 67.53, 390×936.47, height 936.469px, max-height none, radius 20/20/0, --sheet-max 0.92 | identical |
| From airport search | top 67.53, 390×936.47, height 936.469px, max-height none, radius 20/20/0, --sheet-max 0.92, body 678.47 | identical |

So the search sheets open at the 0.92 detent with rounded top corners both with and without the rule. File: t2-search-sheet.txt; screenshots t2-search-sheet-390-before.png / -after.png.


## Review (qa4 reviewer)

Started. Browser session: qa4-shared-review. Screenshots: <scratch>/qa4/shared/review-*.png

- Code read: all 8 changed files.
- Finding R1: src/client/import/import-client-reload.test.tsx:437 fails ("Found multiple elements with the text of: Other date": radio by its visible text and the calendar textbox). It already failed at the wave base (the radio then had aria-label "Other date"); it passed at f9c7bd31. Not my area: request below.

### Review rerun (after a reset; review screenshots and builder screenshots/measure files were lost, only scripts survive)

- T1 code: right cause (AsyncCombobox `<li>` had no reveal), smallest change (one ref, same helper as ChoiceOptions; `current` is -1 while loading so no stale reveal). Tests: both new tests fail with the ref removed (checked: 2 failed / 6 passed), pass with it. OK.
- Browser: agent-browser session qa4-shared-rv, driven over its CDP URL by <scratch>/qa4/shared/rv2/drive.mjs (plans p1-p6.json, outputs p1-p6.txt beside it).
- T2: only bottom sheets carry data-side='bottom' (bottom-sheet.tsx) and they always carry the module's 0,4,0 rule, so the deleted 0,3,0 rule could never apply. Hot reload /dev/gallery MultiSelect sheet (`ui-multi-sheet flight-full-sheet`) at 390 light and 320 dark, measured now and with the deleted rule re-injected: identical (height 936.469px at 390, max-height none, radius 20/20/0, --sheet-max 0.92). Screenshot rv2-t2-sheet-390.png. OK.
- T4: A/B (old dense CSS injected vs now) on /dev/overview: 1440 RU light and EN dark (5 controls on the page), 390 RU light and EN dark (Rankings, Continents, Rhythm, Aircraft sheets, disclosures open), 320 RU 100%: identical everywhere. 200% text: 320 RU Рейтинг по / Вид самолётов / Накопленный показатель (Rhythm sheet on Годы, Distance disclosure open) now fit (scroll = client, 3px inside the border, thumb follows 88px segments; before 10.03 / 2.39 / 9.66px past); 320 EN 200%, 390 RU dark 200% (all sheets): fit before and after, identical. Ring whole, labels centred (8/8 insets). Screenshots rv2-rankings-ru-320-200.png, rv2-aircraft-ru-320-200.png, rv2-cumulative-ru-320-200.png. Observation: without a hyphenation dictionary (this headless Chrome) the squeezed label breaks one letter from its end («Аэропорт/ы», «Производител/и», «Расстояни/е»); platforms with Russian hyphenation break at a syllable. All dense uses sit in flex-wrap rows (chart header, leaderboard head, passport atlas heading), so the now-small min-content only matters when the group alone overflows its row. Accepted per the ruling.
- T3: Import question uses the default inline Disclosure (question-deck "show more"). Hot reload /dev/gallery "More details" Disclosure with its parent given `import-question` and the import rules injected, 1440 light and 390 dark: now = trigger at content edge, padding 8 0 8 0, margin 0, max-inline-size 100%, 111.73 wide, accent-text colour, 15px; wave base = -4px pull, padding-left 4, calc(100% + 4px), 115.73 wide; f9c7bd31 (old rules, both copies of the shared inline rule deleted from the CSSOM) = identical to now except the dead closed inner box (6px with -3px margins, invisible). New selector 0,4,0 beats the shared 0,3,0 by specificity. OK.
- T5 code: tile entry carries an optional `name`; Other without a date has no aria-label and reads Other / date («Другая» / «дата»); with a date its aria-label is the full date in reading order and the hidden description span is gone; Today/Yesterday untouched. Matches the ruling. Tests check name, no aria-label, no description, visible text, both locales; they fail on the wave-base code (aria-label "Other date", "calendar"). Browser: compiled preview 8800 (old build, signed in as the synthetic account), new DOM injected: Chrome names the tiles «Сегодня чт 3 дек», «Вчера ср 2 дек», «Другая дата»; with the picked state injected the Other radio is named «вт 4 мар 2025» while its label reads «4 мар вт 2025». At 320 100% RU the three tiles are 90.67px and fit («Другая» 51.2, «дата» 25.1). Screenshots rv2-t5-ru-320-empty.png, rv2-t5-ru-390-picked.png (desktop dialog).
- Found (pre-existing, not from this wave, capture.css unchanged since f9c7bd31): at 320 with 200% text the date tiles overflow and overlap each other («Сегодня» 118.9px and «чт 3 дек» 107.2px in 90.67px tiles; titles run into the next tile). Screenshot rv2-t5-ru-320-200-empty.png. Not fixed: it needs a layout ruling (stack the tiles when they run out of room, for example `.date-tiles-track { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 5.5rem), 1fr)) }`, which keeps three equal tiles at 100% down to a 272px track and stacks them at 200% on phones) and a DESIGN.md sentence.
- Browser session qa4-shared-rv closed.

### Review verdict

- The five tasks hold: right cause, smallest change, standards met (no comments, EN+RU together, specificity not order, no pasted no-break space), tests fail without the fix. No edit made by the reviewer (combobox.tsx was probed without the ref and restored byte-identical; `git diff` shows only the builder's line).
- Checks (rerun): vitest src/client/ui src/client/capture 32 files / 217 pass; src/app floating-layers, side-stripes, tokens 130 pass; tsc clean; oxfmt --check on the 8 changed files clean; oxlint --deny-warnings src/client/ui src/client/capture clean; comments check "100 left in 17 files, none above baseline".
- Remaining, outside the wave's tasks:
  1. Request (src/client/import, not this area): src/client/import/import-client-reload.test.tsx:437 still fails ("Found multiple elements with the text of: Other date", confirmed 1 failed / 21 passed). It failed at the wave base too; with the radio now named by its visible "Other date" it can never pass with getByLabelText. Change to `fireEvent.change(screen.getByRole('textbox', { name: 'Other date' }), { target: { value: '03/01/2026' } })`.
  2. Request (apps/next/tests/helpers.ts:40-41): as the builder wrote, `getByRole('radio', { name: 'Other date', exact: true })` and `getByRole('textbox', { name: 'Other date', exact: true }).fill(...)`.
  3. Pre-existing (capture.css, this area, needs a ruling): date tiles overlap at 320 with 200% text (see above).
  4. Seen in passing (overview sheet header, another area): at 320 with 200% text the Aircraft sheet title is clipped to «Самолёті» by the header actions (rv2-aircraft-ru-320-200.png).
  5. DESIGN.md sentences for T4 and T5 as the builder proposed (not editable here).
