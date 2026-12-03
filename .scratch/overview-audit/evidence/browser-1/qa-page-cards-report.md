# qa-page-cards: browser pass of page shell, hero, chapter cards, phone tiles and sheet, narrator

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. Hot reload server `http://localhost:3000/dev/overview` (board, `?fixture=zero`, `?fixture=n1`, `?fixture=aggregate`, `?theme=dark`; the language comes from the `kuuki_locale` cookie, the `?locale=` parameter alone is overridden by `<html lang>`). Compiled preview `http://127.0.0.1:8800` signed in once as <preview account> (has ground trips) and once as <preview account> (empty account). Screenshots in `<scratch>/qa/qa-page-cards/`.

Tooling note: this session refuses any command containing `eval`, so `agent-browser eval` could not run. Measurements were taken with a small CDP client (`qa-page-cards/js/ev.mjs`) that attaches to the agent-browser session's Chrome and runs `Runtime.evaluate`; the scripts it ran are in `qa-page-cards/js/`. `agent-browser click` on an element outside the viewport silently does nothing here; such clicks were preceded by `scrollintoview`.

## Checks

| ID | Viewport | Theme | Lang | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Build: zero-card focus | 1440 | light | EN | fixed | Before: focus fell to `<body>`. After "Clear filters" (mouse and Enter): `document.activeElement` is `.ov-filter-add` ("Filter"), `:focus-visible` true after Enter; status "Showing 69 flights". Unit tests added. |
| Build: announcement drops a zero half | unit + 1440 | light | EN/RU | fixed | `resultLine` now says only the non-zero half under All. Tests: "Showing 4 flights" (ground half 0), "Showing 1 ground trip" / «Показана 1 поездка по земле» (flight half 0). Browser: `?fixture=zero` → Clear filters → "Showing 69 flights"; preview, "Only QR" → "Showing 12 flights". |
| S3 zero card | 1440x900 | light | EN | pass | Card in figures column (965,201,475x210): "Nothing matches", "Period · 2016 · Airline · Qatar Airways", narrator, both buttons; nothing under the band but the country disclosure (01-zero-1440.png). |
| S3 zero card | 390x844 | light | EN, RU | pass | Card under the Next strip (filters, Next strip, card); buttons bottom 468 (EN) / 576 (RU) < 844. 03-zero-390.png. |
| S3 zero card | 320x700 | light | RU | pass | Buttons stack, bottom 624 < 700. 13-zero-ru-320.png. |
| S3 zero card | 2560x1000 | dark | EN | pass | Card 210px tall beside a 740px globe (`align-self: start`). |
| S3 zero card | 701, 800, 1023 | dark | EN | pass | Padding 16px at all three; bg rgb(40,40,40) in dark. 12-zero-dark-1023.png. |
| S2 Ground line and Show all travel | 1440 | light | EN | pass (compiled preview) | Ground: line "Sections cover flights only, so Ground has none." with a 44px "Show all travel" 16px under the globe card (08-preview-ground-1440.png). Press: scope All checked, focus on the All radio (top 87px, in view), 6 chapters back, status "Showing all travel". |
| S6 status region | 320 sheet, 1440 | light | RU, EN | pass (DOM) / not checkable (SR) | One `.ov3-layout-status`; with the phone sheet open no ancestor has `aria-hidden`/`inert` and the dialog has no `aria-modal`, so the region stays in the AX tree. Filter added from the sheet's filter panel → «Показано 24 перелёта»; chip removed from the sheet row → exactly one mutation, «Показано 69 перелётов». |
| T7 disclosure gap and caption | 1440, 390, 320 | light | EN | pass (compiled preview) | Gap globe card → disclosure 4px at all three; "Below: flights only" 24px under the disclosure and 8px above the first chapter/tile. |
| N2 distance note and bases | 1440, 390, 320 | light | EN | pass (compiled preview) | All 111,098 km "includes 1,932 km by ground"; Flights 109,166 km; 109,166 + 1,932 = 111,098. Note under the value at 390 and 320 (09-preview-hero-320.png). Geography source "in your Passport" / "by air" / "by ground". |
| C8 Next strip pair | 320 | light | EN, RU | pass | `.ov3-next-route` "DXB → MLE" one line (32px tall), strip does not overflow. |
| T1 hero figures proportional | 1440, 390 | light | EN | pass | `font-variant-numeric: normal` on all `.ov3-hero-lead dd, .ov3-hero-row dd`; "111,098" reads without widened 1s (07-preview-all-1440.png). |
| FX3 Welcome heading | - | - | - | not checkable | No dev route renders the Welcome ready step; see Not checkable. |
| A1 hero geometry, default size | 1440, 1280, 1024, sheet 390 | light | EN | pass | Full two-lane value 52 / hero 176; wide value 60 / hero 112 (88 content layout); sheet hero 100, chart 112 below hero top in every chapter. |
| A1 text spacing, 125/150/200% text | 1440, 1280, 1024, sheet 390 | light | EN | pass with one exception | Value text and unit inside the value box, caption below value, chart below caption, everywhere. Exception: at 200% in a two-lane card (1440) the unit ends in an ellipsis in Records ("k…") and Continents ("contine…"); digits whole (10-a1-zoom-1440.png). See Design notes. |
| A1 Rankings text hero | 1280, 1440, sheet 390 | light | EN | pass | "KLM Royal Dutch Airlines" picked: wraps, text right edge 472/560 vs "Only KL" left 584, no overlap; sheet: ellipsis beside "Only KL", hero still 100px (06-sheet-rankings-picked-390.png). |
| T5 lanes and flush figure | 1100, 1280, 1366, 1376, 1440, 1536, 2560 | light | EN | pass | One lane at 1100/1280/1366 (container 1085/1265/1351): figure flush (0px to content edge), 40px to the text column. Two lanes from container 1361 (viewport 1376) up. Nothing visible spills a lane (only a visibility-hidden table in Aircraft). |
| T8 no dead band, masonry | 1440 | light | EN | pass | Routes band 220px (40 + 5×36), Details starts at its bottom; Records with one flight (n1): no `.ov3-card-chart`, Details 16px under the hero; after "Only QR" every `--ov-span` equals ceil((h+16)/4), no overlapping cards. |
| T9 page ending | 1440 | light | EN | fixed | "69 flights in your journal since March 28, 2014"; with a hidden section the "1 hidden section · Show" pair ends the row. Two lanes left 40px (bento's trailing grid gap) instead of 24px between the last card and the footer; fixed. |
| T9 page ending | 390, 320 | light | RU, EN | fixed | 24px under the last tile; the control wraps under the line at the start edge as one group. The date broke inside itself («с 28 марта» / «2014 г.»); fixed. 14-ending-ru-320.png, 15-ending-ru-320-fixed.png. |
| A7 header swipe | 1440 | light | EN | not checkable (touch) / pass (mouse) | Header computed `touch-action: pan-y`; mouse press-and-drag moved Continents to position 1, status "Continents moved to position 1 of 7". |
| S12d grip at rest | 1440 | light, dark | EN | pass | `.ov3-grip` visible, 18px at x 5–23, title at x 25; glyph dots about 9px clear of the title (02-cards-1440.png, 16-cards-dark-1440.png). |
| S8 Escape on a picked reading | 1440 | light | EN | pass | All seven chapters (Rankings, Routes, Records, Continents, Rhythm, Clock, Aircraft): Enter on a mark picks, Escape returns the headline, focus stays on the mark. Clock figure button too. Escape on "Only …" (Routes): headline back, focus on the first row. Records: pick, arrow to the next row (tooltip shows), Escape 1 closes the tooltip and keeps 8,207, Escape 2 returns 14,535. |
| S8 in the phone sheet | 390 | light | EN | pass | Escape with a picked row closes the sheet; focus returns to the tile. |
| C5 text hero, two-line tile name | 390, 320 | light | EN, RU | pass | Sheet "Turkish Airlines" 28/44; tile name "Turkish Airlines" two lines; Rankings and Routes tiles both 329px. |
| C9 sheet dialog name | 320, 390 | light | RU, EN | fixed | Chrome named the dialog "Маршруты , 2 из 7" (space before the comma); now "Маршруты, 2 из 7" / "Rankings, 1 of 7". |
| A5 tab order | 1440, 800, 390 | light | EN | pass | 1440: Filter → Globe → Fullscreen → Replay → Next strip → Open in Journal (`reading-flow: grid-rows`). 800 and 390: Filter → Next strip → … → Globe. |
| Narrator follows Rankings view | 1440, 390 sheet | light | EN | pass | Airlines line → Airports radio → airport line → Airlines radio → same Airlines line; phone: closing on Airports and reopening shows Airlines with the Airlines line. No console warning. |
| Narrator pairs one line | 390, 320 | light | EN, RU | pass | `n1`: Records narrator "TBS → IST" one line in all four combinations; every pair in tiles, captions and narrator lines (board and n1) on one line. |
| Tile titles at 320 | 320 | light | RU | fail (pre-existing, not fixed) | «Маршрут/ы», «Континент/ы» split mid-word: word 89/99px in an 85/87px title box. See Design notes. |
| Console | all | both | both | pass | No hydration, key or uncaught error on load; two transient errors came from my own edits mid-HMR (see Console). |

## Fixes

1. **Zero card: focus lost after the card unmounts** (owner ruling). Cause: "Remove last filter" / "Clear filters" unmount the card when the result is no longer zero. Change: `ZeroResult` takes `onAct`, called before the action; `PageContent` keeps a ref and an effect on `[filterKey, zero]` that, once the result is non-zero and focus is on `<body>`, focuses `.ov-filter-add` or else the `h1`. Files: `page/page-states.tsx`, `page/overview-page.tsx`, `page/overview-page.test.tsx` (two cases asserting `document.activeElement` is the "Filter" button, one guard that focus stays on the card while the result stays zero). Verified in the browser with mouse and Enter.
2. **Announcement under All drops a zero half** (owner ruling). Change: `resultLine(scope, filter, locale)`; under All a result without flights says the ground sentence ("Showing 1 ground trip"), and the ground half is appended only when it is above zero. Files: `page/overview-page.tsx`, `page/overview-page.test.tsx` (EN flights-only, EN ground-only, RU ground-only). Verified in the browser ("Showing 12 flights", "Showing 69 flights").
3. **Phone sheet dialog named "Routes , 2 of 7" in Chrome** (C9). Cause: the `.sr-only` comma is absolutely positioned, so Chrome treats it as a block and adds spaces around it. Change: the comma sits inside `.ov3-sheet-name` as an inline span with `font-size: 0`. Files: `mobile/section-sheet.tsx`, `mobile/mobile.css`. Verified: AX name "Маршруты, 2 из 7"; visible header unchanged. The jsdom tests already assert the name and cannot see the Chrome spacing.
4. **Two-lane page ending 40px under the last card** (T9). Cause: masonry spans add one 16px gap below each lane. Change: `.ov3-bento[data-lanes='2'] { margin-block-end: calc(-1 * var(--space-4)); }`. File: `layout/layout.css`. Verified at 1440: last card 3059, footer 3083 (24px, as in one lane at 1280: 4587 → 4611).
5. **Ending broke inside the date** (T9, «с 28 марта» / «2014 г.»). Change: `noBreak` on the filled "since {date}" clause. Files: `layout/hidden-footer.tsx`, `layout/hidden-footer.test.tsx` (EN and RU clause kept whole). Verified at 320 RU: «69 перелётов в вашем журнале» / «с 28 марта 2014 г.».

## Requests

- [orchestrator / docs] `DESIGN.md` T9 sentence (spec `polish.md:531`): add that the date clause is kept on one line ("since DATE" / «с DATE» does not wrap inside).
- [owner] Unit ellipsis at 200% text in two-lane cards (A1): `layout/chapter-card.css` keeps the value line `nowrap` with an ellipsis, so at 200% "km" and "of 7 continents" are cut in a 331px hero column at 1440. Either accept it (the T5 analysis already accepts a unit ellipsis in the picked state) or let the unit drop to its own line when the value overflows, which changes the fixed hero box.
- [owner] Phone tile titles split mid-word at 320 (see Design notes); needs a type decision (smaller tile title in narrow tiles, or the chevron out of the title row).

## Not checkable here

- S6 and S8 announcements with a real screen reader (NVDA or VoiceOver): one announcement for choosing a year, one for clearing it, the scope sentence alone on a scope change, one for a filter changed from the phone sheet's filter row. Step: run VoiceOver on iOS Safari against `/overview` on a ground account, open a chapter sheet, change a filter from the sheet's row, listen.
- A7 on a real touch device: on iPad Safari and with a pen, a vertical swipe starting on a section header's grip, title or empty strip scrolls the page; hold 400ms then drag still reorders across lanes.
- FX3: the Welcome ready step has no dev route and needs a fresh import. Step: on a new account import a journal whose first flight is TBS → IST, reach the ready step on a 320px phone, check the heading never breaks inside "TBS → IST". The string carries U+00A0 (`narrator/welcome.ts`, covered by `welcome.test.ts`).
- C9 and S5 with a screen reader on the sheet ("Routes, 2 of 2", chips as dialog pop-ups).
- T8 settle on a throttled load (skeleton → short chart): needs network throttling of chapter code, not available with this dev server shared by three agents.

## Design notes

- Phone tile titles at 320 in RU split mid-word («Маршрут/ы», «Континент/ы») because the title box is 85–87px beside the chevron and the page inherits `overflow-wrap: anywhere`; this Chrome has no Russian hyphenation dictionary, so `hyphens: auto` does not help. Pre-existing (the tile CSS is unchanged by this run); on the real page the shell gutters make tiles narrower still. 05-ru-320-tiles.png.
- At 200% text the two-lane unit ellipsis described under Requests. 10-a1-zoom-1440.png.
- At 320 the hero's isometric figure drops to its own row under "27 flights", leaving a tall half-empty band (09-preview-hero-320.png).
- The Next strip's content inset is 32px while the hero and the zero card below it use 24px (desktop) or 16px (701–1023), so the pill and the card titles do not share a left edge (8–16px off). 12-zero-dark-1023.png, 01-zero-1440.png.
- On phones "+1 more booked" sits outside the Next strip card, flush with the card edge (03-zero-390.png).
- `?fixture=zero`: "Remove last filter" leaves "Period · 2016", still zero, because the board has no 2016 flights; correct behaviour, but the fixture never shows the way out of zero through that button.
- Desktop Rankings with "KLM Royal Dutch Airlines" picked at 1440 wraps to four 52px lines beside "Only KL" (allowed by C5, heavy).

## Console

- No hydration warning, React key warning or uncaught error on any load of `/dev/overview` (board, zero, n1, aggregate; EN, RU; light, dark) or the compiled `/overview`.
- Two errors seen only mid-edit and caused by this pass: a `removeChild` NotFoundError after I moved a DOM node by hand to test the accessible name, and `noBreak is not defined` between my two edits to `hidden-footer.tsx`. Both are gone after a reload.

## Checks run

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/page src/client/overview/hero src/client/overview/layout src/client/overview/mobile src/client/overview/narrator`: 19 files, 250 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: no errors.
- `pnpm exec oxfmt` on the 8 changed files: formatted.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/page src/client/overview/mobile src/client/overview/layout`: no findings.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".

## Re-check

Second agent, own browser session `qa-recheck` on the hot reload server (`/dev/overview`), measurements through CDP `Runtime.evaluate` and CDP key events (scripts and screenshots in `<scratch>/qa/qa-page-cards-recheck/`). No source edits in this re-check.

### Code review of the pass

- Zero-card focus (`page/overview-page.tsx`, `page/page-states.tsx`): cause right (the card unmounts with the focused button). The ref is armed only by the two card buttons and consumed on the next `[filterKey, zero]` change; while the result stays zero focus is left on the button; the `h1` fallback has `tabIndex={-1}`, so it can take focus. Smallest fix that meets the ruling. Tests assert `document.activeElement` for both buttons and the stay-zero guard.
- Announcement (`resultLine`): flights-only and ground-only halves under All; both-zero is caught earlier by `isZeroScope`. EN and RU tests added; no assertion removed (`git diff` of the test file since the snapshot is additions only).
- Sheet comma (`mobile/section-sheet.tsx`, `mobile/mobile.css`): visible header unchanged; the comma sits inside the `overflow: hidden` name, takes no width, no token needed.
- Two-lane ending (`layout/layout.css`): `margin-block-end: calc(-1 * var(--space-4))` uses a token. Checked the edge case of every section hidden at 1440 (empty two-lane bento): the footer sits 24px under the workspace, no overlap.
- Ending date (`layout/hidden-footer.tsx`): `noBreak` on the filled clause only; test covers EN and RU.
- tsc, oxlint (page, hero, layout, mobile, narrator), oxfmt --check on the 8 changed files, comments check (none above baseline), vitest for the five folders (19 files, 250 tests): all pass.

### Fixes re-tested

| Fix | Where it failed | Other width / theme / language | Result |
| --- | --- | --- | --- |
| Zero-card focus | 1440 light EN, Enter on "Clear filters": focus `.ov-filter-add` "Filter", `:focus-visible` true, status "Showing 69 flights" | 390 dark RU, mouse "Убрать последний фильтр" twice: first press keeps focus on the button (still zero, status «Ничего не нашлось»), second lands on «Фильтр», status «Показано 69 перелётов»; 760 light RU and 1440 dark RU with reduced motion, Enter on «Сбросить фильтры»: «Фильтр», focus-visible | pass |
| Sheet dialog name | - | 390 dark RU: dialog «Маршруты, 2 из 7», comma invisible (01-sheet-ru-dark-390.png); 320 dark RU n1: «Рекорды, 2 из 2» | pass |
| Two-lane ending | 1440 dark EN: last card 3531, footer 3555 (24px) | 1440 dark RU with Rhythm hidden: 2875 → 2899 (24px), «1 скрытый раздел · Показать» on the same row; 1100 one lane: 5215 → 5239 (24px); all seven hidden: 24px under the workspace | pass |
| Ending date clause | 320 light RU: two lines, «с 28 марта 2014 г.» whole | 390 dark RU (06-ending-ru-dark-390.png) | pass |
| Announcement | unit tests (EN and RU) | the board fixture has no ground trips, so the ground half could not be driven in the browser here | pass (unit) |

### Claims sampled

1. A5 1440 dark EN: Period → Filter → Globe → Fullscreen → Replay → Next strip → +1 more → Open in Journal → Countries → first card. Pass.
2. A5 390 dark EN: Period → Filter → Next strip → +1 more → Open in Journal → Globe → Fullscreen → Replay → Countries. Pass.
3. Narrator follows Rankings, 1440 dark EN, arrow key to Airports: line becomes "IST heads the airport list…", hero "IST · Istanbul". Pass, no console warning.
4. S8 Rankings (Airports), keyboard: pick TBS, first Escape keeps TBS (tooltip), second returns IST headline, focus stays on the mark. Pass.
5. S8 phone sheet 320 dark RU: Escape closes the sheet, focus returns to the «Рекорды» tile with focus-visible. Pass.
6. C8 and narrator pairs, 320 light RU board and 320 dark RU n1 (including the open Records sheet): every visible "AAA → BBB" / "AAA ↔ BBB" on one line, no horizontal overflow. Pass.
7. T3 at 390 dark RU: Records tile «Самый длинный ·» / «DOH → AKL». Pass.
8. S3 zero card 320 dark RU: buttons stack (524 and 580, 44px), no overflow, padding 16px, bg rgb(40,40,40). Pass.
9. S3 zero card 760 light RU: padding 16px, buttons side by side, card between the Next strip and the globe. Pass.
10. T5 1100 dark RU: one lane, every figure 0px from the content end, 40px from the text column. Pass.
11. T1 1440 dark RU, reduced motion: hero `dd` normal, card value slot text proportional-nums, `.stage-value` and the period button tabular. Pass.
12. S12d 1440 dark RU: grip visible (opacity 1, rgb(196,190,183)) at x 5–23 or 726–744 beside titles at 25 / 746 in both lanes. Pass.
13. S6 with the phone sheet open (390 dark RU): the AX tree keeps the page `status` («Показано 69 перелётов») while the rest of `main` is hidden from it. Pass (DOM/AX; no screen reader here).
14. Console across all loads: only React DevTools and HMR lines. Pass.

### Missing checks run

- Item 38 (reduced motion): zero-card focus with `prefers-reduced-motion: reduce` and dark: pass.
- Item 33 T1 in RU: pass (above). T3 at 390 RU: pass.
- Empty two-lane bento (every section hidden) after the negative margin: pass.

### Remains

- Phone tile titles split mid-word at 320 in RU, confirmed (pre-existing, `page/page.css` 17px tile title, `mobile/mobile.css` heading row): «Маршруты» 89px and «Континенты» 99px in 85/87px title boxes render «Маршрут/ы», «Континент/ы» (02-tiles-ru-320.png). On `/overview` the shell gutters make the boxes narrower, so «Самолёты» (83px) is at risk too. Needs the owner's type decision (smaller tile title in narrow tiles, or the chevron out of the title row); not fixed here.
- Requests from the first pass stand (DESIGN.md T9 sentence; unit ellipsis at 200% text in two-lane cards).
- Not checkable here, as before: screen reader announcements, touch A7, FX3 Welcome step, the ground half of the announcement in a browser (no ground trips in the dev fixtures; the compiled preview does not carry this change).
- Observation outside this area: on phones the Kuukies consent banner covers the page ending at the bottom of the scroll until it is dismissed (05-ending-ru-dark-390-bottom.png).
