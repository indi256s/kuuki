# qa5 · sheet (Chapter sheet and hero at large text)

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. Area: `apps/next/src/client/overview/layout/**`, `apps/next/src/client/overview/mobile/**`, Rhythm and Rankings `section.tsx` (only to pass the card its unit texts).
Nothing in this area had changed since the wave began (dcf5808) when this run started.
Screenshots, scripts and raw outputs: `<scratch>/qa5/sheet/`.

## Status

| # | Task | State |
|---|------|-------|
| 1 | Escape in a picked sheet card returns it to its headline | done |
| 2 | Large text: the card decides the mark line once per reading | todo |
| 3 | Desktop content layout: first word measured at its stepped size | todo |
| 4 | use-lanes writes --ov-span in a frame | todo |
| 5 | Sheet title wraps, never clipped | todo |
| 6 | Details columns wrap instead of colliding | todo |

Resumed after a machine reset (10:05): task 1 re-read against the code and kept; the browser session was gone and was reopened under the same name.

Browser: one agent-browser session, `qa5-sheet`, driven through its CDP socket by `qa5/sheet/drive.mjs` (`Emulation.setDeviceMetricsOverride`, mobile and touch emulation at 700px and below, a fresh load per case; keys are real `Input.dispatchKeyEvent` presses). All checks on the hot-reload server `http://localhost:3000/dev/overview` (board unless `?fixture=aggregate`). 200% text means `document.documentElement.style.fontSize = '200%'`, set after load.

## 1. Escape in a picked sheet card (done)

**Cause.** Radix's dismiss listener (`useEscapeKeydown`, document, capture phase) runs before the card's React `onKeyDown`, and it always calls `preventDefault()` before dismissing. So in the sheet the card's handler, which skips an Escape whose default is already prevented (an inner control consumed it), never ran, and the sheet closed.

**Change**
- `layout/use-reading.ts`: `clear` is `undefined` while the reading is the headline (every chapter passes it as `onClear`), so the card knows when there is a pick to return from.
- `layout/chapter-card.tsx`: `.ov3-card` carries `data-picked` while a reading other than the headline is shown (`onClear` present, state ready). New export `leaveEscapeToCard(event)`: when the Escape's target is inside `.ov3-card[data-picked]` it calls `preventDefault()` (the layer stays open) and records the event in a module `WeakSet`; the card's own handler accepts an already-prevented Escape only when it is in that set.
- `mobile/section-sheet.tsx`: `onEscapeKeyDown={leaveEscapeToCard}`.

**Measured** (`qa5/sheet/out/t1-before-en-390.txt`, `t1-after-390.txt`, `t1-after-390-ru.txt`), Rhythm sheet at 390, September picked by tapping its column:

| | before | after |
| --- | --- | --- |
| EN, focus on the figure button, Escape 1 | sheet closed, focus back on the Rhythm tile | sheet open, card back on its headline "July", `data-picked` gone, focus stays on the figure button |
| EN, Escape 2 | (closed) | sheet closes, focus on the Rhythm tile |
| RU, focus on the figure button | | Escape 1: sheet open, «Июль 11 перелётов»; Escape 2: sheet closes |
| RU, focus on the «сентябрь» column (its tooltip shows) | | Escape 1: sheet open, card back on «Июль», tooltip gone; Escape 2: sheet closes |

Screenshots: `qa5/sheet/t1-rhythm-en-390-after-escape1.png`, `qa5/sheet/t1-rhythm-ru-390-after-escape1.png`.

**Tests.** `mobile/section-sheet.test.tsx`: a real `ChapterCard` with `useReading` in the sheet; pick, Escape on the figure button keeps the dialog, returns the hero to the headline and drops `data-picked`; the next Escape calls `onClose` once. Fails without `onEscapeKeyDown` (`onClose` called on the first press). `layout/use-reading.test.tsx`: the clear test now asserts `clear` is undefined at the headline (untouched and after a clear) and defined again after a step.

**Left as is (outside this area).** With focus on a chart column whose tooltip is showing, the sheet's first Escape now dismisses the tooltip and returns the card in one press; on desktop the first press dismisses only the tooltip. The chart marks its consumption only with `preventDefault()`, which the sheet layer has already called. Request below.

## 2. Large text: one mark-line decision per reading (in progress)

**Before** (`qa5/sheet/out/t2-before-board.txt`, `t2-before-aggregate.txt`; script `qa5/sheet/js/matrix.js`). Each case opens the sheet three times: step from the headline (12 steps, 5 for Rankings), tap the smallest column first then step, tap the largest column (the headline itself) first then step. "first-pick tops" lists every chart top (px from the card top) seen from the first pick on.

| board | 100% | 200% |
| --- | --- | --- |
| Rhythm RU 320 | 320 every variant | step 502, smallest 502, **headline-first 444/502 moves** |
| Rhythm EN 320 | 320 | 444 every variant (mark beside the unit at its floor, label ellipsised) |
| Rhythm RU 390 | 320 | step 502, **smallest-first 444/502 moves**, **headline-first 444/502 moves** |
| Rhythm EN 390 | 320 | 444 every variant |
| Rankings RU/EN 320/390 | 320 | 444 every variant (no unit, never moves) |

| aggregate | 100% | 200% |
| --- | --- | --- |
| Rhythm RU 320 | 320 (marks ellipsised beside the unit) | 502 every variant |
| Rhythm EN 320 | 320 | 502 every variant |
| Rhythm RU 390 | 320 | 502 every variant |
| Rhythm EN 390 | 320 | 444 every variant |
| Rankings RU/EN 320/390 | 320 | 444 every variant |

Seen in passing: at 320 with 200% text the board page is 322px wide (`innerWidth` 322 under mobile emulation), something on it overflows by 2px. Not in this area's tasks; checked below.
