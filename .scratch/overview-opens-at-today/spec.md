# Overview: the journal opens at today

Design brief. Status: approved to build on 2026-12-02. The owner was shown the direction and the four open questions of section 7.3 with their recommended options and answered "Делай" (do it); the agent reads that as taking option (a) for each question. Phase 7 still waits for the owner's sign-off on the phase 6 prototype. Sizes in section 4.2 are arithmetic from the stylesheets and are measured in phase 6.

- **Built from:** three independent proposals (Structure, Smallest, Experience) and three judges. Structure won two of three; Smallest won the engineering judge. This brief takes Structure's page, Smallest's order of work and its one motion, and three ideas from Experience.
- **References:** `DESIGN.md:N` is a line in the worktree's `DESIGN.md`. `ADR 0013` is `docs/adr/0013-overview-journal-and-maps-client-decisions.md`. Code paths are relative to the worktree.
- **Example journal used throughout:** 27 flights since 14 March 2019 (Moscow → Istanbul). On Tuesday 1 December 2026 the owner flew Istanbul → Tbilisi (TK 382, 1,330 km), their first flight touching Georgia and their first on that route. Tbilisi → Dubai (FZ 712) is booked for Friday 11 December. The longest flight is Doha → Auckland, 14,535 km.

## 1. Job and audience

**Feature summary.** Overview stops opening on counters. Its first text becomes dated entries around today: the next flight, the latest flights with city names, then the totals. The morning after a flight the page says what changed in one sentence, marks what is new, and one plane flies the new route on the globe, once. Chapters get a sentence for a headline. Above 700px the long scroll of chapter cards becomes one shelf of objects that open into paged spreads, after a prototype the owner signs off. Two arrows turn the page a year at a time. The page ends on the journal's first entry.

**Who arrives.** The owner, after a trip or on an ordinary day, on a phone or a laptop, reading rather than operating (`PRODUCT.md:11`, `:32`). The job is Remember: "where have I been, what was notable, what's next" (`PRODUCT.md:29`).

**Primary user action.** Read the first three lines, then open one thing: the top entry opens its flight; a chapter object opens its chapter. Every other control is secondary to those two presses.

## 2. Outcome and proof

**Success is three observations.**

1. The first text after the filters names a real flight with a date and two cities, at every width.
2. The morning after a flight, the page is different before anything moves, and is true at first paint.
3. Visit 50 differs from visit 49: the two day counts around today tick, with no stored state.

**Proof on the page:** rows the browser already holds. No new server field feeds any sentence. No number is ever shown that is not today's total.

### Script A: the morning after a new flight

Wednesday 2 December 2026, 08:40, laptop at 1440 × 900. The flight became awaiting at the start of the day and the hourly maintenance cron has already counted it. The account's seen record ends at 14 November.

| When | What the owner sees |
| --- | --- |
| First paint, server HTML | Left column. Lead: "Since Tuesday: 1 flight, 1,330 km. New by air: Georgia." Entries: **IN 9 DAYS** Tbilisi → Dubai, "Fri, 11 Dec · FZ 712 · a new country". **YESTERDAY** Istanbul → Tbilisi with a "New" mark, "Tue, 1 Dec · TK 382 · 1,330 km · Awaiting confirmation". **14 NOV** Moscow → Istanbul, "SU 2130 · 1,750 km". Then "Did you arrive? Confirm in Journal". The narrator's line. Totals at their final values: 28 flights, 61,204 km. Right column: "Loading globe…". |
| About 1 s | The globe appears already centred on the Istanbul–Tbilisi arc. Every route is at full strength. Nothing has moved. |
| 300 ms later | One plane leaves Istanbul. The route's line thickens. The plane reaches Tbilisi 1.1 s later and fades; a still plane glyph marks the middle of the arc. 1.3 s in all. No number, figure or word changed. |
| Below | Routes carries "New" (a new route). No other chapter does. |
| The owner presses "Confirm in Journal" | The Journal's review queue opens. Overview confirms nothing and celebrates nothing. |
| Any return that day, any device | The sentence, the marks, the thickened route and its still glyph. No plane. After confirmation, "Awaiting confirmation" and the question are gone. |
| Thursday | No lead, no marks, no glyph. The pill reads **2 DAYS AGO**. The globe still opens facing that route. |
| 15 December | The pill is the plain date, **1 DEC**. The globe opens on its usual centre. |

On a phone the HTML is the same. The globe sits below the first viewport on a news day, so the plane flies when the owner scrolls the globe half into view.

If the cron has not run and the owner's own session sync counts the flight after first paint (`ADR 0011`, `lifecycle-sync`), the page refreshes once: the lead, the marks and the new row replace yesterday's Next row without motion, and the plane still flies when the globe is ready, provided the owner has not pressed anything yet.

### Script B: an ordinary return

Monday 7 December 2026, laptop. Nothing new.

| When | What the owner sees |
| --- | --- |
| First paint | No lead. **IN 4 DAYS** Tbilisi → Dubai. **6 DAYS AGO** Istanbul → Tbilisi. **14 NOV** Moscow → Istanbul. Yesterday the pills read 5 and 5. Narrator line, totals. |
| About 1 s | The globe, facing the Istanbul–Tbilisi route, still. No glyph, no plane. |
| Clicks the stamper on the shelf | The Rhythm spread opens: "July is your busiest month: 6 flights across all years.", the narrator's line, the chart, details open. Tab reaches Next; → turns to Clock and "Clock, 6 of 7" is announced. Escape closes; focus is on the Clock object. |
| Presses ‹ beside the period | The label reads 2026 at once; 150 ms later the page is 2026's: "2026 so far.", that year's entries, totals and objects. ‹ again: "2025 ran from 11 January to 20 December." The globe keeps the owner's view. |
| Scrolls to the end | "2025 began on 11 January: Moscow → Tbilisi." Passport. |
| Next visit | Opens on All time. |

### Script C: the first visit, one flight

A new owner added Istanbul → Tbilisi (28 November) during welcome and opens Overview for the first time on 2 December.

| When | What the owner sees |
| --- | --- |
| First paint | No lead and no "New" mark: there is no seen record, so this visit only writes a baseline. One entry: **4 DAYS AGO** Istanbul → Tbilisi, "Sat, 28 Nov · TK 382 · 1,330 km". No arrows beside the period. Totals: 1 flight, 1,330 km, 2 h 5 min, 2 countries & territories. |
| About 1 s | One arc, the globe facing it, still. |
| Shelf | Only the chapters one flight unlocks. No placeholders. |
| End of the page | "One entry so far." Passport. "Nothing booked. The next line is blank." Import flights, Add manually. |

If the same owner had opened the empty Overview first, that visit wrote an empty baseline, and this flight is news: "Since Saturday: 1 flight, 1,330 km." and the plane flies.

## 3. Selected direction

**Thesis.** Time is the reading order, not the animation. The page reads from the future down into the past: next flight, latest flights, totals, chapters, first flight. Words carry the news. One motion exists, on the globe, once per new flight, and it runs into a page that is already true.

**Rules that follow.**

1. First paint is final. Every number is today's from the first frame.
2. A fact is stated in text before anything marks or moves for it.
3. Nothing is claimed about stamps. News speaks of flights only.
4. Two layers of "recent": the calendar decides what any device can know (the pill, the globe's facing); the account's seen record decides what happens once (the sentence, the marks, the plane).
5. One anatomy at every width: objects that open. The phone already has it.
6. Figures keep their contract. They move on a pick and on tile hover, as today (`DESIGN.md:279`, `:352`).

**Where the judges disagreed, and the decision.**

| Disagreement | Decision | Why |
| --- | --- | --- |
| Structure (two judges) or Smallest (the engineering judge) as the base | Structure's page; Smallest's order and data rules for phases 1 to 4 | The engineering objection was to cost and one-way doors, not to the page. |
| Where "seen" lives: the account, or a fixed 14-day window | Both, in layers (rule 4) | The window needs no record and agrees across devices; the record makes first paint right and the plane play once. |
| Tiles that lead with a name ("United") or keep short values | Short values stay; the sentence is the tile's description and the chapter's headline | A name at 24/28 wraps to uneven heights in a 139px tile. |
| Arrow keys across the whole spread, or only on its pager | Only while focus is on Previous or Next, which move to the spread's header | Dialog-wide arrows break screen-reader browse mode; the header puts them one Tab from the heading. |
| When to record that the news was seen: after 1.5 s, or when motion starts | When the lead is first rendered in a visible tab; the news then stays to the end of the local day | Timing no longer decides whether anyone saw it. |
| A resting lead sentence, or none | None. The top entry and its ageing pill are the resting headline | "Your journal runs from March 2019" never changes and brings back a line removed on 2026-10-12. |
| The globe faces the new route on the news visit only, or for 14 days | 14 days | A calendar rule needs no record and reads the same on a second device. |
| The ending: the first entry, or the next flight | The first entry | Next stays in the first viewport; "The next line is blank." is the ending's empty state. |
| Board from 701px or from 1024px | 701px, pending the prototype | One anatomy; tablets get the same model as phones. Open question 3 offers 1024px. |

## 4. Interaction and layout

### 4.1 The parts

Reading order, DOM order and tab order are the same at every width: filters, journal page, globe, chapters, countries disclosure, ending.

**Journal page** (replaces the figures card and absorbs the Next strip; one level 1 card). Top to bottom:

- **Lead** (only when there is something to say). The news sentence on a news day. Then one context line when a period or facet is applied: the filter line, or from phase 8 the year line. Type 22/28 600 from 1024px, 20/26 below, `--text`, balanced. It wraps freely: no line cap, no truncation, at any text size.
- **Entries.** Three rows: Next when a flight is booked (global, as today, `DESIGN.md:535`), then the latest counted flights of the current scope (two with Next, three without). Each row is one button that opens the existing flight sheet, with focus returning to the row.
  - Mark: a pill. Next keeps its countdown. The newest entry reads Today, Yesterday or "N days ago" while it is within 14 days. Every other past entry reads its short date. Pills within 14 days of today, past or future, use `--accent-tint`; dates use `--surface-inset` with muted text. Accent in this list means "close to today".
  - Route: two city names, 17/24 600. It wraps at the arrow and never truncates.
  - Details: 13/20 muted. Weekday and date when the mark is relative, then flight number and distance. Missing parts drop with their separator. Next keeps "a new country". An awaiting flight ends with "Awaiting confirmation".
  - Mark and route share a line when both fit; otherwise the mark sits above the route.
  - Hover or focus on a row highlights its route on the globe (the existing hovered-route treatment). The camera does not move.
  - "+N more booked" stays on the Next row.
- **Did you arrive?** One line under the entries when any counted flight awaits confirmation. It links to `/journal?queue=awaiting`. It replaces the "Review N flights" link.
- **Narrator.** The existing `hero` line, between the entries and the totals: still secondary to the facts above it, now in the first viewport. Absent in Ground scope and when no trigger qualifies.
- **Totals.** Flights (28/32), Distance, Flight time, Geography (20/28), with today's labels and source notes. A four-row list below 1280px; a two-by-two grid from 1280px. No illustration on the flights page.
- **Open in Journal.** Unchanged, with its carry rules (`DESIGN.md:551`).

**Globe.** Unchanged, except its first centre (section 4.3), the news-day route mark and the one arc (4.5). From 1024px it is the right column.

**Shelf** (phase 7; above 700px). The phone's tiles, one button each: chapter name, figure, short value, one label line. Hidden-sections restore sits after the ending, as today.

**Spread** (phase 7; above 700px; the phone keeps its Sheet). A level 3 surface with a scrim, `min(1120px, 100vw − 64px)` wide (1280px from a 1600px viewport), `min(100dvh − 64px, 880px)` tall.

- Pinned header: Previous, the chapter name as H2 with "2 of 7", Next, the ⋯ menu (Move earlier, Move later, Hide), Close. Previous and Next show the neighbouring chapter's name. There is no footer.
- Then the pager bar (decorative), the one active FilterBar without the scope control, and the chapter in the existing wide anatomy (`<Section span="full">`).
- Reading column order: sentence headline, narrator line, chart with its view control, details. Details are open by default in a spread and closed in the phone sheet.

**Ending** (after the chapters, before hidden sections; no hairline above it, no pass tokens).

- The journal's first counted flight as a sentence that opens its flight.
- One door: Passport, with the pressed total (`payload.passport.countries`), so a country awaiting its stamp does not raise it.
- When nothing is booked: "Nothing booked. The next line is blank." with Import flights and Add manually.
- There is no second Journal link: one link, one set of carry rules.

**Period arrows** (phase 8). The period button between two 44px arrow buttons in the group named "Period". The label has a fixed slot, so a step moves nothing. On phones the group fills the row and Filter is a fixed 104px button.

### 4.2 Layout

Until phase 7, everything below the first band above 700px is today's chapter cards; the diagrams show the finished page.

**390px**

```
┌──────────────────────────────────────┐
│ header 56                            │
│ [ All | Flights | Ground ]           │ 44, only with ground data
│ [ ‹    All time    › ]    [+ Filter] │ 44; arrows from phase 8
│ ┌──────────────────────────────────┐ │ journal page, padding 16
│ │ IN 4 DAYS    Tbilisi → Dubai   › │ │
│ │   Fri, 11 Dec · FZ 712 · a new   │ │
│ │   country                        │ │
│ │ 6 DAYS AGO   Istanbul → Tbilisi› │ │
│ │   Tue, 1 Dec · TK 382 · 1,330 km │ │
│ │ 14 NOV       Moscow → Istanbul › │ │
│ │   SU 2130 · 1,750 km             │ │
│ │ narrator line, muted             │ │
│ │ Flights                       28 │ │
│ │ Distance               61,204 km │ │
│ │ Flight time         104 h 12 min │ │
│ │ Geography  9 countries & territ. │ │
│ │ Open in Journal                › │ │
│ └──────────────────────────────────┘ │
│ ┌ globe, 460 tall, edge to edge ───┐ │
│ └──────────────────────────────────┘ │
│ ┌ Rankings ─────┐ ┌ Routes ───────┐  │ tiles, two columns, pack unchanged
│ │ [gate sign]   │ │ [passes]      │  │
│ │ 6 flights     │ │ 14 routes     │  │
│ └───────────────┘ └───────────────┘  │
│   Records, Continents, Rhythm, Clock │
│   Aircraft (full width)              │
│ Countries on the map               ▸ │
│ It started on 14 March 2019:         │
│ Moscow → Istanbul.                 › │
│ Passport · 9 countries and territ. › │
│ 1 hidden section · Show              │
│ dock                                 │
└──────────────────────────────────────┘
```

First viewport at rest: the filters, the whole journal page and the top of the globe. On a news day: the lead, the three entries, the question and the totals; the globe is one short scroll below.

**1024px**

```
┌ header 64 ─────────────────────────────────────────────────────────────┐
│ [ All | Flights | Ground ]  [ ‹ All time › ]                [+ Filter] │
├──────────────────────────┬─────────────────────────────────────────────┤
│ IN 4 DAYS  Tbilisi→Dubai›│                                             │
│   Fri, 11 Dec · FZ 712   │                                             │
│ 6 DAYS AGO Istanbul→Tbi.›│              GLOBE  600 × 460               │
│   Tue, 1 Dec · TK 382    │                                             │
│ 14 NOV   Moscow→Istanbul›│                                             │
│   SU 2130 · 1,750 km     │                                             │
│ narrator line            │                                             │
│ Flights               28 │ [Replay]                       [Fullscreen] │
│ Distance       61,204 km ├─────────────────────────────────────────────┘
│ Flight time 104 h 12 min │
│ Geography   9 countries… │
│ Open in Journal        › │
├────────────┬─────────────┼────────────┬─────────────┐
│ Rankings   │ Routes      │ Records    │ Continents  │ 4 columns, about 232 wide
│ [gate sign]│ [passes]    │ [map]      │ [tray]      │ figure box 196 × 160
│ 6 flights  │ 14 routes   │ 14,535 km  │ 5 of 7      │
├────────────┼─────────────┼────────────┴─────────────┤
│ Rhythm     │ Clock       │ Aircraft (2 columns)     │
├────────────┴─────────────┴──────────────────────────┤
│ Countries on the map ▸                               │
│ It started on 14 March 2019: Moscow → Istanbul. ›    Passport · 9 countries and territories ›
└──────────────────────────────────────────────────────┘
```

Journal page 360px, left. Globe height `clamp(440px, 100svh − 260px, 560px)`. Cards hug their content (`DESIGN.md:549`), so the journal page runs past the globe's lower edge. At 1024 × 720 the names of the first tile row are above the fold. The page is under two viewports tall, against 4,808px today.

**1440px**

```
┌ header 64 ──────────────────────────────────────────────────────────────────────────────┐
│ [ All | Flights | Ground ]  [ ‹ All time › ]                                 [+ Filter] │
├────────────────────────────────┬─────────────────────────────────────────────────────────┤
│ IN 4 DAYS    Tbilisi → Dubai › │                                                         │
│   Fri, 11 Dec · FZ 712 · a new │                                                         │
│   country                      │                                                         │
│ 6 DAYS AGO   Istanbul→Tbilisi ›│                  GLOBE  906 × 534                       │
│   Tue, 1 Dec · TK 382 · 1,330 km                                                         │
│ 14 NOV       Moscow → Istanbul›│                                                         │
│   SU 2130 · 1,750 km           │                                                         │
│ narrator line                  │                                                         │
│ Flights 28      Distance 61,204 km                                                       │
│ Flight time     Geography      │ [Replay]                          [legend] [Fullscreen] │
│ 104 h 12 min    9 countries…   │                                                         │
│ Open in Journal              › │                                                         │
├───────────┬───────────┬────────┴──┬───────────┬───────────┬───────────┬───────────┐
│ Rankings  │ Routes    │ Records   │ Continents│ Rhythm    │ Clock     │ Aircraft  │ one row
│ [sign]    │ [passes]  │ [map]     │ [tray]    │ [stamper] │ [clock]   │ [hangars] │ about 180 wide
│ 6 flights │ 14 routes │ 14,535 km │ 5 of 7    │ July      │ 07:00     │ 62% Airbus│ figure 137 × 112
╞═══════════╧═══════════╧═══ fold at 900 ═══════╧═══════════╧═══════════╧═══════════╡
│ Countries on the map ▸                                                            │
│ It started on 14 March 2019: Moscow → Istanbul. ›      Passport · 9 countries and territories ›
└───────────────────────────────────────────────────────────────────────────────────┘
```

Journal page 454px (`clamp(360px, 33%, 480px)`, unchanged). Globe height `clamp(460px, 100svh − 366px, 720px)`. At 1440 × 900 on a rest day the filters, journal page, globe and all seven objects are one viewport. On a news day the lead and the question add about 110px and the tiles' label line sits under the fold.

**Shelf columns** (seven chapters; fewer chapters left-align at natural width, tiles never wider than 320px).

| Viewport | Columns | Tile figure box |
| --- | --- | --- |
| ≤700 | 2, phone pack unchanged | 137 × 112; 148 × 112 full |
| 701–1023 | 3, Aircraft spans 2 | 196 × 160 (137 × 112 under 776) |
| 1024–1343 | 4, Aircraft spans 2 | 196 × 160 |
| 1344–1799 | 7 in one row | 137 × 112 |
| ≥1800 | 7 in one row | 196 × 160 |

Tile boxes are reserved in CSS by media query and chapter count, so nothing jumps. Figures draw after hydration, as phone tiles do today; CSS never scales a figure (`DESIGN.md:281`). 196 × 160 is the one new figure box. From 2176px the third card, Visits per country, keeps its place after the globe.

### 4.3 Data rules

All of it is derived in the browser from the payload already sent, in one pass over the rows per payload, never on a filter change and never by a second `computeOverview`.

| Term | Rule |
| --- | --- |
| Today | The day of `payload.generatedAt`, the clock Next's countdown already uses. The pill and the countdown never disagree. |
| Counted flight | Logged or awaiting. Upcoming never counts. |
| Order of entries | Date, then `departureUtc` (missing last), then id: the Journal's firsts order (`functions/api/_services/firsts.ts`). `recordFlights().latest` is not used: on a shared date it picks the lowest id, which is the wrong leg. |
| The window | The 14 days ending today. |
| City names | EN: the catalogue city from `refs.airports`. RU: Russian aliases (`airportAliases`) when every place on the line has one; otherwise the catalogue city for all of them, as the Journal ledger prints it. A line never mixes scripts. If a place on a route has no city, both ends print IATA codes in mono. |
| Globe's first centre | The midpoint of the newest counted flight's route when that flight is in the window and in the current scope; otherwise the centroid, as today. No camera motion in either case. |
| Seen record | An optional `seen` object in Overview prefs: `through` (a date and the ids seen on that date), `from` (the previous `through`) and `until` (an instant). `parsePrefs` reads it. The prefs PUT carries the stored value over when the client omits it, as it already does for `publicSections` (`functions/api/me/overview/prefs.ts`), so the 800 ms saver never erases it. It is written by its own small compare-and-swap call. No D1 migration. |
| New flights | Counted flights in the window that are after `seen.through`, ignoring filters. |
| Baseline | With no `seen` record there is no news; the visit writes `through` as the newest counted flight (empty on a first-run page). |
| News day | The first render that shows new flights writes `through`, keeps the old value in `from`, and sets `until` to the end of the owner's local day (the end of the next day when first shown after 18:00). While `generatedAt` is before `until`, the news is every flight after `from`; a flight that arrives during a news day advances `through` and leaves `from` and `until` alone. The server can decide all of this, so the news is in the first paint on every device. |
| "Since" | Names the date of the earliest new flight, so the sentence is true whenever and wherever it is read. |
| Firsts | Set membership against earlier counted flights only. New by air: no earlier counted flight touches the country, by the `rowCountries` rule Next already uses. New airport, new route, new continent: the same test on their keys. New longest: `records.longest.previousBestKm` exists and the record flight is new. A first needs at least one earlier flight. |
| Suppression | The lead prints at most two facts, in this order: new by air, longest flight, new continent, new airports, new routes. A new country hides its airports and routes; a new airport hides its route. A kind names two things, then "+N". |
| "New" marks | On each new flight shown in the entries, and on Routes (a new route), Records (a new longest) and Continents (a new continent). No other chapter. Marks last as long as the news. |
| Never news | An automatic confirmation (the record keys on date and id, not state), an old flight added late, history imports outside the window, ground trips, aggregate journals. |

### 4.4 Copy

Every count goes through `formatCount` with real plural forms. Russian names stay in the nominative after a colon, a dash or an arrow. Pills are upper-cased in code, as Next's is. Distances are plain figures. Strings marked "exists" are in `apps/next/src/client/overview/copy.ts` or the Next strip today.

**Entries (phase 1)**

| Use | EN | RU |
| --- | --- | --- |
| Region label | Latest in the journal | Последнее в журнале |
| List label | Latest entries | Последние записи |
| Pill, same day (exists) | Today | Сегодня |
| Pill, 1 day | Yesterday | Вчера |
| Pill, 2 to 13 days | one: {count} day ago · other: {count} days ago | one: {count} день назад · few: {count} дня назад · many: {count} дней назад · other: {count} дня назад |
| Pill, older | 14 Nov · 14 Nov 2025 | 14 нояб. · 14 нояб. 2025 г. |
| Route | Istanbul → Tbilisi | Стамбул → Тбилиси |
| Details | Tue, 1 Dec · TK 382 · 1,330 km | вт, 1 дек. · TK 382 · 1 330 км |
| Status in details | Awaiting confirmation | Ждёт подтверждения |
| Row name (prefix exists) | Open flight · Yesterday · Istanbul → Tbilisi · Tuesday 1 December · TK 382 · 1,330 km · Awaiting confirmation | Открыть перелёт · Вчера · Стамбул → Тбилиси · вторник, 1 декабря · TK 382 · 1 330 км · Ждёт подтверждения |
| Row name when marked (phase 3) | Open flight · New · Yesterday · Istanbul → Tbilisi · … | Открыть перелёт · Новое · Вчера · Стамбул → Тбилиси · … |
| Question (exists) | Did you arrive? | Вы долетели? |
| Its link, one flight | Confirm in Journal | Подтвердить в журнале |
| Its link, several | Confirm {flights} in Journal | Подтвердить {flights} в журнале |
| Filter line | These filters show 9 of your 27 flights. | В выборке 9 из 27 перелётов. |

**Ending (phase 2)**

| Use | EN | RU |
| --- | --- | --- |
| Section label | Start of the journal | Начало журнала |
| First entry | It started on 14 March 2019: Moscow → Istanbul. | Всё началось 14 марта 2019 г.: Москва → Стамбул. |
| Its button name | Open the first flight: 14 March 2019, Moscow to Istanbul | Открыть первый перелёт: 14 марта 2019 г., Москва — Стамбул |
| One flight in the journal | One entry so far. | Пока одна запись. |
| Aggregate journal, plain text | The first entry: March 2004. | Первая запись: март 2004 г. |
| Door | Passport · 9 countries and territories | Паспорт · 9 стран и территорий |
| Nothing booked | Nothing booked. The next line is blank. | Ничего не забронировано. Следующая строка пуста. |
| Actions under it (exist) | Import flights · Add manually | Импортировать перелёты · Добавить вручную |

**News and marks (phase 3)**

| Use | EN | RU |
| --- | --- | --- |
| Prefix, earliest new flight today | Today: | Сегодня: |
| Prefix, 1 to 6 days ago | Since Tuesday: | С понедельника: · Со вторника: · Со среды: · С четверга: · С пятницы: · С субботы: · С воскресенья: |
| Prefix, 7 to 13 days ago | Since 24 November: | С 24 ноября: |
| Total | 1 flight, 1,330 km. | 1 перелёт, 1 330 км. |
| Total, a distance unknown | 3 flights. | 3 перелёта. |
| New by air | New by air: Georgia. | Впервые по воздуху: Грузия. |
| New by air, several | New by air: Georgia, Armenia +2. | Впервые по воздуху: Грузия, Армения +2. |
| Longest | A new longest flight: Doha → Auckland. | Новый самый длинный перелёт: Doha → Auckland. |
| Continent | New continent: Asia. | Новый континент: Азия. |
| Airport, one / several | New airport: Tbilisi (TBS). / New airports: Tbilisi (TBS), Batumi (BUS). | Новый аэропорт: Тбилиси (TBS). / Новые аэропорты: Tbilisi (TBS), Batumi (BUS). |
| Route, one / several | New route: IST–TBS. / New routes: IST–TBS, TBS–DXB +1. | Новый маршрут: IST–TBS. / Новые маршруты: IST–TBS, TBS–DXB +1. |
| Example | Since Tuesday: 1 flight, 1,330 km. New by air: Georgia. | Со вторника: 1 перелёт, 1 330 км. Впервые по воздуху: Грузия. |
| Outside the filters, one / several | The new flight is outside these filters. / The new flights are outside these filters. | Новый перелёт не попадает под эти фильтры. / Новые перелёты не попадают под эти фильтры. |
| Mark | New | Новое |
| Mark's reason, Routes | New route | Новый маршрут |
| Mark's reason, Records | New longest flight | Новый самый длинный перелёт |
| Mark's reason, Continents | New continent | Новый континент |

The Russian examples for Doha, Auckland and Batumi show the fallback at work: only five airports have Russian city names today.

**Sentence headlines (phase 5).** The sentence is the chapter at rest. A pick replaces it with today's value, unit and caption, which roll and carry "Only …" exactly as now.

| Chapter, view, state | EN | RU |
| --- | --- | --- |
| Rankings, Airlines, clear leader | United carried you on 6 flights, more than any other airline. | United — ваша самая частая авиакомпания: 6 перелётов. |
| … one airline | All 6 flights were with United. | Все 6 перелётов — United. |
| … one flight | Your one flight was with United. | Единственный перелёт — United. |
| … tie | United and Turkish Airlines are level: 6 flights each. | United и Turkish Airlines наравне. Перелётов у каждой: 6. |
| … more flights without an airline than with the leader | United leads the airlines on record: 6 flights. | United — первая среди указанных авиакомпаний: 6 перелётов. |
| … none recorded | No airline is recorded for these flights. | У этих перелётов не указана авиакомпания. |
| Rankings, Airports | Istanbul (IST) is your most visited airport: 9 visits. | Стамбул (IST) — самый частый аэропорт: 9 посещений. |
| … home airport | Istanbul (IST) is home: 9 visits. | Стамбул (IST) — домашний аэропорт: 9 посещений. |
| … tie | IST and TBS are level: 9 visits each. | IST и TBS наравне. Посещений у каждого: 9. |
| Rankings, Routes | Moscow → Istanbul is your most flown route: 4 flights. | Москва → Стамбул — самый частый маршрут: 4 перелёта. |
| Routes, one route leads | You keep going back to Moscow → Istanbul: 4 of 28 flights. | Чаще всего — Москва → Стамбул: 4 из 28 перелётов. |
| … tie at the top | 14 routes; 38% of your flights repeat one of them. | 14 маршрутов; 38% перелётов — по уже знакомым. |
| … no repeats | 14 routes, none flown twice. | 14 маршрутов, ни один не повторялся. |
| … one route | One route so far: Istanbul → Tbilisi. | Пока один маршрут: Стамбул → Тбилиси. |
| Records | Your longest flight is Doha → Auckland: 14,535 km. | Самый длинный перелёт — Doha → Auckland: 14 535 км. |
| Continents, Flights, all seven | You have flights on all 7 continents. | Перелёты есть на всех 7 континентах. |
| … one or two left | 5 of 7 continents. Left: Antarctica, Oceania. | 5 из 7 континентов. Остались: Антарктида, Океания. |
| … one left (RU singular) | 6 of 7 continents. Left: Antarctica. | 6 из 7 континентов. Осталась: Антарктида. |
| … otherwise | 2 of 7 continents, Europe most of all. | 2 из 7 континентов, чаще всего — Европа. |
| Continents, Firsts | Your first continent was Europe, in 2019. | Первый континент — Европа, 2019 год. |
| Rhythm, Seasonality, all years | July is your busiest month: 6 flights across all years. | Июль — самый активный месяц: 6 перелётов за все годы. |
| … one year | July was the busiest month of 2025: 3 flights. | Июль — самый активный месяц 2025 года: 3 перелёта. |
| … tie | July and August are your busiest months: 6 flights each. | Июль и август — самые активные месяцы. Перелётов в каждом: 6. |
| Rhythm, Years and History | 2023 is your busiest year: 11 flights. | 2023 — самый активный год: 11 перелётов. |
| Clock | 07:00 is your most common departure hour. The earliest on record is 05:10. | 07:00 — самый частый час вылета. Самый ранний вылет — 05:10. |
| Aircraft, Makers | Airbus built the aircraft on 62% of your flights. | Airbus — производитель самолёта на 62% ваших перелётов. |
| … tie | Airbus and Boeing are level: 40% each. | Airbus и Boeing наравне: по 40%. |
| Aircraft, Fleet | The A320 is your most flown type: 9 flights. | A320 — самый частый тип: 9 перелётов. |

"More than any other" prints only when the leader is strictly ahead of every other entry and of the unknown bucket. Coverage lines stay where they are. A state not in this table keeps today's value, unit and caption. Sentence type: 20/26 600 in the sheet, 24/32 on the card; the hero band becomes a minimum height.

**Spread, period arrows, replay (phases 7 to 9)**

| Use | EN | RU |
| --- | --- | --- |
| Shelf list label | Chapters | Главы |
| Menu, at every width (replaces Move up / Move down) | Move earlier / Move later | Раньше / Позже |
| Announced after a page turn | Routes, 2 of 7 | Маршруты, 2 из 7 |
| Left arrow | Previous year: 2025 | Предыдущий год: 2025 |
| Left arrow from All time | Latest year: 2026 | Последний год: 2026 |
| Right arrow | Next year: 2026 | Следующий год: 2026 |
| Right arrow from the latest year | Back to all time | Ко всему времени |
| Announced after a step | 2025: 8 flights | 2025: 8 перелётов |
| Year line, complete year | 2025 ran from 11 January to 20 December. | 2025 год: с 11 января по 20 декабря. |
| Year line, first year adds | The journal starts here. | С него начинается журнал. |
| Year line, one flight | 2021 was one flight, on 3 May. | 2021 год — один перелёт, 3 мая. |
| Year line, current year | 2026 so far. | 2026 год на сегодня. |
| Ending on a year page | 2025 began on 11 January: Moscow → Tbilisi. | 2025 год начался 11 января: Москва → Тбилиси. |
| Scrubber name under reduced motion | Step through months | Листать по месяцам |

Everything else keeps its current string. No narrator line is added or changed: the bank already varies by filter, so each year has its own line.

### 4.5 Motion

One new motion. Everything else is reused or absent.

| What | Trigger | Duration and easing | Properties | Interruption | Reduced motion |
| --- | --- | --- | --- | --- | --- |
| **The arc** (phase 4) | The first load that renders new flights, 300 ms after the globe is ready and at least half in view | Line weight 200 ms `--ease-out`; plane origin to destination 1,100 ms `--ease-in-out` (the flight scrub's duration, `DESIGN.md:636`); plane out and still glyph in 200 ms. 1,300 ms in all | Inside the map canvas only: one route's line weight, one glyph's position and opacity | Ends at its final state at once on a pointer down or wheel on the globe, a key press, a filter or scope change, Play, Fullscreen, a hidden tab, or the globe leaving view. Never resumes, never replays | Does not run; the end state is the first state |
| Spread opens and closes | Pointer on a tile; Close, scrim, Escape | The Dialog rule: 200 ms in from scale .96, 150 ms out, `--ease-out` | opacity, transform | Closing mid-open reverses from the current value | opacity, 150 ms linear |
| Spread opened or paged from the keyboard | Enter, Space, ← → | none (`data-instant`, `DESIGN.md:314`) | none | n/a | same |
| Page turn by pointer | Previous or Next | Content swaps at once; the pager bar slides 300 ms `--ease-drawer` | transform on the bar | A new turn retargets the bar; nothing queues | bar jumps |
| Tile pose | Hover, touch press, focus | Existing (`DESIGN.md:337`) | existing | existing | lit part only |
| Reorder on the shelf | Fine-pointer drag from 4px; 400 ms touch hold | Existing (`DESIGN.md:306`) | existing | Escape returns | instant |
| Lead, marks, entries, pills, totals, year step, globe's first centre, still frames of the month scrubber | Load, or a step | none | none | n/a | same |

Arc rules that do not fit the table:

- No line ever dims. Every route is at full strength from first paint; the arc only adds weight and a plane.
- One arc per page load: the newest new flight, however many are new.
- The plane waits for its conditions without a timer. A filter or scope change, Play or Fullscreen before it starts cancels it for good.
- News that arrives by a later refresh (the lifecycle sync, `ADR 0011`) plays the arc only if the owner has not pressed a key or pointer since navigation; otherwise text and marks swap in still.
- Once per flight: the seen record is written when the news renders, and a module set plus `sessionStorage` keyed by flight id stops a remount, refetch or back navigation from replaying it (the stamp-press pattern, `DESIGN.md:366`).
- It never plays for a hidden flight, in an aggregate journal, in Ground scope, or without a globe.

## 5. States and ranges

| State | What the page does |
| --- | --- |
| **No flights (first run)** | Unchanged (`DESIGN.md:622`): still globe, "First flight", Import and Add, the trust line, narrator. No filters, journal page, shelf or ending. The visit writes an empty baseline. |
| **One flight** | Script C. One entry. No lead, no arrows. The shelf holds only chapters past their gates. The ending reads "One entry so far." |
| **About 5,000 flights, per-flight rows** | Same page. Three entries whatever the journal's size. Firsts cost one pass per payload. The period picker lists old years under "Earlier years"; a year step updates the label at once and the page 150 ms after the last step. Large totals wrap at the thousands separator, as today. |
| **Over 5,000 (aggregate)** | No flight ids and no exact dates: no entries, no news, no marks, no arc; the globe opens on the centroid. The journal page is totals. The ending's first entry is a month in plain text. Shelf, spreads and arrows work. |
| **Zero-result filter** | As built: the existing line names the conditions and replaces the chapters; totals show em dashes; the globe shows ghost context. Next stays (it is global). Scoped entries are absent. The ending stays. The arrows cannot produce this state: they skip empty years. |
| **Filter hides the new flights** | The lead still reports them, adds "The new flight is outside these filters." and the existing Clear filters button. No marks, no arc, and the globe keeps the filtered centre. |
| **A thin year** (phase 8) | A chapter below its gate for that year keeps its tile, with the figure at rest and "—"; its spread shows the existing empty state. The shelf never jumps. |
| **Ground scope** | Today's Ground card (distance with the odometer, geography, the ground link). No entries, Next, narrator, news or shelf, as today. The ending is the Passport door alone. |
| **All scope with ground data** | Entries are flights. "Below: flights only" stays above the chapters. |
| **Country evidence not ready** | The totals keep their "last published total" note. News is unaffected: it never reads stamp evidence. |
| **Loading** | The journal page arrives in the server HTML with the payload. On client navigation: skeletons at final boxes (three entry rows, one narrator line, four totals rows), "Loading globe…" in the globe's box, one tile skeleton per visible chapter. A spread opens at once with its header; its body shows band skeletons until the chapter's code lands. |
| **Error** | Payload failure: the existing line and Try again. Partial refresh: the existing note. Globe unavailable: the existing message and table; entries still open flights; no arc. A chapter that fails to load shows its unavailable state inside the spread, and paging still works. A failed seen write shows nothing; the news repeats on the next load, which is true twice and never false. |
| **Reduced motion** | The arc does not run. Everything else in this brief is still text. Spread and scrim fade over 150 ms linear; the pager bar jumps. Replay never plays; from phase 9 its month scrubber is present and moved by hand, each position a still frame. |
| **Keyboard only** | Tab order is the reading order: scope, period, Filter, chips, entries, the question's link, Open in Journal, globe, Replay, Fullscreen, tiles, countries, ending. No page-level shortcuts. ← → Home End step years only while focus is inside the Period group. Each tile is a tab stop; Enter or Space opens its spread with focus on the heading. One Tab reaches Previous and Next; ← and → turn pages only while focus is on either, and focus stays there. Escape closes and returns focus to the tile of the chapter that was showing. Any key press ends the arc. Everything has the 2px focus ring. |
| **Screen reader** | H1 "Overview". The lead is ordinary text at the top of the first region, so the news is read first; nothing is announced on load and no live region is added. News that arrives by a later refresh is announced once, as the lead sentence itself, in the existing polite region. Entries are a list named "Latest entries"; each row's name is in reading order. Tiles are a list named "Chapters": the name is the chapter, the description is the sentence headline plus the mark's reason. The spread is a dialog named by the chapter and described by "2 of 7"; a page turn makes one announcement and moves no focus. Chart tables are inside their spread, the trade the phone already makes. Figures stay `aria-hidden`. The plane is not announced. |
| **200% text and 320px** | Nothing truncates and nothing is line-capped. The lead, the rows and the sentence headlines grow; the mark stacks above the route. |

## 6. Scope and boundaries

### 6.1 Phases

Sizes for one engineer who knows this code: S under a day, M a few days, L a week or more. Each phase ships alone and leaves a complete page. About seven weeks in all. Every phase adds its rules to `ADR 0013`, because comments are banned.

**Phase 1. Entries on the face (M)**

- Scope: the journal page (lead slot with the filter line, entries with Next merged in, the question, narrator between entries and totals, compact totals, Open in Journal); the journal page on the left from 1024px; the globe's first centre. No motion, no server, payload or prefs change.
- Accepted when:
  - at 390, 1024 and 1440px the first text after the filters is the entries list, in DOM, tab and visual order;
  - two flights on one date list the later departure first;
  - the pill reads Today, Yesterday, then passes its EN and RU plural forms for 2, 4, 5, 11 and 13 days, and becomes a date on day 14;
  - a row opens the flight sheet and focus returns to it; an awaiting flight shows its status and one question linking to the review queue;
  - with a facet applied the lead reads "These filters show 9 of your 27 flights.";
  - the map's first centre is the newest flight's route inside the window and the centroid outside it, with no camera motion;
  - an aggregate journal renders totals only, without error;
  - nothing truncates at 320px or at 200% text.
- `DESIGN.md`: `:535` (sides, order, scoped entries beside a global Next), `:547` (Next as the first entry; city names; the question replaces the review link), `:549`, `:551` (the figures card becomes the journal page), `:267`, `:308` (illustration only in Ground), `:541` and `ADR 0013:157` (first centre), `:624`, `:713` (the `hero` line sits above the totals). `GLOSSARY.md`: Entries, Lead.

**Phase 2. An ending (S)**

- Scope: the first entry, the Passport door, the blank-line state.
- Accepted when: it renders after the chapters and before hidden sections with no hairline; the first entry opens its flight; it stays under a zero-result filter; an aggregate journal shows the month as text; Ground scope shows the door alone; the door's count is the pressed total.
- `DESIGN.md`: a new "Page ending" paragraph after `:557`. Nothing existing changes.

**Phase 3. Since and New (M)**

- Scope: the `seen` record and its write; the news sentence; "New" marks on entries and on Routes, Records and Continents (card headers above 700px until phase 7, tiles on phones); the outside-filters line; the news-day route mark on the globe (thicker line, still mid-arc glyph).
- Accepted when:
  - an account with no record shows no news and gets a baseline;
  - the sentence is in the server HTML, with no change at hydration;
  - it shows on every load, on any device, until the end of the local day, then never again;
  - facts follow the order and suppression rules, and a unit test covers each kind of first;
  - the firsts pass runs once per payload and not on a filter change;
  - an automatic confirmation, a late old flight and a history import produce no news;
  - the saver's PUT keeps `seen`; a failed write shows nothing;
  - every mark is text with a reason in the accessible description.
- `DESIGN.md`: a new "Since the last visit" paragraph after `:547`; `:612` (a fact line, not a milestone band); `:366` (added to quiet text and marks); a "New mark" rule beside `:104` and `:9` (a word in a flat `--accent-tint` pill; never colour alone, no stripe, no glow); `:543` (the news-day route takes the selected-route treatment; "every visit opens on a still map" stays true); `:557`, `:608` (mark on tile and header); `:616` (none in aggregate); `ADR 0009:114` and the prefs schema. `GLOSSARY.md`: New by air.

**Phase 4. One arc (M)**

- Scope: the motion in section 4.5 and its guards.
- Accepted when: it plays once on the first news load and 1,300 ms later the map equals the phase 3 still state; no line dims and no camera moves; each listed input ends it in the same frame; a reload, remount, back navigation or second device never replays it; under reduced motion it never runs; with the globe unavailable nothing happens.
- `DESIGN.md`: `:543` and `ADR 0013:150` (one exception to "every visit opens on a still map"), `:310` (a second named first-render exception), `:366` (Overview's one delight motion), `:302` (the 1,100 ms flight named beside the tokens), `:304`. Untouched: `:279`, `:352`.

**Phase 5. Sentence headlines (M)**

- Scope: the resting sentence in every chapter hero, in today's desktop cards and the phone sheet; the narrator directly under the hero through a slot in `ChapterCard` (it is rendered outside the card today); tiles' accessible descriptions.
- Accepted when: every row of the table renders in EN and RU; a pick swaps to value, unit and caption with the existing roll and "Only …"; "more than any other" is tested against a tie and the unknown bucket; the sheet reserves two narrator lines so charts align on a swipe; nothing truncates at 320px or 200% text; tiles look unchanged.
- `DESIGN.md`: `:576` (hero: a sentence at rest, the value on a pick, a minimum height), `:561`–`:567`, `:582`, `:586`, `:277`, `:578`, `:624`, `:713`; the band table `:573`–`:578` gains a narrator row. `GLOSSARY.md:318`.

**Phase 6. Board prototype (M)**

- Scope: shelf and spread on `/dev/overview` from fixtures, reusing the phone tiles and `<Section span="full">`. Production is untouched.
- Accepted when: it renders the `board`, `n1`, `aggregate` and `zero` fixtures at 1024 × 720, 1440 × 900, 1920 × 1080 and 2560 × 1440, in EN and RU, light and dark; the measured heights replace the arithmetic in section 4.2; captures sit beside today's page; the owner signs off or declines in `docs/plans`.
- `DESIGN.md`: none. The measured numbers go into phase 7's contract text.

**Phase 7. Board and spreads (L)** — only after phase 6 is signed off.

- Scope: tiles above 700px; the spread; chapter code on demand; tiles that keep their box under a filter; drag reorder on tiles; airport-return restoration for the spread; the countries disclosure under the shelf. Deletes the masonry, the all-chapter preload and the 250 ms hold.
- Accepted when:
  - at 1440 × 900 on a rest day the filters, journal page, globe and all seven tiles are one viewport; at 1024 × 720 the first row's names are above the fold;
  - ← and → turn pages only from Previous or Next, focus does not move, and one announcement is made;
  - Escape returns focus to the tile of the chapter showing;
  - reorder works by drag and by menu, hide and restore work, and saved layouts are unchanged;
  - returning from an airport page reopens the spread;
  - a chapter's code loads on open and is prefetched on tile hover or focus.
- `DESIGN.md`: `:557`, `:608`, `:739` (the chapter panel leaves Superseded, with the reason), `:571`–`:578` (desktop column), `:575` (lanes go, and the 1280 against 1388 drift with them), `:336` (pager above 700px), `:337`, `:277` (the 196 × 160 box), `:475`, `:476` (the Spread), `:584`, `:588`, `:306`, `:535`, `:549`, `:94` (globe height follows the viewport), `:553`. `GLOSSARY.md:324`.

**Phase 8. Year arrows (M)** — only after the context split.

- Scope: the two arrows, visit-only periods, skipped empty years, the year line and year ending, announcements, the phone row.
- Accepted when: arrows render with two or more years of flights; a step moves nothing but the label; the page follows 150 ms after the last step and blocks the main thread for under 50 ms at 500 flights; the next visit opens on All time while facets are still saved; airport return keeps the visit's period; arrow keys act only inside the group.
- `DESIGN.md`: `:539` (first row; the phone split), `:537`, `:620` (years are visit-only, like date ranges), `:551` (the year strip and deltas stay out), `:590`, `:622` (thin years). `:533` stands.

**Phase 9. Replay on the globe (M)** — independent; ships any time after phase 1.

- Scope: country fills follow the replay clock; under reduced motion the month scrubber is shown without Play.
- Accepted when: a country fills when its first route launches and the map equals rest at the end; under reduced motion each scrubber position is a still frame, arrow keys step months, and nothing plays; no figure, counter or text outside the globe follows the clock.
- `DESIGN.md`: `:543` (country fill; the scrubber under reduced motion; "Reduced motion never plays" stands), `:304`.

### 6.2 Deliberately cut

| Not built | Why |
| --- | --- |
| A first paint that shows the last visit's totals so counters can roll | Wrong numbers on purpose, with visible text disagreeing with accessible text. Accurate data comes first (`PRODUCT.md:17`). |
| The odometer roll, and the odometer on the flights page | It needs the stale first paint; count-ups are banned (`DESIGN.md:310`). |
| The stamper coming down on arrival or in Replay | Its band reads another month: motion with no fact behind it (`DESIGN.md:234`). |
| Replay that drives figures and counters | Four of six figures cannot show growth without changing what they encode; it is three large phases and the feature trackers are known for (`PRODUCT.md:21`). If it returns after the board ships, it uses a one-pass monthly snapshot table, its own clock store, and counters that move only between two true totals. |
| A year strip in place of the period button; held-key flipping; idle precompute of year pages | The strip was removed on 2026-10-12 and leaves 55px per stop on a phone; precompute is a 740 ms task per year at 5,000 rows. |
| Next moved to the page's end | It would sit 4,800px down until the board ships. |
| Year-over-year comparisons ("fewer flights than 2024") | Deltas were removed on 2026-10-12. |
| "Your journal runs from March 2019" as a resting lead | It never changes and returns "Flights since". |
| "New" marks for a changed leader (airline, month, maker) | They re-implement each chapter's tie rules beside the chapter and drift from its headline. |
| A device-only seen marker | First paint cannot know it; "New" would flash in after hydration and repeat per device. |
| Any stamp wording in news ("first time in Georgia", "waiting for a stamp") | The owner confirms (`PRODUCT.md:68`). Open question 2 offers it. |
| Arrow keys across the whole spread | Unusable in screen-reader browse mode. |
| Tile values that are names | Uneven tile heights at 390px. |
| Ground trips interleaved in the entries | It doubles the row types for phase 1. |
| A second Journal link at the ending | Two Journal links with different filter rules. |
| Placeholders for chapters below their gate | They read as goals (`DESIGN.md:612`). |
| New narrator lines for arrivals or years | The arrival is a fact line; the bank already varies by filter. |
| A Russian city-name catalogue | A data task of its own; see risk 2. |
| Sound, haptics, a shareable recap, deep links to a spread | Outside "a journal, not a tracker". |

## 7. Constraints and open decisions

### 7.1 Constraints a builder must not work around

- MapLibre loads after mount; nothing above waits for it except the arc.
- One React context holds the page; a filter change blocks for about 216 ms until the separate split lands. Phase 8 waits for it. No phase adds state to that context: news and firsts are derived per payload.
- Figures are `aria-hidden`, never CSS-scaled, and carry nothing that is not written.
- No bounce, no ease-in, no `transition: all`.
- Every string is an EN and RU pair with plural forms and «вы», checked at 320px and 200% text.
- Remote D1 writes need the runbook's gates; no phase here needs a migration.
- The Trips plans of 2026-12-01 are not contracts. When Trips lands, the entries become trips in the same rows and the Next row points at the Trips board.

### 7.2 Risks

1. **The board is a one-way door.** After phase 7 the desktop face shows no chart, the masonry and its tests are gone, and a recorded decision is reversed. Phase 6 exists to make that a choice made on screen, not on paper.
2. **Russian city names cover five airports.** Most Russian rows print Latin city names, as the Journal does. Sentence headlines will read mixed-script until a catalogue exists.
3. **The plane depends on timing it does not control.** On a phone it plays only once the globe scrolls into view. The worktree's `workers/maintenance/wrangler.toml` runs the cron hourly, while `ADR 0001` section 8 still describes it as held. If it is held, the flight is counted by the owner's own sync after first paint, the news arrives by refresh on every morning after, and an owner who has already tapped gets no plane that day.
4. **The seen record changes a strict schema.** The saver must preserve the field on every write, or it is erased 800 ms after any filter change.
5. **"Today" is the server's generation day.** Near midnight, far from UTC, the pill is off by one day, exactly as Next's countdown is now.
6. **Sentence headlines are the hardest copy here.** Ties, missing airlines and three-line Russian at 320px all sit in one band that was a fixed height.
7. **Visit-only years reverse pinned behaviour.** The 1,210-line context test and the airport-return filter restore both assume saved years.
8. **A year step at 5,000 rows is still slow.** The debounce and the scope cache hide it; they do not remove a 740 ms compute.
9. **The news window is 14 days.** After a longer absence, the outbound legs of a trip are counted in the totals and missing from the sentence.

### 7.3 Open questions for the owner

| # | Question | Options | Recommended |
| --- | --- | --- | --- |
| 1 | May one plane fly the new route? It rewrites "Every visit opens on a still map" (`DESIGN.md:543`). | (a) Yes: globe only, 1.3 s, once per new flight. (b) No motion: the sentence, the marks and the turned globe carry it; phase 4 is dropped. | (a). It is the only motion in the brief and touches no figure rule. |
| 2 | How does a new country read before the flight is confirmed? | (a) "New by air: Georgia." at once: a fact about flights, no stamp claim. (b) "Georgia is new and waiting for a stamp.": needs the Journal's firsts in the payload. (c) Nothing about the country until confirmation. | (a). It is provable from the rows and promises nothing. |
| 3 | The chapter panel was dropped for inline cards (`DESIGN.md:739`). Reverse it? | (a) Build the prototype, decide on it, then replace cards above 700px. (b) The same, but only from 1024px; tablets keep stacked cards. (c) Keep inline cards and fix the dead figure column as a layout task; phases 6 and 7 are dropped. | (a). The decision is made on the prototype, and nothing is deleted before it. |
| 4 | Year arrows, and is a stepped year remembered? | (a) Arrows; the year lasts for the visit; every visit opens on All time; facets stay saved. (b) Arrows; years stay saved as today, so a visit can open on an old year and hide the news. (c) No arrows; the period button stays as it is. | (a). The page rests where it always is, and news is never hidden behind an old year. |

### 7.4 Assumptions

No owner interview took place. These are assumed and change the brief if wrong:

- The context split lands before phase 8.
- The maintenance cron is running in production, so yesterday's flight is usually counted before the morning visit. The page is designed for both cases (Script A's last paragraph).
- Trips does not ship before phase 3.
- The owner accepts the decisions in section 3's table that are not open questions: the journal page on the left, no illustration beside the totals, the seen record on the account, and the narrator's `hero` line above the totals.
