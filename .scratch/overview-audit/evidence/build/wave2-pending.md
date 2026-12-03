# Wave 2: failures left

Nothing is failing. After the wave-2 integration pass, every check passes: `pnpm --filter @kuuki/next exec tsc --noEmit`, `pnpm typecheck`, `pnpm lint`, `pnpm --filter @kuuki/next test` (261 files, 2322 tests), `pnpm test:api` (91 files, 1143 tests), `scripts/import-openflights.test.ts` (15 tests) and `oxfmt --check` on all 159 changed files. The three Records tests that wave 1 left failing now pass. The work that is still open needs a build, a browser, O1/O2 or the contract pass; it is listed in `requests-wave3.md`.
