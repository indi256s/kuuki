# Wave 1: failures left for wave 2

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. State after the wave-1 integration pass.

Checks: typecheck, lint, API tests and formatting pass. The Next unit suite has three failing tests in one file, all with one cause. Nothing else fails.

## `apps/next/src/client/overview/sections/records/section.test.tsx` (3 tests) — owner: q-routes-records

Class (b), not mechanical: the cure needs the wave-2 half of finding N6.

Failing tests:

1. `a pick moves the hero to that route and does not filter`
2. `"Only …" filters by the undirected route of the picked record`
3. `re-pins the map on a pick: the old pins sink, the route swaps, the new pins rise`

Error text, the same in all three (from the `pick('NRT → DOH')` helper call at lines 44, 55 and 71):

```
TestingLibraryElementError: Unable to find an accessible element with the role "button" and name `/^NRT → DOH,/`
```

Cause: wave 1 changed `longestRoutes` in `packages/shared/src/overview/records.ts` as N6 specifies. It now groups by the undirected `routeKey`, so the two directed rows `NRT → DOH` (8,207 km, 1 flight) and `DOH → NRT` (8,151 km, 2 flights) are one row: `DOH → NRT`, 8,207 km, 3 flights. The row the tests pick no longer exists.

Why it is left: the expectations N6 dictates for this file are `pick('DOH ↔ NRT')`, the caption '2nd longest · DOH ↔ NRT · 3 flights' and the button 'Only DOH ↔ NRT' (`specs/numbers.md:631`). They pass only once `sections/records/section.tsx` names its rows with `pair` (`routeArrow(routeKey(origin, destination))`), which is the N6 section change itself (`specs/numbers.md:663-668`). Until then the row reads `DOH → NRT`. Pointing the tests at that interim name would assert a string no spec dictates and would be rewritten again in wave 2.

What clears it: item 1 under "q-routes-records" in `<scratch>/impl/requests-wave2.md` (the `pair` helper in `records/section.tsx` and the test edits at lines 44, 46-48, 55, 56, 71 and 74).

## Fixed in this pass, for the record

- `apps/next/src/client/overview/store/overview-context.test.tsx:785`, test `SSR and hydration begin with a stable null UI bus and no private requests`: the expected serialized snapshot gained `"rankingsView":"airlines"`, the key C6 adds to the UI bus (`specs/copy.md:720`). Class (b), mechanical; the O1 agent owns the rest of that file.

## Not failures, but not live until wave 2

These wave-1 exports have no caller yet; the page behaves as before for each until its consumer lands. Details and signatures are in `requests-wave2.md`.

- S11: `OverviewGlobe` `blank` (legend and Fullscreen stay on the first-run globe).
- S2: `FlightsOnly` `onShowAll` and the Ground rule in `page/page.css` (the Ground line has no button and no layout).
- T9: `HiddenFooter` `flights` and `since` (no ending line).
- S8: `ChapterCard` `onClear` (Escape in a card does nothing; the pick toggle already works).
- C6: `bus.setRankingsView` (the narrator under Rankings stays on an Airlines line under every view).
- S12, D5, D7, C9: `preview` / `cutName`, the `start` / `domain` / `axis` row props, `labelled` with `dotRingSize(span, true)`, `ArcBrush` `formatValue`.
- N5, C7, T3, C5, C3: `shareBase`, `monthTitle`, `noBreak`, `hero.text` with `.ov3-cookie-name`, `S.clearFilters`.
