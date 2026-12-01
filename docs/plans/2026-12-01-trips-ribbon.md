Plan contract: wave-plan/v1

# Trips Ribbon Implementation Plan

Goal: The trip ribbon becomes a time axis the member handles directly. Dragging along it scrubs the whole trip; dragging a stay's edge changes its nights and meets resistance at a ticketed transfer; on a travel day the trip opens on a board with the next thing to do; a travelled coupon can be torn off to confirm it; afterwards the trip shows how the plan differed from what happened.
Architecture: Five bounded changes. (1) A throwaway prototype that decides whether scrubbing and stretching are worth building. (2) Scrubbing with a synchronised route map. (3) Stretching and reordering stays with ticketed transfers as bounds. (4) The Today board and tear-off confirmation. (5) A frozen plan snapshot and its comparison with the outcome. Gestures reuse the existing pointer physics; every gesture has a button or keyboard equivalent from Trips Core.
Success: On a phone, a finger moved along the ribbon moves the day marker, the board rows and the map camera with it at the same instant, and a flick settles on the nearest event. Dragging a stay's edge by two day-widths changes its nights by two and shifts later stays; dragging into a ticketed transfer stretches against it and springs back without changing anything. Reordering two stays never deletes a record: transfers that no longer fit appear as strays. On a day inside a trip, opening the trip shows the next transfer and tonight's stay first. A firm pull tears a travelled coupon and confirms the underlying record; a weak pull returns it. After the trip, a transfer that was planned but not taken is still visible beside the one that was. With reduced motion every one of these works without movement.
Out of scope: Pinch to zoom (it conflicts with page zoom in iOS Safari). Haptics and sound. Live platform or delay data, push and Wallet (plan `2026-12-01-trips-on-the-road.md`). Changing the application's landing route. Storing a version for every edit. Remote D1 migration and deploys.
Constraints: Run commands from the workspace root. Execute in a dedicated worktree on branch `feat/trips-ribbon` after Trips Core has landed. Read `DESIGN.md` (Motion, Interaction and states), `~/.claude/docs/motion-durations.md` and `CODING_STANDARDS.md` first. Motion rules that bind this plan: no bounce on routine UI, bounce only after a throw; ease-in is banned; animate transform and opacity only; a dragged thing follows the pointer 1:1 with no easing; scrubbing is a high-frequency action, so nothing animates while the finger is down; route changes do not animate, so every transition stays inside one page. EN and RU copy through `glados-copy`. Preferences: Sonnet 5.5 workers, one at a time; UI and motion review on Opus 5.5 high; one Playwright run at the end; agents make no motion recordings, the owner runs the feel check.
Planning basis: Owner request of 2026-12-01 and the `apple-design` pass in that conversation; `.scratch/trips/research.md`; plan `2026-12-01-trips-core.md`. Repository evidence:

- Pointer physics to reuse: `velocityOf`, `recentSamples`, `rubberBand` in `apps/next/src/client/ui/sheet-physics.ts`; `criticalSpring` in `apps/next/src/client/ui/critical-spring.ts`.
- Flick projection and spring-back precedent: `apps/next/src/client/passport/atlas/sticker.tsx:490` (`pull.dy + velocity * PROJECTION_S >= STUB_TEAR`) and `SWING` at `:57`.
- Lift, ghost and FLIP reorder precedent: `apps/next/src/client/overview/layout/use-reorder.ts`, `drag-motion.ts`.
- Board glyphs: `apps/next/src/client/ui/split-flap.tsx`. Upcoming card: `apps/next/src/client/journal/next-up.tsx`.
- Confirmation paths: `functions/api/flights/confirm.ts`; ground `complete` command in `functions/api/_services/groundJourneys.ts`, which requires confirming crossed countries (ADR 0005).
- The hourly cron lives in `workers/maintenance/index.ts:21` and already runs `applyDueTransitions`.
- Maps are MapLibre under `apps/next/src/client/maps/`.

Assumption: the prototype in W1 may end this plan. W2 to W5 are written as if it succeeds.
Execution profile: primary=runtime-selected; workers=runtime-selected; reviewers=independent-runtime-selected; exact-profile-attestation=not-requested
Authority evidence: Owner message of 2026-12-01 authorizes writing this plan and filing GitHub issues. No implementation, remote D1 write or deploy is authorized by it.

## Execution map

| Wave | Outcome                                                 | Depends on                     | Writes (active owner)                                                                                                                                                                                                                                      | Reads / validates                                 | Parallel-safe with | Material risk → primary proof                                                                                              | Acceptance owner |
| ---- | ------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| W1   | The owner has felt scrubbing and stretching and decided | — (needs no product code)      | `.scratch/trips/prototype/**`, `.scratch/trips/prototype/verdict.md` (W1)                                                                                                                                                                                  | `apps/next/src/client/ui/sheet-physics.ts`        | Trips Core waves   | The idea is pleasant on paper and awkward in the hand → owner feel check on a phone                                        | owner            |
| W2   | The ribbon scrubs and the map follows                   | W1 accepted, Trips Core landed | `apps/next/src/client/trips/ribbon/**`, `apps/next/src/client/trips/route-map.tsx`, `DESIGN.md` (Trips motion) (W2)                                                                                                                                        | `apps/next/src/client/maps/**`                    | —                  | Dropped frames while scrubbing → a throttled interaction measurement                                                       | primary          |
| W3   | Stays stretch and reorder against ticketed bounds       | W2                             | `apps/next/src/client/trips/ribbon/**`: W2 → W3 after W2 accepted and inactive; `packages/shared/src/trips.ts` (bounds helper), `packages/shared/src/trips.test.ts` (W3)                                                                                   | `overview/layout/use-reorder.ts`                  | —                  | A gesture silently loses a record or writes on a cancelled drag → unit tests of the bounds helper and of commit-on-release | primary          |
| W4   | Today board and tear-off confirmation                   | W2                             | `apps/next/src/client/trips/today/**`, `apps/next/src/client/trips/coupon-tear.tsx`, `apps/next/src/client/journal/next-up.tsx`, `apps/next/tests/trips-today.test.ts` (W4)                                                                                | `ui/split-flap.tsx`, `passport/atlas/sticker.tsx` | W3                 | A tear confirms the wrong record or skips the country step → API-backed component tests                                    | primary          |
| W5   | The trip remembers its plan                             | Trips Core landed              | `db/migrations/0024_trip_plan_snapshots.sql`, `functions/api/_services/tripPlan.ts`, `workers/maintenance/index.ts` (snapshot step), `packages/shared/src/tripPlan.ts`, `functions/test/trip-plan.test.ts`, `apps/next/src/client/trips/black-box/**` (W5) | `functions/api/_services/lifecycle.ts`            | W2, W3, W4         | Snapshot taken on the wrong day or twice → service tests across timezones                                                  | primary          |

## W1: Prototype and verdict

Objective: Decide, by hand, whether scrubbing and stretching earn their place.
Owned writes: `.scratch/trips/prototype/**` and `.scratch/trips/prototype/verdict.md`.
Implementation:

- One self-contained page with a fixed fictional multi-city itinerary: five stays, one day stop, three ticketed transfers, one empty slot.
- Three behaviours only: scrub along the ribbon with 1:1 tracking, velocity hand-off and projection to the nearest event; stretch a stay's edge with whole-night snapping and neighbours shifting; resistance and spring-back at a ticketed transfer.
- Both layouts: vertical for a phone, horizontal for a desktop pointer.
- The owner tries it on their phone and records one of three verdicts in `verdict.md`: build as is, build with named changes, or drop a behaviour.

Dependencies: none.
Focused proof: awkward in the hand → the owner's feel check. No automated lane.
Accept when: `verdict.md` exists with a verdict for each of the three behaviours. A "drop" verdict removes the matching wave below.

## W2: Scrub

Objective: Moving along the ribbon moves the whole trip with it.
Owned writes: `apps/next/src/client/trips/ribbon/**`; `apps/next/src/client/trips/route-map.tsx`; the Trips motion paragraph in `DESIGN.md`.
Implementation:

- Pointer Events with capture; a short sample history for velocity; a small movement threshold before the gesture commits to the ribbon's axis, so page scroll across the other axis is untouched.
- While the finger is down the day marker, the board rows and the map camera are driven from the same position value in the same frame, with no easing.
- On release the resting point is projected from velocity, the nearest event is chosen from the projection, and a critically damped spring carries the release velocity to it. A new touch during the settle takes over from the current on-screen value.
- At either end the ribbon resists progressively and returns.
- The route map shows stays and transfers; its camera follows the scrub position.
- Keyboard: arrow keys step between events, Home and End jump. Reduced motion: the marker and camera jump.

Dependencies: W1 verdict; Trips Core landed.
Focused proof: dropped frames → one interaction measurement with 4× CPU throttling on the seeded trip, scrubbing for five seconds; the record is kept with the handoff. No per-frame layout work appears in the trace.
Accept when: `pnpm --filter @kuuki/next test`, `pnpm typecheck` and `pnpm lint` pass and the measurement meets the frame budget recorded in the handoff.

## W3: Stretch and reorder

Objective: Nights and order change by hand, and booked transfers hold their ground.
Owned writes: `apps/next/src/client/trips/ribbon/**` (transferred from W2); a bounds helper and its tests in `packages/shared/src/trips.ts` and `trips.test.ts`.
Implementation:

- `stretchBounds(schedule, stayIndex)` (pure) returns how far each edge may move before a ticketed or travelled transfer would stop fitting.
- Dragging an edge tracks 1:1 inside the bounds and snaps to whole nights; later stays shift live. Past a bound the edge follows with increasing resistance and returns on release. The narrator names the transfer that held.
- The write happens once, on release, as one `update` command with the expected version. A 409 rolls the ribbon back and offers a reload. A drag released at its starting value, or cancelled with Escape, writes nothing.
- Reorder: a held stay lifts and follows the pointer; siblings slide to preview the order; drop settles. Records are never deleted or detached by a reorder: a transfer that no longer fits becomes a stray on the ribbon. One Undo restores the previous order.
- The stepper and move buttons from Trips Core remain the non-gesture path.

Dependencies: W2.
Focused proof: silent loss → unit tests that a reorder keeps the member set identical and that a cancelled or zero-distance drag issues no command; table tests for `stretchBounds` with ticketed transfers on either side.
Accept when: `pnpm test:api` and `pnpm --filter @kuuki/next test` pass.

## W4: Today and tear-off

Objective: During a trip the member sees what is next without navigating, and can confirm a transfer by tearing its coupon.
Owned writes: `apps/next/src/client/trips/today/**`; `apps/next/src/client/trips/coupon-tear.tsx`; `apps/next/src/client/journal/next-up.tsx`; `apps/next/tests/trips-today.test.ts`.
Implementation:

- When today falls inside a trip, the trip page opens scrolled to today with a board of up to three rows: the next transfer with its printed time and station, the one after, and tonight's stay. The existing upcoming card on Overview links to that board instead of a single flight. Rows use the split-flap glyphs and change only when their content changes.
- The board shows printed facts only. It never implies live status.
- Tear-off: a coupon whose record is awaiting confirmation can be pulled along its perforation. The outcome is chosen from the projected pull, as in the atlas sticker. A flight confirms through the existing confirm endpoint. A rail journey completes only when no country confirmation is needed; otherwise the pull opens the existing completion step. One Undo reverses a confirmation where the underlying command allows it.
- Tearing is optional: automatic confirmation after the existing waiting period is unchanged. A button performs the same confirmation.
- Bounce is allowed on the torn coupon only, because a throw preceded it.

Dependencies: W2.
Focused proof: wrong record or skipped country step → tests that a tear on a flight calls confirm for that flight id, and that a rail journey crossing a border opens completion instead of completing.
Accept when: the Playwright scenario (seeded underway trip opens on today; button confirmation marks the coupon travelled) passes.

## W5: Plan snapshot and comparison

Objective: After a trip, the member can see what was planned and did not happen.
Owned writes: `db/migrations/0024_trip_plan_snapshots.sql`; `functions/api/_services/tripPlan.ts`; the snapshot step in `workers/maintenance/index.ts`; `packages/shared/src/tripPlan.ts`; `functions/test/trip-plan.test.ts`; `apps/next/src/client/trips/black-box/**`.
Implementation:

- `trip_plan_snapshots(trip_id, user_id, taken_at, schedule_json)` holds one frozen copy of the derived schedule per trip, taken when the trip's first day begins in the first stay's timezone. The hourly maintenance run takes snapshots for trips that have started and have none. The step is idempotent and bounded per run.
- `diffTripPlan(snapshot, current)` (pure) classifies each transfer and stay as kept, changed, added or abandoned.
- The trip page, once the trip is past, shows abandoned transfers as unpunched coupons beside the travelled ones and a narrator summary. Nothing in the snapshot affects statistics or stamps.
- Deleting a trip or an account deletes its snapshot.

Dependencies: Trips Core landed.
Focused proof: wrong day or duplicate → service tests for a trip starting in a timezone ahead of and behind UTC, a second run that writes nothing, and a deleted trip.
Accept when: `pnpm typecheck:maintenance`, `pnpm build:maintenance` and `pnpm test:api` pass.

## Final evidence gate

Identity: final lanes validate one commit on `feat/trips-ribbon` rebased on the current `main`, recorded by SHA in `docs/plans/2026-12-01-trips-ribbon-handoff.md`.

| Lane          | Proves                                                                    | Command or scenario                                                                                            | Success signal                         | Parallel-safe |
| ------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------- |
| broad         | Lint, format, typechecks, unit and API tests, builds, smoke               | `pnpm verify:cloudflare`                                                                                       | exit 0                                 | no            |
| maintenance   | The cron Worker still bundles                                             | `pnpm build:maintenance`                                                                                       | exit 0                                 | yes           |
| browser       | Today board, button confirmation, keyboard movement, unchanged navigation | `pnpm test:next:navigation` after `pnpm next:build`, fixture with an underway trip, desktop and phone projects | all tests pass                         | no            |
| motion review | Motion follows `DESIGN.md` and the interruptibility rules                 | one review of the final commit                                                                                 | no unresolved blocking finding         | yes           |
| feel          | The gestures feel right on a real phone                                   | owner check on the preview candidate                                                                           | owner's written verdict in the handoff | —             |

Final acceptance (primary, serial): every Success statement holds; every gesture has a working non-gesture path; reduced motion is verified by the unit tests of the motion switches; remote migration `0024` and deploy remain unperformed and are listed as remaining gates in the handoff.
