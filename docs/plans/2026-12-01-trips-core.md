Plan contract: wave-plan/v1

# Trips Core Implementation Plan

Goal: A member can keep a Trip: an ordered list of stays (place and nights) with existing flights and ground journeys attached. The trip page shows every day of the trip, each transfer between two stays as planned, ticketed or travelled, and the dispatcher's findings at the place they occur. Records already in the Journal can be folded into a suggested trip without typing.
Architecture: Four bounded changes. (1) Decision and contract: ADR 0015, glossary terms, migration `0021_trips.sql`, and a pure shared module that derives the schedule, the findings and the suggestions. (2) API: command and read handlers under `functions/api/trips`, following the ground-journey command pattern (operation key, expected version, receipt-first batch). (3) Trip page: list and read-only day ribbon. (4) Create, edit, attach, fold-from-journal, navigation, Add entry and docs. A Trip stores stays and membership only. Dates, transfer slots, slot states and findings are derived, never stored.
Success: As a member with two flights and one rail journey inside the same week: `/trips` offers them as one suggested trip; accepting creates a trip whose ribbon shows each day, each stay with its nights, and each transfer filled by the matching record. Removing the rail journey from the trip leaves an empty slot at that transfer and one finding on it. A stay whose nights change by the stepper shifts every later date. A flight belongs to at most one trip. Deleting the trip leaves its flights and journeys untouched. Passport counts, statistics and leaderboards are identical before and after any trip operation. Another member gets 404 for the trip and for attaching a record they do not own. Account deletion removes all trip rows.
Out of scope: Recognising tickets, lodging confirmations or email (plan `2026-12-01-trips-ingest.md`). Scrubbing, dragging, the Today board, tear-off confirmation and plan-versus-actual (plan `2026-12-01-trips-ribbon.md`). Wallet, kept ticket files, live rail data, push (plan `2026-12-01-trips-on-the-road.md`). Calendar feed, sharing, the route figure, year recap and day counters (plan `2026-12-01-trips-around.md`). Stays establishing country visits or stamps. Trip export. Remote D1 migration and deploys.
Constraints: Run commands from the workspace root. Execute in a dedicated worktree on branch `feat/trips-core`; the root `main` is shared and dirty, land per `docs/agents/shared-checkout.md`. Read `CODING_STANDARDS.md` before code, `DESIGN.md` and `~/.claude/docs/motion-durations.md` before UI, `GLOSSARY.md` and ADRs 0001, 0005 and 0007 before the contract. Migrations are additive. After changing exported HTTP methods run `node scripts/build-next.mjs --inventory-only` and commit `apps/next/api-routes.generated.ts`. Code comments are banned (`pnpm lint:comments`); decisions go in the ADR. EN and RU copy through the `glados-copy` skill, with «вы». No divider lines inside cards, no one-sided coloured edges. Preferences: Sonnet 5.5 workers, one worker at a time; one Playwright run at the end; agents skip costly visual inspection, the owner checks the look.
Planning basis: Owner request of 2026-12-01 and `.scratch/trips/research.md`. Repository evidence:

- `docs/adr/0005-ground-travel-journey-boundaries.md:7` leaves cross-mode grouping undecided; this plan is that decision.
- `flights.id` is `INTEGER` (`db/migrations/0001_init.sql:111`), `ground_journeys.id` is a UUID `TEXT` with `version` and `deleted_at` (`db/migrations/0011_ground_travel.sql:56`). Membership therefore needs its own table with two nullable references.
- The command pattern to follow: `parseGroundCommand` and the receipt-first batch in `functions/api/_services/groundJourneys.ts:163,481`, read side in `groundJourneyRead.ts`.
- Places reuse `GroundPlaceSnapshot` (`packages/shared/src/groundTravel.ts:19`) and the picker `apps/next/src/client/ground/form/place-picker.tsx`.
- Routes are file-based; `scripts/build-next.mjs` generates `apps/next/api-routes.generated.ts`, and `scripts/verify-cloudflare.sh` fails on drift. New page routes are also listed in the maintenance path list in `apps/next/worker.ts`.
- The Journal section switch is `apps/next/src/client/journal-sections.tsx`; Add entries are `ADD_GROUPS` in `apps/next/src/client/add-actions.tsx:22`.
- RU ground copy already uses «поездка» for a ground journey (`apps/next/src/client/ground/copy.ts:6`), so the cross-mode object needs another word.
- Latest migration is `0020_history_import.sql`; latest ADR is 0014.

Assumptions, not confirmed by the owner: the night is the atom; the object is called Trip in EN and «Путешествие» in RU; Trips are a third Journal section. W1 does not start until the owner confirms or changes them.
Execution profile: primary=runtime-selected; workers=runtime-selected; reviewers=independent-runtime-selected; exact-profile-attestation=not-requested
Authority evidence: Owner message of 2026-12-01 ("Запиши планы в задачи … и сделай задачи в гитхабе") authorizes writing this plan and filing GitHub issues. No implementation, remote D1 write or deploy is authorized by it.

## Execution map

| Wave | Outcome                                                                                            | Depends on                            | Writes (active owner)                                                                                                                                                                                                                                                                   | Reads / validates                                                         | Parallel-safe with | Material risk → primary proof                                                                     | Acceptance owner |
| ---- | -------------------------------------------------------------------------------------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------- | ---------------- |
| W1   | Decision, schema and pure derivation exist                                                         | Owner confirmation of the assumptions | `docs/adr/0015-trips-around-nights.md`, `GLOSSARY.md` (new "Trip vocabulary" section), `db/migrations/0021_trips.sql`, `packages/shared/src/trips.ts`, `packages/shared/src/trips.test.ts`, `packages/shared/src/index.ts` (export line), `functions/test/trips-migration.test.ts` (W1) | `packages/shared/src/groundTravel.ts`, ADR 0005                           | —                  | Transfers matched to the wrong slot → table-driven unit tests of the derivation                   | primary          |
| W2   | Trips can be created, read, changed and deleted over HTTP                                          | W1                                    | `functions/api/trips/**`, `functions/api/_services/trips.ts`, `functions/api/_services/tripRead.ts`, `functions/test/trips.test.ts`, `apps/next/api-routes.generated.ts`, the account-deletion statement list (W2)                                                                      | `functions/api/_services/groundJourneys.ts`, `functions/api/_lib/auth.ts` | —                  | Cross-owner read or attach; lost update → API tests for ownership, CAS and replay                 | primary          |
| W3   | A trip can be opened and read as a day ribbon                                                      | W2                                    | `apps/next/src/client/trips/**`, `apps/next/src/app/(member)/trips/**`, `apps/next/worker.ts` (maintenance path list), `DESIGN.md` (new "Trips" section) (W3)                                                                                                                           | `DESIGN.md`, `apps/next/src/client/ground/**`                             | —                  | States collapse into one → unit tests of the view model for loading, empty, partial, error, ready | primary          |
| W4   | A trip can be created, edited and folded from the Journal; it is reachable from navigation and Add | W3                                    | `apps/next/src/client/trips/**`: W3 → W4 after W3 accepted and inactive; `apps/next/src/client/journal-sections.tsx`, `apps/next/src/client/add-actions.tsx`, `apps/next/tests/trips.test.ts`, `docs/README.md` (Behavioral ownership row) (W4)                                         | `apps/next/src/client/ground/form/**`                                     | —                  | Shared navigation controls break other journeys → the full `pnpm test:next:navigation` suite      | primary          |

## W1: Decision, schema and derivation

Objective: The Trip model is decided in writing, stored additively, and its schedule, findings and suggestions are computed by one pure module that every later surface reuses.
Owned writes: `docs/adr/0015-trips-around-nights.md`; a new "Trip vocabulary" section in `GLOSSARY.md` (Trip, Stay, Transfer slot, Trip member, Stray segment); `db/migrations/0021_trips.sql`; `packages/shared/src/trips.ts` with its test; the export line in `packages/shared/src/index.ts`; `functions/test/trips-migration.test.ts`.
Implementation:

- ADR 0015 records: a Trip groups travel across modes; its atom is the night; it stores stays and membership only; dates, slots and findings are derived; a trip establishes no country evidence and changes no statistic (its members do, under their own rules); a record belongs to at most one trip; a trip has no stored status (its phase `ahead | underway | past` derives from its dates and today). It closes the question ADR 0005 left open and leaves flight connection inference unchanged.
- Schema (all `user_id`-scoped, ids UUID `TEXT`, `(id, user_id)` unique, tombstone `deleted_at` and integer `version` on `trips`):

```sql
trips(id, user_id, title TEXT NULL <=200, start_date TEXT NOT NULL, note TEXT NULL, version, created_at, updated_at, deleted_at)
trip_stays(id, trip_id, user_id, ordinal 0..99, place JSON GroundPlaceSnapshot,
           nights 0..3650, transit_nights 0..7 DEFAULT 0, lodging_name TEXT NULL <=200, note TEXT NULL,
           UNIQUE(trip_id, ordinal))
trip_members(trip_id, user_id, flight_id INTEGER NULL, ground_journey_id TEXT NULL,
             CHECK exactly one reference, UNIQUE(user_id, flight_id), UNIQUE(user_id, ground_journey_id))
trip_operation_receipts(user_id, operation_key, ...)   -- same shape as ground_operation_receipts
```

- `nights = 0` is a day stop. `transit_nights` is the number of nights spent travelling to this stay from the previous one (a night train, an overnight flight). The first stay is where the trip starts.
- Dates: `arrive[0] = start_date`; `depart[i] = arrive[i] + nights[i]`; `arrive[i+1] = depart[i] + transit_nights[i+1]`.
- `packages/shared/src/trips.ts` exports the input and DTO types and three pure functions:
  - `deriveTripSchedule(trip, stays, segments, today)` → days, stays with dates, and one slot per pair of consecutive stays. Members are first normalised into segments (a flight; each rail leg; each hop between consecutive road points) carrying endpoints, local dates, optional times and the member's own state. A segment fills a slot when its dates fall in the slot's window and its endpoints lie within `TRIP_PLACE_MATCH_KM` of the two stays; a chain of segments may fill one slot. A place without coordinates matches by date and order alone. Slot state: `planned` (nothing attached), `ticketed` (attached, not yet travelled), `travelled` (attached and logged or completed).
  - `auditTrip(schedule)` → findings with a code and the slot or stay they belong to: `empty_slot`, `stray_segment`, `date_mismatch`, `tight_connection`, `impossible_order`, `unexplained_transit_night`. Thresholds are named constants.
  - `suggestTrips(flights, journeys)` → draft trips from records that belong to no trip, clustered when the gap between one record's end and the next one's start is at most `TRIP_SUGGEST_GAP_DAYS`; stays come from each arrival place and the nights until the next departure. A cluster needs at least two records.
- Tolerate malformed legacy rows: skip and report, never throw (`CODING_STANDARDS.md` rule 5).

Dependencies: Owner confirmation of the three assumptions in Planning basis. Existing `GroundPlaceSnapshot`.
Focused proof: wrong slot matching → `packages/shared/src/trips.test.ts` with table-driven cases: five stays with one day stop; an overnight flight; a two-train chain in one slot; a segment on the wrong date; a manual place without coordinates; a record that fits no slot. Migration → `functions/test/trips-migration.test.ts` applies `0021` over a populated database and asserts existing passport evidence is unchanged.
Accept when: `pnpm test:api` passes with the new tests, the ADR and glossary read consistently with ADRs 0001, 0005 and 0007, and no existing table is altered.

## W2: Trip API

Objective: A member can create, read, change and delete their trips over HTTP with the same safety as ground journeys.
Owned writes: `functions/api/trips/index.ts` (GET list, POST create), `functions/api/trips/[id].ts` (GET, PATCH, DELETE), `functions/api/trips/suggestions.ts` (GET), `functions/api/trips/operations/[key].ts` (GET); `functions/api/_services/trips.ts` and `tripRead.ts`; `functions/test/trips.test.ts`; `apps/next/api-routes.generated.ts`; the account-deletion statement list (locate it from the account delete handler under `functions/api`).
Implementation:

- Every handler runs through `runHandler`, `requireCsrf` on mutations and `requireUser`; ownership is checked before any private read, and a foreign or missing trip is 404.
- Commands: `create`, `update` (title, start date, note, the whole ordered stay list), `attach` and `detach` (member references), `delete`. Each carries `operationKey`; all but `create` carry `expectedVersion`. A version mismatch returns 409 `VERSION_CONFLICT` with the current version. A replayed key returns the recorded result.
- `attach` verifies that every referenced flight and ground journey belongs to the caller (404 otherwise) and is in no other trip (409 `MEMBER_TAKEN`, naming the other trip). Deleting a flight or a ground journey removes its membership; a tombstoned journey is excluded at read.
- `GET /api/trips/:id` returns the trip, its stays, member summaries and the derived schedule and findings from the shared module. `GET /api/trips` returns compact rows (title, dates, place names, counts by slot state). `GET /api/trips/suggestions` returns `suggestTrips` over the caller's unassigned records.
- Limits: 100 stays and 200 members per trip; body cap as in `GROUND_BODY_MAX_BYTES`.
- Account deletion removes `trips`, `trip_stays`, `trip_members` and `trip_operation_receipts`.

Dependencies: W1.
Focused proof: cross-owner access → tests that member B gets 404 on read, update and attach of member A's records. Lost update → a stale `expectedVersion` returns 409 and changes nothing. Replay → the same `operationKey` twice writes once. Invariance → passport and statistics reads are byte-identical before and after create, attach and delete. Account deletion → no trip rows remain.
Accept when: `pnpm typecheck:api` and `pnpm test:api` pass and `node scripts/build-next.mjs --inventory-only` leaves no uncommitted diff.

## W3: Trip page

Objective: A member can open `/trips` and a trip, and read it as a ribbon of days.
Owned writes: `apps/next/src/client/trips/**` (page, list, ribbon, view model, `api.ts`, `copy.ts`, styles, skeleton, states); `apps/next/src/app/(member)/trips/page.tsx`, `[id]/page.tsx` and their `loading.tsx`; the maintenance path list in `apps/next/worker.ts`; a new "Trips" section in `DESIGN.md`.
Implementation:

- The trip page is one ribbon: stays as runs of days labelled by place, transfers between them as coupons. The three slot states are distinguishable without text: planned is drawn in pencil, ticketed in ink, travelled punched. A finding is drawn on its own slot or stay (a gap in the perforation, overlapping coupons, a skewed coupon), not as a banner; each has an accessible text equivalent and a narrator line.
- Read-only in this wave: no gestures, no editing. A coupon opens the existing flight or journey detail.
- The view model maps the API DTO to render rows and is unit-tested apart from React. Loading, empty, partial, error and ready stay distinct (`DESIGN.md` "Interaction and states"); the skeleton has the final layout.
- Desktop lays the ribbon horizontally with arrow-key movement between coupons; phone lays it vertically. Text scales with the reader's font size. Reduced motion: no entrance motion at all (content present on first render does not animate).
- `DESIGN.md` gains the Trips section describing the three states, the finding drawings and the tokens used.

Dependencies: W2.
Focused proof: collapsed states → colocated unit tests of the view model for each state and for each finding code.
Accept when: `pnpm --filter @kuuki/next test`, `pnpm typecheck` and `pnpm lint` pass, and the page renders a seeded trip from the fixture account.

## W4: Create, edit, fold and reach

Objective: A member can make a trip from four numbers or from records they already have, change it, and reach it from navigation and Add.
Owned writes: `apps/next/src/client/trips/**` (transferred from W3); `apps/next/src/client/journal-sections.tsx`; `apps/next/src/client/add-actions.tsx`; `apps/next/tests/trips.test.ts`; the Behavioral ownership row in `docs/README.md`.
Implementation:

- Create: a start date and an ordered list of stays, each a place (the ground place picker) and a nights stepper. Nothing else is required.
- Fold from the Journal: `/trips` shows each suggestion as one card naming its records; accepting creates the trip with them attached. Dismissing a suggestion is remembered per member for that exact set of records.
- Edit on the trip page: change nights with the stepper, add, remove and move stays with buttons, attach existing unassigned flights and journeys from a picker, detach a member. An empty slot offers "Add flight" and "Add train" and returns to the trip afterwards (`ground/form/return-context.ts` is the precedent), attaching the new record.
- Writes are optimistic with rollback and a reload prompt on 409. Detaching and deleting offer Undo.
- Navigation: `JournalSection` gains `'trips'`; `ADD_GROUPS` gains a Trip entry. Keyboard shortcuts follow the existing Journal keys.
- Copy in EN and RU, real plural forms.

Dependencies: W3.
Focused proof: broken shared navigation → `apps/next/tests/trips.test.ts` (create from stays, fold a suggestion, detach leaves an empty slot, reach from the section switch and from Add) plus the full existing suite.
Accept when: the scenarios pass in `pnpm test:next:navigation` and every user-visible string exists in both languages.

## Final evidence gate

Identity: final lanes validate the same immutable scoped patch identity: one commit on `feat/trips-core` rebased on the current `main`, recorded by SHA in `docs/plans/2026-12-01-trips-core-handoff.md`.

| Lane    | Proves                                                                                                | Command or scenario                                                                                                                                | Success signal                 | Parallel-safe                      |
| ------- | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------- |
| broad   | Lint, format, generated-route drift, all typechecks, unit and API tests, build, composed-Worker smoke | `pnpm verify:cloudflare`                                                                                                                           | exit 0                         | no (shares `.wrangler/next-build`) |
| browser | Trip journeys and unchanged navigation                                                                | `pnpm test:next:navigation` after `pnpm next:build`; fixture account; default desktop and phone projects of `apps/next/tests/playwright.config.ts` | all tests pass; report kept    | no                                 |
| review  | Independent read of the integrated diff                                                               | one review of the final commit by an independent reviewer                                                                                          | no unresolved blocking finding | yes                                |

Final acceptance (primary, serial): every Success statement holds on the final commit; passport, statistics and leaderboard reads are unchanged by trip operations; the ADR, glossary, `DESIGN.md` and `docs/README.md` match the code; remote migration `0021` and deploy remain unperformed and are listed as the remaining gates in the handoff.
