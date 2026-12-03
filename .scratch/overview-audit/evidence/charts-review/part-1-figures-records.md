## Charts

Each entry: question, files, data, encoding, interactions, states (no flights, one flight, a filter, thousands of flights), surfaces and how to reach it, the DESIGN.md lines that govern it, and what the approved redesign ("the journal opens at today", `.scratch/overview-opens-at-today/spec.md`) changes. "Phase N" refers to that spec's section 6.1.

---

### Group: figures-records (Figures and records)

#### hero-figure — Hero figures with the spike or odometer

- **Question**: How much have I flown in total (flights, km, time in the air, countries)?
- **Files**: `hero/hero-panel.tsx`, `hero/records.ts`, `iso/spike.ts`, `iso/odometer.ts`, `iso/iso-figure.tsx`, `page/page-states.tsx` (FirstRun and ZeroResult reuse a static spike).
- **Data**: `scope.figures` (flights, distanceKm, travelKm, durationMinutes, countries {value, source}, airports, groundJourneys, scope), `payload.derivedReady`; narrator `hero` footer line (`narrator/pick.ts`).
- **Encoding**: a large lead number (flights, or ground km in Ground scope) beside an iso figure. Flights: a receipt spike with 3, 5, 8 or 12 stubs (bucketed at under 25, under 75, under 200, 200+ flights; `stubBucket`), top stub lit. Ground: an odometer whose drums print the real scoped km (`odometerDigits`, capped at 99,999,999). Facts list: distance km (plus "includes N km by ground" in All scope), flight time split into number and unit parts, geography = countries & territories with its source note (in your Passport / last published total / by air / by ground / by air and ground) and the airport count. Then Open in Journal and the narrator line. The figure is static on every input.
- **Interactions**: none on the figure. "Open in Journal" carries compatible filters (`page/journal-link.ts`) and names the facets it drops.
- **States**: no flights: FirstRun card instead (static 3-stub spike, Import and Add, no facts). One flight: "1 flight", 3 stubs. Filter: numbers follow the scope; the country source switches from Passport to "by air"; zero result: the ZeroResult card replaces the hero. Thousands: 12 stubs for anything from 200 up, so the spike stops encoding growth at 200; large numbers break at the thousands separator (`<wbr>`). Flight time prints no "≈" even when `figures.durationApproximate` is true.
- **Surfaces**: globe band, first card at every width (phones: a card above the globe). Dev: any fixture; `?fixture=empty` and `?fixture=zero` show the replacement cards. Ground scope is not reachable on the dev route.
- **Design**: `DESIGN.md:266-274` (figures card, spike stub buckets, odometer), `:307` (static illustration), `:548-550` (figures card, Open in Journal, narrator footer).
- **Redesign**: Phase 1 replaces this card with the "journal page" (lead, entries, narrator, compact totals) and drops the illustration on the flights page; the odometer stays only in Ground scope. Totals become a four-row list (a 2×2 grid from 1280px).

#### next-countdown — Next flight strip

- **Question**: What is my next flight and how soon?
- **Files**: `hero/next-strip.tsx`; data `packages/shared/src/overview/next.ts` (`nextFlights`).
- **Data**: `all.next[]` (upcoming rows: date, route, airline, flightNumber, daysAway from `generatedAt`, newCountry), `all.figures.awaiting`.
- **Encoding**: text, not a graphic: an upper-case countdown pill (TODAY, TOMORROW, IN N DAYS, or a date), mono route `AAA → BBB`, details "Wed, 7 Oct · TK 382 · a new country", "+N more booked" link. With nothing booked but flights awaiting: a "Review N flights" link.
- **Interactions**: hover or focus previews the upcoming arc on the globe (`bus.setHoverGhost`); a click opens the flight sheet (on the dev route and in aggregate mode it is a focusable div instead).
- **States**: none booked and none awaiting: absent. Ground scope: absent. Filters: ignored (global). Thousands: still one row plus "+N more".
- **Surfaces**: top of the figures region at every width. Dev: default fixture (2 upcoming rows: one row plus "+1 more booked").
- **Design**: `DESIGN.md:534`, `:546`.
- **Redesign**: Phase 1 merges it into the Entries list as its first row; "Did you arrive?" replaces the Review link; pills within 14 days use `--accent-tint`.

#### records-folded-map — Folded map of the longest flight

- **Question**: Where did my longest flight (or the picked long route) go?
- **Files**: `sections/records/figure.tsx`, `sections/records/use-repin.ts`, `sections/records/tile.tsx`, `iso/map.ts`, `iso/map.css`.
- **Data**: the reading route from `records.longest5` (or `records.longest`), airport lat/lon from `refs.airports`.
- **Encoding**: an isometric folded paper map with land, graticule and a scale bar for the route's frame, two pins and a dashed course; equator lines when the endpoints sit in different hemispheres. The pins and course are the live part. A pick re-pins (pins lift and drop).
- **Interactions**: the figure button steps to the next longest route; a pick in the rows chart re-pins.
- **States**: no distance: blank map (`data-blank`). One flight: that route. Filter: follows `scope.records`. Thousands: unchanged (one route).
- **Surfaces**: Records card figure (desktop), Records sheet (phone), Records tile (always the longest flight, with km and duration). Dev: any fixture with flights; `?fixture=n1` shows the single route.
- **Design**: `DESIGN.md:241` (folded map, live part), `:562` (Records anatomy).
- **Redesign**: Phase 3 adds a "New" mark on Records for a new longest flight. Phase 5 replaces the resting hero with a sentence ("Your longest flight is Doha → Auckland: 14,535 km."). Phase 7 moves the card into a spread above 700px; the tile becomes the desktop entry point.

#### records-longest-routes — Longest routes rows

- **Question**: Which of my routes are the longest?
- **Files**: `sections/records/section.tsx`, `charts/stage-rows.tsx`.
- **Data**: `records.longest5` (five longest distinct undirected routes; km is the longest known per-flight distance; flights count both directions).
- **Encoding**: horizontal stage rows: label "AAA ↔ BBB" (mono), bar length ∝ km on 0 to max, km value at the right; picked row `--mark-peak`, rest `--mark-rest`.
- **Interactions**: tap, click or Enter picks the reading (hero and figure follow; hero offers "Only AAA ↔ BBB"); tooltip "route, km, flights"; action Filter Overview adds the route facet.
- **States**: no flights: chapter removed (gate 1). One route (n1): no chart (plot null, caption still shown). Filter: re-ranks within the scope; applied routes get "✓". Thousands: still 5 rows.
- **Surfaces**: Records card chart band (desktop), Records sheet (phone). Table: route, km, flights (sr-only).
- **Design**: `DESIGN.md:51-77` (stage charts), `:562`, `:597` (pick and facet).
- **Redesign**: Phase 5 sentence headline at rest; Phase 7 spread.

#### records-distance-range — Shortest flight and distance range

- **Question**: How short is my shortest flight compared with my longest?
- **Files**: `sections/records/section.tsx` (`cabinet`), `sections/records/records.css` (`.ov3-record-range`).
- **Data**: `records.shortest` (value, route, date, shareOfLongest), `records.longest.value`; whole-journal baseline from `all.records`.
- **Encoding**: an inset with the shortest km and route, then a flat 6px `--mark-rest` bar with "Shortest N km" at its left end and "Longest M km" at its right end, then "Longest is about N× the shortest". The bar encodes nothing (no position, no tick): both ends are fixed whatever the values.
- **Interactions**: "About this flight" disclosure (cities, date, great-circle note, whole-journal range under a filter), Filter Overview, Open flight (hidden on dev and in aggregate).
- **States**: one flight, or shortest equal to longest: "No distance range in this selection." Filter: the shortest within the scope; the baseline sentence gives the whole journal. Thousands: unchanged.
- **Surfaces**: Records Details ("Shortest flight and busiest year") on card and sheet. Dev: default fixture, open Details.
- **Design**: `DESIGN.md:562`, `:609-613` (record evidence), GLOSSARY "Record cabinet".
- **Redesign**: nothing specific; Details open by default in a spread (Phase 7).

#### records-busiest-year-months — Busiest year by month

- **Question**: Which was my busiest year, and how were its flights spread across the months?
- **Files**: `sections/records/section.tsx` (`.ov3-record-months`), `sections/records/records.css`.
- **Data**: `records.busiestYear` (year, flights, countries, activeMonths, peakMonth, months[12]); `all.records.busiestYear` for the baseline sentence.
- **Encoding**: 12 HTML column divs (`role=img` with a spoken month list), height ∝ flights over the year's own maximum (48px), peak month `--mark-peak`, other months `--mark-rest`, zero months a 2px `--zero` stub; the count above each column ("—" for zero); January and December labels; "Peak: month, N flights".
- **Interactions**: "About YEAR" disclosure with the month table (sr-only), the whole-journal busiest year under a filter, and Filter Overview (sets the period to that year). The columns themselves are not interactive.
- **States**: shown only when two or more months of that year have flights. One flight: year and count only. Filter: busiest year within the scope. Thousands: unchanged (12 columns).
- **Surfaces**: Records Details, card and sheet.
- **Design**: `DESIGN.md:51-77` (peak vs rest names "the Records busiest-year months").
- **Redesign**: nothing specific. Phase 8 year arrows make a one-year scope common, where this inset always shows the stepped year.

#### records-equator-track — Longest flight against the equator

- **Question**: How far around the world is my longest flight, and by how much did it beat my previous best?
- **Files**: `sections/records/section.tsx` (`witnesses`), `sections/records/records.css` (`.ov3-record-track`).
- **Data**: `records.longest` (km, equatorShare = km / 40,075, previousBestKm, durationMinutes, speedKmh, clockShiftMinutes, airline, flightNumber, date).
- **Encoding**: an 8px track whose `--mark-peak` fill is the share of the equator; a 2px × 16px `--text` tick at the previous best km; caption "N% of the way round the equator". Above it: in the air, straight-line speed (precise durations only), clock shift.
- **Interactions**: Filter Overview, Open flight (hidden on dev).
- **States**: no distance: the "About the longest flight" disclosure is absent. One flight: no tick. Filter: within the scope, with the whole-journal range sentence. Thousands: unchanged.
- **Surfaces**: Records Details > "About the longest flight", card and sheet.
- **Design**: `DESIGN.md:562`, `:609-613`.
- **Redesign**: Phase 3's "A new longest flight" fact reads `previousBestKm`; this track is the only visual that shows that number today.

