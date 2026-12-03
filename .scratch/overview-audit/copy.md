# Copy and labels: implementation spec (findings C1 to C9)

Work package: "Copy and labels (impeccable clarify, language side)".
Worktree: `/home/indi256/kuuki/.claude/worktrees/overview-audit-fixes`, branch `worktree-overview-audit-fixes`, HEAD `f9c7bd31`.
Every path below is relative to that worktree. `O/` is short for `apps/next/src/client/overview/`.
Every line number was read from HEAD `f9c7bd31` on 2026-12-02. Nothing was built or run in this phase: the tests named here were read, not executed.

## How to use this brief

- All nine findings are confirmed. None is already fixed. Parts of C3 and C8 are intentional by contract and are marked so.
- Project rules that bind every change here: no code comments (decisions go in an ADR), every user-visible string ships in EN and RU together with real plural forms, Russian addresses the owner as «вы», tests are colocated `*.test.ts(x)` (vitest) plus Playwright under `apps/next/tests`, design tokens live only in `apps/next/src/app/styles.css` (this package needs no token change).
- Checks once dependencies are installed: `pnpm --filter @kuuki/next test`, `pnpm --filter @kuuki/next typecheck`, `pnpm lint` (includes `lint:comments`).
- Suggested order, smallest first: C9, C3, C2, C1, C8, C7, C6, C4, C5. C1, C2 and C8 all edit `O/narrator/corpus.ts`, so do them in one pass. C5 and C7 both edit `O/sections/rankings/tile.tsx`. C1, C3, C4, C5, C6 and C8 all edit `O/sections/rankings/section.tsx`.
- Narrator copy is owner-approved (DESIGN.md L624: "The native Russian owner revision and narrator copy are approved"). Every narrator line changed below is a draft that passes the corpus lint rules (checked offline: same placeholder set in all six strings, no digits outside placeholders, at most two sentences, filled length at most 120; the longest filled draft is 106 characters) and still needs the owner's nod.
- Second reading, 2026-12-02: every item was re-checked against HEAD `f9c7bd31` and corrected in place. Widths quoted as "measured" are text widths taken with the app's own font files (`apps/next/public/fonts/Commissioner*.woff2`, `@napi-rs/canvas`), not browser screenshots, so the visual pass in C4 and C5 is still required.

Edge states that apply to every finding unless a section says otherwise:

| State | What happens |
| --- | --- |
| No flights | First-run state; no chapter, tile, Details or chapter narrator renders. Nothing in this package shows. |
| One flight | Chapters below their gate are omitted. Counts go through `formatCount`, so "1 flight" / «1 перелёт» is already correct. |
| About 5000 flights (aggregate mode) | Numbers pass through `formatNumber`; narrator lines stay under 120 characters with "5,000"-size values (checked). |
| Zero-result filter | The page shows `ZeroResult` (`O/page/page-states.tsx`) with the `zero` narrator line and two buttons. Chapters are not rendered. |
| Ground scope | No aviation chapter renders and `pickLine` returns null (`O/narrator/pick.ts` L70). |
| Dark theme | No colour or token changes in this package. |
| Reduced motion | Only C5 touches motion: the Rankings headline stops using `SlotText`, so there is nothing to suppress. |

---

## C1 Auditor language in user-facing copy

### Status

Confirmed. The deadpan narrator voice is intentional (DESIGN.md L624: "One deterministic, dry, sarcastic, data-backed EN/RU line"), so the fix keeps the joke and removes the method vocabulary (endpoint, denominator, bins, occurrences, tally, scoped, displayed). The UI labels ("Flight evidence", "Country evidence", "as of flight 2026-09-24", "Hourly UTC offsets at your airports") are plain defects.

### Evidence

Narrator lines in `O/narrator/corpus.ts` (EN and RU quoted from the file):

| Trigger | Lines | Offending text |
| --- | --- | --- |
| `rankings:tbilisi-half` | L804-817 | "Tbilisi’s endpoint count is {count}…", "Tbilisi endpoint occurrences: {count}; flights in this view: {flights}. Exactly half the flight total.", "Your Tbilisi endpoint tally… with the denominator stated."; RU «отметок {count}», «Половина, со знаменателем.» |
| `rankings:airport-leader` | L818-831 | "{count} of {endpoints} endpoint entries. Both ends count.", "…endpoint entries. This denominator has both ends."; RU «В знаменателе оба конца.» |
| `crossings:zones` | L300-313 | "Hourly UTC bins: {zones} used, {left} empty. The endpoints submitted their hours.", "Endpoint UTC bins…", "Hourly endpoint bins…"; RU «Часовых бинов UTC…», «бинов {zones}», «Часовых бинов по аэропортам…» |
| `manufacturers:unknown` | L342-355 | "Unknown-maker count…", "view total", "Classification is not established." |
| `fleet:narrow-majority` | L370-383 | "known-body majority", "classified flights; view total {total}. A majority with a stated denominator." |
| `fleet:top-family` | L384-397 | "the displayed top family", "Your top-family tile names {family}" |
| `fleet:untyped` | L398-411 | "Missing aircraft designations", "Your fleet view’s untyped count" |
| `rhythm:every-july` | L734-747 | "in the scoped {from}–{to} span", "Your July cells are active… A pattern with annual evidence." |
| `rankings:airline-leader` | L832-845 | "recorded-airline total {known}", "your displayed airline list… known-airline total", "Displayed airline leader" |
| `rankings:route-leader` | L874-887 | "Your displayed top route is {route}" |

UI labels:

| Site | Current EN / RU |
| --- | --- |
| `O/sections/crossings/section.tsx` L245-252 (Details column) | value `${hit} of 24` / `${hit} из 24`, label 'Hourly UTC offsets at your airports' / 'Часовых смещений UTC в ваших аэропортах' |
| `O/sections/records/section.tsx` L242 | Disclosure 'Flight evidence' / 'Данные перелёта' |
| `O/sections/records/section.tsx` L307 | Disclosure 'Year evidence' / 'Данные года' |
| `O/sections/records/section.tsx` L351 | Disclosure 'Duration evidence' / 'Данные длительности' |
| `O/sections/records/section.tsx` L545 | Details `more` summary 'Flight details' / 'Данные перелёта' (the RU string duplicates L242, so two different disclosures share one Russian name) |
| `O/filters/facet-index.ts` L144 | airline option sublabel `` `${option.value} · ${membership} · ${locale === 'ru' ? 'на дату рейса' : 'as of flight'} ${date}` `` with `date` a raw ISO string, rendered by `O/filters/filter-panel.tsx` L125 |
| `O/globe/country-treemap.tsx` L46 | screen-reader table column header 'Country evidence' / 'Свидетельства по странам' (used at L137) |
| `O/globe/country-treemap.tsx` L97-99 | 'No country evidence from completed flights.' / 'Нет свидетельств по странам из завершённых перелётов.' |
| `O/sections/rankings/travel-patterns.tsx` L137-138, L168 | column headers 'Selected flights' / 'Перелёты в выборке' and 'Whole lifetime journal' / 'Вся история перелётов'. Only the baseline name is the defect: "selected" / «в выборке» is the page's word for the filtered set (same file L110, `O/sections/crossings/section.tsx` L229-230, `O/sections/records/section.tsx` L236, narrator `corpus.ts` L4 and L1080) and stays |
| `O/sections/rankings/section.tsx` L417 | 'Whole journal' / 'Вся история' (Records says 'Whole journal' / 'Весь журнал' at `O/sections/records/section.tsx` L118-119 and L319-320: three Russian names for one baseline) |
| `O/copy.ts` L228 | `archivedIncluded: p('Includes archived flight evidence', …)`: defined, never referenced |

### Root cause

Two earlier accuracy passes wrote the method into the sentence instead of into a short qualifier: commit `aba9fc59` ("overview design audit fixes") added "endpoint entries / denominator" to the Rankings lines, commit `2d9e27ee` ("correct geographic crossings and estimate semantics") replaced "time zones" with "bins". The UI labels reuse the domain word "evidence" from GLOSSARY.md ("Country evidence", L133) as a visible label, and the alliance sublabel prints the stored ISO date. `docs/skills/glados-copy/PHRASES.md` L194-198 still carries the older plain "Time zones reached" lines, which shows the plain wording was the approved register.

### Tests

Asserting today's behaviour:

- `O/sections/records/section.test.tsx` L96 (`name: 'Flight evidence'`), L122 (`name: 'Duration evidence'`).
- `O/sections/rankings/travel-patterns.test.tsx` L46 (`columnheader` named 'Whole lifetime journal').
- `O/narrator/corpus.test.ts` L137-151 (per-trigger lint) and L165-187 (filled length and placeholder coverage): the new lines must keep passing.
- No test asserts the crossings label, the alliance sublabel, or the treemap column header.

To add (each fails against today's code):

1. `O/narrator/corpus.test.ts`, inside the per-trigger `it` at L138, after the digit check at L144:
   `expect(text.replace(/\{\w+\}/g, ''), text).not.toMatch(/endpoint|denominator|\bbins?\b|occurrence|tally|scoped|displayed|recorded-airline|known-airline|known-body|classified|view total|untyped|top-family|unknown-maker|designation|(?<![а-яё])бин(?:а|ы|ов|ам|ами|ах)?(?![а-яё])|знаменател/i)`.
   Strip placeholders first: the param `{endpoints}` contains the word.
   The Russian «бин» must be bounded as written. A bare `бин` also matches «глубина» in the untouched `rhythm:archive-depth` line (`corpus.ts` L793, 'Самая ранняя запись — {year}. У архива есть глубина.'), and the lint would then fail on a line this package does not change. `\b` is ASCII-only in JavaScript, hence the lookarounds for the Cyrillic word.
   Checked by script against HEAD: the pattern above matches lines in exactly the ten triggers rewritten below plus `rankings:route-leader` L880, and nothing else in the corpus.
2. `O/sections/crossings/section.test.tsx`: after opening Details, `screen.getByText('Time zones at your airports')` is present.
3. `O/filters/facet-index.test.ts`: build the index from the board fixture in `en`, take an airline option with a `sublabel`, expect it to match `/ · last flight /` and not to match `/\d{4}-\d{2}-\d{2}|as of flight/`; the same in `ru` with «последний перелёт» and no «на дату рейса».
4. `O/globe/country-treemap.test.tsx`: after opening the tray, the table has a column header 'Flights' and none named 'Country evidence'.
5. Update `records/section.test.tsx` L96 to 'About this flight' and L122 to 'Time in the air'; update `travel-patterns.test.tsx` L46 to 'Whole journal'. No test names 'Year evidence' today; add to `records/section.test.tsx` a role query for the button named `About ${year}` with the fixture's busiest year.

### Contract

- DESIGN.md L624 (narrator voice, "Keep the edge: when a line is factually wrong, replace it with a different joke, not a blander one"): no edit; the rewrites keep a joke in every line that had one.
- DESIGN.md L586: "Chapter captions stay factual. Controls carry their own action labels; helper copy stays only for data coverage, estimates, restrictions or destructive consequences". No edit.
- DESIGN.md L564 needs an edit (it names the counter "UTC offsets" and describes it as "bins"). Current text: `Details "Lines you crossed": four counters (clock shift, "UTC offsets": hourly endpoint UTC bins (offset minutes floored to hours, modulo 24), equator and Arctic Circle; offsets are not zones actually overflown) and a closed "Clock shift by year" ledger.` Replacement (also carries the C4 heading): `Details "Time zones, equator, Arctic Circle": four counters (clock shift; "Time zones at your airports", counted as the hourly UTC offsets of the airports flown, with offset minutes floored to hours, modulo 24, so 24 at most, and not the zones actually overflown; equator and Arctic Circle) and a closed "Clock shift by year" ledger.`
- GLOSSARY.md "Country evidence" (L133), "Zones overflown" ("_Avoid_: number of distinct IANA zones"), "Alliance at date" (L290): no edit. They stay as domain terms; only the visible labels change. "Time zones at your airports" does not claim IANA zones or zones overflown.
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md` L132 and L135 (what `fleet:narrow-majority`, `fleet:untyped` and `rankings:tbilisi-half` may claim): no edit; every rewrite keeps the same numbers and the same claim.
- `docs/skills/glados-copy/PHRASES.md`: no required edit for C1. It is a phrase bank, not a mirror of the corpus (it already differs from `corpus.ts` in several lines), and its L196-198 "Time zones reached" lines are already plain. Optional: replace them with the new `crossings:zones` triple. The one line that must change there is L206, under C2.

### Change

1. `O/narrator/corpus.ts`: replace the entries below. RU strings marked "unchanged" are already plain and are repeated so each entry can be pasted whole.

```ts
  'crossings:zones': [
    {
      en: 'Your airports set their clocks to {zones} different hours. The other {left} have not met you yet.',
      ru: 'Часовых поясов в ваших аэропортах: {zones}, не охвачено: {left}. Работа продолжается.',
    },
    {
      en: 'Time zones among your airports: {zones}, with {left} to go. The clock face keeps score.',
      ru: 'Часовых поясов по аэропортам: {zones}, осталось: {left}. Циферблат ведёт учёт.',
    },
    {
      en: 'Your airports cover {zones} time zones and skip {left}. Space on the clock remains.',
      ru: 'Поясов в ваших аэропортах: {zones}, свободных: {left}. На циферблате есть место.',
    },
  ],
  'manufacturers:unknown': [
    {
      en: 'Flights with no known maker: {unknown} of {total}. The aircraft left that field blank.',
      ru: 'Производитель неизвестен: {unknown} из {total}. Графа пустует.',
    },
    {
      en: 'Maker unknown: {unknown} of {total}. A gap in the filing.',
      ru: 'Без производителя: {unknown} из {total}. Пробел в ведомости.',
    },
    {
      en: 'No maker on record: {unknown} of {total}. Enquiries continue.',
      ru: 'Производитель не установлен: {unknown} из {total}. Выясняется.',
    },
  ],
  'fleet:narrow-majority': [
    {
      en: 'Mostly narrowbodies: {narrow} of {known} with a known body type; all flights: {total}. The rest kept quiet.',
      ru: 'Узкофюзеляжные: {narrow} из {known}, всего {total}. Пустые графы воздержались.',
    },
    {
      en: 'Narrowbodies are the majority: {narrow} of {known} with a known body type, {total} in all. The blanks abstained.',
      ru: 'Большинство — узкофюзеляжные: {narrow} из {known}, всего {total}.',
    },
    {
      en: 'Single aisle: {narrow} of {known} with a known body type, {total} in all. Plenty of elbows.',
      ru: 'Один проход: {narrow} из {known}, всего {total}. Много локтей.',
    },
  ],
  'fleet:top-family': [
    {
      en: 'A leading family in this view: {family}, flights {count}. Familiar equipment.',
      ru: 'Среди лидеров — {family}: перелётов {count}. Знакомая техника.',
    },
    {
      en: '{family} is the top family: flights {count}. The family file is substantial.',
      ru: 'Ведущее семейство — {family}: перелётов {count}. Внесено в записи.',
    },
    {
      en: 'The top family is {family}: flights {count}. A name entered in the records.',
      ru: '{family}: перелётов {count}. Семейство на виду.',
    },
  ],
  'fleet:untyped': [
    {
      en: 'Flights with no aircraft type: {untyped} of {total}. The fleet list has blanks.',
      ru: 'Без типа самолёта: {untyped} из {total}. В списке флота пробелы.',
    },
    {
      en: 'Flights with no aircraft recorded: {untyped} of {total}.',
      ru: 'Самолёт не указан: {untyped} из {total}.',
    },
    {
      en: 'Aircraft type missing: {untyped} of {total}. The missing field is still missing.',
      ru: 'Перелётов без типа: {untyped} из {total}. Пустая графа пока пуста.',
    },
  ],
  'rhythm:every-july': [
    {
      en: 'Flights every July from {from} through {to}: {years} years. The calendar has a standing appointment.',
      ru: 'Каждый июль {from}–{to} — с перелётами. Лет подряд: {years}.',
    },
    {
      en: 'Every July from {from} to {to} has flights: {years} years. Recurrence documented.',
      ru: '{from}–{to}: перелёты в каждом июле, лет: {years}. Традиция.',
    },
    {
      en: 'July never misses, {from}–{to}: {years} years. A pattern, renewed annually.',
      ru: 'Июль без пропусков с {from} по {to}, лет: {years}. Календарь в курсе.',
    },
  ],
  'rankings:tbilisi-half': [
    {
      en: 'Tbilisi visits: {count}; flights: {flights}. Exactly half.',
      ru: 'Тбилиси: посещений {count}, перелётов {flights}. Ровно половина.',
    },
    {
      en: 'Every second flight touches Tbilisi: {count} of {flights}. A prominent entry.',
      ru: 'С Тбилиси связан каждый второй перелёт: {count} из {flights}.',
    },
    {
      en: 'Tbilisi shows up on {count} of {flights} flights. Half, and the sums agree.',
      ru: 'Тбилиси есть в каждом втором перелёте: {count} из {flights}. Всё сходится.',
    },
  ],
  'rankings:airport-leader': [
    {
      en: 'A leading airport here is {code}: {count} of {endpoints} airport visits. Both ends of a flight count.',
      ru: 'Среди лидеров — {code}: посещений {count} из {endpoints}. Считаются и вылеты, и прилёты.',
    },
    {
      en: '{code} tops the airport list: {count} of {endpoints} visits. Arrivals and departures both count.',
      ru: '{code} вверху списка: посещений {count} из {endpoints}. Учтены вылеты и прилёты.',
    },
    {
      en: '{code} heads the airport list: {count} of {endpoints} airport visits. It has seen you coming and going.',
      ru: '{code} лидирует: посещений {count} из {endpoints}. Здесь вас видели и на вылете, и на прилёте.',
    },
  ],
  'rankings:airline-leader': [
    {
      en: 'A leading airline here is {code}: {count} of {known} flights with a known airline. Blank fields abstain.',
      ru: 'Среди лидеров — {code}: {count} из {known}. Пустые графы воздержались.',
    },
    {
      en: '{code} tops your airline list: {count} of {known} flights with a known airline. A count, not a loyalty programme.',
      ru: 'Вверху списка — {code}: {count} из {known}. Подсчёт, не программа лояльности.',
    },
    {
      en: '{code} leads the airlines: {count} of {known} flights with a known airline. No membership inferred.',
      ru: 'Лидирует {code}: {count} из {known}. Членство не предполагается.',
    },
  ],
```

   In `rankings:route-leader` (L874-887) change only the second EN line to `'Your top route is {route}: flights {count} across both directions. Direction filed separately.'`.
   "Airport visits" / «посещения аэропортов» is the product's existing noun for an airport count (`O/sections/rankings/display.tsx` L49-58, `visits`), so the narrator now uses the same word as the chart.
   Leave alone: the generic fallback triple (L3-10), "Calendar evidence attached." (L82) and the other courtroom jokes. GLOSSARY.md defines the Narrator as a line that "comments dryly on the journal’s evidence", so "evidence" inside a joke is voice, not a label.
   Also left alone, on purpose: triggers that use a milder method register and none of the linted words, namely `clock:night` ("night-band"), `clock:unique-peak`, `clock:morning-majority`, `fleet:widebody-minority` and `fleet:family-majority` ("known-type flights"), `globe:filtered-total`, `globe:route-footprint`, `crossings:date-line` and `crossings:no-date-line`. The audit named none of them; rewriting them is a separate owner pass (decision 3).
   `rankings:tbilisi-half`, second and third EN drafts: "{count} of {flights} flights" counts airport visits against flights. `docs/adr/0013-overview-journal-and-maps-client-decisions.md` L135 defines the trigger as "TBS endpoint occurrences times two equal the positive flight total", so the sentence is true unless one flight both leaves from and lands at TBS, and the approved RU lines at L811 and L815 already phrase it this way. The first draft ("Tbilisi visits: {count}; flights: {flights}. Exactly half.") is true in every case. Keep all three; if the owner wants strict wording, reuse the first form.
2. `O/sections/crossings/section.tsx` L247-251: label becomes `copy(locale, 'Time zones at your airports', 'Часовых поясов в ваших аэропортах')`. The value stays `${hit} of 24` / `${hit} из 24`, so the pair reads "10 of 24 / Time zones at your airports" and «10 из 24 / Часовых поясов в ваших аэропортах» (genitive plural after «из 24», as today).
3. `O/sections/records/section.tsx`:
   - L242: `copy(locale, 'About this flight', 'Об этом перелёте')`.
   - L307: `` copy(locale, `About ${busy.year}`, `О ${busy.year} годе`) ``. Not "… by month": what opens is one sentence about the peak month, the whole-journal comparison when filtered, and the "Filter Overview" button. The monthly table inside is `TableView`, which is screen-reader only, and the month bars sit above the disclosure (L272-295), so a "by month" name would promise sighted readers a breakdown that does not open. «О 2025 годе» is correct for every four-digit year (the numeral is read «две тысячи…» or «тысяча…», so the preposition stays «о»).
   - L351: `copy(locale, 'Time in the air', 'Время в воздухе')`.
   - L545: `copy(locale, 'About the longest flight', 'О самом длинном перелёте')`.
4. `O/filters/facet-index.ts` L144: `` option.sublabel = `${option.value} · ${membership} · ${locale === 'ru' ? 'последний перелёт' : 'last flight'} ${formatDateOnly(locale, date)}` `` and import `formatDateOnly` from `'../../../lib/format'`. `date` is the latest flight date with that airline (`latest`, L76-77), so the result reads "TK · Star Alliance · last flight Sep 24, 2026" / «TK · Star Alliance · последний перелёт 24 сент. 2026 г.». The date must stay: the membership shown is the one in force on that flight (GLOSSARY "Alliance at date"), not today's.
   Width: the EN line is the same length as today (222px against 226px at 12px). The RU line grows from 256px to 316px, and the "left an alliance" form («S7 · покинула oneworld 2023 · последний перелёт 24 сент. 2026 г.») reaches 390px. The sublabel is a wrapping `<small>` in a column (`O/filters/filters.css` L134-146, `overflow-wrap: anywhere`), so in the phone filter sheet it takes a second line and the option row grows by 16px; nothing clips. If the owner wants one line, the shorter honest form is «… · на 24 сент. 2026 г.» / "… · as of Sep 24, 2026", which drops the reason for the date.
5. `O/globe/country-treemap.tsx` L46: `const countLabel = locale === 'ru' ? 'Перелёты' : 'Flights'` (accurate: the cell value is the summed flight weight per country, `O/globe/country-evidence.ts`). L97-99: `'По завершённым перелётам стран нет.'` / `'No countries from completed flights.'`. No "yet" / «пока»: the empty tray can also be the result of a filter, and "yet" would then promise something the filter prevents.
6. Baseline naming, one name everywhere: 'Whole journal' / 'Весь журнал'.
   - `O/sections/rankings/travel-patterns.tsx` L137 stays 'Selected flights' / 'Перелёты в выборке' (see Evidence); L138 and L168: `copy(locale, 'Whole journal', 'Весь журнал')`.
   - `O/sections/rankings/section.tsx` L417: `copy(locale, 'Whole journal', 'Весь журнал')`.
   - Not in this package: `apps/next/src/client/airport-models/airport-screen.tsx` L612 says 'All history' / 'Вся история' on the airport screen, a different surface.
7. `O/copy.ts` L228: delete the unused `archivedIncluded` pair (confirm with a repo-wide search first; it has no reference today).

### Acceptance

- No narrator line contains endpoint, denominator, bins, occurrences, tally, scoped, displayed, the word «бин» in any case form, or «знаменатель»; the new lint case proves it, fails on the old corpus, and passes on `rhythm:archive-depth` («глубина»).
- The Continents Details counter reads "10 of 24 / Time zones at your airports" and «10 из 24 / Часовых поясов в ваших аэропортах».
- No visible label or screen-reader table header on the Overview contains "evidence" / «свидетельства»; the Records disclosures have four distinct names in both languages ("About this flight", "About 2025", "Time in the air", "About the longest flight" / «Об этом перелёте», «О 2025 годе», «Время в воздухе», «О самом длинном перелёте»).
- The airline filter option never shows an ISO date or "as of flight".
- The pattern comparison table reads "Category / Selected flights / Whole journal" and «Категория / Перелёты в выборке / Весь журнал»; the baseline is called "Whole journal" / «Весь журнал» in Rankings and Records alike.
- Phone sheet at 390px and 320px, and the narrowest desktop inset (220px, `O/sections/records/records.css` L36-40): each renamed Records disclosure fits one line. Measured at 15px 600: «О самом длинном перелёте» 204px against 308px and 238px in the sheet (see C4 for the budget); inside the 20px-padded insets «Об этом перелёте» 136px and «О 2025 годе» 88px against 268px and 198px in the sheet and 146px in a 220px desktop inset.
- RU filter panel: the airline sublabel may take two lines; nothing clips.

### Size and risk

M, low. Copy only, about 45 strings and one import. The risk is the 120-character and placeholder lint; the drafts were checked against both.

### Decision

1. Accept "time zones" for the 24 hourly UTC-offset slots (a +5:30 airport counts in the +5 slot). Recommended: yes; it is the finding's own example and "at your airports" keeps it from claiming zones overflown.
2. Approve the rewritten narrator lines (ten triggers). Recommended: ship the drafts; they keep every number and every joke.
3. Scope of the narrator rewrite. Recommended: only the ten triggers the audit named, as specified. The nine triggers listed under "Also left alone" keep a lighter method register ("night-band count", "known-type flights"); rewriting them too is a separate owner pass and would widen the approval.

---

## C2 "81% of flights start or end on the same continent"

### Status

Confirmed.

### Evidence

`O/narrator/corpus.ts` L176-177, first variant of `crossings:continent-majority`:
EN '{percent}% of flights start or end on the same continent. The rest of the tray is for visits.'
RU '{percent}% перелётов начинаются или заканчиваются на одном континенте. Остальные — для визитов.'
The siblings at L180-185 are unambiguous ("One continent is on {percent}% of flights…", "{percent}% of flights touch one continent…"). `docs/skills/glados-copy/PHRASES.md` L206 mirrors the ambiguous line.

### Root cause

"The same continent" can be read as "the flight starts and ends on one continent" (an intra-continental share). The trigger (`O/narrator/triggers.ts` L132-145) means something else: the most-flown continent's flights divided by all flights, where a flight counts for each continent it starts or ends on, fired when two or more continents are flown and the top one reaches 75%.

### Tests

- Today: `O/narrator/corpus.test.ts` L137-151 lint and L165-187 simulation cover the line generically; nothing asserts its wording.
- Add to `O/narrator/corpus.test.ts`: `expect(CORPUS['crossings:continent-majority'].map((line) => `${line.en} ${line.ru}`).join(' ')).not.toMatch(/the same continent|на одном континенте/)`. It fails on today's corpus.

### Contract

- `docs/adr/0013-overview-journal-and-maps-client-decisions.md` L129: "`crossings:continent-majority`: two or more continents flown and the most-flown on at least 75% of every scoped flight; … a flight counts for each continent it starts or ends on, as the tray does; no name, the hero prints it." No edit: the new line states exactly this and still names no continent.
- `docs/skills/glados-copy/PHRASES.md` L206: replace the first "Continent majority" line with the new pair.
- No DESIGN.md edit.

### Change

`O/narrator/corpus.ts` L176-177:

```ts
      en: '{percent}% of flights take off or land on your main continent. The rest of the tray is for visits.',
      ru: '{percent}% перелётов начинаются или заканчиваются на вашем основном континенте. Остальные — для визитов.',
```

Same placeholder, no digits, two sentences, 98 characters at most when filled. Russian says «основном», not «главном»: «главный континент» reads as a ranking of continents, while «основной» is the ordinary word for "the one you mostly use".

### Acceptance

- With 81% the Continents narrator reads "81% of flights take off or land on your main continent. The rest of the tray is for visits." / «81% перелётов начинаются или заканчиваются на вашем основном континенте. Остальные — для визитов.» or one of the two unchanged variants.
- The trigger still fires only at two or more continents and 75% or more; at 100% the sentence remains true.
- PHRASES.md L206 matches the corpus.

### Size and risk

S, low.

### Decision

None beyond the owner's nod on the wording. Alternative if "main continent" is disliked: 'Your busiest continent hosts a takeoff or a landing on {percent}% of flights.' / 'На самом частом континенте начинаются или заканчиваются {percent}% перелётов.'

---

## C3 "Clear all" and "Clear filters" for the same action

### Status

Confirmed, with one part intentional. There are three labels for `actions.clear()` (`O/store/filter-actions.ts`, clears facets and period, keeps the scope):

| Label | Site | Verdict |
| --- | --- | --- |
| 'Clear all' / 'Сбросить всё' | `O/filters/filter-bar.tsx` L196, the chip row, shown at two or more conditions | Intentional. DESIGN.md L539: "…each with ×, and Clear all / Сбросить всё once two or more conditions (facets plus period) apply; it clears facets and period and keeps the scope." L495: "FilterToolbar \| The applied-chip row with a trailing actions area (Clear all, options)." |
| 'Clear filters' / 'Сбросить фильтры' | `O/page/page-states.tsx` L72, the zero-result state | Intentional. DESIGN.md L622: "…the narrator and its actions (Remove last filter and Clear filters)." |
| 'Clear filter' / 'Сбросить фильтр' | seven chapter empty states: `O/sections/rankings/section.tsx` L122, `records/section.tsx` L96, `crossings/section.tsx` L307, `routes/section.tsx` L392, `rhythm/section.tsx` L375, `clock/section.tsx` L343, `aircraft/section.tsx` L404 | Defect. A third name, singular although the action clears every facet and the period. |

The same two-label split exists in the Journal (`apps/next/src/client/journal/toolbar.tsx` L45 'Clear all', `journal/states.tsx` L16 'Clear filters') and is asserted by Playwright (`apps/next/tests/read-journeys.test.ts` L245, L302). So "Clear all" beside the chips and "Clear filters" in an empty state is the app-wide convention: beside the chips "all" is unambiguous, in an empty state the button must name what it clears.

### Root cause

The chapter `EmptyState` buttons were written from DESIGN.md L588 ("a title, one line and one action, usually Clear filter"), which is itself the only place the singular appears. The strings are repeated inline in ten files instead of living in `O/copy.ts`.

### Tests

Asserting today's behaviour:

- `O/filters/filter-bar.test.tsx` L83, L89 ('Clear all').
- 'Clear filter' (exact-name role queries): `O/sections/rankings/section.test.tsx` L103, `records/section.test.tsx` L84 and L125, `crossings/section.test.tsx` L102, `routes/section.test.tsx` L71, `rhythm/section.test.tsx` L182, `clock/section.test.tsx` L102, `aircraft/section.test.tsx` L112.
- Journal, unchanged: `apps/next/src/client/journal/states.test.tsx` L13/L19, `journal/toolbar.test.tsx` L98/L106, `apps/next/tests/read-journeys.test.ts` L245/L302.

To change: the eight 'Clear filter' assertions become 'Clear filters'. Testing Library matches a string name exactly, so the seven renamed positive queries fail against today's code; they are the regression tests. `records/section.test.tsx` L125 is a negative assertion (`queryByRole('button', { name: 'Clear filter' })` is null): it must be renamed too, or it passes for the wrong reason once the label changes. `filter-bar.test.tsx` stays as is.

### Contract

- DESIGN.md L588: replace "usually Clear filter" with "usually Clear filters".
- DESIGN.md L539, L495, L622: no edit; they already describe the split.
- `docs/skills/glados-copy/SKILL.md` L27: replace `"Remove last filter" and "Clear all"` with `"Remove last filter" and "Clear filters"` (it contradicts DESIGN.md L622 today).
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md` L75 ("+N beside Clear all on the last row"): no edit.

### Change

1. `O/copy.ts`, in `S` (L183 onward): add `clearAll: p('Clear all', 'Сбросить всё'),` and `clearFilters: p('Clear filters', 'Сбросить фильтры'),`.
2. In the seven chapter files listed above replace `copy(locale, 'Clear filter', 'Сбросить фильтр')` with `t(S.clearFilters, locale)` and import `S, t` from `'../../copy'` where missing.
3. `O/page/page-states.tsx` L72: `t(S.clearFilters, locale)`.
4. `O/filters/filter-bar.tsx` L196: `t(S.clearAll, locale)`.

Noted, not changed: 'Clear range' has two Russian wordings. `O/page/overview-page.tsx` L251 (the "This summary has no exact dates" alert) and the shared `apps/next/src/client/ui/date-range-picker.tsx` L90 (used by the Overview filter panel, the Journal toolbar and the gallery) both say 'Очистить диапазон'; `O/sections/timeline/section.tsx` L437 says 'Сбросить период'. The timeline is the outlier, so changing L251 to 'Сбросить период' would make two Overview controls disagree with the shared picker instead of one. This is a different action from the finding (it clears the period only), it touches a shared control, and it is left for a separate pass. Do not edit `overview-page.tsx` for C3.

### Acceptance

- The Overview has exactly two labels for clearing: "Clear all" / «Сбросить всё» in the chip row (two or more conditions), "Clear filters" / «Сбросить фильтры» in every empty state (seven chapters and the zero-result page). "Clear filter" singular appears nowhere in `apps/next/src`.
- Zero-result filter: buttons read "Remove last filter" and "Clear filters", unchanged.
- A chapter below its gate under a single filter shows "Clear filters" and pressing it calls `actions.clear()`.
- Journal labels and their Playwright tests are untouched. The 'Clear range' labels are untouched.

### Size and risk

S, low. Seven one-line edits, two shared copy keys, eight test strings, two doc lines.

### Decision

Keep the two-context convention (recommended, matches DESIGN.md, the Journal and the gallery) or use one label everywhere. One label means "Clear filters" in the chip row too, which changes `O/filters/filter-bar.tsx`, the Journal toolbar, DESIGN.md L495 and L539, ADR 0013 L75 and the chip-row width budget (the trailing item is measured for the two-row collapse).

---

## C4 Disclosure names do not predict contents; native "Details" inside custom disclosures

### Status

Confirmed, two parts.

### Evidence

Part A, chapter Details headings (rendered by `O/layout/chapter-card.tsx` L195 as `<Disclosure summary={<span className="ov3-card-heading">…`):

| Chapter | Site | Current EN / RU | What is inside |
| --- | --- | --- | --- |
| Rankings | `O/sections/rankings/section.tsx` L676 | 'Travel patterns' / 'Привычки в путешествиях' | Flight length (haul) mix, Departure schedule (day and night) mix, "Rank by year", the previous-period airline comparison |
| Routes | `O/sections/routes/section.tsx` L350 | 'Route habits' / 'Привычки по маршрутам' | Profile, Home share, one summary line, "Flights and new routes per year" |
| Records | `O/sections/records/section.tsx` L541 | 'Record cabinet' / 'Витрина рекордов' | Shortest flight with the distance range, Busiest year with months, time-in-the-air records, the longest flight in detail |
| Continents | `O/sections/crossings/section.tsx` L238 | 'Lines you crossed' / 'Пересечённые линии' | Clocks shifted, time zones at airports, Equator crossings, Arctic Circle crossings, "Clock shift by year" |
| Rhythm | `O/sections/rhythm/section.tsx` L325 | 'Peaks and gaps' / 'Пики и перерывы' | Busiest month, Longest gap, "Distance over time", "Year by month", "Daily activity" |
| Aircraft | `O/sections/aircraft/section.tsx` L356 | 'Makers and fleet' / 'Производители и парк' | Flights, distance and time of the picked reading, "Manufacturers and types", "Flight length by type" |
| Clock | `O/sections/clock/section.tsx` L298 | 'Time of day' / 'Время суток' | Not flagged; it names its contents. No change. |

Part B, the only native `<details>` in the Overview: `O/sections/rankings/travel-patterns.tsx` L112-185, `<details open={expanded} onToggle=…><summary>` with the label 'Lifetime comparison' / 'Сравнение со всей историей' when filtered, otherwise 'Details' / 'Подробности'. It sits inside the Rankings Details `Disclosure`, so the phone shows a browser triangle and the word "Details" inside a section already called details. Styled by `O/sections/rankings/travel-patterns.css` L29 (`.ov3-pattern summary:focus-visible`), L79-88 (`.ov3-pattern details`, `.ov3-pattern summary`).

### Root cause

Part A: the headings are GLOSSARY.md domain names ("Travel patterns" L298, "Record cabinet" L306) or metaphors used as labels. Part B: `travel-patterns.tsx` predates the shared `Disclosure` (`apps/next/src/client/ui/disclosure.tsx`) and was never moved to it.

### Tests

Asserting today's behaviour:

- `O/sections/crossings/section.test.tsx` L112 (`name: 'Lines you crossed'`).
- `O/sections/rankings/legend.test.tsx` L28 (`name: 'Travel patterns'`).
- `O/sections/records/section.test.tsx` L95, L121 (`name: 'Record cabinet'`).
- `O/sections/rhythm/section.test.tsx` L42 (`name: 'Peaks and gaps'`).
- `O/sections/rankings/travel-patterns.test.tsx` L71 (`container.querySelector('details')` is null before a pick) and L77 (it has `open` after a pick).
- `O/layout/chapter-card.test.tsx` L62, L68 use 'Travel patterns' as their own fixture heading: no change needed.
- No test names 'Route habits' or 'Makers and fleet'.

To change or add:

1. Rename the four role queries above to the new headings.
2. `travel-patterns.test.tsx` L71: `expect(screen.queryByRole('button', { name: 'Filter by flight length' })).toBeNull()`. L77: `expect(container.querySelector('details')).toBeNull()` and `expect(screen.getByRole('button', { name: 'Filter by flight length' })).toHaveAttribute('aria-expanded', 'true')`. The two L77 assertions fail against today's code (a `details` element exists, no such button); the L71 line is a guard that passes before and after and replaces the old `details` query, which would otherwise pass for the wrong reason.
3. Add to `travel-patterns.test.tsx`: an unfiltered `daytime` pattern renders a closed button named 'How day and night are counted' (`aria-expanded="false"`); a filtered render names it 'Compare with the whole journal'.
4. Add to `O/sections/routes/section.test.tsx` and `O/sections/aircraft/section.test.tsx`: the Details button has the new name.

### Contract

- DESIGN.md L578: "Details \| A closed `Disclosure`." The native `<details>` contradicts the spirit of this line; replacing it needs no contract edit.
- DESIGN.md wording to replace (headings only; the descriptions that follow each stay):
  - L561: `Details: Travel patterns with complete manufacturer, haul and local departure compositions` becomes `Details "By distance, time of day and year": Travel patterns with complete manufacturer, haul and local departure compositions`.
  - L562: `Details "Route habits":` becomes `Details "Profile, home share, new routes":`.
  - L563: `Details "Record cabinet":` becomes `Details "Shortest flight and busiest year":`.
  - L564: see the replacement sentence in C1 (`Details "Time zones, equator, Arctic Circle": …`).
  - L565: `Details: busiest month and longest gap, then closed disclosures:` becomes `Details "Peaks, gaps and daily activity": busiest month and longest gap, then closed disclosures:`.
  - L567: `Details "Makers and fleet":` becomes `Details "Distance, time and all types":`.
  - L604: `The time-zone counters move into its Details as "Lines you crossed".` becomes `The time-zone counters move into its Details ("Time zones, equator, Arctic Circle").`
- GLOSSARY.md "Travel patterns" and "Record cabinet": no edit; they remain the domain concepts.

### Change

Part A, new headings. Width budget: the trigger is `inline-size: fit-content; max-inline-size: 100%` with 4px side padding, an 8px gap and an 18px chevron (`apps/next/src/client/ui/ui.css` L908-923), so the heading text has 308px in the 342px sheet at a 390px viewport and 238px at 320px. A longer heading wraps at a space onto a second line (the row grows from 44px to 64px: 8px padding above and below two 24px lines); it never clips. Widths below are measured at 15px 600.

| Chapter | EN | px | RU | px |
| --- | --- | --- | --- | --- |
| Rankings | 'By distance, time of day and year' | 222 | 'По дальности, времени суток и годам' | 288 |
| Routes | 'Profile, home share, new routes' | 214 | 'Профиль, доля дома, новые маршруты' | 279 |
| Records | 'Shortest flight and busiest year' | 213 | 'Короткий перелёт, активный год' | 254 |
| Continents | 'Time zones, equator, Arctic Circle' | 228 | 'Пояса, экватор, полярный круг' | 239 |
| Rhythm | 'Peaks, gaps and daily activity' | 197 | 'Пики, перерывы и активность по дням' | 288 |
| Aircraft | 'Distance, time and all types' | 186 | 'Расстояние, время и все типы' | 229 |

Two Russian names from the first draft were replaced because they do not fit the 308px budget: 'Кратчайший перелёт и самый активный год' measures 331px and wraps at 390px; 'Часовые пояса, экватор, полярный круг' measures 307px, one pixel inside the budget, which is not a safe margin across browsers. «Пояса» is the everyday travel word for time zones («разница в три пояса») and the counter inside spells it out («Часовых поясов в ваших аэропортах»).

Result: every heading fits one line at 390px and on desktop in both languages. At 320px all six EN headings fit; five RU headings (all but Aircraft) wrap to two lines. Today's RU headings (142px to 201px) all fit at 320px, so this is a new two-line state at the narrowest width, and `.ov3-card-details-loading` (`O/layout/chapter-card.css` L189-194) reserves only 44px, so the Details row grows by 20px when it loads there (DESIGN.md L588 asks for the skeleton "at its final box"). See decision 2 for a shorter RU set that keeps one line at 320px.

Part B, `O/sections/rankings/travel-patterns.tsx`:

1. Import `Disclosure` from `'../../../ui/disclosure'`.
2. Before the `return` add:

```ts
  const summary = filtered
    ? copy(locale, 'Compare with the whole journal', 'Сравнение со всем журналом')
    : pattern.id === 'daytime'
      ? copy(locale, 'How day and night are counted', 'Как считаются день и ночь')
      : copy(locale, 'Filter by flight length', 'Фильтр по дальности')
```

   `Pattern['id']` reaches this component only as `haul` or `daytime` (`TravelPatterns` filters out `makers`, L202), so the last branch is always the flight-length pattern. The Russian name is 'Фильтр по дальности', not '… перелётов': the pattern's own title one line above is «Дальность перелётов», and the longer form (250px) wraps at 320px where the short one does not. Measured at 15px 600, an upper bound for the 500 weight of `.ov3-card-more`: 'Compare with the whole journal' 218px, 'Сравнение со всем журналом' 222px, 'How day and night are counted' 210px, 'Как считаются день и ночь' 207px, 'Filter by flight length' 143px; all fit the 238px budget at 320px.

3. Replace L113-120 and L184 (`<details …><summary>…</summary>` and `</details>`) with

```tsx
        <Disclosure
          open={expanded}
          onOpenChange={setExpanded}
          summary={<span className="ov3-card-more">{summary}</span>}
        >
          …the existing children, unchanged…
        </Disclosure>
```

   `inspect()` (L51-54) keeps calling `setExpanded(true)`, so a legend pick still opens the panel. `Disclosure` keeps closed content mounted but `inert` and `aria-hidden`, so the `role="status"` line is exposed only while open, as today.
4. `O/sections/rankings/travel-patterns.css`. Four rules there select every `button` under `.ov3-pattern`, and the new trigger is a `button`, so each must exclude it or the trigger looks different from its sibling "Rank by year":
   - L28-29: drop the `.ov3-pattern summary:focus-visible` selector and change the other to `.ov3-pattern button:not(.ui-disclosure-trigger):focus-visible`. Otherwise this rule (specificity 0,2,1) beats the shared ring at `ui.css` L126-135 (0,2,0) and the trigger gets a 3px outline offset instead of the shared 2px.
   - L33 and L59: `.ov3-pattern button:active` becomes `.ov3-pattern button:not(.ui-disclosure-trigger):active`, so the trigger does not gain the selection contour.
   - L113-117: `.ov3-pattern button:hover` becomes `.ov3-pattern button:not(.ui-disclosure-trigger):hover`. Without this the trigger gets an inset 1px `--text-muted` box on hover on top of the shared hover colour change (`ui.css` L932-939).
   - Replace L79-88 with `.ov3-pattern .ui-disclosure { margin-block-start: var(--space-2); }`. The trigger already has a 44px minimum height.
   `.ov3-pattern p` (L104) and `.ov3-pattern table` (L89-103) keep applying to the panel content, as they did inside `details`.

### Acceptance

- No `<details>` or `<summary>` element exists under `O/`.
- Every Details row on the page names what opens; the word "Details" / «Подробности» appears as a disclosure label nowhere on the Overview.
- Rankings Details, unfiltered: Flight length shows no inner disclosure until a legend row is picked, then an open one named "Filter by flight length"; Departure schedule shows a closed "How day and night are counted". Filtered: both show "Compare with the whole journal" with the table columns from C1.
- Keyboard: the inner disclosure is a button with `aria-expanded`, with the same focus ring (2px, 2px offset), hover and pressed look as "Rank by year": no inset box on hover, no selection contour while pressed.
- Phone sheet at 390px and desktop: every chapter heading and inner disclosure name on one line in EN and RU, chevrons aligned with the sibling disclosures.
- Phone sheet at 320px: EN headings on one line; RU headings may take two lines, breaking at a space, with nothing clipped and the chevron centred beside them. Check once at 200% text size as DESIGN.md L713 requires: headings wrap, nothing overlaps.
- Reduced motion: the panel opens without animation, as the shared component already does.

### Size and risk

M, medium. One component swap with CSS, six heading strings, about ten test edits and seven DESIGN.md wording edits. Risk: role queries by the old names in tests not listed here (search for each old heading before finishing), and the inner disclosure now takes the 15/24 `ov3-card-more` style instead of 13px muted.

### Decision

1. The six heading names are product copy. Recommended: the content-list names above. Alternative: keep the current names and add a one-line description under each using `Disclosure layout="row"` with `description`; that raises the row from 44px to 56px (`ui.css` L940-946), changes `.ov3-card-details-loading` (`O/layout/chapter-card.css` L189-194) and belongs to the layout package.
2. Russian at 320px. Recommended: ship the table above and accept two-line RU headings at 320px. If one line at 320px is wanted, these fit the 238px budget: Rankings 'Дальность, время суток, годы' (230px), Routes 'Профиль, дом, новые маршруты' (230px, but «дом» alone is a weaker name for the home share), Continents 'Часы, экватор, полярный круг' (230px), Rhythm 'Пики, перерывы, по дням' (183px). No Records name that still says what opens fits 238px ('Короткий перелёт, активный год' is 254px), so Records would still wrap.
3. Rankings EN. 'By distance, time of day and year' can be read as three ways the ranking itself is sorted. Alternative that names the contents as nouns: 'Flight length, day and night, by year' (240px) / 'Дальность, день и ночь, по годам' (254px). Recommended: keep the table's wording unless the owner reads it the first way.
4. Records RU. 'Короткий перелёт, активный год' drops both superlatives to fit; 'Кратчайший перелёт, активный год' (273px) keeps one and still fits 390px. Either is acceptable; the first matches the inner titles «Самый короткий перелёт» and «Самый активный год» more evenly.

---

## C5 Rankings headline should lead with the name

### Status

Confirmed. The contract currently says the opposite, so this needs a DESIGN.md edit.

### Evidence

- Desktop card and phone sheet, `O/sections/rankings/section.tsx` L549-552: `value: reading ? number(locale, reading.count) : '—'`, `unit: reading ? unit(reading.count) : undefined`, `caption`. With `caption` from L200-204 the headline reads "24 flights" over "Turkish Airlines · 34% of your flights": the count leads, the name is in the muted caption. Airports and Routes behave the same ("29 airport visits" over "IST · Istanbul · your home airport").
- Phone tile, `O/sections/rankings/tile.tsx` L25-32: value `flights(locale, top.count)` ("24 flights"), full label 'Top airline' / 'Главная авиакомпания', half label `{copy(locale, 'Top', 'Главная')} · {top?.key ?? '—'}`, and the name only in `.ov3-cookie-detail`, which `O/sections/cookie.css` L49-51 hides on half tiles. The default phone layout shows Rankings as a half tile, so the phone never shows the airline's name: "24 перелёта / Главная · TK".

### Root cause

The hero was built to the contract sentence at DESIGN.md L561 ("the hero is the leader's flights with its name"), mirroring the numeric chapters. For a ranking the question is "who", and the count is already on the gate-sign figure (`#1 ×24`, L530) and in the chart.

### Tests

Asserting today's behaviour:

- `O/sections/rankings/section.test.tsx` L39 (`value()` has text '24'), L43 ('12'), L45-47 (caption matches `/^2nd airline · Qatar Airways/`), L96 (caption contains 'Tbilisi').
- `O/page/overview-page.test.tsx` L60-63: the mobile render finds 'Most flown maker' in the Aircraft tile; nothing asserts the Rankings tile. There is no tile test file.
- `O/layout/chapter-card.test.tsx`: hero rendering in general.

To change or add:

1. `rankings/section.test.tsx` L39: `expect(value()).toHaveTextContent('Turkish Airlines')`; L43: `'Qatar Airways'`; L45-47: caption matches `/^2nd airline · 12 flights · \d+% of your flights$/`; L96: `expect(container.querySelector('.ov3-card-value-text')).toHaveTextContent('TBS · Tbilisi')`. These fail against today's code.
2. Add to `rankings/section.test.tsx`: the Airlines headline caption matches `/^24 flights · \d+% of your flights$/`; after `view('Airports')` the value matches `/^IST( · |$)/` and the caption matches `/^\d+ airport visits · /`; after `view('Routes')` the value is 'IST ↔ TBS' and `.ov3-card-value` has `data-mono`.
3. Add to `O/layout/chapter-card.test.tsx`: with `hero.text` and `span` 'sheet', `.ov3-card-value` has `data-text` and `.ov3-card-value-text` contains no `.ui-slot-text`.
4. Extend the mobile case in `O/page/overview-page.test.tsx` (L60): `within(container.querySelector('[data-section="rankings"]')).findByText('Turkish Airlines')` is visible and no text matches `/^Top · /`. Add a `locale="ru"` mobile render asserting the Rankings tile contains «Чаще всего» and not «Главная» (shared with C7).

### Contract

- DESIGN.md L561: replace `the hero is the leader's flights with its name (a tie names the other)` with `the hero is the leader's name, with its flights and share in the caption (a tie names the other)`.
- DESIGN.md L561, the Airlines dot ring sentence in the same row: replace `the hero and the centre read the picked airline's count and share` with `the hero names the picked airline, with its rank, count and share in the caption, and the centre reads the picked airline's count and share`. Without this edit the row contradicts itself after the change (the ring centre in `O/sections/rankings/airline-ring.tsx` L173 is untouched and keeps the count and share).
- DESIGN.md L576, the Hero row, sheet cell: after `value 40/44 600 −0.03em tabular` add `(a text headline such as a Rankings name sets 28/44 as plain text and ends in an ellipsis when it cannot fit)`.
- DESIGN.md L582: "Rankings, Aircraft and Rhythm opt into `ChapterCard.chart.layout="content"`. … their headline uses normal text that can wrap; other chapters and all mobile sheets retain the fixed bands above." No edit: the desktop name wraps under this rule, and the sheet keeps its 96px band.
- DESIGN.md L557: "Tiles use the cookie layout, each with its chapter's figure and headline". No edit; the tile follows the new headline.
- DESIGN.md L561, later in the row: `"Only …" uses the IATA code`. No edit; the button label is unchanged.

### Change

Recommended design (N1): the name is the headline value on all three surfaces; the count and the share move to the caption; there is no unit.

1. `O/layout/chapter-card.tsx`:
   - L37-43, `hero` type: add `text?: boolean`.
   - L142-146: add `data-text={hero.text || undefined}` to `.ov3-card-value`.
   - L148: the plain-text branch condition becomes `hero.text || (span === 'full' && chart.layout === 'content')`.
   Reason: `SlotText` renders one inline-block per character (`apps/next/src/client/ui/slot-text.css` L1-21). A name wider than the sheet is then clipped mid-letter with no ellipsis. Plain text lets the existing `text-overflow: ellipsis` on `.ov3-card-value-text` (`O/layout/chapter-card.css` L62-68) work.
2. `O/layout/chapter-card.css`, after the sheet value rule at L238-244 add:

```css
.ov3-card[data-span='sheet'] .ov3-card-value[data-text] {
  font-size: 1.75rem;
}
```

   The line height stays 2.75rem, so the 96px hero band is unchanged. Why 28px, measured over the 321 catalog names at weight 600 and −0.03em:

| Sheet state at 390px | Room for the name | Names that fit at 40px | Names that fit at 28px |
| --- | --- | --- | --- |
| Headline (no "Only …" button) | 342px | 286 | 317 |
| Picked row (value has `data-only`, `--only-slot` 120px, `chapter-card.css` L95-101) | 222px | 165 | 273 |

   So the unpicked headline alone would not need a smaller size; the picked row does. At 40px "Turkish Airlines" (265px) and "Qatar Airways" (248px) already end in an ellipsis beside "Only QR", and "KLM Royal Dutch Airlines" (436px) does not fit even the unpicked headline. At 28px they measure 186px, 174px and 305px. One size is used for both states so the headline does not change size when a row is picked. 28px is already in the scale (the full tile value, `O/sections/cookie.css` L69-72). At a 320px viewport the room is 272px and 152px: 303 and 161 names fit at 28px, the rest end in an ellipsis.
3. `O/sections/rankings/section.tsx`:
   - Delete `unit` (L177); it is no longer used.
   - L187-190, `ofWhat` for airports becomes `copy(locale, 'of all visits', 'всех посещений')` (the caption now starts with "N airport visits", so "of airport visits" would repeat it).
   - L200-204, `caption`:

```ts
  const caption = !reading
    ? ''
    : r.isHeadline
      ? `${counted(reading.count)} · ${fact}`
      : `${ordinal(rank)} ${nounOne} · ${counted(reading.count)} · ${share} ${ofWhat}`
```

   - L549-552, hero: `value: reading ? readingName : '—'`, remove the `unit` line, keep `caption`, add `text: true` and `mono: category === 'routes'` (DESIGN.md L618: "mono is for routes/codes/times/ticks").
   - `fact` (L191-199) is unchanged: tie text, 'your home airport' / 'ваш домашний аэропорт', or `${share} ${ofWhat}`.
   Resulting copy:

| Case | Value | Caption EN | Caption RU |
| --- | --- | --- | --- |
| Airlines, leader | Turkish Airlines | 24 flights · 34% of your flights | 24 перелёта · 34% ваших перелётов |
| Airlines, tie | Turkish Airlines | 24 flights · tied with Qatar Airways | 24 перелёта · Qatar Airways — столько же |
| Airlines, picked row | Qatar Airways | 2nd airline · 12 flights · 17% of your flights | 2-я авиакомпания · 12 перелётов · 17% ваших перелётов |
| Airports, leader | IST · Istanbul | 29 airport visits · 21% of all visits | 29 посещений аэропортов · 21% всех посещений |
| Airports, home | TBS · Tbilisi | 12 airport visits · your home airport | 12 посещений аэропортов · ваш домашний аэропорт |
| Airports, picked row | TBS · Tbilisi | 2nd airport · 12 airport visits · 9% of all visits | 2-й аэропорт · 12 посещений аэропортов · 9% всех посещений |
| Routes, leader | IST ↔ TBS (mono) | 12 flights · 17% of your flights | 12 перелётов · 17% ваших перелётов |
| Routes, picked row | DOH ↔ TBS (mono) | 2nd route · 6 flights · 8% of your flights | 2-й маршрут · 6 перелётов · 8% ваших перелётов |
| No airline recorded | — | (empty) | (empty) |

4. `O/sections/rankings/tile.tsx` L18-32 (this also resolves the «Главная · TK» part of C7):

```tsx
  const name = top ? referenceLabels(locale, payload?.refs).airline(top.key) : null
  const count = top ? flights(locale, top.count) : null
  …
        <strong className="ov3-cookie-value ov3-cookie-name">{name ?? '—'}</strong>
        <p className="ov3-cookie-label ov3-cookie-full">
          {copy(locale, 'Most flown airline', 'Самая частая авиакомпания')}
        </p>
        <p className="ov3-cookie-label ov3-cookie-half">
          {count
            ? copy(locale, `Most flown · ${count}`, `Чаще всего · ${count}`)
            : copy(locale, 'Most flown airline', 'Самая частая авиакомпания')}
        </p>
        {count && <p className="ov3-cookie-detail">{count}</p>}
```

   Half tile: "Turkish Airlines" over "Most flown · 24 flights" / «Чаще всего · 24 перелёта». Full tile: "Most flown airline" over "Turkish Airlines" over "24 flights". The wording matches the Aircraft tile ('Most flown maker' / 'Самый частый производитель'). The gate-sign figure and its `#1 ×24` note stay.
5. `O/sections/cookie.css`, after `.ov3-cookie-value` (L1-8) add:

```css
.ov3-cookie-name {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
}
```

   The half tile value is 24/28 and already wraps (`O/mobile/mobile.css` L234-236, `overflow-wrap: anywhere`); the clamp keeps a 31-character name to two lines.
   Expect the half tile to grow. Its text column is 139px at a 390px viewport and 104px at 320px (two columns, 16px gap, 16px tile padding, `O/page/page.css` L282-287). "Turkish Airlines" is 159px at 24px, so it takes two lines where "24 flights" took one; 172 of 321 names fit one line at 139px. The half label is an ordinary wrapping paragraph: "Most flown · 24 flights" (130px at 13px) fits one line at 390px, «Чаще всего · 24 перелёта» (166px) takes two. The tile has no fixed height and the grid row stretches its neighbour, so nothing clips; the tile is up to 46px taller than today in RU.

Edge states: an airline with no catalog name shows its code as the value (after C7, FZ shows "flydubai"); one flight reads "1 flight · 100% of your flights"; about 5000 flights reads "2,412 flights · 48% of your flights"; a chapter emptied by a filter keeps the existing `EmptyState`; in the sheet a picked row reserves 120px for "Only QR" (`chapter-card.css` L95-101), so a name wider than 222px at 28px (about 18 characters or more: "Azerbaijan Airlines" measures 225px, "All Nippon Airways" 229px) ends in an ellipsis there while the picked chart row below shows it in full; the page `aria-live="polite"` hero still announces the new value.

### Acceptance

- Desktop card, phone sheet and phone tile all show the leader's name as the largest text for Airlines; Airports shows `IATA · City`; Routes shows `AAA ↔ BBB` in mono.
- The count and share appear once, in the caption; no unit follows the name.
- Sheet at 390px, headline state (no "Only …" button): "Turkish Airlines", "Singapore Airlines", "Azerbaijan Airlines" and "KLM Royal Dutch Airlines" render whole at 28px. Picked-row state: "Turkish Airlines" and "Singapore Airlines" render whole beside "Only …", "Azerbaijan Airlines" and "KLM Royal Dutch Airlines" end in "…". No name is ever cut mid-letter; the hero band is still 96px in both states.
- Desktop at 1280px and at the wide breakpoint: a long name wraps onto a second line and the card grows (content layout), nothing overlaps the "Only …" button.
- Half tile at 390px and 320px: the name takes at most two lines; the label reads "Most flown · 24 flights" / «Чаще всего · 24 перелёта» and may wrap to a second line in RU; nothing is clipped and the neighbouring tile in the row keeps the same height.
- Dark theme: unchanged colours. Reduced motion: no headline animation in Rankings.

### Size and risk

M, medium. Two shared files change (`chapter-card.tsx`, `chapter-card.css`), plus `cookie.css`. It needs a visual pass on the sheet, both desktop widths and the tile in EN and RU.

### Decision

Which headline structure. Recommended N1 as specified: name as the value, sheet text headline at 28/44. Alternative N2 if a smaller sheet headline is unwanted: value = the code in mono ("TK", "TBS", "IST ↔ TBS"), unit = the name in the muted 22/28 unit style, caption = count and share. N2 needs no `chapter-card` change and never truncates, but the big glyphs repeat the code already drawn on the gate sign and the name stays secondary.

---

## C6 Rankings narrator talks about airports while the Airlines view shows

### Status

Confirmed. Screenshot `live-d-travel-details.png` shows "JFK tops the airport list: 12 of 54. Arrivals and departures both count." under the Airlines view.

### Evidence

- The narrator is mounted outside the chapter: `O/page/overview-page.tsx` L229 (`narrator={scope ? <Narrator slot={id} /> : null}`) and `O/mobile/section-sheet.tsx` L179.
- The view is private state inside the chapter: `O/sections/rankings/section.tsx` L41, `const [category, setCategory] = useState<Category>('airlines')`.
- `pickLine` (`O/narrator/pick.ts` L63-76) walks every trigger of the slot by priority. The Rankings triggers (`O/narrator/triggers.ts` L671-763): `rankings:tbilisi-half` 100 (airports), `rankings:new-airline-leader` 95 (airlines), `rankings:route-leader` 90 (routes), `rankings:two-airline-split` 85 (airlines), `rankings:airline-leader` 80 (airlines), `rankings:airport-leader` 60 (airports), then the generic `rankings` fallback at priority 0.

### Root cause

`Trigger` (`triggers.ts` L10-17) has no notion of which Rankings view a line is about, and `Narrator` cannot see the view. `rankings:airport-leader` fires for any journal with an airport, so whenever no airline or route trigger outranks it the Airlines view gets an airport line.

### Tests

Asserting today's behaviour:

- `O/narrator/triggers.test.ts` L163-181 (`rankings:two-airline-split`, `rankings:airline-leader` params), L183 (new airline leader), L14 (a corpus triple for every trigger).
- `O/narrator/corpus.test.ts` L189-195 ("fires every trigger for some journal").
- `O/sections/rankings/section.test.tsx` L16-28: the mocked `useOverview()` context has no `bus`.

To add:

1. `O/narrator/triggers.test.ts`: clone the board scope, set `candidate.rankings.airlines = [{ key: 'EK', count: 5 }]` and `candidate.rankings.rankByYear.airlines = []` so no airline trigger can fire, then expect `pickLine('rankings', candidate, candidate, 'owner', 'en', 'airlines')` to be one of the three generic `CORPUS.rankings` EN lines filled with `{ flights: formatNumber('en', candidate.figures.flights) }`, and `pickLine(…, 'airports')` to match `/airport|Tbilisi/`. Today the sixth argument is ignored and the airlines call returns an airport line, so the test fails.
2. `O/narrator/triggers.test.ts`: every trigger with `slot === 'rankings'` and `priority > 0` has a `view`.
3. `O/sections/rankings/section.test.tsx`: add `bus: { setRankingsView: vi.fn() }` to `admit()` (required, or every test in the file throws); add a test that `view('Airports')` calls `setRankingsView` last with `'airports'` and that unmounting calls it with `'airlines'`.
4. `O/page/overview-page.test.tsx` (desktop render): inside `[data-section="rankings"]` the `.narrator` text does not match `/airport/i` on first render; after clicking the 'Airports' radio it does not match `/airline/i`.
5. If part B below is accepted: a threshold test for `rankings:airline-spread` (null with two airlines, null when the top airline has more than half, params `{ airlines: 3 }` otherwise).

### Contract

- DESIGN.md L624: "One deterministic, dry, sarcastic, data-backed EN/RU line at most per ready section foot… the same owner, scope and slot choose a stable variant." No edit: the line stays deterministic for a given view and the variant hash (`pick.ts` L43) is unchanged.
- DESIGN.md L578: "the narrator stays outside" the Details. No edit; the narrator stays where it is.
- `docs/adr/0013-overview-journal-and-maps-client-decisions.md`, "Narrator triggers" list (L126-136): add one bullet, `Rankings triggers carry the view they describe (airlines, airports or routes); the narrator shows only lines for the view on screen and otherwise the slot's generic line.` If part B ships, add `rankings:airline-spread: three or more airlines and no airline above half of the flights with a known airline.`

### Change

Part A, follow the view (required):

1. `O/narrator/triggers.ts` L10-17: add `view?: 'airlines' | 'airports' | 'routes'` to `Trigger` and export the union as `RankingsView`. Tag the six triggers: `view: 'airports'` on `rankings:tbilisi-half` (L672) and `rankings:airport-leader` (L683); `view: 'airlines'` on `rankings:airline-leader` (L695), `rankings:new-airline-leader` (L710), `rankings:two-airline-split` (L735); `view: 'routes'` on `rankings:route-leader` (L752). The generic `rankings` fallback stays untagged.
2. `O/narrator/pick.ts` L63-76: add an optional sixth parameter `view?: RankingsView` and change the filter to `trigger.slot === slot && (!view || !trigger.view || trigger.view === view)`. Callers that pass no view behave as today.
3. `O/store/ui-bus.ts`: add `rankingsView: 'airlines' | 'airports' | 'routes'` to `OverviewUISnapshot` (initial `'airlines'`) and `setRankingsView: (value: OverviewUISnapshot['rankingsView']) => set('rankingsView', value)`.
4. `O/sections/rankings/section.tsx`: take `bus` from `useOverview()` (L38-39) and add

```ts
  useEffect(() => {
    bus.setRankingsView(category)
  }, [bus, category])
  useEffect(() => () => bus.setRankingsView('airlines'), [bus])
```

   Two effects, not one with a cleanup: a single effect keyed on `category` would run its cleanup on every switch and push `'airlines'` to the bus between, say, Airports and Routes, notifying every subscriber twice. The second effect resets the bus only on unmount.
   Only one Rankings `Section` is mounted at a time: the desktop card, or one sheet slide (`O/mobile/section-sheet.tsx` mounts the open slide and its two neighbours, so the Rankings `Section` is also mounted while the chapter before or after it is on screen; still one instance). It does not always start on `'airlines'`: L43-46 restore `category` from `airportReturn` during render when the owner comes back from an airport screen, so the first commit can already be Airports. The first effect covers that case because it writes whatever `category` is after the commit; the narrator shows the Airlines line for that one render and then follows. The unmount reset keeps a reopened sheet in step, since a fresh `Section` starts on `'airlines'` again.
5. `O/narrator/narrator.tsx`:

```tsx
export function Narrator({ slot }: { slot: NarratorSlot }) {
  const { scope, all, ownerKey, locale, bus } = useOverview()
  const view = useSyncExternalStore(
    bus.subscribe,
    () => (slot === 'rankings' ? bus.getSnapshot().rankingsView : undefined),
    () => (slot === 'rankings' ? bus.getServerSnapshot().rankingsView : undefined),
  )
  if (!scope || !all) return null
  const line = pickLine(slot, scope, all, ownerKey, locale, view)
  return line === null ? null : <p className="narrator">{line}</p>
}
```

   The selector returns a primitive, so narrators of other slots never re-render on bus changes, and the Rankings narrator does not re-render on route hover.
   Known side effect, accepted: `set` in `ui-bus.ts` (L16-20) notifies every listener on any key change, and the globe reads the whole snapshot (`O/globe/maplibre-globe.tsx` L116-120) and re-applies three paint properties in its own listener (L541-579). A view switch therefore re-renders that globe component once and re-sets the same paint values; nothing visible changes and no camera move runs (`focusRoute` is unchanged). `set` already ignores a write of the same value, so the unmount reset is silent when the view is already Airlines.
   No other test needs a `bus`: `Narrator` is rendered only by `O/page/overview-page.tsx`, `O/page/page-states.tsx` and `O/mobile/section-sheet.tsx`, and the only test that mounts any of them (`O/page/overview-page.test.tsx`) uses the real `OverviewProvider`. `O/sections/rankings/legend.test.tsx` also uses the real provider.

Part B, keep an edge on the default view (recommended, needs owner approval of three new lines): with part A alone, a journal with no majority airline shows the generic "Flights in your selected view: {flights}." under Airlines, which is blander than today. Add one airlines trigger and its triple.

- `O/narrator/triggers.ts`, after `rankings:airline-leader`:

```ts
  {
    id: 'rankings:airline-spread',
    slot: 'rankings',
    view: 'airlines',
    priority: 50,
    when: (scope) => {
      const leader = scope.rankings.leaders.airlines
      const top = leader.top[0]
      return scope.rankings.airlines.length >= 3 && top && top.count <= leader.total / 2
        ? { airlines: scope.rankings.airlines.length }
        : null
    },
  },
```

- `O/narrator/corpus.ts`:

```ts
  'rankings:airline-spread': [
    {
      en: 'Airlines on file: {airlines}. Loyalty, spread thin.',
      ru: 'Авиакомпаний в журнале: {airlines}. Лояльность распределена тонким слоем.',
    },
    {
      en: 'Airlines flown: {airlines}. The loyalty cards no longer fit one wallet.',
      ru: 'Авиакомпаний освоено: {airlines}. Карты лояльности в один кошелёк уже не помещаются.',
    },
    {
      en: 'Carriers tried: {airlines}. The list below keeps the receipts.',
      ru: 'Перевозчиков испробовано: {airlines}. Список ниже всё помнит.',
    },
  ],
```

  `scope.rankings.airlines` is the complete ranked list (`packages/shared/src/overview/rankings.ts` L74), so its length is the number of airlines flown. The board fixture has more than three airlines and no majority, so "fires every trigger for some journal" stays green.

Edge states: Ground scope returns null before any trigger runs; a zero-result filter shows the `zero` slot, not `rankings`; the phone tile has no narrator; with one airline only, the Airlines view shows the generic line and the Airports and Routes views show their own lines.

### Acceptance

- Airlines view: the line is about airlines or is the generic flights line; it never mentions an airport list or Tbilisi visits.
- Switching to Airports or Routes changes the line to one about that view (or the generic line) without a reload; switching back restores the Airlines line; the same view always shows the same variant for the same owner and filter.
- Phone: closing the sheet on Airports and reopening Rankings shows the Airlines view with an Airlines line.
- `pickLine` without a view returns what it returns today.

### Size and risk

M, low. Five files plus tests; the bus is the existing cross-component channel. The one trap is the mocked context in `rankings/section.test.tsx`.

### Decision

Approve the three `rankings:airline-spread` lines (part B). Recommended: yes. Without them ship part A alone and accept the generic line under Airlines when no airline trigger fires.

---

## C7 Russian: lowercase month headline, «Главная · TK», bare code "FZ"

### Status

Confirmed, three separate defects.

### Evidence and root cause

1. Lowercase month as a headline. `O/sections/rhythm/tile.tsx` L31 prints `monthName(locale, busiest.month)`; `monthName` (`apps/next/src/lib/format.ts` L24-32) returns Intl's standalone long month, lowercase in Russian, so the tile headline reads «июль» (screenshot `board-p-dark-ru-strip.png`). The chapter hero is already right: `O/sections/rhythm/section.tsx` L66 defines `cap` and L248 applies it («Июль 2026» in `board-d-dark-ru-2.png`). Same defect in standalone positions: `rhythm/section.tsx` L220 (Details column value), `O/sections/records/section.tsx` L297-298 (axis end labels), L311-312 (the RU sentence starts with the month), L332 (table cells).
   Not a defect: filter chips and picker options keep lowercase months. `O/filters/chip-label.test.ts` L12-16 asserts `values: 'март, май'` after «Месяц», which is correct Russian after a label.
2. «Главная · TK». `O/sections/rankings/tile.tsx` L27 and L30: 'Top' was translated as the adjective «Главная», which on its own reads as "Home/Main page". Fixed by the C5 tile rewrite («Чаще всего · 24 перелёта», «Самая частая авиакомпания»).
3. Bare code "FZ". `O/labels.ts` L20, `airline: (code) => airlineNames.get(code.toUpperCase()) ?? code`; `packages/data/src/airlines.json` (321 rows, sorted by `iata`) has no FZ row, so flydubai shows as "FZ" beside named airlines in the chart, legend, chips and picker. The board fixture has six FZ flights and FZ is its only airline without a catalog row.

### Tests

Asserting today's behaviour: `O/filters/chip-label.test.ts` L12-16 (lowercase chip months, must keep passing); `apps/next/src/lib/format.test.ts` L12-24 (`formatMonthYear`); `apps/next/src/app/tokens.test.ts` (brand colours of rows that have `primaryColor`, more than 100 branded rows; no test pins the row count 321). No test covers the Rhythm tile, the Rankings tile or airline name coverage.

To add:

1. `apps/next/src/lib/format.test.ts`: `monthTitle('ru', 7) === 'Июль'`, `monthTitle('en', 7) === 'July'`, `monthTitle('ru', 13) === '13'`.
2. `O/page/overview-page.test.tsx`: a `locale="ru"` mobile render; the Rhythm tile's `.ov3-cookie-value` text matches `/^[А-ЯЁ]/`; the Rankings tile contains «Чаще всего» and not «Главная». Both fail today.
3. New `O/labels.test.ts`: for every distinct `airline` in `packages/shared/src/overview/__fixtures__/board.json`, `referenceLabels('en', undefined).airline(code)` is not the code. Fails today on FZ.
4. `O/sections/rhythm/section.test.tsx`: in `ru`, after opening Details the busiest-month value starts with an uppercase letter.

### Contract

- DESIGN.md L713: "Every string is written in RU and EN together with real plural forms… Russian copy uses «вы»". No edit.
- DESIGN.md L525-529 (airline identity: a catalog row may lack a logo or colour and then uses the neutral role). No edit; the new row relies on it.
- `docs/skills/glados-copy/PHRASES.md` L356 ("`{month}` (lowercase RU nominative)") governs narrator params only. No edit.

### Change

1. `apps/next/src/lib/format.ts`, after `monthName` (L32):

```ts
export function monthTitle(locale: Locale, month: number): string {
  const name = monthName(locale, month)
  return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1)
}
```

2. `O/sections/rhythm/tile.tsx` L5 and L31: import and use `monthTitle`.
3. `O/sections/rhythm/section.tsx` L220: `monthTitle(locale, busiestMonth.month)`.
4. `O/sections/records/section.tsx`: keep the local `monthName` (L142-145) for mid-sentence use (L276, L301 «Пик: июль, …») and capitalise the standalone and sentence-initial uses at L297, L298, L311, L312 and L332 (a local `const monthTitle = (month: number) => { const name = monthName(month); return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1) }` or the shared helper).
5. Rankings tile: see C5 change 4.
6. `packages/data/src/airlines.json`: insert before the G3 row (currently L1151-1152), keeping the `iata` order:

```json
  {
    "iata": "FZ",
    "icao": "FDB",
    "name": "flydubai",
    "country": "United Arab Emirates",
    "primaryColor": null,
    "alliance": null,
    "callsign": "SKYDUBAI",
    "logoUrl": null
  },
```

   `scripts/import-openflights.ts` starts its merge from the existing rows (L871, L883 `new Map(existingAirlines)`) and its row check (L814-827) accepts null `logoUrl` and `primaryColor`, so a hand-added row survives a re-import. The file is also imported by `functions/api/_services/journal.ts`, `flightyRefs.ts` and `import/_text.ts`; the row is additive.

Edge states: EN output is unchanged (already capitalised); `monthTitle` returns the number string for an invalid month, as `monthName` does; an airline still missing from the catalog keeps showing its code.

### Acceptance

- RU phone tile for Rhythm reads «Июль / Самый активный месяц · 2 перелёта»; the Rhythm Details column reads «Июль»; Records month labels and the «Июль: 3 из 12 за 2025 год.» sentence start with a capital.
- RU filter chips still read «Месяц · март».
- No «Главная» on the Rankings tile.
- "flydubai" appears wherever "FZ" stood alone as a name (Rankings chart rows and legend, airline chips, picker); the gate sign and "Only FZ" still use the code.

### Size and risk

S, low.

### Decision

1. flydubai's logo and brand colour: the row ships neutral (`null`). Recommended: add the assets later with the owner's sign-off rather than inventing a colour.
2. Other carriers were found missing from the catalog during this pass (G9, DE, DV, IO, 2S, 4U, XC, QN, EO, YC). Recommended: add FZ now because the audit named it, and file the rest as a data follow-up.

---

## C8 Four route notations on one page

### Status

Confirmed. No contract states a rule today: DESIGN.md says only "undirected route" (L537, the facet), "mono is for routes/codes/times/ticks" (L618), "prominent mono route" (L547, Next) and one example, "14,535 km · Longest · DOH → AKL" (L557).

### Evidence (inventory)

| Notation | Meaning in the data | Sites |
| --- | --- | --- |
| `AAA ↔ BBB` | undirected pair, the `routes` facet key `routeKey(a, b)` = sorted `AAA-BBB` (`packages/shared/src/overview/filter.ts` L18-19, `routeArrow`) | Routes chapter: `O/sections/routes/section.tsx` L215, L238, L266, L319, L334, L357; `routes/tile.tsx` L19, L38; `routes/figure.tsx` L15. Rankings Routes view: `O/sections/rankings/section.tsx` L87 (names, "Only DOH ↔ TBS"). Narrator `routes:top-repeat` (`O/narrator/triggers.ts` L403). |
| `AAA → BBB` | one directed flight or record | Records: `O/sections/records/section.tsx` L30-31 (`arrow`), L112, L409, L486 ("Only NRT → DOH"); `records/tile.tsx` L27. Clock: `clock/section.tsx` L156, `clock/tile.tsx` L25. Continents: `crossings/section.tsx` L149 ("last AAA → BBB"). The rest of the app writes a flight this way (Journal next-up, flight detail, capture, import). |
| `AAA–BBB` (en dash) | mixed: directed and undirected | Next strip, a directed upcoming flight: `O/hero/next-strip.tsx` L84 and the `aria-label` at L97. Globe route card, undirected: `O/globe/route-card.tsx` L27 (title and `aria-label`). Narrator `records:longest-distance`, directed: `O/narrator/corpus.ts` L62-75 ("{origin}–{destination}"). Gate-sign drawing, undirected: `signCode`, `O/sections/rankings/section.tsx` L35 (asserted as 'IST–TBS' at `rankings/section.test.tsx` L75). |
| `AAA-BBB` (raw key) | undirected, the stored key shown as text | Route chips, picker options, the zero-result context line and each chip's remove-button label: `valueLabel` in `O/page/scope-title.ts` L64-65 falls through to the raw code for `routes`. Its only export, `scopeTitle`, is called from `O/filters/chip-label.ts` L35 and `O/filters/use-applied-facets.tsx` L47; despite the file name there is no page-title suffix. Narrator `rankings:route-leader`: `O/narrator/triggers.ts` L759 passes `route: top.key`. |
| `×N` | a flight count beside a code | `routes/section.tsx` L238 and `routes/tile.tsx` L38 ("IST ↔ TBS ×12"); gate-sign note `#1 ×24` (`rankings/tile.tsx` L15, `rankings/section.tsx` L530); `aircraft/section.tsx` L151 (unit "× A320"). |

Also related: Records' "Only NRT → DOH" (L486) applies the undirected `routes` facet (`filterRoute`, L65-67; DESIGN.md L598: "`routes` (its undirected key; no per-flight facet)"), so the button promises one direction and the filter returns both, and the chip then reads another notation.

A fifth en-dash site sits outside the Overview page and is not changed here: `O/narrator/welcome.ts` L139 builds `${origin}–${destination}` for the Welcome flow (`apps/next/src/client/welcome/ready/ready-step.tsx`), asserted by `O/narrator/welcome.test.ts` L57, L66, L234 and L241. It is a directed flight, so the rule below would make it `→`; that is a Welcome change with four test edits and belongs to a follow-up.

### Root cause

Each surface formatted routes locally. Only the Routes chapter uses the shared `routeArrow`; the filter label path never got a `routes` case; two narrator params and two components picked a dash.

### Tests

Asserting today's behaviour:

- `O/sections/rankings/section.test.tsx` L63 ('Only DOH ↔ TBS'), L75 (sign text 'IST–TBS').
- `O/sections/records/section.test.tsx` L44-48 ('NRT → DOH' row and caption), L56-57 (`name: 'Only NRT → DOH'`, `add('routes', 'DOH-NRT')`).
- `O/narrator/triggers.test.ts` L22-35 (`routes:top-repeat`).
- `O/globe/maplibre-globe.test.tsx` L220 (`screen.getByRole('dialog', { name: 'CDG–LHR' })`) and L224 (`screen.queryByRole('dialog', { name: 'CDG–LHR' })` is absent): the globe route card's accessible name with the en dash. Change 2 below breaks L220, and L224 would then pass for the wrong reason.
- `O/filters/chip-label.test.ts` (months only; no route case). No test covers the Next strip text or the `rankings:route-leader` param.

To change:

- `O/globe/maplibre-globe.test.tsx` L220 and L224: both names become `'CDG ↔ LHR'`. L220 fails against today's code and is the regression test for the card; L224 must be renamed with it.

To add:

1. `O/filters/chip-label.test.ts`: `chipLabel('routes', ['DOH-TBS'], {} as OverviewLabels, 'en')` equals `{ name: 'Route', values: 'DOH ↔ TBS', more: 0 }`. Fails today ('DOH-TBS').
2. `O/narrator/triggers.test.ts`: when `rankings:route-leader` fires, its `route` param matches `/^[A-Z]{3} ↔ [A-Z]{3}$/`. Fails today.
3. `O/narrator/corpus.test.ts`: no line of any trigger matches `/\{origin\}–\{destination\}/`. Fails today. This reads `CORPUS` only; the Welcome line in `welcome.ts` is built in code and is out of its reach, as intended.
4. A new `O/hero/next-strip.test.tsx` or an assertion in `O/page/overview-page.test.tsx` (the mobile case at L310 already finds the button by `/^Open flight/`): the button's name contains `' → '` between the two codes.
5. `O/sections/records/section.test.tsx` L56: `name: 'Only DOH ↔ NRT'` (if decision 2 below is accepted).

### Contract

Add the rule to DESIGN.md L618, directly after "mono is for routes/codes/times/ticks, and numbers are tabular.":

`A route between two airports in both directions (the route facet, the Routes chapter, Rankings' Routes view, the globe route card, a route chip) is written "AAA ↔ BBB" in key order. One flight or a directed record (Records, Clock, Next, the last crossing) is written "AAA → BBB", origin first. No other separator joins two airport codes in text; the en dash is for ranges. The gate-sign drawing keeps its compact "AAA–BBB". A count beside a code is "×N" on figures, tile details and compact captions; sentences say "N flights".`

DESIGN.md L547 ("prominent mono route"), L557 (example "DOH → AKL"), L537 ("undirected route") and L598 need no edit.

Scope of the rule: it is written into the Overview section of DESIGN.md and this package makes the Overview page conform. The Welcome line (`O/narrator/welcome.ts` L139) still uses the en dash after this package; either fix it in the follow-up named above or it stays a known exception. Do not claim app-wide conformance in the commit message.

### Change

1. `O/page/scope-title.ts`: import `routeArrow` from `'@kuuki/shared/overview/filter'` and add to `valueLabel` (L50-66) `case 'routes': return routeArrow(code)`. This fixes chips, picker options, the zero-result line and the chip remove-button label in one place. Picker search still matches "IST-TBS" because `searchFacets` (`O/filters/facet-index.ts` L162) searches the label and the raw value.
2. `O/globe/route-card.tsx` L27: `const label = routeArrow(route.key)` (import from the same module). `label` is both the visible title and the popover's `aria-label`, so update `O/globe/maplibre-globe.test.tsx` L220 and L224 in the same commit.
3. `O/hero/next-strip.tsx` L84: `{next.origin} → {next.destination}`; L97: `${next.origin} → ${next.destination}` in the `aria-label`.
4. `O/narrator/triggers.ts` L759: `{ route: routeArrow(top.key), count: top.count }` (`routeArrow` is already imported at L2).
5. `O/narrator/corpus.ts` L62-75, `records:longest-distance`: replace `{origin}–{destination}` with `{origin} → {destination}` in all six strings.
6. `O/sections/rankings/section.tsx` L87: use `routeArrow(key)` instead of `key.replace('-', ' ↔ ')` (same output, one helper).
7. `O/sections/records/section.tsx` L486 (decision 2): `` copy(locale, `Only ${routeArrow(routeKey(reading.origin, reading.destination))}`, `Только ${routeArrow(routeKey(reading.origin, reading.destination))}`) `` so the button names the both-directions filter it applies. `routeKey` is already imported there (L66 uses it); add `routeArrow`.
8. Leave as they are: every `→` site (correct for a directed flight), `signCode` (the drawing), and `×N` on `routes/tile.tsx` L38, the gate-sign notes, `aircraft/section.tsx` L151 and the compact hero caption at `routes/section.tsx` L238.

### Acceptance

- A route chip reads «Маршрут · DOH ↔ TBS» / "Route · DOH ↔ TBS"; the picker, the zero-result line and the chip's remove-button label show the same text; no raw `AAA-BBB` is visible anywhere on the Overview.
- The globe route popover title and its accessible name read "DOH ↔ TBS"; `maplibre-globe.test.tsx` finds the dialog as 'CDG ↔ LHR'.
- The Next strip reads "TBS → IST" and its accessible name contains "TBS → IST", matching the Journal.
- Narrator: `rankings:route-leader` prints "IST ↔ TBS", `records:longest-distance` prints "DOH → AKL".
- Text on the Overview page uses only `↔` (both directions) and `→` (one direction) between airport codes; the only en dash between codes on the page is on the gate-sign drawing. Check with a search for `–` between two codes in the non-test files under `O/`: the remaining hits are `signCode` and the Welcome line in `O/narrator/welcome.ts`, which is not rendered on the Overview.
- Phone at 320px: the Next strip route still fits on its line with the wider arrow. On the phone the route is 28px mono on its own grid row beside one icon column (`O/hero/hero.css` L345-349); "TBS → IST" measures about 153px there against about 119px for "TBS–IST", so the extra 34px is the thing to look at in the device pass. On desktop it is 15px mono (L237-240) and grows by about 18px.

### Size and risk

M, low. Seven small edits across six files, one DESIGN.md sentence, four new assertions and two changed ones in `maplibre-globe.test.tsx`. The visible risk is width on the Next strip.

### Decision

1. Next strip: arrow (recommended, matches the Journal and the rule) or keep the en dash as a boarding-pass style exception.
2. Records "Only …": name the undirected filter ("Only DOH ↔ NRT", recommended) or keep "Only NRT → DOH" and accept that the filter returns both directions.
3. Gate sign: keep "IST–TBS" on the drawing (recommended; the sign is `aria-hidden` art with a fixed width) or switch it to `↔` after checking the glyph in the sign's font.

---

## C9 Raw machine strings exposed to assistive technology

### Status

Confirmed, both sites, plus one sibling of the same class.

### Evidence and root cause

1. `O/globe/replay-transport.tsx` L195-202: the replay slider has `aria-valuetext={candidates[index]?.month ?? ''}` and `month` is the internal `YYYY-MM` key, so a screen reader says "2024-07". The visible button beside it uses a formatted label (L52-61).
2. `O/mobile/section-sheet.tsx` L78-85: the sheet title is `<span className="ov3-sheet-name">{title}</span><span className="ov3-sheet-position">{position} of {count}</span>` with nothing between the spans. The title is the dialog's accessible name, so it computes to "Rankings1 of 6". The visual gap comes from `gap: 12px` on `.ov3-sheet-title` (`O/mobile/mobile.css` L54-60), which adds no text.
3. Sibling: `O/charts/arc-brush.tsx` L30 (`const day = (epoch) => new Date(epoch).toISOString().slice(0, 10)`) and L109 (`aria-valuetext={day(value[index])}`) on the "Range start" / "Range end" sliders used by `O/sections/timeline/section.tsx` L420-430, which already has a locale-aware `date` formatter at L416-417.

### Tests

Asserting today's behaviour:

- `O/globe/replay-transport.test.tsx` L29 finds the slider by name 'Replay month'; nothing asserts its value text.
- `O/sections/timeline/section.test.tsx` L40 (`aria-valuetext` equals `'2020-02-29'`) and L52 (`'2020-01-01'`).
- Nothing asserts the sheet's dialog name. `O/page/overview-page.test.tsx` has the mobile setup (the `matchMedia` stub at L35-43).

To add or change:

1. `replay-transport.test.tsx`, first test (after L29): `expect(range).toHaveAttribute('aria-valuetext', 'January 2019')`. In the locale test: after the L45 rerender (`timeMs={11999}`) the slider's value text is `'March 2020'`, and after the L47 rerender (`locale="ru"`) it is `'март 2020 г.'`. Fails today ('2019-01', '2020-03'). In the locale test find the slider with `screen.getByRole('slider')` and no name: the scrubber is always in the DOM once the replay has started (L194-202), and its name is 'Replay month' in EN but «Месяц повтора» after the RU rerender, so a query by the English name fails there for the wrong reason.
2. `O/page/overview-page.test.tsx`, mobile render: click the tile button named 'Rankings', then `await screen.findByRole('dialog', { name: /^Rankings, \d+ of \d+$/ })`. Fails today ("Rankings1 of 7").
3. `timeline/section.test.tsx` L40: `'Feb 29, 2020'`; L52: `'Jan 1, 2020'`. At L40 replace only the asserted value with the literal. Keep `const day = '2020-02-29'` (L38): it still feeds `dayToEpoch(day)` at L39 and the `from` assertion at L44, which stays an ISO date because the filter value is unchanged. Both literals follow from `date` at `timeline/section.tsx` L416-417, `new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' })`, which gives "Feb 29, 2020" in `en`.

### Contract

- `docs/adr/0013-overview-journal-and-maps-client-decisions.md` L81 (the sheet's options button is a sibling so "it stays out of the heading's accessible name"): no edit; the position stays in the name on purpose and gains a separator.
- DESIGN.md L557 ("A tile opens the shared Sheet with an H2, previous/next controls, pager segments…"): no edit.

### Change

1. `O/globe/replay-transport.tsx` L202: `aria-valuetext={candidates[index] ? formatMonthYear(locale, candidates[index].month) : ''}` with `formatMonthYear` imported from `apps/next/src/lib/format.ts`. It accepts `YYYY-MM` (`utcFromDateOnly`, L55-60) and returns "July 2024" / «июль 2024 г.» (`format.test.ts` L12-14).
2. `O/mobile/section-sheet.tsx`, between L80 and L81: `<span className="sr-only">, </span>`. `.sr-only` (`apps/next/src/app/styles.css` L1071-1081) is absolutely positioned, so it is not a flex item and adds no gap. The name becomes "Rankings, 1 of 6" / «Рейтинги, 1 из 6».
3. `O/charts/arc-brush.tsx`: add an optional prop `formatValue?: (epoch: number) => string` to `ArcBrushProps`, default it to the existing `day`, and use it at L109. `O/sections/timeline/section.tsx` L420: pass `formatValue={date}`.

Edge states: with no replay months the value text stays an empty string; below the 214px container query the visible position is hidden but stays in the name; RU month value text is lowercase, which is correct mid-phrase after «Месяц повтора».

Noted, not changed: the replay month button's accessible name is the upper-cased string ("JAN 2019", built with `toLocaleUpperCase` at L57-60 and asserted by `replay-transport.test.tsx` L28, L39, L44, L46, L48). Moving the upper-casing to CSS would give assistive technology "Jan 2019"; it is outside this finding.

### Acceptance

- The replay slider announces "Replay month, July 2024" / «Месяц повтора, июль 2024 г.».
- The phone chapter dialog and its heading are named "Rankings, 1 of 6" / «Рейтинги, 1 из 6» for every chapter; the visible header is pixel-identical.
- The timeline range sliders announce "Feb 29, 2020" style dates in the page locale.

### Size and risk

S, low.

### Decision

None.

---

## Shared files

Files this package edits that other packages are likely to touch. Coordinate or land in this order.

| File | Touched by | Note for other packages |
| --- | --- | --- |
| `O/sections/rankings/section.tsx` | C3 (L122), C4 (L676), C5 (L177-204, L549-552), C6 (bus effect), C8 (L87), C1 (L417) | The most contended file. C5 changes the hero object and removes `unit`. |
| `O/sections/rankings/tile.tsx` | C5, C7 | Rewritten text block, L18-32. |
| `O/sections/rankings/travel-patterns.tsx` and `.css` | C4, C1 | Native `details` replaced by `Disclosure`; the four `.ov3-pattern button` rules (focus, active twice, hover) exclude the trigger and the `details`/`summary` block goes. |
| `O/sections/{records,crossings,routes,rhythm,clock,aircraft}/section.tsx` | C3 (empty-state button), C4 (Details heading), C1 (records disclosures, crossings label), C7 (rhythm L220, records months), C8 (records L486) | One-line edits each; a layout package editing the same `ChapterCard` props will conflict textually only. |
| `O/sections/rhythm/tile.tsx` | C7 | One call site. |
| `O/sections/cookie.css` | C5 | Adds `.ov3-cookie-name`; shared by every tile. |
| `O/layout/chapter-card.tsx`, `O/layout/chapter-card.css` | C5 | Adds `hero.text`, `data-text` and one sheet rule. Any hero or band work must keep them. Rhythm's sheet headline ("September 2026" through `SlotText`) could opt into `text` later; not done here. |
| `O/mobile/section-sheet.tsx` | C9 | One hidden separator span in the title. |
| `O/store/ui-bus.ts` | C6 | New `rankingsView` key and setter. Tests that mock `useOverview()` and render the Rankings `Section` or a `Narrator` need a `bus`. |
| `O/narrator/corpus.ts`, `triggers.ts`, `pick.ts`, `narrator.tsx`, `corpus.test.ts`, `triggers.test.ts` | C1, C2, C6, C8 | Do in one pass; the lint in `corpus.test.ts` constrains every line. |
| `O/copy.ts` | C3 (`S.clearAll`, `S.clearFilters`), C1 (remove unused `archivedIncluded`) | |
| `O/page/scope-title.ts` | C8 | `routes` case in `valueLabel`; feeds chips, picker, zero-result line and the chip remove-button label. |
| `O/page/page-states.tsx`, `O/filters/filter-bar.tsx` | C3 | Label source only. `O/page/overview-page.tsx` is not edited by this package (its test file is, for C5, C6, C7 and C9). |
| `O/filters/facet-index.ts` | C1 | Airline sublabel wording and one import. |
| `O/globe/replay-transport.tsx`, `O/globe/route-card.tsx`, `O/globe/country-treemap.tsx` | C9, C8, C1 | One line each. |
| `O/globe/maplibre-globe.test.tsx` | C8 | L220 and L224 name the route dialog 'CDG–LHR'; both become 'CDG ↔ LHR'. A globe package touching this test must keep the new name. |
| `O/charts/arc-brush.tsx`, `O/sections/timeline/section.tsx` | C9 | Optional `formatValue` prop. |
| `O/hero/next-strip.tsx` | C8 | Route separator, text and `aria-label`. |
| `apps/next/src/lib/format.ts` | C7 | New `monthTitle`. |
| `packages/data/src/airlines.json` | C7 | One new row; also read by `functions/api/_services/journal.ts`, `flightyRefs.ts`, `import/_text.ts`. |
| `DESIGN.md` | C1/C4 (L561-565, L567, L604), C3 (L588), C5 (L561 twice, L576), C8 (L618) | About 330 KB with very long lines: edit by exact phrase, never rewrite a row. L561 receives three separate phrase edits: the Details heading (C4), the leader hero and the picked-airline hero (both C5). |
| `docs/adr/0013-overview-journal-and-maps-client-decisions.md` | C6 | One or two bullets under "Narrator triggers". |
| `docs/skills/glados-copy/SKILL.md` (L27), `docs/skills/glados-copy/PHRASES.md` (L206 required; L196-198 optional) | C3, C2, C1 | The phrase bank is not a mirror of the corpus; only the ambiguous C2 line must change. |

Not touched by this package: `apps/next/src/app/styles.css` (no token change), `packages/shared/src/overview/*` (uses `routeArrow` and `routeKey` as they are), the Journal's clear labels, `apps/next/src/client/ui/disclosure.tsx` (used as is), the three 'Clear range' labels (`O/page/overview-page.tsx` L251, `apps/next/src/client/ui/date-range-picker.tsx` L90, `O/sections/timeline/section.tsx` L437), and the Welcome line with its tests (`O/narrator/welcome.ts` L139, `O/narrator/welcome.test.ts`).
