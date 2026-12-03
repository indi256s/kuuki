# qa4 · docs: contract documents after the browser waves

Worktree: /home/indi256/kuuki/.claude/worktrees/overview-audit-fixes. Edited only DESIGN.md, docs/skills/glados-copy/PHRASES.md, docs/adr/0011-app-shell-and-ui-code-decisions.md and docs/adr/0013-overview-journal-and-maps-client-decisions.md. GLOSSARY.md needed no change. No code, git, build or browser work.

## Sources

- qa/ (first pass), qa2/ and qa4/ reports read in full, Review sections included.
- qa3/ was lost in a reset. Its three reports (with Review sections) were rebuilt from the session transcripts by replaying the Write/Edit calls of workflow wf_6b377545-fbd (9 of 15 events applied; the rest were Bash appends or edits to lost text). Copies: <scratch>/docs-tools/qa3/{shared,cards,chapters}-report.md. The rebuilt reviews carry the corrections the task named (21rem wording, the Only-slot last sentence, the Aircraft hit band sentence).
- Every sentence was checked against the current code before it was written.

## DESIGN.md

- SegmentedControl row: dense control is content-sized (options at least one line plus 8px; 26px options and a 32px control at the default text size, growing with the text); at 200% text on a phone the longest option narrows and wraps first, centred and hyphenated, ring inside; chart caption row wraps, the control drops below only when the caption does not fit on one line and less than 8.5rem (12rem in a content-sized desktop card) is left; a chart caption never ends in an ellipsis. (qa3 shared, qa4 shared, qa2 cards with its review correction; ui.css, chapter-card.css)
- Disclosure row: inline trigger hangs its 4px start padding outside the column; the opened content keeps 8px at the start and 4px elsewhere. (qa3 shared review wording; ui.css)
- Manual flight entry: date tiles. Today and Yesterday with their date; Other reads Other / date, «Другая» / «дата»; every tile named by its visible text; a picked Other named by the full date ("Tue 4 Mar 2025", «вт 4 мар 2025»), no description. (qa4 shared; date-tiles.tsx)
- Combobox: arrows keep the active row in view, `--space-2` clear of the pinned field and the bottom edge; mobile search Sheet opens at its tallest detent, its pinned field covering the sheet's top padding. (qa3 shared; qa4 deleted the dead full-height rule; combobox.tsx `revealOption`, flight-controls.css, `initialDetent={1}`)
- Interaction rules: dense controls are 32px at the default text size and grow with the text. (qa3 shared)
- Bottom sheet: scroll padding keeps focus 16px above the bottom edge (plus the safe area without a footer); search sheets set that room to 0 because options carry an 8px scroll margin. (qa2 shell, qa3 shared; bottom-sheet.module.css)
- Cookie layout: half-tile value 22/28 while the tile list is 21rem or less (phones up to 368px with the gutter, 360px among them); a tile value breaks inside a word only when the word cannot fit on its own line. (qa3 cards review wording; page.css, mobile.css)
- Bento: phone tiles in that range get a 15px title and no chevron; full Rankings, Routes, Rhythm and Aircraft tiles stack; tile lines keep " · " (and the Russian Continents dash) with the part before it. Charts shrink to fit a narrower band and scroll only below their minimum. (qa2 cards request 4 with the 21rem wording corrected; qa3 chapters)
- Chapter card band table: sheet hero for a picked word is 132px with a shared unit/mark line; mark row kept for the rest of the reading; value steps down to fit its longest word, never below the next step (40 → 28, text 28 → 22, desktop 48 → 40, wide 56 → 48), numbers have no floor; unit drops to its own line, never an ellipsis. Chart stage: wrapping caption grows the header; sheet rows fill the plot (24 to 36px, five rows 30px); label column 160px growing with text size up to 45%; columns fill, shrink and scroll only below a 4px bar, a 36px year band or Routes' label-collision width. (qa4 hero sentences 1 and 2 with the review correction; qa2/qa3 chapters; stage-rows.tsx, stage-columns.tsx, routes/section.tsx, crossings/bars.tsx)
- Aircraft paragraph: sheet rows fill the plot and scroll only when 24px rows cannot fit; coarse-pointer row targets stay inside the chart, only an axis strip extends the last row. (qa3 chapters sentence 3, rewritten for qa4's clamp)
- Content-sized desktop analyses: headline wraps between words and steps down before a word may break. (qa4 hero 4)
- "Only …" slot: measured slot, 152px cap (200px wide), yields to 112px, ellipsis inside the mark, moves below a value that cannot fit, unit-below case, first-line slot and first-word yield in the content layout, sheet mark beside the unit, 4px/6px unit gap. (qa2 cards 1, qa3 cards 2 with its review, qa4 hero 3)
- Rankings row: Whole journal caption style and spacing, rank 1 at the top, each analysis named only by its disclosure; dot-scale caption numbers stay with their nouns. (qa3 chapters 6 with review spacing, 7)
- Rhythm row: one-month gap names the month; Distance over time caption row with the dense switch, unit named for distance only; Year by month 40px gutter; Daily activity opens on the selection's latest year, one heading, chart captions. (qa2 chapters, qa3 chapters 5, qa4 chapters task 5)
- Filter panel: a facet opens scrolled to its top; Clear range that removes its own picker lands on All time. (qa1 shell owner ruling and re-check)
- Zero card: focus moves to Filter when an action leaves a result, stays on the button while still empty. (qa1 page-cards)
- Chart contract: an open tooltip follows its mark on scroll; an unpinned one closes once the mark leaves the viewport. Country list note: muted 13/20, at most 60ch. (qa1 chapters, qa2 shell)
- Page ending: the "since DATE" / «с DATE» clause never breaks inside itself. (qa1 page-cards request)

## PHRASES.md

- Rhythm: **One-month gap** (`rhythm:gap-month`) after Long gap, with the three corpus variants exactly as `corpus.ts` has them (second RU line «Затишье пришлось на {month} — чемодан распаковать не успели.», per the qa2 review). Verified against corpus.ts: all six strings match.

## ADRs

- 0011: new entry, overrides of shared controls name the `ui-*` class they override (`.ov-filter-reset.ui-button`, `.ov-filter-popover.ui-popover`, `.globe-fullscreen.ui-button`) so they win by specificity; the dev server loads ui.css after component stylesheets, the build before them. Also: `.ui-segmented[data-dense='true']` grid decision; `.ui-disclosure-panel` entry corrected (8px start bleed) and a new inline trigger entry; `.footer` entry gains `--sheet-scroll-room`; `DateTiles` label-in-name; new `revealOption` entry.
- 0013: `ChapterCard` fixed-box claim qualified for the sheet's picked word; new `useHeroFit` entry; stage entry gains column shrink, coarse row bands and the text-scaled label column; `SectionTile` gains the tile-list container query; `pickLine` capitalisation; `rhythm:gap` / `rhythm:gap-month` conditions; filter popover height cap.

## Not written as proposed

- qa3 cards Only-slot "Beside a text headline that ends in an ellipsis even then, the mark keeps its own width": `useHeroFit` no longer has that exception (an overflowing value moves the mark below; a sheet pick of a word uses the split hero). Dropped.
- qa3 cards "in the sheet that pick adds a 28px line and 4px to the 100px hero": the sheet's picked word is now a fixed 132px split hero; the general unit-drop sentence covers numbers.
- qa3 chapters Aircraft sentence (and its review correction, first and last rows extend by (44 − row height)/2 beyond the rows): qa4 removed the band above the first row and clamps the last row's to the chart, so only an axis strip extends it. Wrote that.
- qa3 chapters sentence 1/2 "columns keep their natural width": stage columns fill a wider band (`max(available, …)`), only year bands stop at a cap. Wrote what the code does.
- qa3 chapters sentence 5 "Cumulative flights · flights": qa4 dropped the repeated unit; wrote "caption naming the unit for distance only".
- qa3 shared date tile sentence (aria-label "Other date" plus a description): superseded by qa4's visible-text names.
- qa3 shared dense sentence ("26px … both growing") and qa4's ("32px … 26px options") merged; the control has no fixed height now.
- qa2 shell picker sentence (16px bottom scroll padding on every sheet): superseded by qa3's option scroll margin and `--sheet-scroll-room: 0px` in search sheets.
- qa2 cards 21rem wording ("a phone below 360px with the page gutter"): corrected per the qa3 review to phones up to 368px, 360px included.
- qa2 cards "the Continents dash": the dash binding exists only in the Russian line; wrote "the Russian Continents dash".

## Open, not a docs change

- DESIGN Pick model says Escape inside a picked card returns to the headline; in the phone sheet Escape closes the sheet (mobile/section-sheet.tsx has no `onEscapeKeyDown`). Left the contract as is; the code fix is still a request (qa4 hero).
- No sentence added for the qa4 chapters count binding or the Records/Crossings disclosure spacing: DESIGN never described them (qa4 chapters agrees).

## Checks

- `pnpm exec oxfmt --check DESIGN.md GLOSSARY.md docs/skills/glados-copy/PHRASES.md docs/adr`: clean, after `pnpm exec oxfmt DESIGN.md` re-padded the edited tables (only table padding changed).
- The repo has no docs or link script in package.json. Ran a local relative-link check over the edited files: every link I added resolves; two missing targets predate this pass (ADR 0011 `passport-manage.tsx`, DESIGN `0004-public-record-sharing-boundary.md`).
- Phrase check (corpus vs PHRASES.md, the earlier passes' check_phr.js): the three new pairs match corpus.ts.
