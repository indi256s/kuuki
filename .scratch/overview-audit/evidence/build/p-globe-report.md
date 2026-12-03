# p-globe report: globe engine, replay and maps

Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`. Paths below are relative to it unless absolute. `OV` = `apps/next/src/client/overview`.

Status in one line: A2, A3, A6, A8, S12, T6 and C9 are done in this area. S11 is done in this area but is not live until q-hero-page passes one prop. T10 is partial: T10a and T10c are done, T10b step 2 (one map instance) is deferred as the spec says. Nothing was run in a browser.

## Done

### A2 Touch card: a vertical swipe scrolls the page
- `OV/globe/gestures.ts` (rewritten): exports `gestureAxis` and a four-argument `attachGlobeGestures(map, host, fullscreen, coarse)`. On the touch card (`coarse && !fullscreen`) MapLibre's drag pan is off; the host listens for `pointerdown` / `pointermove` (touch only, one pointer, axis locked after 10px) and the window for `pointerup` / `pointercancel`. A horizontal lock spins longitude with `map.jumpTo({ center }, { originalEvent })`; a vertical drag is left to the browser. Fine pointers and Fullscreen keep the free drag and add no host listeners.
- `OV/globe/maplibre-globe.tsx`: the gestures effect passes `host.current` and returns the cleanup.
- `OV/globe/globe.css`: `@media (pointer: coarse)` rule that sets `touch-action: pan-y !important` on the four wrappers inside `.globe-card:not(.globe-card-fullscreen)`.
- Tests: new `OV/globe/gestures.test.ts` (axis threshold, coarse card, mouse ignored on the touch card, fine and Fullscreen, cooperative gestures, cleanup).

### A3 Keyboard path to the globe
- `apps/next/src/client/maps/mapcn.tsx`: optional prop `keyboard?: { label: string; describedBy?: string }`. With it the canvas gets `tabIndex 0`, `role="application"`, the label and `aria-describedby`, and the host drops `aria-hidden`; the cleanup restores what MapLibre had set. Without it nothing changes (Passport atlas path).
- `OV/globe/gestures.ts`: in every mode a `keydown` listener on the canvas turns plain arrow keys into `map.panBy(offset, { duration: 300 }, { originalEvent })`, with `preventDefault` and `stopPropagation` so MapLibre's own handler does not pan a second time. Modified arrows and all other keys are left alone (plus and minus stay with MapLibre). The function now always returns a cleanup.
- `OV/globe/maplibre-globe.tsx`: passes `keyboard={{ label, describedBy }}` and renders the sr-only key hint (`useId`).
- `OV/globe/globe.css`: `visibility: hidden` on `.globe-webgl-layer` until `data-webgl-ready`, so the canvas is not an invisible tab stop while loading; `border-radius: var(--radius-md)` on the card canvas focus ring. This also settles A9.1 (the dead `:focus-visible` rule is now live).
- Tests: new `apps/next/src/client/maps/mapcn.test.tsx`; arrow-key cases in `gestures.test.ts`; `maplibre-globe.test.tsx` asserts the prop (Globe / Глобус) and the description.

### A6 Contour for weak buckets
- `OV/globe/maplibre-globe.tsx`: new line layer `globe-visit-contour` (index 8 of `layers`) on the country source, after the ghost layer and before the ground lines, 1px, visible for feature-state buckets 1 to 3; its colour is the resolved `--heat-contour`, set in the theme effect. Microstate dots get a 1px stroke in the same colour for buckets 1 to 3.
- `OV/globe/globe-card.tsx`: legend swatches carry `data-weak` for buckets 1 to 3.
- `OV/globe/globe.css`: `.globe-legend li span[data-weak], .globe-country-swatch[data-weak]` get the inset 1px `--heat-contour` ring (p-country already put `data-weak` on the country-list swatch).
- Tests: layer order, paint, colour, microstate stroke and cleanup in `maplibre-globe.test.tsx`; legend swatches in the new `OV/globe/globe-card.test.tsx`.
- Already present from other areas, checked: `bucketIsWeak` and its test in `apps/next/src/lib/`, and the 3:1 guard of `--heat-contour` against `--map-water` and `--map-land` in `apps/next/src/app/tokens.test.ts:202-209`.
- Not built: the separate outline source for the antimeridian cut (spec default is to ship the layer and look; see Browser checks).

### A8 Month scrubber under reduced motion
- `OV/globe/replay.ts`: `monthEndMs(timeline, candidates, index, durationMs)`, a time inside the month, after its last item and always below `durationMs`.
- `OV/globe/replay-transport.tsx` (rewritten): new required prop `onOpen`. Under reduced motion the still state is one button, text Month by month / По месяцам, named Show routes month by month / Показать маршруты по месяцам; clicking it expands the scrubber, seeks to the end of the last month, calls `onOpen` and hands focus to the slider. The started state has no Play or Pause; the slider is named Month / Месяц; every seek goes to a month end. With fewer than two months nothing renders. The transport never seeks on mount.
- `OV/globe/globe.tsx`: the transport is not rendered until the motion preference has been read (no transport in server HTML or the first paint); `onOpen={() => setStarted(true)}`; the owner reseeks to the end of the last month whenever the timeline changes under reduced motion.
- `OV/globe/maplibre-globe.tsx`: `props.reduced` removed from the "fully lit" test, so the chosen month lights its routes.
- Tests: `replay.test.ts` (month ends over first-of-month, last-day, empty-month and month-resolution items), `replay-transport.test.tsx` (four tests covering the spec's six reduced-motion cases), `maplibre-globe.test.tsx` (lit expression under reduced against still).

### S11 Empty-account globe (this area's part)
- `OV/globe/camera.ts`: `restCenter(offsetMinutes)` gives `[time-zone longitude, 20]`; `maplibre-globe.tsx` uses it when there is no centroid (was `[0, 0]`). This part is live now.
- `OV/globe/globe-card.tsx`: prop `bare`. A bare card has no legend, no Fullscreen button and no dialog; a card that becomes bare while Fullscreen is open closes it and tells the page once.
- `OV/globe/globe.tsx`: `OverviewGlobe` takes `blank?: boolean` and passes it as `bare`.
- Not live yet: the page still renders `<OverviewGlobe>` without `blank`. That file is q-hero-page's; see Requests. Until then the first-run globe keeps its legend and Fullscreen.
- Tests: `camera.test.ts`, the time-zone fallback in `maplibre-globe.test.tsx`, four `bare` cases in `globe-card.test.tsx`.

### S12 Scrubber affordance (part b only)
- `OV/globe/replay-transport.tsx`: the month button carries a `ChevronsUpDown` icon.
- `OV/globe/globe.css`: grid placement that puts the icon after the label.
- Test: the button holds an `svg` and still toggles `aria-expanded`.

### T6 Repeatable framing
- `OV/globe/maplibre-globe.tsx`, camera effect: the first framing of a map instance is a jump; a later framing flight records that it is settling, and a resize that interrupts it lands on the target. The flag is read before the zoom limits are reset.
- Tests: four cases in `maplibre-globe.test.tsx` (first framing jumps, interrupted, settled, clamped by `setMinZoom`); new `packages/shared/src/overview/globe.test.ts` pins the centroid rule (flights, weighting, cancelling airports, ground scope).

### T10 Fullscreen
- T10a done. `OV/globe/globe-card.tsx`: the dialog gets `closeButton={false}` and the fullscreen surface gets a Close button in the top-right corner (existing `S.close` string). `OV/globe/globe.css`: the dialog header is visually hidden; the fullscreen filter corner is limited by the measured `--ov-filter-reserve` (desktop rule before the phone block, phone variant inside it). Tests in `globe-card.test.tsx`, EN and RU.
- T10b step 1 comes with T6 (no 600ms flight before `idle`). Step 2 (one map instance for card and dialog) is not done; the spec files it as a separate issue. "Loading globe…" still shows on every open.
- T10c done. `OV/globe/replay.ts`: `replayVisits(countries, timeline, arcs, airports)`. `OV/globe/maplibre-globe.tsx`: feature state moved to its own effect that follows the replay, writes only what changed and compares against `map.getFeatureState`. Tests in `replay.test.ts` and `maplibre-globe.test.tsx`.

### C9 Slider value text (this area's part)
- `OV/globe/replay-transport.tsx`: `aria-valuetext` is `formatMonthYear(locale, month)` ("March 2020" / «март 2020 г.») in place of the raw `2020-03`. Asserted in `replay-transport.test.tsx`.

### C8 follow-up in my test
- `OV/globe/maplibre-globe.test.tsx`: the route-card label assertions now read `CDG ↔ LHR` (p-country changed the card).

## Deviations from spec

1. S11, `globe-card.tsx`. The spec's `useEffect(() => { if (bare && open) changeOpen(false) }, [bare, open])` is rejected by oxlint (`react/set-state-in-effect`). Built instead: `open` is reset during render (`if (bare && open) setOpen(false)`, the pattern `ui/use-transition-presence.ts` uses) and an effect with a `wasOpen` ref calls `onFullscreenChange(false)` once. Same result: dialog gone, page told once, never told when the card was not open.
2. A8, `globe.tsx`. The owner's reseek is a `useLayoutEffect`. The spec gives `useEffect` and names `useLayoutEffect` as the fix if the month label flashes in the browser check. No browser check was possible, so the fallback was taken up front.
3. A8, `globe.tsx`. One state object `{ reduced, read }` in place of a second `motionRead` state. Same behaviour.
4. T10c, `maplibre-globe.tsx`. One `totals = props.still || !props.timeline.length` feeds both the route lighting and the fills, without `props.reduced`, because A8 landed in the same pass. So under reduced motion the fills follow the chosen month too, and the contract sentence should read "A still or finished map shows the totals." The effect's dependencies also include `props.airports`.
5. S11, `globe-card.tsx`. The `.globe-top-right` and `.globe-bottom` wrappers are no longer rendered when they would be empty (a bare card). Before, they were always in the DOM.
6. S11, existing test. `maplibre-globe.test.tsx` asserted latitude 0 for the no-centroid case; it now asserts 20. The spec said that test did not assert the origin.
7. A6. The antimeridian outline-source fallback in `atlas.ts` is not built (spec default).
8. T10b step 2 is not built (spec: separate issue).
9. The task note said `state.md` removes a live region from `replay-transport.tsx`. That file had none, so nothing was removed.
10. Small ones: the handoff flag in `replay-transport.tsx` is a ref typed `'play' | 'range' | null`; the arrow-key offsets are held in a `Map`; `globe.test.ts` and `globe-card.test.tsx` have a few cases beyond the ones the specs list.

## Exports other areas will consume

- `OV/globe/globe.tsx`: `OverviewGlobe` prop `blank?: boolean` (default off). Usage: `<OverviewGlobe blank={firstRun} topLeft={…} onFullscreenChange={…} />`.
- `OV/globe/globe-card.tsx`: `GlobeCardProps.bare?: boolean`. Usage: `<GlobeCard bare={blank} …>`.
- `OV/globe/replay-transport.tsx`: `ReplayTransport` prop `onOpen: () => void` (required). Usage: `onOpen={() => setStarted(true)}`.
- `OV/globe/gestures.ts`: `gestureAxis(dx: number, dy: number, threshold = 10): 'x' | 'y' | null`; `attachGlobeGestures(map: LibreMap, host: HTMLElement, fullscreen: boolean, coarse: boolean): () => void`. Usage: `return attachGlobeGestures(map, host.current, props.fullscreen, coarse)`.
- `OV/globe/camera.ts`: `restCenter(offsetMinutes: number): [number, number]`. Usage: `restCenter(new Date().getTimezoneOffset())`.
- `OV/globe/replay.ts`: `monthEndMs(timeline: TimelineItem[], candidates: Array<{ month: string; startMs: number }>, index: number, durationMs: number): number`. Usage: `seek(monthEndMs(timeline, months, months.length - 1, durationMs), 'commit')`.
- `OV/globe/replay.ts`: `replayVisits(countries: ReadonlyArray<{ code: string; visits: number }>, timeline: TimelineItem[], arcs: ReadonlySet<string>, airports: Readonly<Record<string, { country?: string | null } | undefined>>): Map<string, number>`. Usage: `replayVisits(props.globe.countries, props.timeline, props.replay.arcs, props.airports)`.
- `apps/next/src/client/maps/mapcn.tsx`: `Map` prop `keyboard?: { label: string; describedBy?: string }`. Usage: `<Map keyboard={{ label: 'Globe', describedBy: id }} …>`.

## Requests for other areas

- [q-hero-page] `apps/next/src/client/overview/page/overview-page.tsx` (line 280): pass `blank={firstRun}` to `<OverviewGlobe>`. Without it S11's legend and Fullscreen removal is not live.
- [q-hero-page] `apps/next/src/client/overview/page/overview-page.test.tsx` (the first-run-after-revalidation test, S11 test 4): before the revalidation a button named "Fullscreen" and the list named "Visits per country" exist; after it, once "Import flights" is visible, neither does.
- [q-hero-page] `apps/next/src/client/overview/page/page.css:78-80`: delete `.ov3-globe-region .globe-top-left { inline-size: calc(100% - 2 * var(--space-5) - var(--ov-filter-reserve, 120px)); }` (T10a: it can never match; the rule that does the job is now in `globe.css`). Check the phone override of the same selector at `page.css:265-268`, which is dead for the same reason.
- [docs] `DESIGN.md:541`: replace the one-finger-drag sentence (A2 wording in `specs/adapt.md:196`); add the named tab stop sentence (A3, `adapt.md:275`); add the framing centre sentence (T6, `specs/polish.md:323`).
- [docs] `DESIGN.md:543`: replace "Reduced motion never plays." (A8, `adapt.md:594`); replace the camera sentence (T6, `polish.md:324`); add the Close-in-corner sentence (T10a, `polish.md:582`); add the country-fill sentences (T10c, `polish.md:647`) with the last one as "A still or finished map shows the totals."
- [docs] `DESIGN.md:555`: replace the coarse-pointer sentence (A2, `adapt.md:195`).
- [docs] `DESIGN.md:155` and `DESIGN.md:184`: the two A6 edits (`adapt.md:443-444`).
- [docs] `DESIGN.md:622`: the S11 first-run sentence (`specs/state.md:763`).
- [docs] `docs/adr/0013-…md` lines 142, 148 and 157: the A3, A2 and T6 edits (`adapt.md:274`, `adapt.md:197`, `polish.md:325`).
- [docs] `.scratch/` issues, one each: A2 carried gap (touch laptop: a one-finger touch on the card neither scrolls nor turns); A3 carried gap (the route card opens only from a pointer click); T10b step 2 (one map instance shared by the card and Fullscreen).
- [tests] `apps/next/tests/map.test.ts` and `apps/next/tests/overview-adapt.test.ts`: the Playwright cases listed in the next section.

## Playwright cases the specs ask for

None of these were written or run (Playwright files are not mine).

- A2, `apps/next/tests/map.test.ts`, `hasTouch: true, isMobile: true`, 390x844: `matchMedia('(pointer: coarse)').matches`; computed `touch-action` of `.maplibregl-canvas`, `.maplibregl-canvas-container`, `.globe-map-canvas` and `.maplibre-globe` inside `.globe-card:not(.globe-card-fullscreen)` is `pan-y`; a one-finger vertical swipe from the globe grows `window.scrollY` by at least 100; a horizontal swipe leaves it unchanged; in Fullscreen the canvas `touch-action` is `none`.
- A3, `apps/next/tests/map.test.ts`, 1440x900: Tab reaches role `application` named "Globe"; ArrowRight, ArrowUp and `Equal` each change a screenshot of the canvas; the canvas matches `:focus-visible` with a 2px outline; Tab moves on to Fullscreen.
- A3: the existing waits on `data-webgl-ready="true"` at three widths and in Fullscreen must still pass with the layer at `visibility: hidden` while loading.
- A8, `apps/next/tests/overview-adapt.test.ts`: the HTML of `GET /overview` contains neither `replay-start` nor `replay-transport`; with reduced motion emulated a button "Show routes month by month" is visible and no Replay, Play or Pause exists; clicking it focuses a slider "Month" at its maximum; ArrowLeft lowers it; the `.replay-month` label read then is the one the Fullscreen dialog shows.
- T10a: no new Playwright case; `map.test.ts:78-96` must keep passing.

## Browser checks

Nothing here was verified; all of it needs a browser or a device.

- A2: real iOS and Android: vertical swipe on the card scrolls the page, horizontal turns the globe, pinch zooms; Fullscreen turns both ways; mouse on desktop unchanged.
- A3: left and right turn the globe, up and down tilt it without changing the sphere's size, plus and minus zoom within the limits; the 2px focus ring shows on keyboard focus only and follows the card corners, both themes; a screen reader says "Globe" and the key hint; the globe still reaches ready with the layer hidden while loading; the Passport atlas canvas is unchanged.
- A6: a once-visited country is outlined against water and land, both themes, five accents, card and Fullscreen; many weak neighbours in Europe read as regions, not a mesh (`/dev/overview?fixture=board`, also `&theme=dark`); with Russia or Fiji in buckets 1 to 3, no contour tick along 180° (or the owner accepts it; otherwise build the outline-source fallback); legend and country-list swatches show the ring for buckets 1 to 3 only.
- A8: with reduced motion, the button, the scrubber on the last month with every route lit, routes lit through the chosen month, no planes; no "Month by month" for a frame without reduced motion; Fullscreen keeps the chosen month; after a filter change the month label does not flash the first month; RU strings.
- S11 (after the page wiring): `/dev/overview?fixture=empty` has no legend and no Fullscreen; the globe faces the browser's time-zone longitude at 20° N; adding a flight brings both back.
- S12: the chevron sits after the month text; the transport does not collide with the legend at 701 to 900px.
- T6: ten reloads at 1440 and 390 give the same view as Fullscreen; resizing while it loads and while the card eases back from Fullscreen ends on the target; a dragged or route-focused view survives a resize.
- T10a: Fullscreen at 1440 and 390, EN and RU, both themes: the map reaches the top edge, Close sits where Fullscreen sits on the card, filter rows end at least 12px before Close, Escape and Close return focus to Fullscreen; on an installed iPhone app Close is clear of the status bar.
- T10c: during Replay countries deepen as flights launch and the last frame equals the still map; no dropped frames at about 5000 flights.

## Copy for the owner to approve

No owner-approved string was changed. New strings, all from the specs:

| Where | EN | RU |
| --- | --- | --- |
| Reduced-motion button text | Month by month | По месяцам |
| Reduced-motion button name | Show routes month by month | Показать маршруты по месяцам |
| Slider name under reduced motion | Month | Месяц |
| Canvas name | Globe | Глобус |
| Canvas key hint (screen readers) | Arrow keys turn the globe. Plus and minus zoom in and out. | Стрелки поворачивают глобус. Плюс и минус меняют масштаб. |
| Slider value text | March 2020 (from `formatMonthYear`) | март 2020 г. |

The Fullscreen Close button reuses the existing `S.close` (Close / Закрыть).

## Checks run

All from the worktree root, after the last edit.

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/globe src/client/maps src/client/passport/atlas src/client/overview/page`: 21 files, 108 tests passed. Of these, `src/client/overview/globe` and `src/client/maps` are 12 files and 56 tests; the atlas and page tests belong to other areas and were run because they use `mapcn.tsx` and `GlobeCard`.
- `pnpm exec vitest run --config functions/vitest.config.ts packages/shared/src/overview/globe.test.ts`: 1 file, 3 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: no errors, in my files or anyone else's.
- `pnpm exec oxfmt --check` on my 16 changed source and test files plus `globe.css`: all formatted. `globe.css` was only checked, never rewritten by the formatter.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings` on the 15 files under `apps/next`: clean.
- `pnpm exec oxlint -c .oxlintrc.json --deny-warnings packages/shared/src/overview/globe.test.ts`: clean.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".

Not run, by the task's rules: build, the full test suite, Playwright, a dev or preview server, a browser.

## Open risks

- Nothing was seen in a browser. Touch behaviour (A2), arrow-key tilt (A3), contour weight and the antimeridian tick (A6), and the framing (T6) are read from code and MapLibre's source.
- `mapcn.tsx` is shared with the Passport atlas. The default path is covered by a characterization test and the atlas tests pass, but it has not been looked at.
- `visibility: hidden` on the map layer while loading: MapLibre should still render and fire `idle`; the existing Playwright waits are the check.
- `touch-action: pan-y !important` overrides MapLibre's own rules on the touch card. On that card one finger changes longitude only; latitude changes in Fullscreen or by pinching.
- A card that becomes bare with Fullscreen open drops the dialog at once, with no closing animation.
- The fill effect walks the timeline and the land features on every launch (not every tick). Not measured at 5000 flights.
- S11 has no visible effect on the legend and Fullscreen until q-hero-page passes `blank`.
- "Loading globe…" on every Fullscreen open remains until T10b step 2.

## Review

Independent review of this area. Verdict: `issues_remain`. One code defect was found and fixed; nothing known is wrong in the code now. The verdict is not `fixed` because several acceptance bullets can only be decided in a browser, and S11 is not live until the page passes one prop.

How it was checked: every Change list in `specs/adapt.md` (A2, A3, A6, A8), `specs/state.md` (S11, S12), `specs/polish.md` (T6, T10) and `specs/copy.md` (C9) was compared with the code and the diff against `HEAD`; the old code was read with `git show HEAD:` to confirm each new test fails on it; MapLibre 6.13.0's source was read for the keyboard handler, `panBy` and the vendored `touch-action` rules.

### Fixed

- T10c, Ground scope. `started` and `playing` in `OwnedGlobe` survive a scope switch, and `scope.replay` still holds the flight items in Ground scope. So after a replay was started under All or Flights, switching to Ground left `still` false with a full timeline: the new fill effect drew ground-country fills from a hidden flight replay (most countries at bucket 0 until "their" flight launched) and replay planes kept flying over the ground map. That contradicts the T10c acceptance line "Ground scope has no replay and is unchanged." Fix in `OV/globe/globe.tsx`: Ground scope gets an empty timeline (`travelScope === 'ground' ? [] : buildTimeline(items, durationMs)`), so the map shows the totals and no planes. Side effect: a replay started before the switch does not continue in Ground scope; back in a flights scope it starts from the first month, as it does after any filter change.
- A8, missing owner-level test. The spec's acceptance bullets "no transport in server HTML or the first paint", "Fullscreen keeps the chosen month" and "a new filter starts on the last month, fully lit" depend on `globe.tsx`, which had no test. New file `OV/globe/globe.test.tsx`, four tests against the real `OverviewProvider` and the `n10` fixture with the MapLibre component mocked: (1) server render has the card and no transport, and a non-reduced render shows Replay and not the month button; (2) under reduced motion: click, slider "Month" focused at its maximum with every route lit and no planes, ArrowLeft drops one route and reads "September 2020", Fullscreen shows the same month, a new filter starts at its own maximum fully lit; (3) the Ground-scope case above (it failed before the fix); (4) `blank` removes legend and Fullscreen and gives both back.

### Checked and left as built

- A2 `gestures.ts`, A3 `mapcn.tsx` and the canvas `keydown`, A6 contour layer and swatches, A8 transport, S11 `restCenter` and `bare`, S12 icon and grid, T6 camera effect, T10a Close and header, T10c `replayVisits`, C9 value text: complete against the Change lists, EN and RU strings present with correct Russian, no comments, tokens only, no dead code found, consumers of changed exports (`attachGlobeGestures`, `ReplayTransport`, `GlobeCard`, `Map`) all updated.
- The ten deviations listed above are sound. Deviation 1 (render-phase reset in place of the spec's effect) and deviation 4 (one `totals` flag) were each traced by hand and are covered by tests.
- `apps/next/tests/map.test.ts` was read: its existing assertions (`.globe-viewport svg` count, bounding boxes, `data-webgl-ready`) are not contradicted by the changes. Not run.

### Remains, and why

- S11 is not live: `overview-page.tsx` still renders `<OverviewGlobe>` without `blank`. Not my file; request below (the implementer already asked).
- S11 against A3, a conflict between the specs. S11's acceptance says the tab order goes "from Import / Add straight past the map". A3's edge state says the canvas stays focusable on first run. A3 was followed: on an empty account the canvas named "Globe" is still one tab stop. One of the two spec lines has to give; the Playwright and DESIGN.md wording must match whichever wins.
- Needs a browser or a device, nothing here was seen running: A2 on real iOS and Android; A3 arrow-key turn and tilt, the focus ring, and that the globe still reaches `data-webgl-ready` while the layer is `visibility: hidden`; A6 contour weight and the 180° tick; A8 visual flow and the absence of a first-month flash; S12 chevron side and the 701 to 900px collision; T6 ten-reload framing; T10a Fullscreen layout and the iPhone safe area; T10c frame rate at about 5000 flights.
- Not built, as the specs allow: the A6 antimeridian outline source; T10b step 2 (one map instance), so "Loading globe…" still shows on every Fullscreen open.
- Behaviour to know about, not changed: a card that goes bare while Fullscreen is open unmounts the dialog at once and focus falls to the body; without reduced motion, a paused replay followed by a filter change shows dim routes and base fills until Play (same as the routes did before); in development StrictMode the first framing is a flight, not a jump, because the effect runs twice (production is a jump, and the resize guard covers both).

### Requests for other areas (new from this review)

- [docs] `DESIGN.md:543`: add one sentence: Ground scope has no replay; a replay started in another scope neither flies planes nor drives country fills there, and the map shows the totals.
- [docs] `DESIGN.md:622` and `specs/state.md:783`: settle S11 "straight past the map" against A3 "the canvas stays focusable". As built, the first-run globe is one tab stop named Globe / Глобус.
- [tests] `apps/next/tests/` S11 case: do not assert that Tab skips the map on an empty account (see the line above); assert that legend and Fullscreen are absent.
- [tests] `apps/next/tests/overview-adapt.test.ts`: add a case: start Replay under All, switch to Ground: no transport, no planes, country fills equal the still map.
- [q-hero-page] The three requests in "Requests for other areas" above still stand; the `blank={firstRun}` one is what makes S11 live.

### Checks run after the last edit

- `pnpm --filter @kuuki/next exec vitest run src/client/overview/globe src/client/maps src/client/passport/atlas src/client/overview/page`: 22 files, 112 tests passed.
- `pnpm exec vitest run --config functions/vitest.config.ts packages/shared/src/overview/globe.test.ts`: 1 file, 3 tests passed.
- `pnpm --filter @kuuki/next exec tsc --noEmit`: no errors.
- `pnpm exec oxfmt --check apps/next/src/client/overview/globe apps/next/src/client/maps/mapcn.tsx apps/next/src/client/maps/mapcn.test.tsx packages/shared/src/overview/globe.test.ts`: all formatted.
- `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/globe src/client/maps/mapcn.tsx src/client/maps/mapcn.test.tsx`: clean.
- `node scripts/comments.mjs check`: "100 left in 17 files, none above baseline".
