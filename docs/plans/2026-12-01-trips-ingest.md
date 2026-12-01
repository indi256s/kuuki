Plan contract: wave-plan/v1

# Trips Ingest Implementation Plan

Goal: A member drops a mixed pile of travel documents (flight, rail and lodging; photo, screenshot or PDF) or forwards a booking email, and each recognised document becomes a reviewable draft that lands in its place in a trip. Nobody sorts documents by type or fills a form.
Architecture: Four bounded changes. (1) One travel-document extraction that classifies a source and returns flights, rail legs and lodging in one response. (2) A trip intake that groups several import batches, extends drafts with a kind, and converts confirmed drafts into flights, rail journeys and stay details attached to a trip in one receipted operation. (3) The drop surface on the trip page and in Add, with background progress in the existing dock. (4) An Email Worker that turns a forwarded message into an intake. Sources are read and discarded, as today.
Success: Dropping twelve files (four flight confirmations, six rail tickets, two lodging confirmations) onto an empty Trips page produces one draft trip whose stays, nights and transfers match the documents, with uncertain fields marked. Confirming creates the flights, groups chained rail tickets into rail journeys, writes lodging names onto stays and attaches everything to the trip exactly once, even if the confirm request is repeated. A file that is not a travel document yields no draft and a plain message. No guest name, booking reference, price or street address is stored anywhere. Forwarding a booking email to the member's intake address produces the same drafts within a minute, and mail to an unknown address is dropped without a reply.
Out of scope: Keeping original files (plan `2026-12-01-trips-on-the-road.md`). Gestures on the ribbon. Connecting a mailbox, Gmail or IMAP. Web Share Target (unsupported on iOS; see `.scratch/trips/research.md`). Recognising activities, car hire, restaurants or visas. Changing the flight import flow at `/import`. Remote D1 migration, DNS changes, Email Routing set-up and deploys.
Constraints: Run commands from the workspace root. Execute in a dedicated worktree on branch `feat/trips-ingest` after Trips Core has landed. Read `CODING_STANDARDS.md`, ADR 0001 and ADR 0012 before code; `DESIGN.md` before UI. Migrations are additive. The provider is the existing Gemini client (`functions/api/import/_provider.ts`); no second provider. Private ticket corpora stay out of Git and out of tool output. Code comments are banned; decisions go in an ADR. EN and RU copy through `glados-copy`, with «вы». Preferences: Sonnet 5.5 workers, one at a time; one Playwright run at the end; the owner checks the look.
Planning basis: Owner request of 2026-12-01, `.scratch/trips/research.md`, and plan `2026-12-01-trips-core.md`. Repository evidence:

- Flight extraction: prompt `EXTRACTION_PROMPT` (`functions/api/import/_shared.ts:65`), schema use in `functions/api/import/_extract.ts:164`, body cap 14 MB (`_extract.ts:28`), file cap `IMPORT_MAX_FILE_BYTES` 10 MB (`packages/shared/src/constants.ts:5`).
- Rail extraction: `RAIL_PROMPT` and `RAIL_RESPONSE_SCHEMA` (`functions/api/_services/railTicketOcr.ts:63,94`); the prompt drops names, booking codes and prices (`:83`); MIME is sniffed from magic bytes (`:27-60`).
- An import batch has one source: `import_batches.source_type IN ('pdf','image','text')`; drafts are flight-shaped with `converted_flight_id` and `fields_json <= 2048` bytes (`db/migrations/0007_import_drafts.sql`). Conversion goes through `functions/api/_services/importConversion.ts` and `import_conversion_receipts`.
- Admission is rate-limited per member: `rateLimit(env.DB, 'import-parse:' + user.id, 20, 3600)` in `functions/api/import/jobs.ts:114`, shared with rail recognition. Twelve files would spend most of an hour's allowance, so intake needs its own accounting.
- Jobs run in the `ImportJob` Durable Object (`workers/import/ImportJob.ts`), binding `IMPORT_JOBS`. Progress shows in `apps/next/src/client/import/import-dock.tsx`.
- No inbound email handler exists. Outbound mail uses `accounts@marchstudio.uk` (`apps/next/wrangler.toml:35`).
- Email Workers receive raw MIME up to 25 MiB; subaddressing keeps `+detail` in `message.to` (research file).

Assumptions: lodging stores the property name, city and the two dates only; one intake address per member, rotatable; intake counts once against the rate limit regardless of file count, capped at 20 files.
Execution profile: primary=runtime-selected; workers=runtime-selected; reviewers=independent-runtime-selected; exact-profile-attestation=not-requested
Authority evidence: Owner message of 2026-12-01 authorizes writing this plan and filing GitHub issues. No implementation, remote D1 write, DNS or Email Routing change, or deploy is authorized by it.

## Execution map

| Wave | Outcome                                                                | Depends on        | Writes (active owner)                                                                                                                                                                                                                       | Reads / validates                                                                                 | Parallel-safe with | Material risk → primary proof                                                                                                         | Acceptance owner |
| ---- | ---------------------------------------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| W1   | One call classifies and extracts flights, rail legs and lodging        | Trips Core landed | `functions/api/_services/travelDocument.ts`, `packages/shared/src/travelDocument.ts`, `functions/test/travel-document.test.ts`, `docs/adr/0016-travel-documents-are-read-not-kept.md` (W1)                                                  | `functions/api/import/_shared.ts`, `_extract.ts`, `_services/railTicketOcr.ts`                    | —                  | Private fields leak into storage; flight recognition regresses → schema test with a denylist and the existing flight extraction tests | primary          |
| W2   | Confirmed drafts of every kind become records attached to a trip, once | W1                | `db/migrations/0022_trip_intake.sql`, `functions/api/trips/intake/**`, `functions/api/_services/tripIntake.ts`, `workers/import/**` (intake path), `functions/test/trip-intake.test.ts`, `apps/next/api-routes.generated.ts` (W2)           | `functions/api/_services/importConversion.ts`, `flightCreate.ts`, `groundJourneys.ts`, `trips.ts` | —                  | Double creation on retry; partial conversion → API tests for replay and for an injected mid-batch failure                             | primary          |
| W3   | Documents can be dropped and reviewed in the product                   | W2                | `apps/next/src/client/trips/intake/**`, `apps/next/src/client/add-actions.tsx` (Trip entry behaviour), `apps/next/tests/trip-intake.test.ts`, `DESIGN.md` (Trips section, intake states) (W3)                                               | `apps/next/src/client/import/**`                                                                  | —                  | Progress and failure look alike → view-model unit tests per state                                                                     | primary          |
| W4   | A forwarded email becomes an intake                                    | W2                | `workers/mail-intake/**`, `db/migrations/0023_trip_mail_addresses.sql`, `functions/api/trips/intake/address.ts`, `apps/next/src/client/trips/intake/address.tsx`, `functions/test/mail-intake.test.ts`, `docs/runbooks/mail-intake.md` (W4) | research file, Cloudflare Email Routing docs                                                      | W3                 | Spoofed or guessed address injects drafts; attachment bomb → handler tests with crafted messages                                      | primary          |

## W1: Travel-document extraction

Objective: One provider call takes a single source and returns every travel document in it, typed.
Owned writes: `functions/api/_services/travelDocument.ts`; `packages/shared/src/travelDocument.ts`; `functions/test/travel-document.test.ts`; `docs/adr/0016-travel-documents-are-read-not-kept.md`.
Implementation:

- Response shape: `documents[]`, each `{ kind: 'flight' | 'rail' | 'lodging' | 'unknown', fields, uncertain: string[] }`. Flight fields are the existing flight draft fields; rail fields are the existing `RailTicketCandidate` fields; lodging fields are `propertyName`, `city`, `countryCode`, `checkInDate`, `checkOutDate`.
- The prompt composes the existing flight and rail instructions instead of rewriting them, and adds lodging. It instructs the model to omit passenger and guest names, booking references, prices, loyalty numbers, street addresses, phone numbers and payment details. The response schema has no field that could carry them.
- Admission reuses the magic-byte sniffing and size caps. Text sources (email bodies) use the same call.
- ADR 0016 records what is read, what is never stored, and that the source bytes are discarded after extraction.

Dependencies: Trips Core landed (for the stay vocabulary).
Focused proof: privacy → a test that walks the response schema and fails on any key matching a denylist (`name`, `passenger`, `guest`, `booking`, `reference`, `pnr`, `price`, `total`, `address`, `phone`, `card`). Regression → the existing flight and rail extraction tests pass against recorded provider responses routed through the new call. Recognition quality on real documents → the owner runs `pnpm verify:import:provider` against a private local corpus; the result is recorded in the handoff as owner evidence, not as an automated lane.
Accept when: `pnpm typecheck:api` and `pnpm test:api` pass and the ADR matches the schema.

## W2: Trip intake and conversion

Objective: Several sources form one intake whose confirmed drafts become records in a trip in one receipted operation.
Owned writes: `db/migrations/0022_trip_intake.sql`; `functions/api/trips/intake/index.ts` (POST start), `[id].ts` (GET, DELETE), `[id]/confirm.ts` (POST), `[id]/events.ts` (GET); `functions/api/_services/tripIntake.ts`; the intake path in `workers/import/**`; `functions/test/trip-intake.test.ts`; `apps/next/api-routes.generated.ts`.
Implementation:

- Migration, additive: table `trip_intakes(id, user_id, trip_id NULL, status, created_at, expires_at)`; `import_batches.intake_id NULL`; `import_drafts.kind NOT NULL DEFAULT 'flight'`; `import_drafts.converted_ref NULL` for non-flight results. Existing rows keep working unchanged.
- An intake holds up to 20 sources; each source is one import batch run by the existing Durable Object with the W1 extraction. Admission counts one unit against a new `trip-intake:` rate-limit key instead of one per file.
- Assembly, pure and shared: drafts are ordered by time and turned into a proposed trip (or merged into `trip_id` when given) with the Trips Core derivation. Rail drafts that chain (arrival place equals the next departure place within a day) form one rail journey with ordered legs; others stay separate journeys. A lodging draft matches an existing stay by place and dates and sets its `lodging_name`, or proposes a new stay.
- Confirm converts the selected drafts atomically per intake: flights through `flightCreate`, rail journeys through the ground command path, stays and membership through the trip command path, all recorded under one receipt keyed by `(user_id, operation_key)`. A repeated confirm returns the recorded result.
- A source with no travel document produces no draft and a typed reason.

Dependencies: W1.
Focused proof: double creation → confirming twice with the same key creates each record once. Partial conversion → a failure injected after the first flight leaves no flight, journey, stay or membership behind. Ownership → member B cannot read or confirm member A's intake.
Accept when: `pnpm typecheck:api`, `pnpm typecheck:import`, `pnpm build:import` and `pnpm test:api` pass, and the flight import tests are unchanged and green.

## W3: Drop and review

Objective: A member drops files and watches them become coupons in a trip.
Owned writes: `apps/next/src/client/trips/intake/**`; the Trip entry behaviour in `apps/next/src/client/add-actions.tsx`; `apps/next/tests/trip-intake.test.ts`; the intake states in the Trips section of `DESIGN.md`.
Implementation:

- Drop targets: the Trips page, a trip page (merges into that trip) and the Add entry. Files can also be picked or pasted.
- A blank coupon appears for every file at once, before any network response. As drafts arrive each coupon takes its place in the ribbon and its fields fill in. Uncertain fields are drawn in pencil until the member touches them.
- Review happens on the ribbon, not in a table: a coupon can be corrected, dismissed or restored; findings from the Trips Core audit appear on the draft trip as they would on a saved one.
- Leaving the page keeps the intake running in the existing dock; returning restores the review. If nothing is uncertain and no finding blocks, one press saves.
- States stay distinct: reading, partly read, nothing found, failed, ready, saving, saved. Editing is locked while saving.

Dependencies: W2.
Focused proof: indistinct states → unit tests of the intake view model for each state, including a mix of read and failed sources.
Accept when: `pnpm --filter @kuuki/next test` passes and the Playwright scenario (drop three fixture files, correct one field, confirm, see the trip) passes with a stubbed provider.

## W4: Mail intake

Objective: Forwarding a booking email to a personal address starts an intake.
Owned writes: `workers/mail-intake/**` (an Email Worker with its own `wrangler.toml`); `db/migrations/0023_trip_mail_addresses.sql`; `functions/api/trips/intake/address.ts` (GET, POST rotate); `apps/next/src/client/trips/intake/address.tsx`; `functions/test/mail-intake.test.ts`; `docs/runbooks/mail-intake.md`.
Implementation:

- Address form: `<local>+<token>@<domain>` using subaddressing, so one routing rule serves every member. The token is random, stored hashed, shown once with a copy control, and can be rotated; rotation invalidates the old token immediately.
- The Worker reads `message.to`, resolves the token, parses the raw message with `postal-mime`, and starts an intake from the PDF and image attachments within the size caps plus the text body as a text source. An unknown or rotated token is dropped with no reply. Messages over the caps, or with more than 20 usable parts, are rejected.
- Nothing from the message is stored except the resulting drafts: no sender, subject, headers or body.
- Limits: a per-member mail rate limit separate from the upload limit. Drafts still require the member's confirmation before anything is saved, which bounds what a guessed address can do.
- The runbook lists what the owner must do by hand and what is not yet authorized: choosing the receiving domain, enabling Email Routing, adding the routing rule, DNS changes and deployment.

Dependencies: W2. Owner decision on the receiving domain.
Focused proof: injection → handler tests with crafted messages: unknown token, rotated token, oversized attachment, a part count over the cap, a non-travel attachment. Each yields the stated outcome and no stored message data.
Accept when: `pnpm test:api` passes, the Worker builds with `wrangler deploy --dry-run`, and the runbook's statements match the checked-in configuration.

## Final evidence gate

Identity: final lanes validate one commit on `feat/trips-ingest` rebased on the current `main`, recorded by SHA in `docs/plans/2026-12-01-trips-ingest-handoff.md`.

| Lane       | Proves                                                                                    | Command or scenario                                                                    | Success signal                 | Parallel-safe |
| ---------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------ | ------------- |
| broad      | Lint, format, route drift, typechecks, unit and API tests, import build, app build, smoke | `pnpm verify:cloudflare`                                                               | exit 0                         | no            |
| mail build | The Email Worker bundles                                                                  | `wrangler deploy --dry-run --config workers/mail-intake/wrangler.toml`                 | exit 0                         | yes           |
| browser    | Drop, review and confirm; unchanged flight import                                         | `pnpm test:next:navigation` after `pnpm next:build`, stubbed provider, fixture account | all tests pass                 | no            |
| review     | Independent read with attention to privacy and atomic conversion                          | one review of the final commit                                                         | no unresolved blocking finding | yes           |

Final acceptance (primary, serial): every Success statement holds; the denylist test and ADR 0016 agree; flight import behaves as before; remote migrations `0022` and `0023`, the Email Routing set-up and deploys remain unperformed and are listed as remaining gates in the handoff.
