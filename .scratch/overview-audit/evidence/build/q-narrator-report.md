# q-narrator report

Worktree `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, base `f9c7bd31`. Nothing committed or staged.

Every part on this area's list is implemented and tested. Until wave 2 publishes the Rankings view, the narrator under Rankings shows the Airlines line whichever view is on screen (see Open risks).

All paths below are under `apps/next/src/client/overview/narrator/` unless written in full.

## Done

### C1 Auditor language (narrator lines only)

- `corpus.ts`: replaced the lines of `crossings:zones`, `manufacturers:unknown`, `fleet:narrow-majority`, `fleet:top-family`, `fleet:untyped`, `rhythm:every-july`, `rankings:tbilisi-half`, `rankings:airport-leader` and `rankings:airline-leader` with the spec's drafts, and the second EN line of `rankings:route-leader`. Every line is listed under "Copy for the owner to approve".
- `corpus.test.ts`: the per-trigger lint now also rejects the method words (the spec's pattern, held in the constant `METHOD_WORDS`). It passes on `rhythm:archive-depth` («глубина») and fails on the old corpus.
- The triggers the spec lists under "Also left alone" are untouched.

### C2 Continent-majority wording

- `corpus.ts`: first variant of `crossings:continent-majority` now says "take off or land on your main continent" / «на вашем основном континенте».
- `corpus.test.ts`: new test that no line of that trigger says "the same continent" / «на одном континенте».

### C6 Rankings narrator follows the view

- `triggers.ts`: `Trigger` gains `view?: RankingsView`. `RankingsView` is exported and defined as `OverviewUISnapshot['rankingsView']`, so the union has one source (the f0 request). Tagged: `rankings:tbilisi-half` and `rankings:airport-leader` as `airports`; `rankings:airline-leader`, `rankings:new-airline-leader`, `rankings:two-airline-split` as `airlines`; `rankings:route-leader` as `routes`. The generic `rankings` fallback has no view.
- `triggers.ts` and `corpus.ts`, part B: new trigger `rankings:airline-spread` (view `airlines`, priority 50, three or more airlines and the top one at or below half of the flights with a known airline, param `{ airlines }`) with its three lines.
- `pick.ts`: `pickLine` takes an optional sixth argument `view`. A trigger is considered when no view is passed, when it has no view, or when its view matches. Calls without a view return what they returned before.
- `narrator.tsx`: reads `rankingsView` from the UI bus with `useSyncExternalStore`, for the `rankings` slot only, and passes it to `pickLine`. Other slots read `undefined` and do not re-render on bus changes.
- Tests in `triggers.test.ts`: the line follows the view (Airlines gives the spread line on the board and the generic line when no airline trigger fires; Airports gives an airport line; Routes gives the generic line; no view gives the same as before); every Rankings trigger above the fallback has a view and no other trigger has one; the thresholds of `rankings:airline-spread`.
- New `narrator.test.tsx`: with a real bus, the Rankings narrator changes when the view changes and returns to the same Airlines line, and a narrator of another slot keeps its line.
- On the board fixture, for owner key `owner`: Airlines gives one of the three spread lines with 12; Airports gives "IST heads the airport list: 29 of 138 airport visits. It has seen you coming and going."; Routes gives the generic flights line.

### C8 Route notation (narrator only)

- `triggers.ts`: `rankings:route-leader` passes the route through `routeArrow`, so it prints "IST ↔ TBS", not the raw key "IST-TBS".
- `corpus.ts`: `records:longest-distance` writes the pair as `{origin} → {destination}` in all six strings, not with an en dash.
- Tests: `corpus.test.ts` checks that no line joins `{origin}` and `{destination}` with an en dash; `triggers.test.ts` checks the `route` param of `rankings:route-leader` and the printed line.
- `welcome.ts` still writes `AAA–BBB`; the spec leaves it for a follow-up.

### T3 Route pairs wrap mid-pair (narrator only)

- `triggers.ts`: `routes:top-repeat` and `rankings:route-leader` pass `noBreak(routeArrow(top.key))`.
- `corpus.ts`: the `records:longest-distance` pair is written with the `\u00a0` escape on both sides of the arrow.
- Tests in `triggers.test.ts`: both `route` params equal `'IST\u00a0↔\u00a0TBS'`, and the `records:longest-distance` line contains `'DOH\u00a0→\u00a0AKL'` in EN and RU. `corpus.test.ts` checks the six strings.
- No changed file contains a literal U+00A0 (`grep -c -P "\x{00a0}"` prints 0 for all seven).

### Coverage check

Searched all seven spec files for the narrator file names, `pickLine`, `recordLine` and `<Narrator`. Every described change falls under C1, C2, C6, C8 or T3. Other mentions need no change here: T8 relies on `Narrator` returning `null` when no line qualifies (it still does); N-specs only read `triggers.ts` and `corpus.ts`; O1 will wrap `Narrator` in `memo` later, which this change does not hinder.

## Deviations from spec

- C6 part B, third `rankings:airline-spread` line: the spec says "The list below keeps the receipts." / «Список ниже всё помнит.» The narrator is rendered after the card on desktop (`layout/section-frame.tsx:81`) and after the chapter in the phone sheet (`mobile/section-sheet.tsx:178-179`), so the list is above the line. Shipped as "The list above keeps the receipts." / «Список выше всё помнит.»
- C8 test 2 expects the `route` param to match `/^[A-Z]{3} ↔ [A-Z]{3}$/` with ordinary spaces. T3 makes those spaces U+00A0, so the test asserts the exact string `'IST\u00a0↔\u00a0TBS'`.
- C8 change 5 says `{origin} → {destination}` with ordinary spaces; T3's note says to write it with `\u00a0`. The T3 form is used.
- C6 step 1 gives `RankingsView` as a literal union; it is derived from the bus type, as f0 asked.
- Tests beyond the spec: `narrator.test.tsx`; the Routes and no-view assertions in the view test; the "no other trigger has a view" half of the tagging test; the pickLine-level checks of the printed pairs.
- C1 test 1: the pattern is the spec's, held in a named constant. The per-trigger test title now reads "…, no literals, no method words and at most two sentences".
- Contract and Acceptance text: no difference apart from the first bullet above.

## Exports other areas will consume

| Export | From | Signature | Usage |
| --- | --- | --- | --- |
| `RankingsView` | `apps/next/src/client/overview/narrator/triggers.ts` | `type RankingsView = OverviewUISnapshot['rankingsView']` (`'airlines' \| 'airports' \| 'routes'`) | `import type { RankingsView } from '../narrator/triggers'` |
| `Trigger['view']` | same file | `view?: RankingsView` | Set on every Rankings trigger above the fallback; absent elsewhere. |
| `pickLine` | `apps/next/src/client/overview/narrator/pick.ts` | `(slot: NarratorSlot, scope: OverviewScope, all: OverviewScope, seed: string, locale: Locale, view?: RankingsView) => string \| null` | `pickLine('rankings', scope, all, ownerKey, locale, 'airports')`; without the sixth argument it behaves as before. |
| `Narrator` | `apps/next/src/client/overview/narrator/narrator.tsx` | `({ slot }: { slot: NarratorSlot }) => JSX.Element \| null` (unchanged) | Now needs `bus` in the value `useOverview()` returns. A test that mocks `useOverview()` and renders a `Narrator` must supply `bus: createUIBus()`. |

## Requests for other areas

- [q-rankings] `apps/next/src/client/overview/sections/rankings/section.tsx`: publish the view with the two effects C6 step 4 gives (`bus.setRankingsView(category)` on change, `bus.setRankingsView('airlines')` on unmount). Until then the narrator stays on the Airlines line under Airports and Routes. `section.test.tsx` needs `bus: { setRankingsView: vi.fn() }` in `admit()` and C6 test 3.
- [q-hero-page] `apps/next/src/client/overview/page/overview-page.test.tsx`: C6 test 4 (inside `[data-section="rankings"]` the `.narrator` text does not match `/airport/i` on first render, and does not match `/airline/i` after the 'Airports' radio). It can pass only after the q-rankings change. On the board the first line is a spread line ("Airlines on file: 12. …", "Airlines flown: 12. …" or "Carriers tried: 12. …"). Narrator route pairs now contain U+00A0: match them with `toHaveTextContent` or `\s`, not with an ordinary space in a regex on `textContent`.
- [contract agent] `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, "Narrator triggers": add the two C6 bullets (triggers carry their view; `rankings:airline-spread`: three or more airlines and no airline above half of the flights with a known airline).
- [contract agent] `docs/skills/glados-copy/PHRASES.md:206`: replace the first "Continent majority" line with the new C2 pair. If the `rankings:airline-spread` lines are added to the bank, use "above" / «выше» in the third. Lines 196-198 ("Time zones reached") may take the new `crossings:zones` triple (optional in the spec).
- [contract agent] `DESIGN.md`: the C8 sentence at line 618 and the C1 replacement at line 564, as the specs give them. Nothing in this area changes their wording.
- [orchestrator] `apps/next/src/client/overview/narrator/welcome.ts:139` builds the Welcome route with an en dash. C8 defers it; it needs `→` and four expectation edits in `welcome.test.ts` in a follow-up. Not changed here.
- [orchestrator] `apps/next/src/client/overview/narrator/corpus.ts`, `aircraft:sample`, first line: "The fleet below is a sample." / «Ниже — выборка. …» has the same position error as the draft corrected above (the fleet is above the line). It is owner-approved copy and no finding names it, so it is unchanged.

## Playwright cases the specs ask for

None for the narrator parts: C1, C2, C6, C8 and T3 place their narrator tests in vitest. Two acceptance lines can only be seen in a browser and are listed below.

## Browser checks

- C6, after wave 2: under Rankings the line changes with the view without a reload and returns to the same Airlines line; on a phone, closing the sheet on Airports and reopening Rankings shows the Airlines view with an Airlines line.
- C6, now: with nothing published the line under Rankings is an Airlines line (or the generic flights line) on first paint, with no hydration warning.
- T3: at 390px and 320px, EN and RU, no narrator line breaks between a code and its arrow ("IST ↔ TBS" under Routes and Rankings, "DOH → AKL" under Records).
- C1 and C2: the new lines fit their 60ch paragraph in both languages without an orphaned last word that reads badly; longest filled drafts are about 106 characters.
- Dark theme and reduced motion: nothing to check; no style or motion changed.

## Copy for the owner to approve

Every line below is a draft. Old text first, new text second. In `records:longest-distance` the spaces around the arrow are no-break spaces.

`records:longest-distance` (C8, T3): separator only

1. EN: "Your distance record: {origin}–{destination}, {km} km. A long line on the map." → "Your distance record: {origin} → {destination}, {km} km. A long line on the map."
   RU: «{origin}–{destination}: {km} км. Самая длинная линия на карте.» → «{origin} → {destination}: {km} км. Самая длинная линия на карте.»
2. EN: "{origin}–{destination} leads this view by distance: {km} km. Geography was thorough." → "{origin} → {destination} leads this view by distance: {km} km. Geography was thorough."
   RU: «Дальше всего — {origin}–{destination}, {km} км. Основательно.» → «Дальше всего — {origin} → {destination}, {km} км. Основательно.»
3. EN: "The longest route here is {origin}–{destination}: {km} km. Filed under distance." → "The longest route here is {origin} → {destination}: {km} km. Filed under distance."
   RU: «Самый длинный маршрут — {origin}–{destination}, {km} км. Зафиксировано.» → «Самый длинный маршрут — {origin} → {destination}, {km} км. Зафиксировано.»

`crossings:continent-majority` (C2): first variant only

1. EN: "{percent}% of flights start or end on the same continent. The rest of the tray is for visits." → "{percent}% of flights take off or land on your main continent. The rest of the tray is for visits."
   RU: «{percent}% перелётов начинаются или заканчиваются на одном континенте. Остальные — для визитов.» → «{percent}% перелётов начинаются или заканчиваются на вашем основном континенте. Остальные — для визитов.»

`crossings:zones` (C1)

1. EN: "Hourly UTC bins: {zones} used, {left} empty. The endpoints submitted their hours." → "Your airports set their clocks to {zones} different hours. The other {left} have not met you yet."
   RU: «Часовых бинов UTC: {zones}, пустых: {left}. Аэропорты сдали показания.» → «Часовых поясов в ваших аэропортах: {zones}, не охвачено: {left}. Работа продолжается.»
2. EN: "Endpoint UTC bins: {zones} filled, {left} empty. The clock face keeps score." → "Time zones among your airports: {zones}, with {left} to go. The clock face keeps score."
   RU: «UTC по аэропортам: бинов {zones}, пустых {left}. Циферблат ведёт учёт.» → «Часовых поясов по аэропортам: {zones}, осталось: {left}. Циферблат ведёт учёт.»
3. EN: "Hourly endpoint bins: {zones} occupied, {left} vacant. Space on the clock remains." → "Your airports cover {zones} time zones and skip {left}. Space on the clock remains."
   RU: «Часовых бинов по аэропортам: {zones}, пустых: {left}. На циферблате есть место.» → «Поясов в ваших аэропортах: {zones}, свободных: {left}. На циферблате есть место.»

`manufacturers:unknown` (C1): EN only, RU unchanged

1. "Unknown-maker count: {unknown}; total flights here: {total}. The aircraft has left a blank field." → "Flights with no known maker: {unknown} of {total}. The aircraft left that field blank."
2. "Unknown-maker flights: {unknown}; view total: {total}. A gap in the filing." → "Maker unknown: {unknown} of {total}. A gap in the filing."
3. "Unknown-maker count in this view: {unknown}; total flights: {total}. Classification is not established." → "No maker on record: {unknown} of {total}. Enquiries continue."

`fleet:narrow-majority` (C1): EN only, RU unchanged

1. "Mostly narrowbodies among known body types: {narrow} of {known}; all flights here: {total}. Classification has limits." → "Mostly narrowbodies: {narrow} of {known} with a known body type; all flights: {total}. The rest kept quiet."
2. "Narrowbodies hold the known-body majority: {narrow} of {known}, from {total} total flights. The blanks abstained." → "Narrowbodies are the majority: {narrow} of {known} with a known body type, {total} in all. The blanks abstained."
3. "Your narrowbody count is {narrow} out of {known} classified flights; view total {total}. A majority with a stated denominator." → "Single aisle: {narrow} of {known} with a known body type, {total} in all. Plenty of elbows."

`fleet:top-family` (C1): EN lines 2 and 3, the rest unchanged

2. "{family} is the displayed top family: flights {count}. The family file is substantial." → "{family} is the top family: flights {count}. The family file is substantial."
3. "Your top-family tile names {family}: flights {count}. A name entered in the records." → "The top family is {family}: flights {count}. A name entered in the records."

`fleet:untyped` (C1): EN lines 1 and 3, the rest unchanged

1. "Missing aircraft designations: {untyped}; total flights here: {total}. The fleet list has blanks." → "Flights with no aircraft type: {untyped} of {total}. The fleet list has blanks."
3. "Your fleet view’s untyped count is {untyped} out of {total} flights. The missing field is still missing." → "Aircraft type missing: {untyped} of {total}. The missing field is still missing."

`rhythm:every-july` (C1): EN only, RU unchanged

1. "Flights every July from {from} through {to} in this view: {years} years. The calendar has a standing appointment." → "Flights every July from {from} through {to}: {years} years. The calendar has a standing appointment."
2. "Each July in the scoped {from}–{to} span has flights: {years} years. Recurrence documented." → "Every July from {from} to {to} has flights: {years} years. Recurrence documented."
3. "Your July cells are active throughout {from}–{to}: {years} years. A pattern with annual evidence." → "July never misses, {from}–{to}: {years} years. A pattern, renewed annually."

`rankings:tbilisi-half` (C1)

1. EN: "Tbilisi’s endpoint count is {count}, half your flight total of {flights} here. A prominent entry." → "Tbilisi visits: {count}; flights: {flights}. Exactly half."
   RU: «Тбилиси: отметок {count}, перелётов {flights}. Ровно половина.» → «Тбилиси: посещений {count}, перелётов {flights}. Ровно половина.»
2. EN: "Tbilisi endpoint occurrences: {count}; flights in this view: {flights}. Exactly half the flight total." → "Every second flight touches Tbilisi: {count} of {flights}. A prominent entry."
   RU unchanged: «С Тбилиси связан каждый второй перелёт: {count} из {flights}.»
3. EN: "Your Tbilisi endpoint tally is {count} against {flights} flights. Half the flight total, with the denominator stated." → "Tbilisi shows up on {count} of {flights} flights. Half, and the sums agree."
   RU: «Тбилиси — в {count} из {flights}. Половина, со знаменателем.» → «Тбилиси есть в каждом втором перелёте: {count} из {flights}. Всё сходится.»

`rankings:airport-leader` (C1)

1. EN: "A leading airport here is {code}: {count} of {endpoints} endpoint entries. Both ends count." → "A leading airport here is {code}: {count} of {endpoints} airport visits. Both ends of a flight count."
   RU: «Среди лидеров — {code}: {count} из {endpoints}. Оба конца маршрута.» → «Среди лидеров — {code}: посещений {count} из {endpoints}. Считаются и вылеты, и прилёты.»
2. EN: "{code} tops the airport list: {count} of {endpoints}. Arrivals and departures both count." → "{code} tops the airport list: {count} of {endpoints} visits. Arrivals and departures both count."
   RU: «{code} вверху списка: {count} из {endpoints}. Учтены вылеты и прилёты.» → «{code} вверху списка: посещений {count} из {endpoints}. Учтены вылеты и прилёты.»
3. EN: "{code} heads the airport list: {count} of {endpoints} endpoint entries. This denominator has both ends." → "{code} heads the airport list: {count} of {endpoints} airport visits. It has seen you coming and going."
   RU: «{code} лидирует: {count} из {endpoints}. В знаменателе оба конца.» → «{code} лидирует: посещений {count} из {endpoints}. Здесь вас видели и на вылете, и на прилёте.»

`rankings:airline-leader` (C1): EN only, RU unchanged

1. "A leading airline here is {code}: flights {count}; recorded-airline total {known}. Blank fields abstain." → "A leading airline here is {code}: {count} of {known} flights with a known airline. Blank fields abstain."
2. "{code} tops your displayed airline list: flights {count}; known-airline total {known}. A count, not a loyalty programme." → "{code} tops your airline list: {count} of {known} flights with a known airline. A count, not a loyalty programme."
3. "Displayed airline leader: {code}; flights: {count}; recorded-airline total: {known}. No membership inferred." → "{code} leads the airlines: {count} of {known} flights with a known airline. No membership inferred."

`rankings:route-leader` (C1): EN line 2 only

2. "Your displayed top route is {route}: flights {count} across both directions. Direction filed separately." → "Your top route is {route}: flights {count} across both directions. Direction filed separately."

`rankings:airline-spread` (C6 part B): new

1. EN: "Airlines on file: {airlines}. Loyalty, spread thin."
   RU: «Авиакомпаний в журнале: {airlines}. Лояльность распределена тонким слоем.»
2. EN: "Airlines flown: {airlines}. The loyalty cards no longer fit one wallet."
   RU: «Авиакомпаний освоено: {airlines}. Карты лояльности в один кошелёк уже не помещаются.»
3. EN: "Carriers tried: {airlines}. The list above keeps the receipts." (the spec said "below")
   RU: «Перевозчиков испробовано: {airlines}. Список выше всё помнит.» (the spec said «ниже»)

Two points for the owner on these drafts:

- `rankings:airline-spread`, first RU line: «в журнале» is exact with no filter. Under a filter the number is the airlines in the selection, not in the whole journal. Other approved lines are loose in the same way ("Records go back to {year}."), so it is shipped as drafted.
- `rankings:tbilisi-half`, second and third EN lines count airport visits against flights; the spec notes this is true unless one flight both leaves from and lands at TBS.

## Checks run

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/narrator` | 4 files, 157 tests passed |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/narrator src/client/overview/hero/records.test.ts src/client/profile src/client/overview/page/overview-page.test.tsx` (the narrator plus every consumer of its modules) | 15 files, 228 tests passed |
| Mutation check: with the view clause in `pick.ts` disabled, `vitest run src/client/overview/narrator` | 2 failed as intended (`narrator.test.tsx`, "keeps the Rankings line on the view on screen"); clause restored |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors in this area. Errors in other areas' files: `src/client/maps/mapcn.test.tsx(15)`, `src/client/overview/globe/gestures.test.ts(10-12)`, `src/client/overview/globe/maplibre-globe.tsx(559)`, `src/client/overview/globe/replay-transport.test.tsx(27,43,45,47,53,60,65)`. An earlier run also showed `src/client/overview/filters/filter-bar.tsx(176)`, gone by the last run. |
| `pnpm exec oxfmt --check <the seven narrator files>` | all formatted |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/narrator` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |
| `grep -c -P "\x{00a0}" <the seven narrator files>` | 0 in each |

The other regression tests were checked against the old code by reading it, not by running it (no command that restores old files is allowed): the old corpus contains the method words, "the same continent" and the en-dash pair; the old triggers have no `view`, no `rankings:airline-spread` and pass ordinary spaces or the raw key as `route`.

## Open risks

- Until q-rankings publishes the view, the bus stays on `airlines`. The narrator under Rankings then shows an Airlines line under the Airports and Routes views too. Before this change it showed one fixed line (usually an airport line) under all three.
- The line under the default Airlines view changes for most journals: an airline line or, with one or two airlines and no airline trigger, the generic flights line.
- Narrator route pairs now contain U+00A0. A later test that matches a narrator pair with an ordinary space in a regex will fail.
- The four-digit `\u00a0` escape cannot be typed through the edit tools (it arrives as the character). It was written with a doubled backslash and fixed with `sed`, as f0 describes. A later edit of the six `records:longest-distance` strings must not include that escape in the text it matches.
- PHRASES.md line 206 still carries the old C2 line until the contract agent syncs it.

## Review

Independent review of the diff against C1, C2, C6, C8 and T3. One test gap fixed. Nothing is wrong in this area's files; what remains depends on wave 2 or on a browser.

### Checked and found correct

- C1: all ten triggers and the second EN line of `rankings:route-leader` match the spec's drafts character for character; the "left alone" triggers and the generic triple are untouched. The lint strips placeholders before matching, sits after the digit check, and fails on the old corpus.
- C2: the first variant matches the spec; the trigger is unchanged, so it still fires at two or more continents and 75%.
- C6: the six tags, the `pickLine` filter and the `Narrator` body are the spec's code. `rankings:airline-spread` matches part B and cannot fire together with `rankings:airline-leader`. The third line says "above" / «выше»; the narrator is rendered after the chapter in `layout/section-frame.tsx:81` and `mobile/section-sheet.tsx:179-180`, so the deviation is right.
- C8 and T3: both `route` params go through `noBreak(routeArrow(...))`; the six `records:longest-distance` strings carry the ` ` escape (no literal U+00A0 and no doubled backslash in any narrator file).
- Tests: every narrator test the specs ask for exists (C1 test 1, C2, C6 tests 1, 2 and 5, C8 tests 2 and 3) and fails against `f9c7bd31`.
- Thresholds keep English plurals right: `crossings:zones` fires at 4 to 22 zones, `rhythm:every-july` at two or more years, `rankings:airline-spread` at three or more airlines. Russian lines put the count after a colon, so no plural form is needed; they use «вы».
- Consumers: `pickLine` is called without a view only by `hero/hero-panel.tsx` (slot `hero`). `Narrator` is rendered by `page/overview-page.tsx`, `page/page-states.tsx` and `mobile/section-sheet.tsx`, all under the real provider; `mobile/section-sheet.test.tsx` mocks `Narrator`. No test outside this area quotes a narrator line.
- No accidental edits: the diff of the six tracked files holds only the changes listed above; `welcome.ts` and its test are untouched.

### Fixed

- `triggers.test.ts`, "keeps the Rankings line on the view on screen": the acceptance line "`pickLine` without a view returns what it returns today" was asserted only on a candidate where no airline trigger can fire, which is the one case where the new `rankings:airline-spread` cannot interfere. Added two assertions on the board scope, where the spread fires: without a view the line equals the Airports line and differs from the Airlines line.

### Remaining

- C6 end to end is not decidable here. Until q-rankings publishes the view (wave 2), the narrator under the Airports and Routes views shows an Airlines line. After wave 2 it needs C6 test 4 in `page/overview-page.test.tsx` and the browser checks listed above.
- T3 in a browser: no narrator line breaks inside "IST ↔ TBS" or "DOH → AKL" at 390px and 320px, EN and RU. Expected to hold (U+00A0 allows no break, and `overflow-wrap: anywhere` only breaks a sequence wider than its line), not observed.
- D3 (wave 2) removes the Routes view from Rankings. After it lands the bus never carries `routes`, so `rankings:route-leader` and its three lines can no longer be shown. See the first request below.
- Copy for the owner: all drafts listed above, including "above" / «выше» and the «в журнале» point.

### New requests

- [orchestrator] `apps/next/src/client/overview/narrator/triggers.ts:774-785` and `corpus.ts:888-901`: once D3 lands in wave 2, delete `rankings:route-leader` and its triple (or move the line to the `routes` slot, an owner decision), drop the `routes` assertions from `triggers.test.ts` ("keeps the Rankings line on the view on screen", "writes route pairs with their arrow in one piece"), and remove `'routes'` from `rankingsView` in `apps/next/src/client/overview/store/ui-bus.ts:6` with its case in `store/ui-bus.test.ts`. The narrator files belong to this area, so q-rankings cannot make the change itself.
- [q-hero-page] `apps/next/src/client/overview/copy.ts:233`: C1 change 7 is still open. `archivedIncluded` has no reference in `apps/next/src` or `packages`; delete the pair.

### Checks run in review

| Command | Result |
| --- | --- |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/narrator` | 4 files, 157 tests passed (after the fix) |
| `pnpm --filter @kuuki/next exec vitest run src/client/overview/narrator src/client/overview/hero/records.test.ts src/client/overview/page/overview-page.test.tsx src/client/profile` | 15 files, 228 tests passed (before the fix; the fix touches one test file) |
| `pnpm --filter @kuuki/next exec tsc --noEmit` | no errors |
| `pnpm exec oxfmt --check <the seven narrator files>`, then `pnpm exec oxfmt apps/next/src/client/overview/narrator/triggers.test.ts` | formatted, no change |
| `pnpm --filter @kuuki/next exec oxlint --deny-warnings src/client/overview/narrator` | no findings |
| `node scripts/comments.mjs check` | "100 left in 17 files, none above baseline" |
