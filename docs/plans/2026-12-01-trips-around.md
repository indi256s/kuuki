Plan contract: wave-plan/v1

# Trips Around Implementation Plan

Goal: A trip reaches beyond its own page. It appears in the calendar the member already uses; companions can follow it from a link without an account; it has a drawn figure of its route; and at the end of the year the trips become the chapters of a recap with days counted per country.
Architecture: Four independent changes on top of Trips Core. (1) A tokenised calendar feed. (2) A tokenised read-only companion view with travellers per transfer. (3) An isometric route figure assembled from the existing vehicle drawings. (4) Year chapters and a day counter derived from stays. Nothing here changes what counts toward the passport or the leaderboards.
Success: Subscribing to the feed URL in Apple Calendar or Google Calendar shows each ticketed transfer as a timed event in the right timezone and each stay as an all-day span; revoking the link makes it return 404. Opening a companion link signed out shows the trip's days, stays and transfers and who is on which transfer, and nothing else from the account; revoking it makes it return 404. The figure shows the route with the trip's own vehicles and is still under reduced motion. The year view lists the year's past trips with nights, places and modes, and a table of days per country that matches the stays.
Out of scope: Building a calendar inside Kuuki. Companion editing, comments or accounts. Companion access to kept tickets. A full animated year film. Counting stays toward stamps, statistics or leaderboards. Visa rules beyond a plain rolling-window day count. Remote D1 migration and deploys.
Constraints: Run commands from the workspace root. Execute each wave in its own worktree after Trips Core has landed. Read `CODING_STANDARDS.md` rule 3 (gate before read) and ADR 0007 (publication boundary) before W1 and W2; `DESIGN.md` (Illustration, Motion) and the `anatomy-asset` skill before W3; the `glados-copy` skill before any copy. Tokens are bearer secrets: stored hashed, never logged, never placed in analytics or error reports. Public pages carry `noindex`. The parked record-sharing work (`docs/plans/2026-10-17-record-sharing-handoff.md`) must be read before W2 so the two do not diverge. Preferences: Sonnet 5.5 workers, one at a time; figure and UI review on Opus 5.5 high; one Playwright run at the end; the owner checks the look.
Planning basis: Owner request of 2026-12-01, `.scratch/trips/research.md`, plan `2026-12-01-trips-core.md`. Repository evidence:

- No tokenised share link exists; public reading today is the profile at `apps/next/src/app/(public)/fly/[username]/page.tsx`, gated by `is_public` and `passport_publication` (`functions/api/_lib/profiles.ts:14`, `functions/api/_services/publicProfiles.ts`).
- Isometric drawing lives in `apps/next/src/client/overview/iso/` (`scene.ts`, `solids.ts`, `iso-figure.tsx`, `fleet.ts`) and `apps/next/src/client/leaderboard/lanes/`.
- Narrator text is authored in `apps/next/src/client/overview/narrator/corpus.ts`; Overview sections register in `apps/next/src/client/overview/sections/registry.ts`.
- Stays carry a place with a country code and a count of nights (Trips Core), which is enough to count days per country without location data.
- Google refreshes subscribed calendars on its own schedule, hours at best (research file). The feed is for the plan, not for live changes.

Assumption: travellers are plain labels typed by the owner, not accounts.
Execution profile: primary=runtime-selected; workers=runtime-selected; reviewers=independent-runtime-selected; exact-profile-attestation=not-requested
Authority evidence: Owner message of 2026-12-01 authorizes writing this plan and filing GitHub issues. No implementation, remote D1 write or deploy is authorized by it.

## Execution map

| Wave | Outcome                                           | Depends on                     | Writes (active owner)                                                                                                                                                                                                                                                                                                                                                                                     | Reads / validates                      | Parallel-safe with | Material risk → primary proof                                                       | Acceptance owner |
| ---- | ------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------------ | ----------------------------------------------------------------------------------- | ---------------- |
| W1   | Trips appear in an external calendar              | Trips Core landed              | `db/migrations/0028_trip_tokens.sql`, `functions/api/_services/tripTokens.ts`, `functions/api/trips/calendar/**`, `packages/shared/src/tripCalendar.ts`, `functions/test/trip-calendar.test.ts`, `apps/next/src/client/trips/calendar-link.tsx`, `apps/next/api-routes.generated.ts` (W1)                                                                                                                 | `functions/api/_lib/ratelimit.ts`      | W3                 | A token leaks or cannot be revoked; wrong timezones → handler and serializer tests  | primary          |
| W2   | Companions follow a trip from a link              | W1 (shares the token service)  | `functions/api/_services/tripTokens.ts`, `apps/next/api-routes.generated.ts`: W1 → W2 after W1 accepted and inactive; `db/migrations/0029_trip_travellers.sql`, `functions/api/public/trips/**`, `functions/api/trips/[id]/travellers.ts`, `functions/test/trip-share.test.ts`, `apps/next/src/app/(public)/trip/**`, `apps/next/src/client/trips/share/**`, `docs/adr/0018-trip-companion-links.md` (W2) | ADR 0007, record-sharing handoff       | W3                 | The public projection carries private fields → a projection test with an allowlist  | primary          |
| W3   | The trip has a route figure                       | Trips Core landed              | `apps/next/src/client/trips/figure/**`, `DESIGN.md` (Illustration, trip figure) (W3)                                                                                                                                                                                                                                                                                                                      | `apps/next/src/client/overview/iso/**` | W1, W2             | The figure breaks with many stays or with none → geometry unit tests                | primary          |
| W4   | The year's trips and days per country can be read | Trips Core landed; W3 optional | `packages/shared/src/tripYear.ts`, `functions/api/trips/year.ts`, `functions/test/trip-year.test.ts`, `apps/next/src/client/trips/year/**`, `apps/next/src/client/overview/narrator/corpus.ts` (trip lines), `apps/next/api-routes.generated.ts`: W2 → W4 after W2 accepted and inactive (W4)                                                                                                             | `overview/sections/registry.ts`        | W3                 | Days counted twice across overlapping trips or across midnight travel → table tests | primary          |

## W1: Calendar feed

Objective: The member subscribes once and sees every trip in their own calendar.
Owned writes: `db/migrations/0028_trip_tokens.sql`; `functions/api/_services/tripTokens.ts`; `functions/api/trips/calendar/index.ts` (GET state, POST create or rotate, DELETE revoke) and `functions/api/trips/calendar/[token].ts` (GET feed); `packages/shared/src/tripCalendar.ts`; `functions/test/trip-calendar.test.ts`; `apps/next/src/client/trips/calendar-link.tsx`; `apps/next/api-routes.generated.ts`.
Implementation:

- `trip_tokens(id, user_id, purpose 'calendar' | 'companion', trip_id NULL, token_hash, created_at, revoked_at)`. The raw token is shown once at creation. Lookup is by hash; a revoked or unknown token is 404 with the same body and timing as any missing route.
- The feed handler takes no session. It resolves the token before any private read, is rate-limited per token, and returns `text/calendar` with `Cache-Control: private`.
- `tripCalendar.ts` serialises the derived schedule: one timed event per ticketed or travelled transfer in its local timezone, one all-day span per stay, stable UIDs per record so edits update instead of duplicating, and no notes.
- The trip page offers the link with a `webcal://` form, a copy control, rotate and revoke. Text beside it says the calendar decides how often it refreshes.

Dependencies: Trips Core landed.
Focused proof: leak or revocation → tests that a revoked token is 404, that the token never appears in a response other than creation, and that the feed contains no note text. Timezones → serializer tests across a daylight-saving change and an overnight transfer.
Accept when: `pnpm typecheck:api` and `pnpm test:api` pass and the produced file passes an iCalendar validator named in the handoff.

## W2: Companion link

Objective: People travelling together read one trip, each seeing which transfers are theirs.
Owned writes: `functions/api/_services/tripTokens.ts` (transferred from W1); `db/migrations/0029_trip_travellers.sql`; `functions/api/public/trips/[token].ts`; `functions/api/trips/[id]/travellers.ts`; `functions/test/trip-share.test.ts`; `apps/next/src/app/(public)/trip/[token]/page.tsx`; `apps/next/src/client/trips/share/**`; `docs/adr/0018-trip-companion-links.md`.
Implementation:

- ADR 0018 states what a companion link publishes and how it relates to ADR 0007: it is per trip, opt-in, revocable, unlisted, and independent of profile visibility.
- Travellers: `trip_travellers(trip_id, user_id, label)` and an assignment of travellers to trip members. The owner is the default traveller on everything.
- The public projection is built from an allowlist: trip title, dates, stay places and nights, lodging names, transfers with printed times and stations, traveller labels. It excludes notes, the owner's username, kept tickets, findings text written for the owner, and anything from the rest of the account.
- The public page is read-only, `noindex`, and renders the same ribbon as the owner's page without controls. A traveller filter highlights one person's transfers.
- Signed-out requests for a revoked link get 404.

Dependencies: W1 for the token service.
Focused proof: private fields in public output → a test that serialises a fully populated trip through the projection and fails on any key outside the allowlist; a test that a revoked token and a foreign trip id both return 404.
Accept when: `pnpm test:api` passes and the Playwright scenario (open a companion link signed out; no owner controls present) passes.

## W3: Route figure

Objective: Each trip has a drawn object: its route with the vehicles that travelled it.
Owned writes: `apps/next/src/client/trips/figure/**`; the trip figure entry in the Illustration section of `DESIGN.md`.
Implementation:

- Built from the existing isometric scene and solids and the existing aircraft, locomotive and car drawings; no new drawing system. Stays are stations on a board, transfers are the lines between them, each with its mode's vehicle.
- Only the live part glows: the current position during a trip, the next transfer before it, nothing after it.
- Geometry is a pure function of the derived schedule with unit tests for one stay, two stays, twelve stays and a loop that returns to its start.
- Static under reduced motion, on touch, on mouse and on keyboard; hover timings follow the figure rules in `DESIGN.md`.

Dependencies: Trips Core landed.
Focused proof: degenerate routes → the geometry unit tests.
Accept when: `pnpm --filter @kuuki/next test` passes; the owner approves the figure from the preview candidate.

## W4: Year chapters and day counter

Objective: The member reads their year as trips and sees how many days they spent in each country.
Owned writes: `packages/shared/src/tripYear.ts`; `functions/api/trips/year.ts`; `functions/test/trip-year.test.ts`; `apps/next/src/client/trips/year/**`; trip lines in `apps/next/src/client/overview/narrator/corpus.ts`; `apps/next/api-routes.generated.ts` (transferred from W2).
Implementation:

- `tripYear.ts` (pure): for a year, the past trips in order with nights, distinct places and modes; and days per country, where a day belongs to the country the member woke up in. A day is counted once even if two trips overlap; a night in transit counts for neither side.
- A rolling-window count (days in a chosen set of countries within the last 180 days) is exposed as a plain number with the rule stated beside it. It makes no statement about anyone's right to stay.
- The year view lists trips as chapters, each opening its trip. Narrator lines for the year come through `glados-copy` in both languages.
- All numbers come from stays the member entered; the view says so where a year has trips without stays.

Dependencies: Trips Core landed. W3's figure is used when present.
Focused proof: double counting → table tests for overlapping trips, a trip across New Year, an overnight transfer, and a day stop.
Accept when: `pnpm test:api` and `pnpm --filter @kuuki/next test` pass.

## Final evidence gate

Identity: each wave lands separately; its lanes validate one commit on that wave's branch rebased on the current `main`, recorded by SHA in `docs/plans/2026-12-01-trips-around-handoff.md`.

| Lane          | Proves                                                                      | Command or scenario                                                  | Success signal                 | Parallel-safe |
| ------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------ | ------------- |
| broad         | Lint, format, route drift, typechecks, tests, build, smoke                  | `pnpm verify:cloudflare`                                             | exit 0                         | no            |
| browser       | Companion link signed out; calendar link controls; unchanged navigation     | `pnpm test:next:navigation` after `pnpm next:build`, fixture account | all tests pass                 | no            |
| review        | Independent read with attention to token handling and the public projection | one review per landed wave                                           | no unresolved blocking finding | yes           |
| figure review | The figure meets the illustration rules                                     | one design review of W3's final commit                               | no unresolved blocking finding | yes           |

Final acceptance (primary, serial): every Success statement that belongs to a landed wave holds; ADR 0018 matches the projection's allowlist; passport, statistics and leaderboard reads are unchanged; remote migrations and deploys still unperformed are listed as remaining gates in the handoff.
