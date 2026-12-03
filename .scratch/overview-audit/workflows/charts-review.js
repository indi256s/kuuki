export const meta = {
  name: 'overview-charts-review',
  description: 'Design and semantic review of every chart the Overview shows: inventory, captures, references, per-group review, missing charts, three-lens adversarial check, ranked synthesis',
  phases: [
    { title: 'Inventory', detail: 'every chart, its question, data and encoding', model: 'opus' },
    { title: 'Evidence', detail: 'captures of each chart; outside references', model: 'opus' },
    { title: 'Review', detail: 'one reviewer per chart group, plus missing charts', model: 'opus' },
    { title: 'Challenge', detail: 'data, design-system and engineering skeptics', model: 'opus' },
    { title: 'Synthesis', detail: 'ranked replace / refine / add / remove with one direction', model: 'opus' },
  ],
}

const WT = '/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes'
const S = '<scratch>'
const C = S + '/charts'
const OV = 'apps/next/src/client/overview'

const BASE = [
  'Kuuki is a personal flight journal (Next App Router on Cloudflare Workers, pnpm monorepo). The Overview page is the journal\'s analysis: a hero with figures and a MapLibre globe, then chapters (Records, Routes, Rhythm, Timeline, Rankings, Aircraft with Makers and Fleet, Crossings, Clock and others), each a card on the desktop board and a sheet on phones, with charts in ' + OV + '/charts and ' + OV + '/sections/*. Charts are hand-built SVG (d3-shape, a shared stage, kuuki-chart, arc-* components) with table views; motion uses the motion library; maps use maplibre-gl.',
  'Worktree: ' + WT + ' (audit repairs and browser waves uncommitted; another workflow is editing some Overview files right now, so code may change under you; that is fine).',
  '',
  'Hard rules for you',
  '- Read only. Do not edit any file in the worktree. Write only inside ' + C + '/.',
  '- No git command that changes anything; no builds, no test runs, no servers started or stopped.',
  '- One plain shell command per call from the worktree root; no cd.',
  '- The owner is privacy-minded: never put code, file contents, names, emails or the product name into a web or MCP search query.',
  '- The machine may reset without warning: write your output file as you go, so a rerun can continue.',
].join('\n')

const CONTEXT = [
  'Context to read (only the parts you need):',
  '- DESIGN.md (about 330 KB, very long lines: never read it whole; grep -n -o for "chart", "Chart", the chapter names, "stage", "table view", "tooltip", "motion" with some context).',
  '- GLOSSARY.md for the domain terms.',
  '- .scratch/overview-opens-at-today/spec.md and phases/*.md: the approved redesign ("the journal opens at today") that will be built next. Proposals must fit it or say plainly where they change it.',
  '- .scratch/overview-audit/ (the audit that produced the current repairs) and ' + S + '/specs/optimize.md (the performance plan O1/O2: bundle and main-thread budget) when cost matters.',
].join('\n')

const INV_SCHEMA = {
  type: 'object',
  required: ['charts', 'groups', 'data', 'fixtures'],
  properties: {
    charts: { type: 'array', items: { type: 'object', required: ['id', 'chapter', 'name', 'files', 'question', 'encoding', 'surfaces'], properties: {
      id: { type: 'string' }, chapter: { type: 'string' }, name: { type: 'string' }, files: { type: 'array', items: { type: 'string' } },
      question: { type: 'string', description: 'the traveller question this chart answers, in plain words' },
      data: { type: 'string' }, encoding: { type: 'string', description: 'marks, channels, scales, ordering, colour, labels' },
      interactions: { type: 'string' }, states: { type: 'string', description: 'empty, one flight, filtered, very many flights' },
      surfaces: { type: 'string', description: 'desktop card, phone sheet, tile on the board, hero; how to reach it in the dev route' },
      design: { type: 'string', description: 'DESIGN.md lines that govern it' }, redesign: { type: 'string', description: 'what the redesign phases change about it' },
    } } },
    groups: { type: 'array', items: { type: 'object', required: ['key', 'title', 'charts'], properties: { key: { type: 'string' }, title: { type: 'string' }, charts: { type: 'array', items: { type: 'string' } } } } },
    data: { type: 'string', description: 'every flight and journey field available to the Overview, and derived data no chart uses yet' },
    fixtures: { type: 'string', description: 'dev route fixtures and how to open each chart, tooltip and sheet' },
  },
}

const inventoryPrompt = [
  'Make the complete inventory of charts the Overview shows its user, for a design and semantic review.',
  '',
  BASE,
  '',
  CONTEXT,
  '',
  'Find every chart, plot, map, ring, heatmap, ranking strip, sparkline or other data graphic on the Overview, in the hero, on board tiles, in chapter cards, in phone sheets and behind disclosures (start from ' + OV + '/sections/registry.ts, ' + OV + '/charts, ' + OV + '/hero, ' + OV + '/globe, each section folder and any tile.tsx). A chart rendered in two places is one entry with both surfaces. Do not miss small ones (dot scales, bars inside rows, waffle, slopes, ridgelines).',
  'For each: the traveller question it answers, the data behind it, its encoding, interactions, how it behaves with no flights, one flight, a filter and thousands of flights, and how to reach it on the dev route http://localhost:3000/dev/overview (read apps/next/src/app/dev/overview for fixtures, ?fixture=, ?locale=, ?theme=).',
  'Also list every field the Overview data has per flight and per rail journey (read the shared types and the data store), and the derived data no chart shows yet.',
  'Group the charts into 5 to 7 review groups of related questions (for example time and rhythm; places and maps; rankings; aircraft; records and figures; crossings and clock), each small enough for one reviewer.',
  '',
  'Write ' + C + '/inventory.md (human-readable, one section per chart) and return the structured summary.',
].join('\n')

const capturePrompt = inv => [
  'Capture every Overview chart for a design review. You take pictures; you do not judge.',
  '',
  BASE,
  '',
  'Browser: the agent-browser skill (load it with the Skill tool), one named session, closed when you finish. Use only http://localhost:3000/dev/overview (hot reload; if a page shows a build error because someone is editing, wait 20 seconds and reload). Never start or stop a server.',
  'Inventory: ' + C + '/inventory.md. Fixtures and routes: ' + inv.fixtures,
  '',
  'For each chart id, save to ' + C + '/shots/:',
  '- <id>-1440-en.png: the chart in its desktop card at 1440x900, EN, light, with the richest fixture (crop to the card with the element screenshot if the tool supports it, else scroll it into view).',
  '- <id>-390-ru.png: the same chart in its phone sheet at 390x844, RU, light.',
  '- <id>-sparse.png: the chart with the sparsest fixture that still shows it (one flight or a handful), 1440 EN.',
  '- <id>-hover.png: one tooltip or picked state, where the chart has one.',
  '- For three charts with the most colour, also <id>-1440-dark.png.',
  'Keep each image at most 1200px on its long side (set the viewport or crop; there is no ImageMagick).',
  'Write ' + C + '/shots/index.md: one line per file with the chart id, what it shows and anything odd you saw (a blank chart, a clipped label). Return the index text.',
].join('\n')

const refsPrompt = [
  'Collect outside references for a review of the charts in a personal flight journal: how the best products show personal travel and activity history.',
  '',
  BASE,
  '',
  'Use the Uizze MCP (load mcp__uizze__find_ui_references with ToolSearch). Search screens by kind, never by private detail: for example "flight statistics", "travel history map", "year in review", "activity summary", "calendar heatmap", "workout history charts", "sleep trends", "listening stats". Read each result\'s match field: a "closest" result is not an exact match; say so. Search at most 10 times. Credit each reference once with app name and Uizze link.',
  'Add what you know of established forms for these questions (great-circle route maps, calendar heatmaps, radial clocks, bump charts for ranks over time, cumulative lines with milestones, unit charts, small multiples, beeswarms), each with when it reads well and when it fails.',
  'Do not propose recreating another product\'s look; references inform one decision each.',
  '',
  'Write ' + C + '/references.md (reference, link, the decision it informs, what it does not show) and return the text.',
].join('\n')

const REVIEW_SCHEMA = {
  type: 'object',
  required: ['group', 'direction', 'charts', 'additions'],
  properties: {
    group: { type: 'string' },
    direction: { type: 'string', description: 'one bold sentence: what this group should become' },
    charts: { type: 'array', items: { type: 'object', required: ['id', 'verdict', 'question', 'problems', 'proposal', 'effort'], properties: {
      id: { type: 'string' }, verdict: { type: 'string', enum: ['keep', 'refine', 'replace', 'remove'] },
      question: { type: 'string', description: 'is the question the right one, and does the chart answer it at a glance' },
      problems: { type: 'array', items: { type: 'string' }, description: 'semantic and visual problems, each with evidence: a screenshot path or file:line' },
      proposal: { type: 'string', description: 'the concrete chart: form, encoding, ordering, labels, interaction, motion, phone variant, empty and one-flight states, table view' },
      delight: { type: 'string', description: 'the moment the traveller will enjoy and why' },
      data: { type: 'string', description: 'fields it needs, all present today or not' },
      effort: { type: 'string', enum: ['S', 'M', 'L'] }, tech: { type: 'string' }, risk: { type: 'string' },
    } } },
    additions: { type: 'array', items: { type: 'object', required: ['title', 'question', 'proposal', 'data', 'effort'], properties: {
      title: { type: 'string' }, question: { type: 'string' }, proposal: { type: 'string' }, delight: { type: 'string' }, data: { type: 'string' }, effort: { type: 'string', enum: ['S', 'M', 'L'] }, tech: { type: 'string' },
    } } },
  },
}

const reviewPrompt = (g, inv) => [
  'Design and semantic review of one group of charts on the Overview: "' + g.title + '" (charts: ' + g.charts.join(', ') + ').',
  'The owner wants charts that are visually clearer and that delight the traveller, and accepts technically more complex charts when the gain is real. Be bold and specific; lead with one direction for the group. Clever is not the goal: the traveller must understand each chart at a glance and enjoy it.',
  '',
  BASE,
  '',
  CONTEXT,
  '',
  'Evidence: ' + C + '/inventory.md (your charts\' sections), the captures in ' + C + '/shots/ (index.md; read the images of your charts), the references in ' + C + '/references.md if present, and the code of each chart. No browser.',
  'Skills to load with the Skill tool before judging: dataviz and designing-analytics-interfaces (encoding and chart choice), apple-design and emil-design-eng (interaction, motion, feel). Apply the impeccable craft floor at /home/indi256/.claude/skills/impeccable/reference/craft-floor.md.',
  '',
  'For each chart answer, with evidence:',
  '1. Semantics: what a traveller actually wants to know here; whether this chart answers it at a glance; whether the encoding fits (position and length before angle, area and colour; honest baselines and scales; sorting; direct labels over legends; comparison that matters; what happens with one flight, a filter and thousands of flights).',
  '2. Visual: hierarchy, labels, colour semantics, density, phone sheet, dark theme, motion.',
  '3. Verdict keep / refine / replace / remove, and the concrete proposal: form, encoding, interaction, motion (transform and opacity only, token durations, none on repeated keyboard actions), the phone variant, empty and one-flight states, the table view, the data it needs (check the fields exist), effort and tech within the stack (SVG with d3-shape, motion, maplibre-gl; a new dependency only if it clearly pays for itself and says its size).',
  'Then additions: charts this group lacks that the data supports and a traveller would love.',
  '',
  'Write ' + C + '/reviews/' + g.key + '.md and return the structured review.',
].join('\n')

const missingPrompt = inv => [
  'Find the charts the Overview of a personal flight journal does not have but should: the questions a traveller asks about their own flying that no chart answers today, and the delightful views the data allows.',
  '',
  BASE,
  '',
  CONTEXT,
  '',
  'Evidence: ' + C + '/inventory.md (every chart and every field, with the derived data no chart uses), ' + C + '/references.md if present, the code. Available data: ' + inv.data,
  'Load the dataviz skill and apple-design with the Skill tool.',
  'Think as a traveller first (Where have I been? How far, how long in the air? Which seasons, which hours? What changed this year? What was my first, my longest, my strangest? What is next?), then as a designer. For each idea: the question, the chart (form, encoding, interaction, phone variant, empty and one-flight states, table view), the fields it needs and whether they exist, effort, tech, where it lives (hero, a chapter, a new chapter, the redesign\'s today view). Kill your own ideas that are gimmicks, need data the journal does not have, or repeat a chart that exists.',
  '',
  'Write ' + C + '/reviews/missing.md and return the structured result with group "missing", charts empty and your ideas as additions.',
].join('\n')

const CHALLENGE_SCHEMA = {
  type: 'object',
  required: ['lens', 'verdicts'],
  properties: {
    lens: { type: 'string' },
    verdicts: { type: 'array', items: { type: 'object', required: ['ref', 'verdict', 'why'], properties: {
      ref: { type: 'string', description: 'chart id or addition title as given' },
      verdict: { type: 'string', enum: ['stands', 'modify', 'kill'] }, why: { type: 'string' }, change: { type: 'string' },
    } } },
  },
}

const LENSES = [
  { key: 'data', text: 'Data and semantics. For each proposal: does the data it needs exist (name the field or the derivation; open the types), is it honest (scales, baselines, aggregation, double counting of round trips or multi-leg journeys, time zones), does it answer a real traveller question better than what exists, and does it hold at one flight, under a filter and at thousands of flights. Kill gimmicks and anything resting on missing data.' },
  { key: 'design', text: 'Design system and redesign fit. For each proposal: does it fit DESIGN.md (tokens, palette roles, type scale, motion rules, chart contract, table view, tooltip rules) and the approved redesign in .scratch/overview-opens-at-today (say which phase it belongs to or conflicts with); accessibility (keyboard, screen reader, table fallback, colour-blind safety, 200% text, coarse pointers); the phone sheet. Kill what breaks the system without a reason worth a contract change; mark "modify" with the change that makes it fit.' },
  { key: 'engineering', text: 'Engineering cost. For each proposal: what it costs in code, bundle and main thread against the performance plan ' + S + '/specs/optimize.md; whether existing primitives (the stage, kuuki-chart, arc-*, table-view, maplibre) can carry it; SSR and hydration; test burden; maintenance. Kill what costs more than it gives; mark "modify" with the cheaper build that keeps the gain.' },
]

const challengePrompt = (lens, reviews) => [
  'Adversarial check of chart proposals for the Overview of a personal flight journal. Your lens: ' + lens.text,
  'Default to "kill" when a proposal is unclear or unsupported; "stands" needs a reason you checked.',
  '',
  BASE,
  '',
  CONTEXT,
  '',
  'Proposals: the review files in ' + C + '/reviews/ (' + reviews.map(r => r.group).join(', ') + '). Judge every chart verdict that is refine, replace or remove, and every addition. Evidence: the code, ' + C + '/inventory.md, ' + C + '/shots/.',
  '',
  'Write ' + C + '/reviews/challenge-' + lens.key + '.md and return the structured verdicts (ref = the chart id or the addition title exactly as written).',
].join('\n')

const SYNTH_SCHEMA = {
  type: 'object',
  required: ['direction', 'replace', 'refine', 'add', 'remove', 'keep', 'plan', 'report'],
  properties: {
    direction: { type: 'string' },
    replace: { type: 'array', items: { type: 'string' } },
    refine: { type: 'array', items: { type: 'string' } },
    add: { type: 'array', items: { type: 'string' } },
    remove: { type: 'array', items: { type: 'string' } },
    keep: { type: 'array', items: { type: 'string' } },
    killed: { type: 'array', items: { type: 'string' } },
    plan: { type: 'string', description: 'build order and how it slots into the redesign phases' },
    report: { type: 'string', description: 'path of the full report' },
  },
}

const synthPrompt = [
  'Write the final chart review for the owner of a personal flight journal. The owner asked: which charts to replace, which to add, across every chart we show; clearer charts the traveller will enjoy, technical complexity accepted when it pays.',
  '',
  BASE,
  '',
  'Inputs: ' + C + '/inventory.md, ' + C + '/shots/index.md, ' + C + '/references.md, every file in ' + C + '/reviews/ (group reviews, missing.md and the three challenge-*.md). A proposal survives when at most one lens killed it; apply each "modify" the lenses agreed on; list the killed ones with the reason in one line each.',
  'Lead with one bold direction for the Overview\'s charts as a whole, then the ranked list: Replace, Refine, Add, Remove, Keep. For each survivor: the chart (id and chapter), the before capture path, what it becomes (form, encoding, interaction, motion, phone variant, states, table view), why a traveller will understand and enjoy it, data, effort, tech, risk, and the redesign phase it slots into. Finish with a build order in waves that respects the redesign order (phases 1, 2, 3, 4, 5, 8, 6) and the performance plan.',
  'Plain, specific sentences; no filler; the document\'s own terms.',
  '',
  'Write ' + C + '/report.md and return the structured summary (each list item: id or title, then one sentence).',
].join('\n')

phase('Inventory')
const inv = await agent(inventoryPrompt, { label: 'inventory', phase: 'Inventory', schema: INV_SCHEMA, model: 'opus' })
log(inv.charts.length + ' charts in ' + inv.groups.length + ' groups')

phase('Evidence')
await parallel([
  () => agent(capturePrompt(inv), { label: 'capture', phase: 'Evidence', model: 'opus' }),
  () => agent(refsPrompt, { label: 'references', phase: 'Evidence', model: 'opus' }),
])

phase('Review')
const reviews = (await parallel([
  ...inv.groups.map(g => () => agent(reviewPrompt(g, inv), { label: 'review:' + g.key, phase: 'Review', schema: REVIEW_SCHEMA, model: 'opus' })),
  () => agent(missingPrompt(inv), { label: 'missing', phase: 'Review', schema: REVIEW_SCHEMA, model: 'opus' }),
])).filter(Boolean)

phase('Challenge')
const challenges = (await parallel(LENSES.map(l => () => agent(challengePrompt(l, reviews), { label: 'challenge:' + l.key, phase: 'Challenge', schema: CHALLENGE_SCHEMA, model: 'opus' })))).filter(Boolean)

phase('Synthesis')
const synth = await agent(synthPrompt, { label: 'synthesis', phase: 'Synthesis', schema: SYNTH_SCHEMA, model: 'opus' })
return { inventory: { charts: inv.charts.map(c => c.id + ' (' + c.chapter + ')'), groups: inv.groups }, reviews: reviews.map(r => ({ group: r.group, direction: r.direction, verdicts: r.charts.map(c => c.id + ': ' + c.verdict), additions: r.additions.map(a => a.title) })), challenges, synth }
