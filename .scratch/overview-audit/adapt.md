# Accessibility and responsive defects (impeccable adapt): implementation spec

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes` (branch `worktree-overview-audit-fixes`). All paths below are relative to it. Line numbers are those of the worktree on 2026-12-02.

Nothing in the repository was changed while writing this. No tests, builds or dev servers were run (dependencies were being installed), so every "verify in a browser" note is still open for the implementer.

Project rules that apply to every item: no code comments (decisions go in `docs/adr/0013-overview-journal-and-maps-client-decisions.md`), every user-visible string has EN and RU copy, design tokens live only in `apps/next/src/app/styles.css`, tests are colocated `*.test.ts(x)` (vitest) plus Playwright under `apps/next/tests`. Checks before reporting done (CODING_STANDARDS.md:19-27): `pnpm lint`, `pnpm test`, `pnpm next:build`, then the full `pnpm test:next:navigation`.

Two test conventions are reused throughout:

- CSS-source contract tests: read the CSS file as text and assert on rules, as `apps/next/src/app/floating-layers.test.ts`, `apps/next/src/app/side-stripes.test.ts` and `apps/next/src/app/tokens.test.ts` already do. Vitest's default environment is `node` (`apps/next/vitest.config.ts`), which is what these need; DOM tests start with the `// @vitest-environment jsdom` directive, which the comment ban allows (`scripts/comments.mjs`, `DIRECTIVE`).
  - `CODING_STANDARDS.md` (review call 1) says to avoid tests that inspect implementation strings or repeat a stronger journey, and that a regression test must fail against the old behaviour. So this package uses a CSS-source test only for a class-wide invariant that no browser test covers: A1 (no px block size on any hero box) and A9.3 (no 700px breakpoint anywhere). A single declaration (A2's and A7's `touch-action`, A4's inset, A5's `reading-flow`) is asserted once, in Playwright, on the computed style and on the behaviour. Do not add a vitest that greps for those declarations.
- Playwright: `apps/next/tests/playwright.config.ts` (default viewport 390x844, production preview, helper `signIn(page, baseURL)` in `apps/next/tests/helpers.ts`). The dev fixture route `/dev/overview?fixture=board|empty|n1|aggregate|zero&theme=dark&locale=ru` returns 404 in production builds, so it serves manual checks only.
  - The preview runs with `KUUKI_NEXT_FIXTURE=minimal`, so the account `signIn` uses (`a@example.test`) holds exactly one flight (JFK to BOS, 2026-01-03; `scripts/smoke-next-runtime.ts:499-505`). That is enough for the globe, the figures and the Replay button, and not for most chapters (gates in `DESIGN.md:557`) or a multi-month timeline. A test that needs chapter cards, section headers or several months signs up its own account and seeds flights through `POST /api/flights/bulk`, as `account()` in `apps/next/tests/airport-models.test.ts:13-75` does (sign-up with `fixtureHeaders`, `claimUsername`, CSRF header, bulk items), without the saved filter that helper writes at `:64-74`. Its eight flights open Rankings, Routes, Records, Continents and Rhythm.
  - Touch: no test sets `hasTouch` today. Use `test.use({ hasTouch: true, isMobile: true })` inside a `test.describe` and assert `matchMedia('(pointer: coarse)').matches` before relying on it. Swipes go through CDP `Input.dispatchTouchEvent` (`touchStart`, several `touchMove` steps, `touchEnd`), as `airport-models.test.ts:347-355` and `:413-428` do. Those existing calls only feed JavaScript handlers; no test here has yet scrolled the page with a CDP swipe. Each touch test therefore also asserts the computed `touch-action` of the element the swipe starts on (and of its ancestors up to `body`), which fails on today's code by itself. If a CDP swipe turns out not to scroll the page in this harness, keep the computed-style assertion, drop the scroll assertion and say so in the handoff; do not replace it with a CSS-source test.
  - Motion: call `page.emulateMedia({ reducedMotion: 'no-preference' })` where a test needs the Replay button (as `navigation.test.ts:5` does).

Status summary

| Id | Status | Size | Risk | Owner decision |
| --- | --- | --- | --- | --- |
| A1 | confirmed | M | medium | none |
| A2 | confirmed (current code is deliberate; two written lines contradict each other) | M | medium | yes |
| A3 | confirmed | M | medium | yes |
| A4 | confirmed | S | low | none |
| A5 | confirmed | S | low | yes |
| A6 | confirmed, wider than reported | M | medium | yes |
| A7 | confirmed from source | S | low | none |
| A8 | confirmed | M | medium | yes |
| A9 | mixed: 3 confirmed, 2 intentional, 1 no action | S | low | yes (one) |

---

## A1. Chapter hero number clips when text is enlarged or respaced

### Status
confirmed.

### Evidence
- `apps/next/src/client/overview/layout/chapter-card.css`: type is in rem, boxes are in px.
  - sheet 235-256: hero `height: 96px`; value `height: 44px; font-size: 2.5rem; line-height: 2.75rem`; caption `position: absolute; inset: 52px 0 auto; min-height: 48px; max-height: 48px`; only-slot `top: 4px; height: 44px`.
  - full 274-308: top `height: calc(var(--figure-h, 160px) + 32px)`; hero `height: calc(var(--figure-h, 160px) + 16px)`; value `height: 52px; font-size: 3rem; line-height: 3.25rem`; caption `height: 72px`; only-slot `top: 8px; height: 52px`.
  - wide 403-421: hero `height: 112px`; value `height: 60px; font-size: 3.5rem; line-height: 3.75rem`; caption `height: 48px`; only-slot `top: 4px`.
  - `.ov3-card-value` 48-58 has `overflow: hidden; white-space: nowrap` (it masks the SlotText roll and gives the ellipsis), so anything taller than the px box is cut.
- Audit measurements agree: with the WCAG 1.4.12 text-spacing stylesheet at 1440px the digits (`.ui-slot-in`) are cut by `.ov3-card-value`; at 200% text the unit is cut and value and caption overlap.
- The content layout (`[data-chart-layout='content']`, 339-387) already uses `height: auto`, which is why Rankings, Aircraft and Rhythm survive.

### Root cause
Commit `9d2f9893` (2026-11-18) converted font sizes and line heights from px to rem and left the heights of the value, caption, only-slot, hero and top boxes in px. The sheet caption is additionally taken out of flow at a px offset, so it cannot follow a taller value line.

### Tests
- Existing: `apps/next/src/client/overview/layout/chapter-card.test.tsx` has no geometry assertions; no Playwright test references `ov3-card`. Nothing asserts today's px boxes.
- Add `apps/next/src/client/overview/layout/chapter-card-css.test.ts` (CSS-source invariant over every rule in the file, fails on today's file; it guards a later rule that sizes a hero box in px again, which the Playwright test below sees only for the layouts it opens):
  - no rule whose selector ends in `.ov3-card-value`, `.ov3-card-caption` or `.ov3-card-only` declares `height`, `min-height`, `max-height`, `block-size`, `min-block-size` or `max-block-size` with a px length;
  - no rule for `.ov3-card-caption` declares `position: absolute`;
  - rules for `.ov3-card-hero` and `.ov3-card-top` declare `height` with a length only when the selector contains `:has(> .ui-skeleton)`; `height: auto` (the content-layout resets) is allowed.
- Add `apps/next/tests/overview-adapt.test.ts` (Playwright; a seeded account as described under the test conventions, because the default account's single flight opens almost no chapters; then `page.goto('/overview')`):
  - at 1440x900 and at 1024x768 with an injected stylesheet `* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important } p { margin-bottom: 2em !important }`;
  - at 1440x900 with `html { font-size: 125% }` and with `html { font-size: 200% }`;
  - at 390x844 with a chapter sheet open (tap `[data-section-tile="routes"]`; measure the slide that is not `inert`, `.ov3-sheet-slide:not([inert])`) and `html { font-size: 150% }`;
  - for every visible `.ov3-card` with `data-state="ready"`: the `.ov3-card-value-text` and `.ov3-card-unit` rects lie inside the `.ov3-card-value` rect (1px tolerance), `.ov3-card-caption` top >= `.ov3-card-value` bottom, `.ov3-card-chart` top >= `.ov3-card-caption` bottom. Measure `.ov3-card-value-text` (a flex item as tall as its line), not `.ui-slot-in`: an inline span's rect is the font's content area, which is taller than the line box even at the default size, so it would fail before and after the fix. Assert that at least one measured card is not `data-chart-layout="content"`, so the test cannot pass on the content-layout cards alone.
  - at the default text size (no injected CSS), assert the unchanged geometry and read the layout from the card instead of assuming it: a card with `data-wide` has a 60px value box and a 112px hero; a `data-span="full"` card without `data-wide` has a 52px value box; in the sheet the chart top is 112px below the hero top. At 1440x900 the bento is one lane (the container is 1384px, `LANES_MIN_WIDTH` in `use-lanes.ts` is 1388), so the cards there are `data-wide`; at 1024x768 they are not.

### Contract
- `DESIGN.md:571` ("each in a fixed box") stays as written: the hero box is still fixed, in line units. Table rows `:576` (Hero) and `:577` (Chart stage) give it in px and need the three edits below.
  - Row 576, sheet column, replace `96px: value 40/44 600 −0.03em tabular, unit 22/28 500 --text-muted, caption 15/24 --text-muted with two reserved lines.` with `100px at the default text size (4px, one 44px value line, 4px, two 24px caption lines): value 40/44 600 −0.03em tabular, unit 22/28 500 --text-muted, caption 15/24 --text-muted with two reserved lines. The value and caption boxes are sized in lines, not px, so the band grows with the reader's text size and spacing and nothing is clipped.`
  - Row 576, desktop column, replace `Value 48/52, caption of three lines.` with `Value 48/52, caption of three lines, sized the same way.`
  - Row 577, replace `216px after a 16px gap` with `216px after a 12px gap`. (Rendered geometry is unchanged: today the caption overhangs the 96px hero by 4px.)
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md:76`: append to the sentence ending "…loading, empty and ready never move what is below.": `The hero's box is fixed in line units (one value line, two or three caption lines) rather than px, so it grows with the reader's text size and spacing instead of clipping, and is the same for every chapter and state at any one setting.`
- `DESIGN.md:584` ("The "Only …" slot sits on the hero's value line at the right and is absolutely positioned…") stays true; no edit.
- `DESIGN.md:549` already states the principle for the figures card ("Font sizes use rem and line heights are unitless, so the type and reflow thresholds follow the reader's default font size").

### Change
Only `apps/next/src/client/overview/layout/chapter-card.css`. No markup change. Use `height` (not `block-size`) for the boxes because the content-layout overrides at 339-363 reset `height`.

1. Component-local geometry properties (same pattern as `--only-max` at 95-98; these are not design tokens):

```css
.ov3-card[data-span='sheet'] {
  --hero-size: 2.5rem;
  --hero-line: 2.75rem;
  --hero-caption: 3rem;
  --hero-block: calc(8px + var(--hero-line) + var(--hero-caption));
}
.ov3-card[data-span='full'] {
  --hero-size: 3rem;
  --hero-line: 3.25rem;
  --hero-caption: 4.5rem;
  --hero-block: max(
    calc(var(--figure-h, 160px) + 16px),
    calc(12px + var(--hero-line) + var(--hero-caption))
  );
}
```

   and inside the existing `.ov3-card[data-wide]` rule (389-399) add `--hero-size: 3.5rem; --hero-line: 3.75rem; --hero-caption: 3rem; --hero-block: calc(4px + var(--hero-line) + var(--hero-caption));`. `--figure-h` is set inline on `.ov3-card` itself (`chapter-card.tsx:103-107`), so it resolves here.

   Placement matters: a wide card is also `data-span='full'`, and `.ov3-card[data-span='full']` and `.ov3-card[data-wide]` have the same specificity, so the later rule wins. Put the two `data-span` rules next to the `--only-max` rule (95-98), before the `data-wide` rule at 389; placed after it they would overwrite the wide values.

2. Base rules:
   - `.ov3-card-value` (48): add `font-size: var(--hero-size); line-height: var(--hero-line); height: var(--hero-line); height: 1lh;` (the second `height` wins where `lh` is supported; `lh` is already used at `apps/next/src/client/auth-card/auth-card.css:185`). Keep `overflow: hidden` and `white-space: nowrap`.
   - `.ov3-card-caption` (80): add `height: var(--hero-caption);`.
   - `.ov3-card-only` (89): add `height: var(--hero-line);`.
   - new: `.ov3-card-hero { min-block-size: var(--hero-block); }`.
   - skeleton: replace the full-only rule at 331-333, in the same place, with

```css
.ov3-card[data-span] .ov3-card-hero:has(> .ui-skeleton) {
  height: var(--hero-block);
  padding-top: 0;
}
```

     The skeleton is `height="100%"` and needs a definite parent height. The selector and the position are both load-bearing. A bare `.ov3-card-hero:has(> .ui-skeleton)` (0,2,0) would lose `padding-top: 0` to `.ov3-card[data-span='full'] .ov3-card-hero { padding-top: 8px }` and to the sheet's new `padding-top: 4px` (both 0,3,0), and the skeleton would shrink and shift by the padding. At (0,4,0) it ties with the content-layout `height: auto` at 343-345, which must keep winning by coming later, so content-layout loading cards stay as they are today.

3. Sheet (235-266):
   - hero: remove `height: 96px`; add `padding-top: 4px`.
   - value: remove `height`, `margin-top`, `font-size`, `line-height`; keep `gap: 4px`.
   - caption: remove `position`, `inset`, `min-height`, `max-height`; add `margin-top: 4px; height: 2lh;`; keep the two-line clamp.
   - only-slot: keep `top: 4px`; remove `height`.
   - chart: `margin-top: 16px` becomes `12px`.
   - empty: `height: 328px` becomes `min-block-size: calc(var(--hero-block) + 228px)` (100 + 12 + 216 at the default size).

4. Full (274-308):
   - top: `height: calc(var(--figure-h, 160px) + 32px)` becomes `min-block-size` with the same value.
   - hero: remove `height`; keep `flex: 1; padding-top: 8px`.
   - value: remove `height`, `font-size`, `line-height`; keep `gap: 6px`.
   - caption: `height: 72px` becomes `height: 3lh`; keep `margin-top: 4px` and the three-line clamp.
   - only-slot: keep `top: 8px`; remove `height`.

5. Content layout (339-363):
   - value (346-351): `min-block-size: 52px` becomes `min-block-size: var(--hero-line); min-block-size: 1lh;`.
   - hero (343-345): keep `height: auto` and add `min-block-size: 0`. Rankings, Rhythm and Aircraft hug their content today: in a wide card their hero is 88px with a one-line caption, because this rule's `height: auto` beats the wide `height: 112px`. Without the reset the new base `min-block-size` would push it to 112px and move the chart down 24px. A non-wide content hero is unaffected either way (it stretches to the 176px row).
   - top (339-342): unchanged; its `height: auto` is now redundant and harmless.
   - Other content rules are unchanged.

6. Wide (403-421):
   - hero: remove `height: 112px`; keep `grid-area`, `margin-bottom: 16px`, `padding-top: 0`.
   - value: remove `height`, `font-size`, `line-height`.
   - caption: `height: 48px` becomes `height: 2lh`.
   - only-slot: `top: 4px` becomes `top: 0` (the slot is now as tall as the 60px value line; the button centre does not move).

Edge states
- No flights and zero-result filter: the hero is blank or replaced by the empty box; both keep the same block size as the ready hero at any root font size.
- Loading: the skeleton box equals the ready box at any root font size. Under a user line-height override the ready hero can be a few px taller than the skeleton; nothing is clipped. One default-size difference: the sheet's hero skeleton is 100px tall instead of 96px (it now covers the caption's last 4px); the chart skeleton below it stays where it was.
- Content-layout cards (Rankings, Rhythm, Aircraft) keep today's geometry in every state, including the collapsed hero skeleton of a wide content card while loading; that is outside this finding.
- Sheet slides stay aligned with each other at every text size, because the value is one nowrap line and the caption has a fixed number of lines.
- Dark theme, reduced motion, Ground scope: unaffected (geometry only). The SlotText roll is still masked by the value's `overflow: hidden`.
- Residual: at 200% text in a 390px sheet a long unit ("of 7 continents" / «из 7 континентов») ellipsizes, because the unit is the part that gives way (`.ov3-card-unit` has `flex: 0 1 auto`). The digits are never cut vertically; a value wider than the card ends in an ellipsis, as it does today.
- Not covered: `.ov3-card-chart-header { height: 32px }` (121) is the same class of px box around rem text and was not reported by the audit. Check it with the new Playwright test and file an issue if it clips (see Carried gaps).

### Acceptance
- With the WCAG 1.4.12 text-spacing stylesheet and at 125%, 150% and 200% text, no digit, unit or caption line of any chapter hero is clipped or overlapped at 1440px, 1024px, or in the phone sheet.
- At the default text size every measured position of a ready card is identical to today (sheet chart top 112px below hero top; full value box 52px; wide value box 60px and hero 112px; a wide content-layout hero still hugs its caption).
- Loading, empty and ready states of one fixed-layout card have the same hero block size at 100% and 200% text.
- The new vitest file fails on the current CSS and passes after the change.

### Size / Risk
M / medium. One file, but it is the geometry every chapter shares; compare all ten chapters on desktop, wide and sheet, in loading, empty and ready.

### Decision
None.

---

## A2. The globe card traps vertical page scrolling on touch

### Status
confirmed. The current behaviour is deliberate (commit `500b0cbc`, 2026-10-10: "A one-finger drag now turns the globe both ways on touch too") and is written in `DESIGN.md:541` and ADR 0013:148. It contradicts the older `DESIGN.md:555`. The orchestrator's default is to follow line 555 and correct the other two.

### Evidence
- `apps/next/src/client/overview/globe/globe.css:156-165`: `.maplibre-globe`, `.globe-map-canvas`, `.maplibregl-canvas-container` and `.maplibregl-canvas` all get `touch-action: none`. On the two inner elements MapLibre's own stylesheet decides instead (it is loaded later and is more specific): with drag pan and touch zoom both enabled its rule is also `none`.
- `apps/next/src/client/overview/globe/gestures.ts:3-13`: `attachGlobeGestures(map, fullscreen, coarse)` always calls `map.dragPan.enable()`.
- `apps/next/src/client/overview/globe/maplibre-globe.tsx:536-539` calls it with `window.matchMedia('(pointer: coarse)').matches`.
- Audit: a 300px vertical swipe that starts on the globe scrolls the page 0px. The card is 460px tall at <=700px (`globe.css:111-113`), 54% of an 844px viewport.

### Root cause
Commit `500b0cbc` removed the touch axis lock and switched the canvas from `pan-y` to `none`, and left `DESIGN.md:555` describing the earlier behaviour.

### Tests
- Existing: `apps/next/src/client/overview/globe/maplibre-globe.test.tsx:17` mocks `./gestures` (`attachGlobeGestures: vi.fn()`) and no assertion reads its arguments, so the new `host` argument needs no test change there. There is no `gestures.test.ts`.
- Add `apps/next/src/client/overview/globe/gestures.test.ts` (jsdom) with a fake map (`cooperativeGestures`, `scrollZoom`, `dragRotate`, `touchPitch`, `keyboard`, `touchZoomRotate`, `dragPan`, `getZoom`, `getCenter`, `jumpTo`, and for A3 `getCanvas` and `panBy`):
  - `gestureAxis(4, 3)` is `null`, `gestureAxis(12, 3)` is `'x'`, `gestureAxis(3, 12)` is `'y'`;
  - coarse card (`fullscreen: false, coarse: true`): `dragPan.disable` is called (this fails today), a touch pointer dragged 40px horizontally calls `jumpTo` with a smaller longitude and the same latitude, a 40px vertical drag never calls `jumpTo`, a second touch pointer cancels the spin;
  - fine pointer, and coarse in Fullscreen: `dragPan.enable` is called and no host listeners are added;
  - the returned cleanup removes the listeners.
- Extend `apps/next/tests/map.test.ts`: with `hasTouch: true, isMobile: true` at 390x844, first assert `matchMedia('(pointer: coarse)').matches` and wait for `data-webgl-ready="true"`. Then:
  - the computed `touch-action` of `.maplibregl-canvas`, `.maplibregl-canvas-container`, `.globe-map-canvas` and `.maplibre-globe` inside `.globe-card:not(.globe-card-fullscreen)` is `pan-y` (fails today: `none`). This is the only check of the CSS rule; no vitest greps `globe.css`;
  - a one-finger vertical swipe starting on the globe through CDP `Input.dispatchTouchEvent` grows `window.scrollY` by at least 100 (fails today: 0); a horizontal swipe leaves `scrollY` unchanged;
  - after opening Fullscreen, the computed `touch-action` of the fullscreen `.maplibregl-canvas` is `none`.
  - The default one-flight account is enough here.

### Contract
Edits needed in three places.
- `DESIGN.md:555`: the behaviour it describes is the one restored, but "Coarse-pointer surfaces" reads as if Fullscreen were included. Replace `Coarse-pointer surfaces use pan-y; after a 10px axis decision, horizontal dragging spins longitude opposite the drag while vertical movement remains page scrolling.` (the `pan-y` is in backticks in the file) with ``On a coarse pointer the card uses `pan-y`: after a 10px axis decision, horizontal dragging spins longitude opposite the drag while vertical movement remains page scrolling. Fullscreen has nothing to scroll and takes the whole one-finger drag.`` Keep the sentences around it.
- `DESIGN.md:541`: replace `A one-finger drag turns the globe both ways, also on touch.` with `With a mouse, and on touch in Fullscreen, a one-finger drag turns the globe both ways. On the touch card a horizontal drag turns it and a vertical swipe scrolls the page (see the interaction contract below).`
- ADR 0013:148 (`attachGlobeGestures`): replace `A one-finger drag turns the globe both ways, also on touch, so the page scrolls only from outside it and the canvas disables browser touch scrolling.` with `With a mouse, and on touch in Fullscreen, a one-finger drag turns the globe both ways. On the touch card the canvas keeps touch-action: pan-y and MapLibre's drag pan is off: after a 10px axis decision a horizontal drag spins longitude and a vertical swipe scrolls the page, because the card fills more than half a phone viewport and a both-ways drag left no way to scroll past it. This reverses the 10 October change.` Keep the rest of the paragraph (pinch, Shift + arrows).
- ADR 0013:141 ("no scroll hijack…") is the principle this restores.

### Change
1. `apps/next/src/client/overview/globe/gestures.ts`: restore the earlier logic from `git show 500b0cbc^:apps/next/src/client/overview/globe/gestures.ts`, without its comments.
   - Export `gestureAxis(dx: number, dy: number, threshold = 10): 'x' | 'y' | null`.
   - Signature `attachGlobeGestures(map: Map, host: HTMLElement, fullscreen: boolean, coarse: boolean): (() => void) | undefined`.
   - `const pageScrolls = coarse && !fullscreen`; `pageScrolls ? map.dragPan.disable() : map.dragPan.enable()`; return `undefined` when `!pageScrolls` (if A3 lands too, its key listener makes the function return a cleanup in every mode).
   - Otherwise listen on `host` for `pointerdown` and `pointermove` (`pointerType === 'touch'`, one pointer only, axis locked by `gestureAxis`) and on `window` for `pointerup` and `pointercancel`; on a horizontal lock call `map.jumpTo({ center: [start.lng - ((dx / radius) * 180) / Math.PI, map.getCenter().lat] }, { originalEvent: event })` with `radius = Math.max(1, (512 * 2 ** map.getZoom()) / (2 * Math.PI * Math.cos((map.getCenter().lat * Math.PI) / 180)))`.
   - The `{ originalEvent: event }` event data is new: `maplibre-globe.tsx:517-520` treats a `movestart` with `originalEvent` as a user move and stops refitting on resize.
2. `apps/next/src/client/overview/globe/maplibre-globe.tsx:536-539`: `return attachGlobeGestures(map, host.current, props.fullscreen, window.matchMedia('(pointer: coarse)').matches)`, guarded by `if (!host.current) return`. `GlobeLayers` already receives `host` (the `.maplibre-globe` element).
3. `apps/next/src/client/overview/globe/globe.css`, after line 165:

```css
@media (pointer: coarse) {
  .globe-card:not(.globe-card-fullscreen)
    :is(.maplibre-globe, .globe-map-canvas, .maplibregl-canvas-container, .maplibregl-canvas) {
    touch-action: pan-y !important;
  }
}
```

   `!important` is required because MapLibre's own rules (`apps/next/public/maps/maplibre-6.13.0/maplibre-gl.css`, loaded later, specificity up to 0,4,0) set `touch-action` on the canvas container. Precedent: `apps/next/src/client/passport/atlas/atlas.css:116-118`. The fullscreen surface is `.globe-card.globe-card-fullscreen` (`globe-card.tsx:57`); it keeps `touch-action: none`.

Edge states
- Fullscreen: unchanged, free one-finger drag, nothing to scroll.
- Pinch: two fingers go to MapLibre (`touchZoomRotate` stays enabled, rotation disabled).
- Desktop mouse: unchanged (drag both ways, cooperative wheel zoom).
- Ground scope, no flights, 5000 flights, themes: no difference; the gesture does not depend on data.
- Reduced motion: `jumpTo` has no animation.
- Known limit, and the cost of this decision: on the touch card one finger turns the globe only east and west. The latitude it is centred on changes only in Fullscreen (or by pinching in around another point). The resting view fits the whole sphere, so every longitude stays reachable; this is what the card did before 10 October.
- Known limit: on a device whose primary pointer is coarse, a mouse cannot drag the card at all (the handler ignores non-touch pointers and `dragPan` is off). Fullscreen gives the free drag.
- Not changed here: a touch screen on a device whose primary pointer is fine (a touch laptop) keeps today's behaviour, where a one-finger touch on the card neither scrolls nor turns (the wrappers keep `touch-action: none` and cooperative gestures ask for two fingers). Widening the CSS query to `(any-pointer: coarse)` would fix the scrolling half; it needs a device to verify, so it is filed as an issue (see Carried gaps).
- Why not simply keep MapLibre's drag pan and set `pan-y`: its touch pan handler calls `preventDefault` on every one-finger `touchmove` from the first (`maplibre-gl@6.13.0` `src/ui/handler/touch_pan.ts`, `touchmove`), which cancels the page scroll before the browser commits to it. Drag pan has to be off on the touch card.
- Smaller alternative, not recommended: turn on MapLibre cooperative gestures for coarse pointers (one finger scrolls, two fingers move the globe; help strings are already localized in `apps/next/src/client/maps/options.ts`). It loses the one-finger spin.

### Acceptance
- On a phone, a vertical swipe that starts on the globe card scrolls the page; a horizontal swipe turns the globe and does not scroll; a pinch zooms.
- In Fullscreen a one-finger drag turns the globe both ways.
- With a mouse on desktop nothing changes.
- `DESIGN.md:541`, `DESIGN.md:555` and ADR 0013:148 describe the same behaviour.
- Verified on a real iOS and Android device (the Playwright touch test covers Chromium only).

### Size / Risk
M / medium. The code existed before; the risk is real-device touch behaviour and the `!important` override.

### Decision
The owner confirms reversing the 10 October decision. Recommended default: yes, restore horizontal spin plus vertical page scroll on the touch card, as `DESIGN.md:555` says. What is given up: tilting the globe north or south with one finger on the phone card; that stays in Fullscreen.

---

## A3. The globe cannot be reached or moved from the keyboard

### Status
confirmed.

### Evidence
- `apps/next/src/client/maps/mapcn.tsx:65`: `instance.getCanvas().tabIndex = -1`.
- `apps/next/src/client/maps/mapcn.tsx:126`: `<div ref={host} className={className} aria-hidden="true" />`.
- `apps/next/src/client/overview/globe/globe.css:166-169` has a `:focus-visible` ring for the canvas that can never show.
- `gestures.ts:9` already keeps MapLibre's keyboard handler and only disables rotation.

### Root cause
ADR 0013:142 chose this: "The canvas gets `tabIndex` -1: keyboard users have the country and route lists and the canvas must not be an unnamed tab stop." The lists do give the data, but turning and zooming the globe have no keyboard path (WCAG 2.1.1). The stated objection was an unnamed tab stop, so a named one satisfies it.

### Tests
- Existing: no test file under `apps/next/src/client/maps/`. `maplibre-globe.test.tsx` mocks `../../maps/mapcn`.
- Add `apps/next/src/client/maps/mapcn.test.tsx` (mock `maplibre-gl` with a fake `Map` whose `getCanvas()` returns a real `<canvas>`; stub `HTMLCanvasElement.prototype.getContext` so the WebGL probe passes):
  - default: canvas `tabIndex` is -1 and the host has `aria-hidden="true"` (characterization, protects the Passport atlas);
  - with `keyboard={{ label: 'Globe', describedBy: 'x' }}`: canvas `tabIndex` 0, `role="application"`, `aria-label="Globe"`, `aria-describedby="x"`, host without `aria-hidden` (fails today);
  - changing `label` updates the attribute without creating a second map.
- Extend `maplibre-globe.test.tsx`: its `Map` mock is `({ children }) => children` and drops the props (line 14), so make it a `vi.fn` that still returns `children`, then assert it receives a `keyboard` prop whose label is "Globe" for `en` and «Глобус» for `ru`, and that the sr-only description is rendered.
- Add to `gestures.test.ts` (the file A2 creates): a `keydown` on the fake map's canvas for ArrowRight, ArrowLeft, ArrowUp and ArrowDown calls `panBy` with `[100, 0]`, `[-100, 0]`, `[0, -100]` and `[0, 100]`, a 300ms duration and `{ originalEvent }`, prevents the default and stops propagation; Shift, Ctrl, Alt or Meta with an arrow, and any other key, call nothing; the cleanup removes the listener. This holds for the card, Fullscreen, fine and coarse.
- Extend `apps/next/tests/map.test.ts` at 1440x900: Tab reaches an element with role `application` named "Globe"; pressing ArrowRight changes a screenshot of the canvas (poll, the ease takes 300ms); ArrowUp changes it again; `page.keyboard.press('Equal')` changes it again (the `=`/`+` key, key code 187, which MapLibre's handler reads as zoom in); the canvas matches `:focus-visible` and its computed outline is 2px; Tab moves on to the Fullscreen button.

### Contract
Edits needed.
- ADR 0013:142: replace `The canvas gets tabIndex -1: keyboard users have the country and route lists and the canvas must not be an unnamed tab stop.` with `The canvas gets tabIndex -1 unless the caller passes a keyboard label: an unnamed canvas must not be a tab stop. The Overview globe passes one, so its canvas is a named tab stop (role application) where arrows turn the globe and plus and minus zoom; the Passport atlas does not, because its own buttons zoom it. The country and route lists remain the keyboard path to the data.`
- `DESIGN.md:541`: add after the drag sentence: `The canvas is a named tab stop ("Globe" / «Глобус»): arrow keys turn the globe, plus and minus zoom, and it shows the standard focus ring.`

### Change
1. `apps/next/src/client/maps/mapcn.tsx`: add an optional prop `keyboard?: { label: string; describedBy?: string }` to `Map`.
   - Keep line 65 as the default.
   - Add an effect keyed on `[map, keyboard?.label, keyboard?.describedBy]`: when `keyboard` is set, take `const canvas = map.getCanvas()` once and on it set `tabIndex = 0`, `role="application"`, `aria-label`, and `aria-describedby` when given; the cleanup works on that captured `canvas` (the map may already be removed when it runs), restores `tabIndex = -1`, puts back the `role` and `aria-label` MapLibre had set (`region` and its "Map" title) and removes `aria-describedby`. A separate effect is needed because the map is created once (`[]` deps) and the locale can change.
   - Line 126: `aria-hidden={keyboard ? undefined : 'true'}`. Nothing else inside the host becomes exposed: MapLibre marks its cooperative-gestures hint `aria-hidden`, there is no attribution control, and the plane markers set `aria-hidden` themselves (`apps/next/src/client/maps/flightcn.tsx:161`).
2. `apps/next/src/client/overview/globe/maplibre-globe.tsx` (render at 688-717): create an id with `useId()`, render `<span id={id} className="sr-only">` with the description next to the canvas, and pass `keyboard={{ label, describedBy: id }}` to `MapCanvas`.
   - Label: EN `Globe`, RU `Глобус` (the same words as the Fullscreen dialog title in `globe-card.tsx`).
   - Description: EN `Arrow keys turn the globe. Plus and minus zoom in and out.` RU `Стрелки поворачивают глобус. Плюс и минус меняют масштаб.` (Pattern: `apps/next/src/client/overview/charts/kuuki-chart.tsx:314-325`.)
3. Keys. Zoom stays with MapLibre's built-in `KeyboardHandler` (`+`, `-`, `=`; its 300ms ease is skipped under `prefers-reduced-motion`; it passes `originalEvent`, so the resize refit at `maplibre-globe.tsx:517-520` counts it as a user move). Arrows need their own listener, because the built-in handler is wrong for a globe: it pans with `easeTo({ zoom: tr.zoom, offset, … })` (`maplibre-gl@6.13.0` `src/ui/handler/keyboard.ts`), and under globe projection an explicit `zoom` is kept as the Mercator zoom while the latitude changes (`src/geo/projection/vertical_perspective_camera_helper.ts`, `handleEaseTo`), so ArrowUp and ArrowDown would grow and shrink the sphere on screen (by about 1.5 times between 20° and 50°). The same helper keeps the sphere's size when `zoom` is omitted, which is what `map.panBy` does.
   - In `attachGlobeGestures` (every mode: card, Fullscreen, fine, coarse) add a `keydown` listener on `map.getCanvas()`: ignore the event when `altKey`, `ctrlKey`, `metaKey` or `shiftKey` is set or the key is not an arrow; otherwise `event.preventDefault()`, `event.stopPropagation()` (MapLibre listens on the canvas container, the canvas's parent, so this keeps its handler from panning a second time) and `map.panBy(offset, { duration: 300 }, { originalEvent: event })` with `offset` `[100, 0]` for ArrowRight, `[-100, 0]` for ArrowLeft, `[0, -100]` for ArrowUp, `[0, 100]` for ArrowDown. `panBy` goes through `easeTo`, so reduced motion makes it instant and `originalEvent` marks a user move.
   - `attachGlobeGestures` therefore always returns a cleanup: it removes the key listener and, on the touch card, A2's pointer listeners. This replaces A2's "return `undefined` when `!pageScrolls`".
   - Verify in a browser: left and right turn the globe, up and down tilt it without changing its size, plus and minus zoom between the existing limits.
4. `apps/next/src/client/overview/globe/globe.css:166-169`: the rule becomes live. Add `.globe-card:not(.globe-card-fullscreen) .maplibregl-canvas:focus-visible { border-radius: var(--radius-md); }` so the inset ring follows the card corners (`.globe-card` clips at `--radius-md`, lines 1-9).
5. `apps/next/src/client/overview/globe/globe.css:134-139` and `152-155`: the map layer is at `opacity: 0` until the globe is ready, and a focusable canvas inside it would be an invisible tab stop behind the "Loading globe…" text. Add `visibility: hidden` to `.globe-webgl-layer` and `visibility: visible` to the `[data-webgl-ready='true']` rule. Check that the globe still reaches `data-webgl-ready="true"` (the map renders and fires `idle` while hidden; `apps/next/tests/map.test.ts` waits on that attribute at three widths and in Fullscreen).

Edge states
- Card and Fullscreen each have their own map instance and their own description id; both get the keyboard prop.
- First run and zero-result filter: the globe still turns; the canvas stays focusable.
- Ground scope: same canvas, same keys.
- WebGL failure: the canvas is never created, so there is no tab stop.
- Loading: the canvas is not a tab stop until the globe is shown (change 5).
- Fullscreen: the dialog still puts initial focus on its title (`apps/next/src/client/ui/dialog.tsx:112-114`), not on the canvas; the card's canvas behind the open dialog is outside the focus trap.
- Reduced motion: key presses jump without easing.
- Phone: no visible change; an external keyboard works the same.
- Passport atlas: unchanged. It never passes `keyboard`, and `atlas/sticker.tsx:263` keeps focusing its `tabIndex` -1 canvas from script.
- A mouse click on the globe now focuses the canvas (it is focusable), so arrow keys turn the globe after a click; no ring shows, because `:focus-visible` does not match pointer focus.
- Residual: the route card (flights and distance of a clicked route) opens only by pointer. Filtering by route has keyboard paths (Routes chapter "Only …", Rankings > Routes, the Filter panel); a route's distance alone has none. Not part of this item; filed as an issue (see Carried gaps).

### Acceptance
- Tab reaches the globe once, announced as "Globe" with the key hint; arrows turn it; plus and minus zoom; Tab leaves it.
- The 2px `--focus` ring is visible on keyboard focus only, in both themes.
- The Passport atlas canvas is still `tabIndex` -1 and `aria-hidden`.

### Size / Risk
M / medium. `mapcn.tsx` is shared with the Passport atlas; the default path must stay byte-for-byte equivalent in behaviour. The arrow behaviour is read from MapLibre's source and not yet run in a browser.

### Decision
Scope of the tab stop. Recommended default: card and Fullscreen. Alternative: Fullscreen only (keeps the page's tab sequence one stop shorter, leaves the card without keyboard movement).

---

## A4. The Replay button's touch target is 42px, not 44px

### Status
confirmed. The cause is in the shared dense Button, so every dense Button is 2px short.

### Evidence
- `apps/next/src/client/ui/ui.css:87-96`: `.ui-button[data-dense='true'] { min-height: 32px }` and `::after { position: absolute; inset: -4px }`.
- `apps/next/src/client/ui/ui.css:107-110`: `@media (pointer: coarse) { …::after { inset: -6px } }`.
- `.ui-button` has `position: relative` and a 1px border, and the page sets `* { box-sizing: border-box }` (`apps/next/src/app/styles.css:750-752`).
- Audit at 390px: `.replay-start` is 90x32 with a 102x42 hit area.

### Root cause
An absolutely positioned pseudo-element resolves `inset` against the padding box, which is 30px tall inside a 32px button with 1px borders. So the hit area is 30 + 2x4 = 38px with a fine pointer and 30 + 2x6 = 42px with a coarse one, not the documented 40 and 44.

### Tests
- Existing: none assert the inset.
- Add to `apps/next/tests/overview-adapt.test.ts` with `hasTouch: true, isMobile: true` at 390x844: assert `matchMedia('(pointer: coarse)').matches`, then for `.replay-start` compute `clientHeight - parseFloat(top) - parseFloat(bottom)` from `getComputedStyle(el, '::after')` and expect >= 44; at 1440x900 without touch expect >= 40. Both fail today (42 and 38). `clientHeight` is the padding box (30px), which is what the pseudo-element's `inset` resolves against.
- No vitest for the inset values: the Playwright check above is the owning test, and a test that greps `ui.css` for `-5px` would only restate the declaration (see the test conventions).

### Contract
No edit. The fix makes the code match `DESIGN.md:473` ("`dense`: 32px visual, hit area to 40px (44px coarse); keep neighbors 8px apart (12px coarse)") and `DESIGN.md:104` ("44px touch targets").

### Change
`apps/next/src/client/ui/ui.css`: line 95 `inset: -4px` becomes `inset: -5px`; line 109 `inset: -6px` becomes `inset: -7px`.

The hit area then extends 4px (fine) and 6px (coarse) beyond the border box, so dense neighbours 8px and 12px apart (the documented minimum, and `.replay-transport`'s gap at `globe.css:202-207` and `269-273`) touch but do not overlap.

Edge states: affects every dense Button in the app, about 60 call sites, not only Overview: the chapter "Only …" slot and the replay buttons here, and also the Journal toolbar and bulk actions, Passport, capture, import, ground, leaderboard, settings and the cookie notice. Each hit area grows by 1px on every side; nothing visible changes in either theme. One rule overrides the dense `::after`: `apps/next/src/client/journal/toolbar.css:179` sets `inset: 0` on the Journal toolbar's action buttons where it makes them 44px tall; it is more specific, keeps winning and is not touched. Dense segmented controls use their own rule (`inset: -9px 0`) and are not touched.

### Acceptance
- With a coarse pointer the Replay button's hit area is at least 44px tall; with a fine pointer at least 40px.
- No two adjacent dense buttons have overlapping hit areas in the replay transport, the chapter hero or the filter bar.

### Size / Risk
S / low. Shared control: run the full `pnpm test:next:navigation` suite.

### Decision
None.

---

## A5. From 1024px the focus order visits the figures before the globe

### Status
confirmed (minor; WCAG 2.4.3 is met in spirit because the order is still meaningful, but it does not match the visual order).

### Evidence
- `apps/next/src/client/overview/page/overview-page.tsx:270-286`: inside `.ov3-globe-band` the DOM order is `[data-region='figures']`, then `section.ov3-globe-region`, then `CountryList`.
- `apps/next/src/client/overview/page/page.css:31-48`: from 1024px the globe region is placed in column 1 and the figures in column 2 of the same row. Below 1024px (`236-245`) the band is one column in DOM order.
- Audit at 1440px: Tab goes Filter, "Open in Journal" (figures, right), "Fullscreen" (globe, left), Replay.

### Root cause
One DOM order serves both layouts. `DESIGN.md:535` requires filters, compact figures, globe below 1024px "in both DOM and reading order"; the grid then swaps the two columns visually from 1024px without changing the focus order.

### Tests
- Existing: none assert tab order in the band.
- Add to `apps/next/tests/overview-adapt.test.ts` at 1440x900 (Chromium): assert `CSS.supports('reading-flow', 'grid-rows')` (Playwright 1.64 ships a Chromium well past 137; a `false` here means the test would silently prove nothing) and `getComputedStyle(document.querySelector('.ov3-globe-band')).readingFlow === 'grid-rows'`, which also proves the declaration survived the production CSS build. Then focus the last filter control and press Tab until focus enters `.ov3-globe-band`; the first focused element is inside `.ov3-globe-region`, and focus reaches `[data-region='figures']` only after leaving the globe region. Fails today. At 390x844 the first focused element is inside `[data-region='figures']` (unchanged).
- No vitest that greps `page.css` for the declaration (see the test conventions).

### Contract
`DESIGN.md:535` needs one added sentence after "…from 1024px the filters are one row above the globe (left) and the figures (right).": `The DOM order stays filters, figures, globe at every width, so the server's first paint is final; from 1024px the band sets reading-flow: grid-rows, so keyboard focus and the accessibility tree follow the visual order (globe, then figures) in browsers that support it.`

### Change
`apps/next/src/client/overview/page/page.css`, rule `.ov3-globe-band` (43-48): add `reading-flow: grid-rows;`.

- From 1024px, Chromium 137 and later order focus and the accessibility tree by grid row then column: globe, figures, country list.
- Below 1024px the band has one column, so the row order equals the DOM order and nothing changes.
- Other browsers ignore the property and keep today's order.
- Confirm the declaration survives the production CSS build (the Playwright test reads `getComputedStyle(band).readingFlow`).

Rejected: reordering the DOM by viewport. It would need a client media query at 1024px, remount the globe after hydration, and break the documented DOM order below 1024px.

Edge states: at 2176px and wider the country list is a third column and stays last. First run (FirstRun in the figures region) and Ground scope use the same band. Themes and reduced motion are not involved.

### Acceptance
- In Chromium at 1024px and wider, Tab goes filters, globe controls, figures, country list.
- Below 1024px, and in browsers without `reading-flow`, the order is unchanged.

### Size / Risk
S / low.

### Decision
Accept a Chromium-only improvement. Recommended default: yes. The alternative (JS reordering) costs a globe remount on every desktop load.

---

## A6. First-bucket countries cannot be told from land or water

### Status
confirmed, and wider than reported: it affects every accent and both themes, and buckets 2 and 3 are also under 3:1.

### Evidence
Contrast computed from the token values in `apps/next/src/app/styles.css` (WCAG relative luminance):

Ranges cover the five accents (shu, ai, matcha, asagi, sakura).

| Pair | Light | Dark |
| --- | --- | --- |
| bucket 1 vs `--map-water` | 1.01 to 1.06 (shu 1.01, ai 1.05, matcha 1.04, asagi 1.04, sakura 1.06) | 1.48 to 1.54 |
| bucket 1 vs `--map-land` | 1.14 to 1.22 | 1.05 to 1.09 |
| bucket 2 vs water / land | 1.30 to 1.54 / 1.49 to 1.77 | 2.24 to 2.38 / 1.58 to 1.68 |
| bucket 3 vs water / land | 2.37 to 2.65 / 2.71 to 3.04 | 3.46 to 3.72 / 2.44 to 2.62 |
| bucket 4 vs water / land | 4.35 to 5.92 / 4.99 to 6.79 | 7.25 to 7.49 / 5.12 to 5.29 |
| `--map-border` vs water / land | 1.79 / 2.05 | 2.54 / 1.79 |
| `--heat-contour` vs water / land | 3.98 / 4.57 | 4.84 / 3.42 |
| `--heat-contour` vs bucket 1 | 3.75 to 4.01 | 3.15 to 3.27 |

The contour is under 3:1 against the bucket 2 and 3 fills (1.30 to 3.06), which is fine: it marks the region's edge against water and land, where it is at least 3.42.

- `apps/next/src/client/overview/globe/maplibre-globe.tsx:282-287`: the land fill's only edge is `fill-outline-color: --map-border`, which is itself under 3:1 against water.
- `maplibre-globe.tsx:324-329` and `:452`: microstate dots are 3px circles in the bucket colour with no stroke.
- `apps/next/src/client/overview/globe/globe.css:77-81` (legend swatch) and `403-408` (country list swatch): no contour.

### Root cause
The globe paints visit buckets with the heat ramp but not with the heat ramp's companion contour. `DESIGN.md:165` defines `--heat-contour` as the "1px outline on heat levels 1–3 and their legend swatches; ≥3:1 on all three surfaces", and the heat grids use it (`heatIsWeak` in `apps/next/src/client/overview/charts/arc-activity-heatmap.tsx:10`, `.ov3-heat-legend i[data-weak]` in `apps/next/src/client/overview/sections/rhythm/rhythm.css:28-30`). The globe relies on the exception in `DESIGN.md:184` instead, which leaves a single-visit coastal country with no visible edge.

### Tests
- Existing: `apps/next/src/client/overview/globe/maplibre-globe.test.tsx`, test "draws ground between the ghosts and the flights…", records added layers and asserts their order. `apps/next/src/app/tokens.test.ts` locks token values to the shared palette.
- Extend `maplibre-globe.test.tsx` (fails today): a `line` layer `globe-visit-contour` on source `globe-countries` is added after `globe-ghost-countries` and before `globe-ground-casing`; its `line-opacity` is the bucket 1 to 3 expression below; the theme effect sets its `line-color` to the resolved `--heat-contour`; the microstate layer gets a stroke; cleanup removes the layer.
- Add to `apps/next/src/lib/map-buckets.test.ts` (create if absent): `bucketIsWeak` is true for 1, 2, 3 and false for 0 and 4.
- Extend `apps/next/src/app/tokens.test.ts`: `--heat-contour` has at least 3:1 against `--map-water` and `--map-land` in both modes (a guard; passes today).
- Extend the globe card and country list render tests (`globe-card.test.tsx`, `country-list.test.tsx` if present, else add): swatches for buckets 1 to 3 carry `data-weak`, bucket 4 does not.

### Contract
Edits needed.
- `DESIGN.md:155` (map buckets row): append `On the globe, countries and microstate dots in buckets 1–3 and their legend and country-list swatches carry the 1px --heat-contour outline.`
- `DESIGN.md:184`: in the list of exceptions, replace `map buckets 1–2 and light bucket 3 against the land tone (legend, country list and tooltips)` with `map buckets 1–3 against land and water, which carry the 1px --heat-contour outline as the non-color cue (globe, legend, country list)`.
- `DESIGN.md:165` already covers legend swatches; no edit.

### Change
Existing tokens only. Moving `--heat-1` is not an option: its values are locked to the shared palette by `tokens.test.ts` and are used by the heat grids.

1. `apps/next/src/lib/map-buckets.ts`: export `bucketIsWeak = (bucket: number) => bucket >= 1 && bucket <= 3`.
2. `apps/next/src/client/overview/globe/maplibre-globe.tsx`:
   - Append `'globe-visit-contour'` to the `layers` array (78-87) as index 8. Appending keeps the existing index addressing, and the cleanup loop at 393 then removes it.
   - After the ghost layer (288-293) and before `addGroundLines(map)` (294), add:

```ts
map.addLayer({
  id: layers[8],
  type: 'line',
  source: sources[0],
  paint: {
    'line-width': 1,
    'line-opacity': [
      'case',
      [
        'all',
        ['>=', ['to-number', ['feature-state', 'bucket'], 0], 1],
        ['<=', ['to-number', ['feature-state', 'bucket'], 0], 3],
      ],
      1,
      0,
    ],
  },
})
```

   - In the theme effect (after line 423): `map.setPaintProperty(layers[8], 'line-color', token('--heat-contour'))`.
   - Microstate layer (324-329): add `'circle-stroke-width': ['case', ['all', ['>=', ['get', 'bucket'], 1], ['<=', ['get', 'bucket'], 3]], 1, 0]` and `'circle-stroke-opacity': ['get', 'opacity']`; in the theme effect (after 452) set `circle-stroke-color` to `token('--heat-contour')`.
3. `apps/next/src/client/overview/globe/globe-card.tsx` (legend swatch spans) and `apps/next/src/client/overview/globe/country-list.tsx` (`.globe-country-swatch`): add `data-weak={bucketIsWeak(bucket) || undefined}`.
4. `apps/next/src/client/overview/globe/globe.css`: `.globe-legend li span[data-weak], .globe-country-swatch[data-weak] { box-shadow: inset 0 0 0 1px var(--heat-contour); }` (the recipe from `rhythm.css:28-30`).

Edge states
- No flights, and a zero-result filter: no country has a bucket, so no contour is drawn.
- One flight: two countries in bucket 1, both outlined; this is the case the finding is about.
- 5000 flights: one extra line layer over about 200 country features; no measurable cost. Countries in bucket 4 have no contour.
- Ground scope: countries visited by ground carry buckets the same way and get the contour.
- Theme or accent switch: `themeRevision` reruns the paint effect, which resets the colour.
- Ghost (upcoming-only) countries have bucket 0 and keep only the hatch.
- Reduced motion: not involved. Phone and desktop: same layer.
- Antimeridian cut, a side effect to check: the atlas (`apps/next/public/maps/countries-110m-2.0.2-r2.geojson`) splits Russia (4 ring segments along 180°, through Chukotka and Wrangel Island), Fiji (2) and Antarctica (1) at the antimeridian. A `line` layer on the polygon source draws those cut edges like any other edge, so a Russia or Fiji in buckets 1 to 3 gets a short straight contour tick along 180° that is not a border. The fill's `--map-border` outline draws the same tick today at about 2:1; the contour draws it at 3.4:1 or more.
  - Default: ship the layer as specified and look at it (acceptance below).
  - If the tick reads as a border: give the contour its own source instead. In `apps/next/src/client/overview/globe/atlas.ts` add a pure helper that turns `GlobeLand` into one `MultiLineString` feature per country (`id` and `properties.id` as in the land data), made of each polygon ring cut wherever two consecutive points both have `|lon| = 180`; add it as source `globe-country-outlines` with `promoteId: 'id'`, point `globe-visit-contour` at it, and set the same `bucket` feature state on it in the loop at `maplibre-globe.tsx:415-421`. Unit-test the helper: Russia's output has no segment with both ends at `|lon| = 180`, and a country without a cut keeps every ring segment.

### Acceptance
- In both themes and all five accents, a country visited once is visibly outlined against water and against unvisited land on the card and in Fullscreen.
- Legend and country-list swatches for buckets 1 to 3 show the same outline; bucket 4 does not.
- The contour does not appear on unvisited or ghost countries.
- Check the visual weight at 1440px with a board fixture (`/dev/overview?fixture=board` and `&theme=dark`): many bucket 1 to 3 neighbours should read as outlined regions, not as a mesh.
- With Russia in buckets 1 to 3 (add a flight to a Russian airport if the fixture has none), turn the globe to the Bering Strait on the card and in Fullscreen zoomed in: no contour line runs along 180° through Chukotka, or the owner has seen it and accepted it. Otherwise apply the outline-source fallback under Edge states.

### Size / Risk
M / medium. The risk is visual weight where many weakly visited countries share borders (Europe).

### Decision
Which buckets get the contour. Recommended default: 1 to 3, matching `heatIsWeak` and `DESIGN.md:165`. Alternative: bucket 1 only (lighter, leaves buckets 2 and 3 under 3:1 with only the border as cue).

---

## A7. Section headers block page scrolling on touch from 701px

### Status
confirmed from source. Not exercised on a touch device.

### Evidence
- `apps/next/src/client/overview/layout/layout.css:21-31`: `.ov3-section-header { height: 44px; cursor: grab; touch-action: none; }`.
- `layout.css:32-35`: `.ov3-section-header :is(button, a, input, select, textarea, [data-reorder-control]) { touch-action: auto; cursor: auto; }`. The `touch-action` half cannot restore scrolling: the effective touch action is the intersection with ancestors, so a touch that starts on a header button is still `none`. The `cursor` half is live: it beats `.ui-button { cursor: pointer }` (0,1,1 against 0,1,0) and stops the header's `cursor: grab` from inheriting into the controls, so the options button and the controls slot show the default arrow today.
- `apps/next/src/client/overview/layout/use-reorder.ts:216-313`: for a coarse pointer the drag starts after a 400ms hold; 8px of movement before that stops the gesture; a non-passive window `touchmove` listener calls `preventDefault` only once the drag is active.
- `apps/next/src/client/overview/mobile/mobile.css:9`: phone tiles use the same hook with `touch-action: pan-y` and scroll normally.

### Root cause
The header reserves all touch gestures in CSS before the hold has decided anything, although the hook is built so that movement before activation is a scroll (ADR 0013:79: "before activation a touch move is a scroll that cancels the long-press"). On a tablet or touch laptop every swipe that starts on a 44px header strip does nothing.

### Tests
- Existing: `apps/next/src/client/overview/layout/use-reorder.test.tsx` drives only `pointerType: 'mouse'`.
- Add characterization tests to `use-reorder.test.tsx` for `pointerType: 'touch'` with fake timers: an 8px move before 400ms ends the gesture and a following `touchmove` is not default-prevented; a 400ms hold activates the drag and a following `touchmove` is default-prevented. These pass today and protect the behaviour the CSS change relies on.
- Add to `apps/next/tests/overview-adapt.test.ts` with `hasTouch: true` at 1024x768 (seeded account, so section headers exist):
  - the computed `touch-action` of a `.ov3-section-header` is `pan-y` and no ancestor up to `body` computes `none` (fails today: `none`). This is the only check of the CSS rule; no vitest greps `layout.css`;
  - a vertical touch swipe starting on the header title (`.ov3-section-title`) scrolls the page by at least 100px (fails today). Do not start a swipe on the options button: it is a Radix `DropdownMenu` trigger (`apps/next/src/client/ui/menu.tsx`), which opens on pointer down, so a touch there opens the menu before any scroll, today and after this change;
  - the computed `cursor` of `[data-section-options]` is still `auto` (passes today; it fails if the child rule is deleted instead of trimmed).

### Contract
- `DESIGN.md:557` ("Headers/tiles reorder through a 400ms coarse-pointer hold; 8px movement before activation cancels it, while a fine pointer activates at 4px.") stays true; no edit.
- ADR 0013:79: replace the last sentence `Section headers keep interactive children touch-action: auto because native touch dragging requires the handle to be reserved before pointerdown.` with `Section headers and tiles use touch-action: pan-y, so a swipe that starts on one scrolls the page and cancels the hold; once the 400ms hold activates the drag, the window touchmove listener prevents scrolling.`

### Change
`apps/next/src/client/overview/layout/layout.css`:
- line 30: `touch-action: none` becomes `touch-action: pan-y`;
- in the rule at 32-35 delete only the `touch-action: auto` declaration (line 33). Keep the rule and its `cursor: auto`: deleting the whole rule would turn the options button's cursor into a pointer and let `grab` inherit into the `[data-reorder-control]` slot, a visible desktop change this finding does not ask for;
- keep `.ov3-frame[data-dragging] .ov3-section-header { touch-action: none }` (36-40).

No change to `use-reorder.ts`.

Edge states: phone tiles are unaffected (already `pan-y`). Mouse drag on desktop is unaffected (`touch-action` does not apply to mouse). The menu (Move up, Move down, Hide) in `section-frame.tsx` remains the keyboard path. Reduced motion, themes and data volume are not involved.

### Acceptance
- On a touch screen at 701px and wider, a vertical swipe starting on a section header's grip, title or empty strip scrolls the page. (The options button opens its menu on touch down, as it does today; the header carries no other control, since no section passes `controls` to `SectionFrame`.)
- Hold for 400ms then drag still reorders, vertically and across lanes.
- Verified on a real touch device (iPad Safari in particular) and with a pen.

### Size / Risk
S / low to medium. The risk is a browser starting a native pan during the hold-then-drag; tiles already work this way on phones.

### Decision
None.

---

## A8. Reduced motion removes the replay with no other way to see routes over time

### Status
confirmed. No written line requires hiding the scrubber; `DESIGN.md:543` says only "Reduced motion never plays".

### Evidence
- `apps/next/src/client/overview/globe/replay-transport.tsx:130`: `if (reduced || !timeline.length) return null`.
- `apps/next/src/client/overview/globe/maplibre-globe.tsx:483-486`: `props.reduced || props.still || !props.timeline.length ? true : ['in', ['get', 'key'], ['literal', revealed]]`, so with reduced motion every route is always lit.
- `apps/next/src/client/overview/globe/use-replay.ts`: the animation frame loop never runs when `paused || reduced`; `seek(time, phase)` works regardless.
- `apps/next/src/client/overview/globe/globe.tsx`: `ReplayTransport` receives `setPaused`, which sets `playing`, `started` and `bus.setReplayStarted`; `still={!started}` goes to the map.
- Three facts in the current code that the change must respect (each is a trap if missed):
  - `globe.tsx:79` is `useState(true)`: `reduced` is assumed `true` until an effect reads the media query, and Overview is server-rendered with its payload (`apps/next/src/app/(member)/overview/page.tsx`). Today that is harmless because a reduced transport renders nothing. Once reduced motion renders a button, the server HTML and the first paint would show "Month by month" to every member, then swap to "Replay".
  - `GlobeCard` renders `bottomLeft` in the card and again inside the Fullscreen dialog (`globe-card.tsx:76-80`, `:91-115`), and the dialog mounts its content only while open (`apps/next/src/client/ui/dialog.tsx`). So a second `ReplayTransport` mounts every time Fullscreen opens; anything done "on mount" in the transport also runs then.
  - `createReplaySchedule` works modulo the duration (`replay.ts:99-110`): `seek(durationMs)` is the start of the next loop, with position 0, no arcs lit and `timeMs` 0, so the first month. A "whole timeline" time must stay below `durationMs`.

### Root cause
The whole transport is treated as animation. The month scrubber is a manual control and moves nothing on its own, but it is removed together with Play.

### Tests
- Existing: `apps/next/src/client/overview/globe/replay-transport.test.tsx` (3 tests, all `reduced: false`); `use-replay.test.tsx`; `replay.test.ts`. None assert that reduced renders nothing.
- Add to `replay-transport.test.tsx` (all fail today because nothing renders):
  - `reduced: true, started: false`: one button with text "Month by month" (RU «По месяцам») and name "Show routes month by month" (RU «Показать маршруты по месяцам»); no Replay, Play or Pause button;
  - clicking it calls `onOpen`, seeks with phase `'commit'` to the end of the last month, and moves focus to the slider;
  - `reduced: true, started: true`: the month button and the slider render, no play or pause button; ArrowLeft seeks to the end of the previous month;
  - `reduced: true` with a single month: nothing renders;
  - `setPaused` is never called under reduced motion;
  - mounting with `reduced: true, started: true` calls `seek` zero times (the transport never seeks on mount; see Change 3).
- Add to `replay.test.ts`, on a timeline with a first-of-month item, a last-day-of-month item, an empty month between two flown months and a month-resolution item (`date: '2024-07'`): for every month index `i`, with `t = monthEndMs(timeline, candidates, i, durationMs)`:
  - `0 <= t < durationMs`;
  - `monthAt(timeline, t, durationMs)` is `candidates[i].month`;
  - after `schedule.seek(t)`, `schedule.advance(t)` has `arcs` equal to the keys of every item whose month is `candidates[i].month` or earlier, none later, and `planes` empty. For the last index that is every item (this is the case `durationMs` itself would fail).
- Add to `maplibre-globe.test.tsx`: with `reduced: true, still: false` and a non-empty `timeline` the route `line-opacity` uses the `['in', …]` expression; with `still: true` it is fully lit. (`makeProps()` has an empty timeline, which is lit either way, so pass one.)
- Add to `apps/next/tests/overview-adapt.test.ts` (seeded account; its flights span April 2023 to March 2024, twelve months):
  - without emulation, the HTML of `GET /overview` (`page.request.get`) contains neither `replay-start` nor `replay-transport` (passes today; fails if the transport renders before the motion preference is read);
  - with `page.emulateMedia({ reducedMotion: 'reduce' })`: a button named "Show routes month by month" is visible and no Replay, Play or Pause button exists; clicking it focuses a slider named "Month" at its maximum; ArrowLeft lowers the slider's value; read the card's `.replay-month` label at that point, open Fullscreen, and the dialog's `.replay-month` shows that same label (if the dialog's transport reseeks on mount, both jump back to the last month and this fails).

### Contract
`DESIGN.md:543`: replace `Reduced motion never plays.` with `Reduced motion never plays: the transport is one labelled button (По месяцам / Month by month, named "Show routes month by month") that opens the month scrubber with no Play control; choosing a month lights the routes flown up to the end of that month at once, with no planes.` The later sentence "Reduced motion uses the same single-route glyph treatment." stays.

### Change
1. `apps/next/src/client/overview/globe/replay.ts`: export `monthEndMs(timeline, candidates, index, durationMs)`, a time inside month `index` that lies after every item of that month and before the next month:
   - `floor` is the largest of `candidates[index].startMs` and the `startMs` of every timeline item whose `month` is `candidates[index].month` (a month with no flights, and a month-resolution item, both give the month's own start);
   - `ceiling` is `candidates[index + 1]?.startMs ?? durationMs`;
   - return `(floor + ceiling) / 2`.
   - Never return `durationMs` itself, also not for the last month: the schedule takes time modulo the duration, so `seek(durationMs)` lights nothing and reports the first month. The midpoint is always below `durationMs`, because every item starts before it (`buildTimeline` maps the end of the last month to `durationMs`).
   - With this time, `reset` lights exactly the items that start before it and `advance` launches nothing, so no plane is created.
2. `apps/next/src/client/overview/globe/replay-transport.tsx`:
   - new prop `onOpen: () => void`; new ref `range` on the `<input type="range">`.
   - line 130: `if (!timeline.length || (reduced && candidates.length < 2)) return null`.
   - a local `const at = (startMs: number) => reduced ? monthEndMs(timeline, candidates, candidates.findIndex((item) => item.startMs === startMs), durationMs) : startMs`, applied to the times passed to `seek` in `change` (75), in `finish` for the commit branch (83) and in the slider's `onPointerDown` (206). The cancel branch keeps `current.origin`. `draft` and `drag.current.value` keep holding the candidate's `startMs`, so `value` and `index` are unchanged.
   - reduced still state (`reduced && !started`): `<div className="replay-transport" data-still="">` with one dense `Button` (class `replay-start`), no icon, text EN `Month by month` / RU `По месяцам`, `aria-label` EN `Show routes month by month` / RU `Показать маршруты по месяцам`. On click: `setExpanded(true)`, `seek(at(candidates[candidates.length - 1].startMs), 'commit')`, `onOpen()`, and set a handoff flag so that the existing `started` effect (42-47) focuses `range` instead of `play`.
   - reduced started state: the existing transport without the play and pause `Button` (165-181). The slider's `aria-label` is EN `Month` / RU `Месяц` under reduced motion ("Replay month" / «Месяц повтора» otherwise).
   - The transport never seeks on mount. A second instance mounts whenever Fullscreen opens, on the same clock, and a mount-time seek there would throw away the month the member chose. The "new filter starts fully lit" seek belongs to the clock's owner (step 3).
3. `apps/next/src/client/overview/globe/globe.tsx`:
   - pass `onOpen={() => setStarted(true)}`. Do not set `playing` and do not call `bus.setReplayStarted(true)` (nothing reads `replayStarted` today: `store/ui-bus.ts` only stores it).
   - Do not render the transport until the motion preference has been read. `reduced` starts as `true` (line 79) and the effect at 82-88 corrects it after mount; add a second state, for example `const [motionRead, setMotionRead] = useState(false)`, set it to `true` inside the same `change` function, and pass `bottomLeft` only when `motionRead` (and the scope is not ground). The server HTML and the first paint then carry no transport, exactly as today, and "Month by month" is never shown to a member who has not asked for reduced motion. `useReplay` and `GlobeSurface` keep receiving `reduced` as they do now.
   - Add the owner's reseek: `useEffect(() => { if (!reduced || !started || !timeline.length) return; const months = monthCandidates(timeline, durationMs); seek(monthEndMs(timeline, months, months.length - 1, durationMs), 'commit') }, [reduced, started, seek, timeline, durationMs])` with `const { seek } = replay`. `seek` is stable for one timeline (`use-replay.ts:122-130`) and changes when a filter or new data replaces the timeline, which is exactly when the clock is back at 0 with nothing lit. So under reduced motion a new filter, and turning reduced motion on mid-replay, both land on the last month with every route lit; opening or closing Fullscreen changes none of the dependencies and keeps the chosen month. The button's own seek in step 2 stays, so the first frame after the click is already lit; this effect repeating it is harmless. After a filter change the re-keyed transport renders once at time 0 before this effect runs; if the month label visibly flips from the first month to the last in the browser check, make this one a `useLayoutEffect` (the file is a client component and `chapter-card.tsx` already uses one).
4. `apps/next/src/client/overview/globe/maplibre-globe.tsx:484`: remove `props.reduced ||` from the `lit` condition. The still state stays fully lit, and planes keep the static single-route glyph (582-599 already branches on `props.reduced`).
5. `apps/next/src/client/overview/globe/globe.css`: no new rules expected. The reduced-motion block at 285-289 already removes the scrubber's transition, and every transport selector is by class (`.replay-play`, `.replay-month`, `.replay-scrubber`), none by position, so dropping the play button needs no CSS.

Edge states
- First paint and server HTML: no transport, as today; it appears once the motion preference is read.
- No flights and a zero-result filter: empty timeline, nothing renders (unchanged).
- One flight, or all flights in one month: nothing renders under reduced motion; without reduced motion Replay is unchanged.
- A filter applied while the reduced scrubber is in use: the new set starts on its last month with every route lit (owner's reseek); the transport is re-keyed and collapses, as it does today. If the filter leaves a single month the transport disappears and every route stays lit.
- 5000 flights: one slider step per month (a few hundred at most); each step is one `seek`.
- Ground scope: the transport is not rendered (`globe.tsx`), unchanged.
- Phone (<=700px) and coarse pointers: the scrubber shows only while expanded; the button opens it expanded. The slider is 44px tall (`globe.css:236-241`).
- Dark theme: no new colours.
- Fullscreen: the dialog mounts its own transport on the shared clock; opening or closing it keeps the chosen month, and the dialog's scrubber starts collapsed behind its month button.
- The user turns reduced motion on while a replay runs: `useReplay` stops the loop, the transport switches to the reduced started layout and the owner's reseek moves to the last month with every route lit. Turning it off again resumes the replay from there (`playing` was never cleared).

### Acceptance
- With `prefers-reduced-motion: reduce`, the globe shows a "Month by month" button; pressing it opens the month scrubber with the last month selected and every route lit; moving the slider lights exactly the routes flown through the chosen month, instantly, with no planes and no animation frame loop.
- No Play or Pause control exists under reduced motion.
- Without reduced motion the transport is unchanged, and "Month by month" never appears, not in the server HTML and not for a frame before hydration.
- Opening Fullscreen keeps the month chosen on the card; a new filter starts on its last month with every route lit.
- EN and RU strings render as specified.

### Size / Risk
M / medium. Touches the transport, the clock's owner, the map's lit rule and the replay helpers. The three traps listed under Evidence (assumed-reduced first render, second transport in Fullscreen, modulo at `durationMs`) each produce a wrong result that unit tests of the transport alone do not show.

### Decision
Add the manual month scrubber under reduced motion, or keep the transport absent. Recommended default: add it. The alternative is S: keep the code and add to `DESIGN.md:543` "Under reduced motion the transport is absent and every route is shown."

---

## A9. Smaller findings

### Status
Six sub-items: three confirmed with a change, two intentional (document only), one confirmed with no action recommended.

### A9.1 Dead `:focus-visible` rule on the globe canvas
- Status: confirmed. `apps/next/src/client/overview/globe/globe.css:166-169` styles focus on a canvas that has `tabIndex` -1 inside an `aria-hidden` host.
- Change: none here; A3 makes the rule live. If A3 is declined, delete lines 166-169.
- Tests: covered by A3's Playwright focus-ring check.

### A9.2 `aria-hidden` airline legend with clickable rows
- Status: intentional. `apps/next/src/client/overview/sections/rankings/airline-ring.tsx:180` is `<ul className="ov3-airline-legend" aria-hidden="true">` and its `<li>` rows have `onClick` (186-197).
- Why intentional: `DESIGN.md:596` names "a ring wedge or legend row" as the pick targets; the ring is the keyboard and assistive path (`KuukiChart` with `keyStops={stops}` at 130 and the "Only …" action at 137-146), and the chapter's table in `apps/next/src/client/overview/sections/rankings/section.tsx` carries name, flights and share. ADR 0013:61 records the same pattern for NextUp ("the stub is `aria-hidden` and a pointer-only shortcut to the same flight").
- Change: no code. Add to ADR 0013 next to the Rankings notes: `The airline legend is aria-hidden and its rows are a pointer-only shortcut to picking the same airline on the ring; the ring's key stops and the chapter table are the keyboard and screen-reader path.`
- Tests: none to add.

### A9.3 Toast region breakpoint is 700px, the app's is 701px
- Status: confirmed. `apps/next/src/client/ui/ui.css:1133`: `@media (min-width: 700px)`. The shell is mobile at `(max-width: 700px)` and desktop at `(min-width: 701px)`, so at exactly 700px the toast takes its desktop position over the mobile tab bar.
- Contract, two lines: `DESIGN.md:482` says "bottom-right at 24px from 700px up"; change to "from 701px up". `DESIGN.md:523` says of the ticket "stub beside the main block from 700px up"; change to "from 701px up" (it describes `signature.css:129`, the third file below).
- Change, all three in one commit, because the test below fails until none is left: `ui.css:1133` becomes `@media (min-width: 701px)`; the import dock is hosted in the toast region, so `apps/next/src/client/import/import-dock.css:6` becomes the same; `apps/next/src/client/signature/signature.css:129` (the `Ticket` stub, used by the capture flight form and the import review rows) has the same off-by-one and becomes the same. At a 700px viewport the ticket then stacks its stub under the route, like the rest of the phone layout.
- Tests: add a CSS-source invariant (for example `apps/next/src/app/breakpoints.test.ts`, built like `side-stripes.test.ts`) asserting no CSS file under `apps/next/src` contains `(min-width: 700px)`. Fails today on three files. No browser test covers a 700px-wide viewport for these three surfaces, so this is the owning test.

### A9.4 Literal z-index 40 and 55
- Status: intentional. `apps/next/src/client/overview/layout/layout.css:56` (`.ov3-ghost`, 40) and `apps/next/src/client/overview/charts/chart-theme.css:10` (`.kc-tooltip`, 55).
- Why intentional: `DESIGN.md:207` defines the scale as "literals in the CSS, lowest to highest" (floating action bar 40, combobox and calendar popovers 55). Both values sit on existing levels and both files are on the allow-list of `apps/next/src/app/floating-layers.test.ts`. Only three `--z-*` tokens exist and they are for the shell.
- Change: no code. In `DESIGN.md:207` name the two users: "floating action bar and the Overview drag ghost 40" and "combobox, calendar popovers and chart tooltips 55".

### A9.5 Literal px spacing instead of `--space-*` tokens
- Status: confirmed, no action recommended. Across the Overview CSS, 137 spacing declarations use a literal that equals a token value and 89 use a token (the audit counted 123 and 68). Heaviest files: `hero.css` 27, `chapter-card.css` 24, `page.css` 22, `records.css` 14, `filters.css` 13, `layout.css` 13.
- Contract: `DESIGN.md:188` lists the tokens and does not require them over literals. The values are identical, so nothing is visible.
- Change: none as a sweep; it would touch every Overview stylesheet and collide with every other package. Use tokens in lines that other fixes rewrite.

### A9.6 Three literal 10px radii
- Status: one confirmed, two intentional.
- `apps/next/src/client/overview/sections/records/records.css:7`: `.ov3-record-inset { border-radius: 10px }` becomes `border-radius: var(--radius-sm)` (`--radius-sm` is 10px; no visual change).
- `apps/next/src/client/overview/charts/chart-theme.css:162` and `:174`: the arc-brush thumb's radius, tied to the thumb's 10px width as a pill shape, not the control radius. Leave.

### Tests (A9 overall)
The breakpoint test in A9.3 is the only new test. `floating-layers.test.ts` continues to guard A9.4.

### Acceptance
- At a 700px-wide viewport a toast and the import dock sit in the mobile position, above the tab bar, and a ticket stacks its stub under the route.
- `.ov3-record-inset` renders unchanged.
- `DESIGN.md:207`, `DESIGN.md:482`, `DESIGN.md:523` and ADR 0013 carry the wording above.

### Size / Risk
S / low.

### Decision
Token sweep for spacing (A9.5). Recommended default: do not sweep.

---

## Carried gaps

`CODING_STANDARDS.md` (review call 2): a gap handed to a later task becomes a failing test or an issue file under `.scratch/`, not only a note. This package leaves three. File each as `.scratch/overview-audit-adapt/issues/NN-<slug>.md` with a `Status:` line (`docs/agents/issue-tracker.md`), or under the directory the orchestrator names for this audit, in the same change that lands the item it comes from.

| From | Gap | Why it is not fixed here |
| --- | --- | --- |
| A1 | `.ov3-card-chart-header { height: 32px }` (`chapter-card.css:116-123`) is a px box around rem text (13/18). | Not reported by the audit and not clipped by `overflow`; the A1 Playwright run at 200% shows whether the caption or toggle overflows the 32px strip. File it only if it does. |
| A2 | On a touch screen whose primary pointer is fine (a touch laptop), a one-finger touch on the globe card neither scrolls the page nor turns the globe: the wrappers keep `touch-action: none` and cooperative gestures ask for two fingers. | The audit measured phones. Widening A2's CSS rule from `(pointer: coarse)` to every non-fullscreen card would let the page scroll there, but a pen and a hybrid device need checking on hardware. |
| A3 | The globe's route card (flights and average distance of a clicked route, "Only this route") opens only from a pointer click on a route line. | Filtering by a route and its flight count have keyboard paths (Routes chapter, Rankings > Routes, the Filter panel). The average distance alone has none. Choosing a route from the focused canvas needs its own design. |

---

## Shared files

Files this package edits that other packages are likely to touch as well:

| File | Items here | Note |
| --- | --- | --- |
| `apps/next/src/client/ui/ui.css` | A4, A9.3 | Shared controls: dense Button hit area (95, 109) and toast breakpoint (1133). |
| `apps/next/src/client/maps/mapcn.tsx` | A3 | Shared with the Passport atlas; the new prop is opt-in. |
| `apps/next/src/client/overview/layout/chapter-card.css` | A1 | Every chapter's geometry; any other change to hero, caption or "Only …" must be rebased on A1. |
| `apps/next/src/client/overview/layout/layout.css` | A7 | Lines 30 and 33 only; the rule at 32-35 stays for its `cursor`. |
| `apps/next/src/client/overview/page/page.css` | A5 | One declaration on `.ov3-globe-band`. |
| `apps/next/src/client/overview/globe/globe.css` | A2, A3, A6 | Three separate rule additions. |
| `apps/next/src/client/overview/globe/maplibre-globe.tsx` and `maplibre-globe.test.tsx` | A2, A3, A6, A8 | Land these in the order A2, A3, A6, A8 or in one branch; all four edit the same file. |
| `apps/next/src/client/overview/globe/gestures.ts` | A2 (A3 fallback) | Signature changes; the test mock in `maplibre-globe.test.tsx` follows. |
| `apps/next/src/client/overview/globe/replay-transport.tsx`, `replay.ts`, `globe.tsx` | A8 | `globe.tsx` gains the motion-read guard and the owner's reseek; the transport gains the reduced layouts. |
| `apps/next/src/client/overview/globe/globe-card.tsx`, `country-list.tsx` | A6 | Swatch attribute only. |
| `apps/next/src/lib/map-buckets.ts` | A6 | New `bucketIsWeak`. |
| `apps/next/src/client/overview/sections/records/records.css` | A9.6 | One declaration. |
| `apps/next/src/client/import/import-dock.css`, `apps/next/src/client/signature/signature.css` | A9.3 | Outside the Overview; breakpoint only. `signature.css` styles the `Ticket` in capture and import review. |
| `apps/next/src/app/tokens.test.ts` | A6 | Adds a guard; `styles.css` itself is not edited by this package. |
| `apps/next/tests/map.test.ts` | A2, A3 | Existing globe browser tests. |
| `apps/next/tests/overview-adapt.test.ts` (new) | A1, A4, A5, A7, A8 | |
| `DESIGN.md` | lines 155, 184, 207, 482, 523, 535, 541, 543, 555, 576, 577 | Very long lines; edit by exact sentence, never rewrap. Line 541 is edited by A2 and A3. |
| `docs/adr/0013-overview-journal-and-maps-client-decisions.md` | lines 76, 79, 142, 148, plus one new sentence for A9.2 | |
| `.scratch/overview-audit-adapt/issues/` (new) | carried gaps | See "Carried gaps" above. |

New vitest files in this package: `layout/chapter-card-css.test.ts` (A1), `globe/gestures.test.ts` (A2, A3), `maps/mapcn.test.tsx` (A3), `app/breakpoints.test.ts` (A9.3), and `globe-card.test.tsx` / `country-list.test.tsx` if absent (A6). There is no `ui-css.test.ts`, `page-css.test.ts`, `layout-css.test.ts` or `globe-css.test.ts`: those single-declaration checks live in Playwright (see the test conventions).

Not edited by this package but relevant: `apps/next/src/app/styles.css` (tokens; no change), `apps/next/src/client/overview/copy.ts` (new strings for A3 and A8 are written inline with the locale ternary, as the neighbouring code does; move them here only if another package centralizes globe copy).
