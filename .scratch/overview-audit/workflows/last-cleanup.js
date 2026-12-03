export const meta = {
  name: 'overview-last-cleanup',
  description: 'Close what the tail wave left open on the Overview (sheet Escape, hero at large text, overflows at 200% text, unbound counts), review each area, then update the contract docs',
  phases: [
    { title: 'Fix', detail: 'sheet and hero; chapters, capture and counts', model: 'opus' },
    { title: 'Review', detail: 'one reviewer per area', model: 'opus' },
    { title: 'Docs', detail: 'contract sentences for this wave, checked against code', model: 'opus' },
  ],
}

const WT = '/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes'
const S = '<scratch>'
const OV = 'apps/next/src/client/overview'
const CRAFT = '/home/indi256/.claude/skills/impeccable/reference/craft-floor.md'
const SNAP = 'dcf5808024efadecc8f9dfd2cd9f328065c8c269'

const SERVERS = [
  'Two servers are running. Never stop, restart or reconfigure them, never start another, and never run a build.',
  '- Hot reload: http://localhost:3000. /dev/overview (board journal) with ?fixture=aggregate, zero, empty, n1 and others, ?locale=ru|en and ?theme= (see apps/next/src/app/dev/overview). Verify every fix here. Other routes such as /add do not work on this server (no API).',
  '- Compiled preview: http://127.0.0.1:8800, an older build that does not see your edits. Accounts <preview account> and <preview account>, password <preview password> (synthetic). Sign in once per session. Use it only to reproduce a screen outside Overview (for example the manual flight form at /add); verify a fix there by injecting your CSS or by unit test, and say which.',
  '- Drive the browser with the agent-browser skill (load it with the Skill tool), one named session, closed when you finish. The machine is fragile under load: one browser session only, no full test suite.',
  '- The machine may reset without warning. Work in small steps and append to your report after each task, so a rerun can see what is done.',
  '- For 200% text set document.documentElement.style.fontSize to 200% and say so.',
].join('\n')

const RULES = [
  'Kuuki is a personal flight journal (Next App Router on Cloudflare Workers). Work in the git worktree ' + WT + ' (base f9c7bd31; audit repairs and four browser waves are in the working tree, uncommitted). One other agent works on another area at the same time.',
  '',
  'Hard rules',
  '- Edit only the files of your area; a change needed elsewhere goes into your report as a request.',
  '- No git command that changes anything. "git diff ' + SNAP + ' -- <path>" shows what changed since this wave began.',
  '- One plain shell command per call from the worktree root; no cd; no && around git.',
  '- Allowed checks: "pnpm --filter @kuuki/next exec vitest run <paths relative to apps/next>", "pnpm --filter @kuuki/next exec tsc --noEmit", "pnpm exec oxfmt <changed files>", "pnpm --filter @kuuki/next exec oxlint --deny-warnings <paths relative to apps/next>", "node scripts/comments.mjs check".',
  '- Do not edit DESIGN.md, GLOSSARY.md, docs/**, .scratch/**, apps/next/tests/** or apps/next/AGENTS.md.',
  '- CODING_STANDARDS.md applies (no code comments; EN and RU strings together with real Russian plurals and the formal address; tokens only). ' + CRAFT + ' binds every change. Overrides of a shared control class win by specificity, never by stylesheet order. Never paste a no-break space: use noBreak from apps/next/src/lib/format.ts or an escape. Motion: transform and opacity only, token durations, no animation on repeated keyboard actions.',
  '- Screenshots go to ' + S + '/qa5/<your key>/ at viewport size; measure first, screenshot second.',
].join('\n')

const AREAS = [
  {
    key: 'sheet',
    title: 'Chapter sheet and hero at large text',
    owned: [OV + '/layout/**', OV + '/mobile/**', OV + '/sections/rhythm/section.tsx and ' + OV + '/sections/rankings/section.tsx (only to pass the card what task 2 needs)', 'their unit tests'],
    context: S + '/qa4/hero-report.md (its Review section lists what remains) and ' + S + '/qa4/shared-report.md (sheet header note)',
    tasks: [
      'Escape in a picked chapter card inside the phone sheet closes the whole sheet; DESIGN.md says Escape returns the card to its headline. Ruling: Escape with focus inside a card whose reading is picked returns that card to its headline and the sheet stays open; the next Escape closes the sheet. The Radix dismiss listener runs on the document in the capture phase before the card handler, so the sheet\'s onEscapeKeyDown must leave Escape to such a card (a data-picked marker on .ov3-card while a pick is shown is fine). Unit-test both presses; verify at 390 EN and RU with Rhythm September picked.',
      'At large text a phone sheet chart can still move once: when the first picks leave the floored mark room beside the unit and a later pick does not (390 RU 200%: tap «Ноябрь» first, then step on). Ruling: the chapter gives the card every unit text its picks can show; the card measures the widest one with its hidden probe and decides once, for the whole reading, whether the mark needs its own line. No pick decides that alone. Verify Rhythm and Rankings on board and aggregate at 320 and 390, RU and EN, 100% and 200%: whatever pick comes first, the chart top never moves while stepping; at 100% text nothing moves compared with now.',
      'Desktop content layout: the first word is measured at the size before --word-em applies, so when a value steps down the mark can drop below for one frame. Compute the first word\'s width at the size the value will have (the --word-em arithmetic the hook already does) instead of the pre-step render. Verify at 1440 200% by sampling the mark position every animation frame while stepping picks: no frame with the mark below a value that fits beside it.',
      'layout/use-lanes.ts writes --ov-span synchronously inside its ResizeObserver callback, which resizes the lane root it observes and logs "ResizeObserver loop completed" (1440 RU 100%: 2; 1440 200%: about 21). Move the write into a requestAnimationFrame (cancel a pending one, write only when the value changes). Verify the console count is 0 in those cases and the lanes look the same at 1440, 1280 and 1024.',
      'At 320 with 200% text the sheet header actions clip the Aircraft sheet title to «Самолёті» (screenshot ' + S + '/qa4/shared/rv2-aircraft-ru-320-200.png). Ruling: a sheet title is never clipped or ellipsised; it wraps between words onto further lines and the header actions keep their place at the top edge. Check every chapter sheet at 320 RU and EN at 100% (unchanged) and 200%.',
      'At 320 RU with 200% text the Aircraft Details columns collide: "82 861" runs into "126 ч", and "126 ч 22 мин" ends 5px past the sheet (.ov3-card-columns in chapter-card.css). Ruling: when a column cannot hold its value whole, the columns wrap onto further rows; a number never collides, breaks or leaves the sheet. At 100% text nothing changes (measure every chapter\'s Details columns at 1440, 390 and 320 before and after).',
    ],
  },
  {
    key: 'chapters',
    title: 'Chapters, capture and counts',
    owned: [OV + '/sections/** except rhythm/section.tsx, rankings/section.tsx, tile.tsx files and cookie.css', OV + '/charts/**', OV + '/globe/**', OV + '/narrator/**', OV + '/missing-aircraft.tsx', OV + '/copy.ts', 'apps/next/src/client/capture/**', 'their unit tests'],
    context: S + '/qa4/chapters-report.md and ' + S + '/qa4/shared-report.md (their Review sections list what remains)',
    tasks: [
      'missing-aircraft.tsx renders formatCount(locale, count, forms.noAircraft) with a plain space after the count. Bind the count to its noun ("5 flights have no aircraft listed", «У 5 рейсов не указан самолёт") with noBreak, as flights() does. Unit-test it and remove the skip of .ov-missing from the Aircraft binding test.',
      'The narrator prints numbers with plain spaces before their units («Рекорд длительности — Окленд, около 16,1 ч.»). Bind every number to its unit where the corpus is filled (the fill step, not each corpus line), in EN and RU. Unit-test a duration, a distance and a count line.',
      'At 1440 with the "Countries from completed flights" disclosure open, its body spans x -8 to 1429 in a 1425px viewport and gives the page a 4px horizontal scroll. Fix the cause (likely the shared inline Disclosure padding hanging outside its column with a body that also bleeds). Verify document.scrollingElement.scrollWidth equals the viewport width at 1440, 1280 and 390, open and closed, and that the trigger still lines up with its column.',
      'At 320 with 200% text the Records lead route "DOH → AKL" never wraps and runs about 37px past its inset (.ov3-record-route). Ruling: a route never breaks between its codes; the lead route steps down in size to fit its inset (a container-relative size bound, like the hero values), no lower than the next step of the type scale, and only below that floor may it wrap after the arrow. At 100% text nothing changes. Verify at 320 and 390, RU and EN, 100% and 200%.',
      'When opened, Aircraft "Manufacturers and types" and "Flight length by type" start their content 11 to 13px below the trigger; other chapters measure 1 to 3px. Bring them in line with the rule the other chapters use. Measure at 1440 and 390 before and after.',
      'Records "Time in the air" appears only when no flight has a known distance and stacks two .ov3-record-inset blocks with no gap rule. Give them the gap the other stacked insets use. Cover it with a unit test (render the section with flights that have no distance); if a dev fixture can show it, check it in the browser too and say which.',
      'At 1440 with 200% text the Aircraft Makers legend clips maker names through the middle (Airbus, Boeing; ' + S + '/qa4/hero/t2-aircraft-30-en-1440-200-after.png). Ruling: legend items wrap between items and never clip a name; a single name longer than its row ends in an ellipsis and keeps the full name in its accessible name. At 100% text nothing changes.',
      'Manual flight date tiles at 320 with 200% text overflow and overlap («Сегодня» 118.9px and «чт 3 дек» 107.2px in 90.67px tiles; ' + S + '/qa4/shared/rv2-t5-ru-320-200-empty.png). Ruling: .date-tiles-track becomes a grid of equal tiles, repeat(auto-fit, minmax(min(100%, 5.5rem), 1fr)) or equivalent, so three tiles stay in one row at 100% text down to a 272px track and stack on phones at 200%; the selected ring and focus ring stay whole. Verify on the preview by injecting the CSS (and by unit test where possible) at 320 and 390, RU and EN, 100% and 200%, and say which.',
    ],
  },
]

const FIX_SCHEMA = {
  type: 'object',
  required: ['area', 'tasks', 'files', 'tests', 'requests', 'docs'],
  properties: {
    area: { type: 'string' },
    tasks: { type: 'array', items: { type: 'object', required: ['task', 'result', 'change', 'evidence'], properties: { task: { type: 'string' }, result: { type: 'string', enum: ['done', 'partly', 'not_done'] }, change: { type: 'string' }, evidence: { type: 'string' } } } },
    files: { type: 'array', items: { type: 'string' } },
    tests: { type: 'string' },
    requests: { type: 'array', items: { type: 'object', required: ['file', 'change'], properties: { file: { type: 'string' }, change: { type: 'string' } } } },
    docs: { type: 'array', items: { type: 'string' }, description: 'DESIGN.md or other contract sentences that must change: quote the current sentence and give the new one' },
  },
}

const REVIEW_SCHEMA = {
  type: 'object',
  required: ['area', 'verdict', 'fixed', 'remaining'],
  properties: {
    area: { type: 'string' },
    verdict: { type: 'string', enum: ['clean', 'fixed', 'issues_remain'] },
    fixed: { type: 'array', items: { type: 'object', required: ['problem', 'fix'], properties: { problem: { type: 'string' }, fix: { type: 'string' } } } },
    remaining: { type: 'array', items: { type: 'object', required: ['problem'], properties: { problem: { type: 'string' }, where: { type: 'string' } } } },
    docs: { type: 'array', items: { type: 'string' } },
    tests: { type: 'string' },
  },
}

const DOCS_SCHEMA = {
  type: 'object',
  required: ['edits', 'skipped', 'checks'],
  properties: {
    edits: { type: 'array', items: { type: 'object', required: ['file', 'what', 'source'], properties: { file: { type: 'string' }, what: { type: 'string' }, source: { type: 'string' } } } },
    skipped: { type: 'array', items: { type: 'object', required: ['request', 'why'], properties: { request: { type: 'string' }, why: { type: 'string' } } } },
    checks: { type: 'string' },
  },
}

const list = xs => xs.map(x => '- ' + x).join('\n')

const fixPrompt = a => [
  'Last cleanup of browser findings on the repaired Overview of Kuuki. Your area: "' + a.title + '" (key "' + a.key + '"). Each task carries the design lead\'s ruling. Build them, verify in the browser, add unit tests where behaviour changes.',
  '',
  RULES,
  '',
  'Servers and browser',
  SERVERS,
  '',
  'Files of your area',
  list(a.owned),
  '',
  'Tasks',
  list(a.tasks),
  '',
  'Context: ' + a.context + '. If ' + S + '/qa5/' + a.key + '-report.md already exists, an earlier run was cut off by a machine reset: read it and the current code, keep what is done and correct, and continue.',
  '',
  'Finish with your area\'s unit tests, tsc, oxfmt, oxlint and the comments check passing. Keep ' + S + '/qa5/' + a.key + '-report.md current: each task with the change, measurements before and after, screenshots, requests, and every contract sentence that must change (quote the current DESIGN.md sentence, give the new one). Return the structured summary.',
].join('\n')

const reviewPrompt = a => [
  'Review one area of the last cleanup wave on the Overview of Kuuki: "' + a.title + '" (key "' + a.key + '"). Treat the builder\'s report as claims.',
  '',
  RULES,
  '',
  'Servers and browser',
  SERVERS,
  '',
  'Files of this area',
  list(a.owned),
  '',
  'Tasks it was given',
  list(a.tasks),
  '',
  'Do: read ' + S + '/qa5/' + a.key + '-report.md and every change ("git diff ' + SNAP + ' -- <file>"; "git status --short" for new files). Review the code (right cause, smallest change, standards, tests that fail without the fix, no weakened test). Re-test each task in your own browser session at the widths, languages, themes and text sizes it names plus one more, and look for regressions beside each change. Fix what you find, verify, run the area\'s checks, append a "Review" section to the report. Return "clean" only if nothing needed fixing.',
].join('\n')

const docsPrompt = [
  'Bring the contract documents of Kuuki in line with what the last cleanup wave changed on the Overview and in Capture. The code is the truth; the wave\'s reports propose sentences, and the reviewers may have corrected them.',
  '',
  'Work in ' + WT + '. You edit only DESIGN.md, docs/skills/glados-copy/PHRASES.md, docs/adr/*.md and GLOSSARY.md. No code edits, no git changes, no builds, no browser. One plain shell command per call. DESIGN.md is about 330 KB with very long lines: find sentences with grep -n -o on an exact phrase with a little context; never read it whole; edit by exact sentence.',
  '',
  'Sources: ' + S + '/qa5/sheet-report.md and ' + S + '/qa5/chapters-report.md (with their Review sections). The previous docs pass is summarised in ' + S + '/qa4/docs-report.md; do not undo it, adjust only sentences this wave changed.',
  '',
  'Rules',
  '- Before writing each sentence, check it against the code as it is now. If a proposal no longer matches the code, write what the code does and record the difference in "skipped".',
  '- Plain style: short declarative sentences, no filler, the document\'s own terms (GLOSSARY.md). Keep EN and RU UI strings quoted exactly as the code prints them.',
  '- Afterwards run "pnpm exec oxfmt --check DESIGN.md GLOSSARY.md docs/skills/glados-copy/PHRASES.md docs/adr" (format the files you changed if needed and confirm only table padding moved).',
  '',
  'Write a summary to ' + S + '/qa5/docs-report.md and return the structured summary.',
].join('\n')

const chain = a => agent(fixPrompt(a), { label: 'fix:' + a.key, phase: 'Fix', schema: FIX_SCHEMA, model: 'opus' })
  .then(fix => agent(reviewPrompt(a), { label: 'review:' + a.key, phase: 'Review', schema: REVIEW_SCHEMA, model: 'opus' }).then(review => ({ area: a.key, fix, review })))

const results = await parallel(AREAS.map(a => () => chain(a)))
const docs = await agent(docsPrompt, { label: 'docs', phase: 'Docs', schema: DOCS_SCHEMA, model: 'opus' })
return { results, docs }
