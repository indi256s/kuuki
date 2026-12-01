Plan contract: wave-plan/v1

# Trips On The Road Implementation Plan

Goal: While travelling, the member has what they need with the phone locked or offline from Kuuki: the original ticket when they chose to keep it, the trip as one Wallet pass that turns to the next transfer, live platform and delay for UK trains, and a notification before departure.
Architecture: Four changes that each stand alone and each need something the owner has not yet granted. (1) Kept tickets in a private R2 bucket, opt-in per file. (2) A signed Wallet pass per trip with an update service. (3) Matching a rail leg to a live UK service and showing its platform and delay. (4) Notifications scheduled per travel day. Each wave opens with a feasibility spike whose result may stop that wave.
Success: A member who chooses "Keep this ticket" can open that file from its coupon later, and nobody else can, by any URL. A trip can be added to Apple Wallet from Safari; when the trip changes, or a transfer is confirmed, the pass shows the next transfer without the member re-adding it. For a UK rail leg on its travel day, the Today board shows the platform and delay from National Rail data with attribution, and says plainly when no match was found. A member who allowed notifications on an installed Kuuki receives one notice a set interval before a ticketed departure, and none for a cancelled or detached transfer.
Out of scope: Google Wallet. Live data outside the United Kingdom (not researched). Flight status. Offline use of Kuuki itself: the old service worker is retired and stays retired in this plan. Sharing a kept ticket with companions. Remote resources of any kind until authorized: R2 bucket, secrets, Apple certificates, Rail Data Marketplace subscription, deploys.
Constraints: Run commands from the workspace root. Execute each wave in its own worktree after Trips Core, Trips Ingest (for W1) and Trips Ribbon W4 (for W3 and W4) have landed. Read `CODING_STANDARDS.md`, ADR 0006, ADR 0007 and ADR 0016 before code. Runbook and ADR statements about bindings must match the checked-in `wrangler.toml` files (`CODING_STANDARDS.md` rule 7). Certificates, keys and tokens are Worker secrets, never files in the repository. Private ticket files never enter Git, logs or tool output. Preferences: Sonnet 5.5 workers, one at a time; one Playwright run at the end.
Planning basis: Owner request of 2026-12-01, `.scratch/trips/research.md`, and plans `2026-12-01-trips-core.md`, `-ingest.md`, `-ribbon.md`. Repository evidence:

- No R2 bucket, KV, queue or push configuration exists (`apps/next/wrangler.toml`). Bindings today: `ASSETS`, `AI`, `DB`, `IMPORT_JOBS`, `ACTIVATION_MAIL`.
- Recognition discards source bytes by design (`functions/api/_services/railTicketOcr.ts`; ADR 0016 from Trips Ingest). Keeping a file reverses that for the files the member chooses.
- A web app manifest exists with `display: standalone` (`apps/next/src/app/manifest.ts`). No service worker is live; `apps/next/transition/sw.js` unregisters the old one and `apps/next/worker.ts` serves it.
- The only cron is hourly (`workers/maintenance/wrangler.toml:5`), too coarse for a notice minutes before departure.
- Durable Objects are already in use (`IMPORT_JOBS`), so alarms are available as a scheduling primitive.

Unverified, to be settled by the spikes: Wallet pass signing inside the Workers runtime and the push that triggers a pass update (the Apple documentation was not read; see the research file); whether a rail service can be found from date, stations and printed time alone; whether Declarative Web Push covers the browsers that matter without a service worker; the current state of web push in the EU.
Execution profile: primary=runtime-selected; workers=runtime-selected; reviewers=independent-runtime-selected; exact-profile-attestation=not-requested
Authority evidence: Owner message of 2026-12-01 authorizes writing this plan and filing GitHub issues. Nothing else. Each wave names the owner decision or account it waits for.

## Execution map

| Wave | Outcome                                                    | Depends on                                             | Writes (active owner)                                                                                                                                                                                                                                                                                               | Reads / validates                      | Parallel-safe with | Material risk → primary proof                                                               | Acceptance owner |
| ---- | ---------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------- | ---------------- |
| W1   | A chosen ticket file is kept privately and can be reopened | Owner decision to keep files; Trips Ingest landed      | `docs/adr/0017-kept-tickets.md`, `db/migrations/0025_kept_tickets.sql`, `functions/api/trips/tickets/**`, `functions/api/_services/keptTickets.ts`, `functions/test/kept-tickets.test.ts`, `apps/next/wrangler.toml` (R2 binding), `apps/next/src/client/trips/ticket/**`, `apps/next/api-routes.generated.ts` (W1) | ADR 0016, `functions/api/_lib/auth.ts` | W3                 | A file is readable by someone else or survives deletion → API tests for ownership and purge | primary          |
| W2   | The trip lives in Apple Wallet and updates itself          | Apple Developer account; Trips Core landed             | `.scratch/trips/wallet-spike/**`, `functions/api/wallet/**`, `functions/api/_services/walletPass.ts`, `db/migrations/0026_wallet_registrations.sql`, `functions/test/wallet-pass.test.ts`, `docs/runbooks/wallet-pass.md`, `apps/next/api-routes.generated.ts`: W1 → W2 after W1 accepted and inactive (W2)         | Apple Wallet documentation             | W3                 | Signing or the update push is impossible in Workers → the spike, before any product code    | primary          |
| W3   | UK rail legs show live platform and delay                  | Rail Data Marketplace account; Trips Ribbon W4 landed  | `.scratch/trips/rail-match-spike/**`, `functions/api/_services/railLive.ts`, `functions/api/trips/live.ts`, `functions/test/rail-live.test.ts`, `apps/next/src/client/trips/today/live.tsx`, `docs/runbooks/rail-live.md` (W3)                                                                                      | National Rail feed documentation       | W1, W2             | A ticket matches the wrong train → the spike's match rate on real past tickets              | primary          |
| W4   | A notice arrives before a ticketed departure               | W3 for live content (optional); Trips Ribbon W4 landed | `.scratch/trips/push-spike/**`, `workers/trip-day/**`, `db/migrations/0027_push_subscriptions.sql`, `functions/api/push/**`, `functions/test/push.test.ts`, `apps/next/src/client/trips/notify/**`, `docs/runbooks/trip-notifications.md` (W4)                                                                      | WebKit web push posts                  | —                  | A notice fires for a cancelled transfer, or twice → scheduler tests with a fake clock       | primary          |

## W1: Kept tickets

Objective: A member can keep the original of a ticket they uploaded and open it again from its coupon.
Owned writes: `docs/adr/0017-kept-tickets.md`; `db/migrations/0025_kept_tickets.sql`; `functions/api/trips/tickets/**`; `functions/api/_services/keptTickets.ts`; `functions/test/kept-tickets.test.ts`; the R2 binding in `apps/next/wrangler.toml`; `apps/next/src/client/trips/ticket/**`; `apps/next/api-routes.generated.ts`.
Implementation:

- Keeping is a per-file choice made at intake, off by default. Mail intake never keeps a file.
- ADR 0017 amends ADR 0016: what is kept, for whom, for how long, and how it is removed. Proposed retention: until the member removes it, the trip is deleted, the account is deleted, or 90 days after the trip's last day, whichever comes first.
- Storage: one private R2 bucket; object keys are random and carry no user data; a row in `kept_tickets` ties an object to a trip member or stay, with size, MIME type and expiry.
- Reads go only through an authenticated handler that checks ownership before touching the bucket and streams with `Cache-Control: private, no-store`. There are no public or signed URLs.
- Removal is real: deleting the row deletes the object, and the hourly maintenance run removes expired objects and orphans.
- Caps: the existing 10 MB per file and a per-member total.

Dependencies: the owner's decision to keep files at all; Trips Ingest landed.
Focused proof: exposure → tests that another member and a signed-out request get 404 and that no response exposes an object key. Purge → tests that trip deletion, account deletion and expiry each remove the row and the object.
Accept when: `pnpm typecheck:api` and `pnpm test:api` pass against a local R2 binding and ADR 0017 matches the checked-in configuration.

## W2: Wallet pass

Objective: A trip can be added to Apple Wallet and stays current.
Owned writes: `.scratch/trips/wallet-spike/**`; `functions/api/wallet/**`; `functions/api/_services/walletPass.ts`; `db/migrations/0026_wallet_registrations.sql`; `functions/test/wallet-pass.test.ts`; `docs/runbooks/wallet-pass.md`; `apps/next/api-routes.generated.ts` (transferred from W1).
Implementation:

- Spike first, in `.scratch/trips/wallet-spike/`: read Apple's Wallet documentation; build and sign one pass inside a local Worker; add it on a device; change it and deliver the change. Record what worked. If signing or the update push cannot run in the Workers runtime, stop and write the alternatives into the spike's report for the owner.
- Product, only after the spike: one pass per trip. Its front shows the next transfer (from, to, printed time, station) and tonight's stay; the back lists the remaining transfers. Its relevant date is the next departure, so it surfaces at the right time.
- Update service: the registration, latest-pass and unregister endpoints the pass format requires, authenticated by the per-pass token. A change to the trip, or a confirmed transfer, marks the pass stale and notifies registered devices.
- The pass carries no booking reference, name or barcode from the original ticket. It is a pointer to the trip, not a travel document.
- The runbook lists the owner's manual steps: Apple Developer membership, Pass Type ID, certificate creation, and which secrets to set.

Dependencies: Apple Developer account held by the owner; Trips Core landed.
Focused proof: infeasible in Workers → the spike, with its report. After it: a test that a generated pass verifies against its manifest and signature, and that a trip change returns a newer pass to a registered device.
Accept when: the spike report exists with a go or no-go; on go, `pnpm test:api` passes and a pass added on the owner's device updates after a trip edit (owner evidence in the handoff).

## W3: Live UK rail

Objective: On the travel day, a UK rail leg shows its platform and delay.
Owned writes: `.scratch/trips/rail-match-spike/**`; `functions/api/_services/railLive.ts`; `functions/api/trips/live.ts`; `functions/test/rail-live.test.ts`; `apps/next/src/client/trips/today/live.tsx`; `docs/runbooks/rail-live.md`.
Implementation:

- Spike first, in `.scratch/trips/rail-match-spike/`: using the owner's real past UK tickets and the historic performance data, measure how often a leg described only by date, origin station, destination station and printed departure time resolves to exactly one service. Record the match rate and the failure cases. Station names from tickets must first resolve to station codes; that mapping is part of the spike.
- Product, only if the spike's match rate satisfies the owner: on the travel day the Today board asks `GET /api/trips/:id/live`, which returns, per UK rail leg, a matched service with platform and expected time, or an explicit "no match". Results are cached briefly and the upstream is never called from the browser.
- An unmatched or ambiguous leg shows its printed facts and the words "no live data", never a guess.
- Attribution to National Rail as the licence requires; the licence terms are quoted in the runbook.

Dependencies: Rail Data Marketplace account held by the owner; Trips Ribbon W4 landed.
Focused proof: wrong train → the spike's measured match rate on real tickets; then service tests with recorded feed responses for a unique match, two candidates, a cancelled service and no service.
Accept when: the spike report exists with a go or no-go; on go, `pnpm test:api` passes with recorded responses.

## W4: Departure notices

Objective: A member who asked for it is told before a ticketed transfer departs.
Owned writes: `.scratch/trips/push-spike/**`; `workers/trip-day/**` (a Durable Object with alarms and its `wrangler.toml`); `db/migrations/0027_push_subscriptions.sql`; `functions/api/push/**`; `functions/test/push.test.ts`; `apps/next/src/client/trips/notify/**`; `docs/runbooks/trip-notifications.md`.
Implementation:

- Spike first, in `.scratch/trips/push-spike/`: establish which delivery path works on an installed Kuuki on current iOS and on Android Chrome without bringing back a general service worker. If one platform needs a service worker, write the smallest one that handles push only, and state how it coexists with the retirement stubs in `apps/next/transition`.
- Permission is asked from a control on the trip page, in response to a press, and only on an installed web app. Declining is remembered and not asked again.
- Scheduling: one Durable Object per underway trip sets an alarm for each ticketed departure minus the notice interval. Editing, detaching or cancelling a transfer reschedules. The alarm re-reads the trip before sending and sends nothing if the transfer is gone.
- The notice contains the transfer, its printed time and, when W3 is present, the platform. Subscriptions that the push service rejects are deleted.

Dependencies: Trips Ribbon W4 landed. W3 enriches the content but is not required.
Focused proof: stale or duplicate notice → scheduler tests with a fake clock: one notice per transfer; none after detach, cancel or trip deletion; a moved departure moves the notice.
Accept when: the spike report exists; `pnpm test:api` passes; the Worker builds with `wrangler deploy --dry-run`; a notice reaches the owner's phone from the preview candidate (owner evidence in the handoff).

## Final evidence gate

Identity: each wave lands separately; its lanes validate one commit on that wave's branch rebased on the current `main`, recorded by SHA in `docs/plans/2026-12-01-trips-on-the-road-handoff.md`.

| Lane          | Proves                                                                    | Command or scenario                                                  | Success signal                        | Parallel-safe |
| ------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------- | ------------- |
| broad         | Lint, format, route drift, typechecks, tests, builds, smoke               | `pnpm verify:cloudflare`                                             | exit 0                                | no            |
| worker builds | New Workers bundle                                                        | `wrangler deploy --dry-run --config workers/trip-day/wrangler.toml`  | exit 0                                | yes           |
| browser       | Kept ticket opens for its owner; permission control; unchanged navigation | `pnpm test:next:navigation` after `pnpm next:build`, fixture account | all tests pass                        | no            |
| review        | Independent read with attention to private file access and secrets        | one review per landed wave                                           | no unresolved blocking finding        | yes           |
| device        | Wallet update and notice delivery on a real phone                         | owner check on the preview candidate                                 | owner's written result in the handoff | —             |

Final acceptance (primary, serial): every Success statement that belongs to a landed wave holds; ADR 0017 and the runbooks match the checked-in configuration; each spike report is linked from the handoff; every remote resource, secret, subscription, migration and deploy still unperformed is listed as a remaining gate.
