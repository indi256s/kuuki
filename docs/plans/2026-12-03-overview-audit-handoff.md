# Overview audit and redesign: handoff

Branch `worktree-overview-audit-fixes`, base `f9c7bd31` (origin/main and the deployed tag at the start). Everything below is in the branch's checkpoint commit and its draft PR. Nothing is landed on `main` or deployed.

## Scope

1. Repair the Overview after a strict design audit: sixty findings in seven specs (`.scratch/overview-audit/`).
2. Bring the contract (DESIGN.md, GLOSSARY.md, PHRASES.md, ADR 0010/0011/0013) in line with the code.
3. Then the performance plan O1/O2 (`.scratch/overview-audit/optimize.md`).
4. Then the approved redesign "the journal opens at today" (`.scratch/overview-opens-at-today/`): phases built in the order 1, 2, 3, 4, 5, 8, 6. Phase 6 is a prototype with captures for the owner's sign-off. Phase 7 (desktop board) is not built until that sign-off.
5. Closing sequence: a slop review with the apple-design and emil-design-eng skills (Before | After | Why table, Impeccable `detect` first), `/simplify`, a Codex review with `$thermos`, then `deploy-kuuki`.

## Accepted progress

- **Audit repairs.** All seven specs are built and reviewed. The contract pass rewrote DESIGN.md, GLOSSARY.md and the ADRs to match.
- **Browser waves.** Four browser waves checked the repairs at 1440, 1280, 390 and 320, in both themes and languages, at 100% and 200% text. Each fixed what it found and was reviewed. A docs pass carried every wave's rulings into DESIGN.md, PHRASES.md (`rhythm:gap-month`) and ADR 0011 (component overrides of a shared control win by specificity, never by stylesheet order). Reports are in `.scratch/overview-audit/evidence/browser-*`. The qa3 reports were lost in a machine reset; their content survives in the qa4 reports and the docs pass.
- **Redesign specs.** Seven phase specs are verified, reconciled and aligned, each with Build notes, Verification and a final Playwright section. Shared names are in `phases/interfaces.md`.

## In flight when the session stopped

The last cleanup wave (`.scratch/overview-audit/workflows/last-cleanup.js`, reports in `evidence/browser-5-cleanup/`) is partly done.

**Chapters area: built, review interrupted.** All 8 tasks are done and unit-tested:

1. The missing-aircraft count is bound to its noun.
2. The narrator binds numbers to their units.
3. The open Countries disclosure no longer scrolls the page at 1440.
4. The Records lead route steps down to fit its inset.
5. The Aircraft disclosures start their content under the trigger.
6. The "Time in the air" insets get the record grid's gap.
7. The Makers legend never cuts a name.
8. The date tiles become a grid of equal tiles.

Still to do: an independent review of this area, and its DESIGN.md sentences. The report's "Contract sentences" section has them.

**Sheet area: partial.**

- Task 1 is done: Escape in a picked sheet card returns it to its headline, and the next Escape closes the sheet. It is verified in the browser and unit-tested.
- Task 4 is done: `use-lanes` writes in a frame, only when a value changes. It is unit-tested, but the "ResizeObserver loop" console count is not yet re-measured in the browser.
- Tasks 5 and 6 have unverified CSS edits in `mobile/mobile.css`, `mobile/section-sheet.tsx` and `layout/chapter-card.css`: the sheet title wraps and the Details columns wrap. Measure them at 320 and 390, RU and EN, 100% and 200%, before accepting.
- Task 2 is open: decide the mark line once per reading from the widest unit the chapter passes. Before-measurements are in the report.
- Task 3 is open: measure the first word at its stepped size.

After both areas, run the wave's docs step.

**Chart review: stopped after evidence.** The owner asked for a design and semantic review of every chart: what to replace, what to add, clearer charts a traveller will enjoy, complexity accepted. Done so far:

- The inventory of every chart, with its question, data, encoding, states and the fields no chart uses yet: `evidence/charts-review/inventory.md` and `part-*.md`.
- References: `references.md`.

Not yet run: the captures, the per-group reviews, the missing-charts pass, the three skeptics (data, design system and redesign fit, engineering cost) and the synthesis. Re-run `workflows/charts-review.js`; its first two agents can be skipped now that their output is committed. Show the result to the owner as a page with before captures and proposals before building anything.

## Latest checks (this commit)

- `pnpm --filter @kuuki/next exec tsc --noEmit`: clean.
- `vitest run` over `src/client/overview`, `capture`, `ui`, `import`, `src/lib` and `src/app`: 162 files and 1,450 tests. The 2 `use-lanes` tests written ahead of their change pass after the frame-deferred write.
- The pre-commit hook: oxfmt, comments check, affected lint and typecheck.
- Not run since the browser waves: `pnpm test` (full), `pnpm next:build`, `pnpm test:next:navigation`, Playwright. The Playwright helper `fillManualFlight` now selects the "Other date" tile and calendar field by role.

## Next actions, in order

1. Finish the cleanup wave: the chapters review, sheet tasks 2, 3, 5 and 6 with the sheet review, then the docs step.
2. Finish the chart review and bring its ranked proposals to the owner.
3. O1 then O2, one serial workflow:
   1. Repair `scripts/performance-audit.mjs` and take baselines.
   2. Split the store (`useOverview`, `useOverviewFilter`, `useOverviewLayout`).
   3. Add a deferred filter, memo wrappers, a deferred chapter release and a lazy Disclosure.
   4. Build O2-1 to O2-3.
   5. Trial `cssChunking: 'graph'`, kept only with screenshot parity.
   6. Run the full gates.
4. Build the redesign phases 1, 2, 3, 4, 5, 8, 6 from the phase specs, each implemented, reviewed and given its contract edits.
5. One Playwright authoring pass (each phase's Playwright section and `evidence/build/requests-wave3.md`), the full gates, a final browser verification.
6. The closing sequence and deploy. Before deploying: merge the latest `main`, land with `node scripts/agent-git.mjs`, confirm the Workers Build of the exact SHA, check the D1 ledger read-only (the last check matched 21/21), and record the rollback versions.

## Rulings in force

- Dates: English dates in app order via `formatDateOnly`, month first.
- Labels: label in name (WCAG 2.5.3).
- Routes: an undirected pair is `AAA ↔ BBB`, one flight is `AAA → BBB`, and no-break joins go through `noBreak`, never a pasted U+00A0.
- Motion: transform and opacity only, token durations, no animation on repeated keyboard actions.
- No state added to the page context, MapLibre after mount, no D1 migration.
- Captures are committed only where there is precedent; phase 6 commits its selected captures.
- Hero:
  - A picked word in the phone sheet has one height for every pick.
  - Numbers are never cut; the mark moves below.
  - Headlines break only between words and step down first. «Сентябрь 2019» at 1440 with 200% text still breaks at the size floor; this is accepted.

## For the owner

- **Copy awaiting approval:** `.scratch/overview-audit/issues/06-copy-to-approve.md`.
- **Owner decisions:** `issues/05-owner-decisions.md`.
- **Accepted but worth knowing:**
  - Records rows keep key order `AKL ↔ DOH` under a `DOH → AKL` headline.
  - The rank-1 target is 32px.
  - Maker bars are 4px stubs at 320.
  - Headless Chrome breaks squeezed dense labels one letter early, since it has no hyphenation dictionary.
- **Not checkable on the build machine:** touch on real devices and screen readers (audit items A2, A7, S5, S6, C9, FX1, FX5).
- **Tooling:**
  - wrangler is still 4.149.0 (4.170.0 is available).
  - Production deploys used `cf`'s OAuth token handed to wrangler for one process, because wrangler's own OAuth lacks Workers scopes.
- **Machine:** the build machine hard-reset eight times on 2–3 December, with no shutdown, OOM or panic in the journal, at both low and high load. Power or hardware is the likely cause.

## Inputs needed to resume

- **Committed in this branch:**
  - `.scratch/overview-audit/` (specs, issues, `evidence/`, `workflows/`)
  - `.scratch/overview-opens-at-today/` (spec and phases)
  - this handoff
- **Checkout-local, not needed:** captures and probe scripts from the browser waves stayed on the build machine. Rerun them from the reports' descriptions if needed. Paths written `<scratch>` in the committed files pointed at that machine's session folder.
- **Dev route for browser checks:** `/dev/overview` with `?fixture=`, `?locale=` and `?theme=` on `pnpm --filter @kuuki/next dev`. The compiled preview uses `pnpm next:preview` with the synthetic accounts from `apps/next/tests/helpers.ts`.
- **Workflow scripts:** `.scratch/overview-audit/workflows/` holds the last two scripts. Replace `<scratch>` with a local folder before running them, and keep every agent on Opus.
