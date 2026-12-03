# Overview chart inventory

For a design and semantic review of every data graphic the Overview shows. Read from the worktree `.claude/worktrees/overview-audit-fixes` on 2026-12-03 (uncommitted audit repairs included; another workflow was editing Overview files at the time, so line-level details can drift). Raw reading notes are in `progress-notes.md` beside this file.

Paths are relative to `apps/next/src/client/overview/` unless they start with `packages/` or another root folder.

## How the page is built (what a reviewer needs first)

- **Page** (`page/overview-page.tsx`): FilterBar; the globe band = NextStrip + HeroPanel (or FirstRun / ZeroResult) + OverviewGlobe + CountryList; then CountryRanks (a closed disclosure); then the chapters. Desktop (>700px, `ui/use-mobile.ts`): a two-lane bento of `SectionFrame > ChapterCard` with `span="full"`. Phone (≤700px): a grid of tiles (`mobile/section-tile.tsx`, `Tile` from each `sections/*/tile.tsx`, packed half/full by `mobile/tiles.ts`) that open a swipeable `SectionSheet` rendering the same `Section` with `span="sheet"`.
- **Chapters** (`sections/registry.ts`, `DEFAULT_ORDER` in `packages/shared/src/overview/sections.ts`): rankings, routes, records, crossings (titled "Continents"), rhythm (hosts the Timeline content), clock, aircraft (hosts Fleet and Makers). A chapter whose gate is below on the unfiltered journal (`SECTION_GATES`, `packages/shared/src/overview/goals.ts`) is removed from the board and the tiles; under a filter it stays and shows an EmptyState with have/need and Clear filters. Gates: routes 5 flights, records 1 flight, continents 3 flights with a placed airport, rhythm 2 months with flights, clock 5 flights with a departure time, aircraft 5 flights with an aircraft. Rankings has no gate.
- **ChapterCard anatomy** (`layout/chapter-card.tsx`): iso figure (always `aria-hidden`) with a figure button that steps the reading; hero value + unit + caption, with an "Only …" filter button when a non-headline reading is picked; chart band (caption, optional SegmentedControl, plot); a screen-reader-only table; a closed Details disclosure (columns, coverage line, extra block, nested "more" disclosures). Picks never filter; "Only …", tooltip actions and Filter buttons do (`DESIGN.md:591`).
- **KuukiChart** (`charts/kuuki-chart.tsx`) wraps every SVG chart: marks are `role=button` with roving tabindex; arrows/Home/End move, Enter picks (stage charts) or filters (others); hover and focus show a popover tooltip; a touch tap pins it with actions (stage charts pick on tap, pin on long press); Shift+F10 or context menu opens actions; an sr-only `TableView`; `LazyChart` sets `inView` by IntersectionObserver (motion only, charts always render); `fit()` makes some charts wider than the card and they scroll horizontally.
- **Stage charts** (`charts/stage-rows.tsx`, `charts/stage-columns.tsx`, `charts/stage-scale.ts`): the shared rows/columns renderer for chapter charts. Rest marks `--mark-rest`, picked reading `--mark-peak`, known zero a 4px (row) or 2px (column) stub reading "—", applied filter adds "✓". Category fills (makers) replace peak with a contour (`DESIGN.md:51-77`).
- **Colour, heat and state rules**: `DESIGN.md:51-77` (accent never a data category; maker categories; Unknown is an outline with «?»; comparison slots `--cmp-1…5` with dash and marker cues; peak vs rest; three heat scales with numeric legends; missing never folded into zero; hover/pin/applied are contours, nothing dims).
- **Figures** (iso drawings): `DESIGN.md:231-292`. Each figure is a physical object standing for one fact, `aria-hidden`, and moves only on a pick or tile pose.
- **Motion**: stage bars morph by transform over `--dur-sheet` when in view (`charts/stage.css:113`), other Arc SVG geometry updates at once, reduced motion snaps; the globe has replay and camera motion (`DESIGN.md:303`, `:542`).

## Dev route: fixtures and how to reach things

`http://localhost:3000/dev/overview` (`app/dev/overview/page.tsx`, 404 in production). Query parameters:

| Parameter | Payload | What it shows |
| --- | --- | --- |
| none | `packages/shared/src/overview/__fixtures__/board.json` | 71 rows: 66 logged, 3 awaiting, 2 upcoming; generatedAt 2026-10-07; years 2014 and 2017–2026 (10 years with flights, 51 months); 12 airlines (TK 24, QR 12, KL 7…); top airports IST 29, TBS 23, DOH 15; types A320 27, B738 16, A359 8, 5 untyped; 6 estimated durations; every row has time zones and distance; 69 have a departure time; **no arrival times; no ground journeys**; passport 14 countries. |
| `?fixture=empty` | `n0.json` | First run: FirstRun card with a static 3-stub spike, blank still globe, no filters, CountryList, CountryRanks or chapters. |
| `?fixture=n1` | `n1.json` | One awaiting 2020 flight with an estimated duration. Only Rankings and Records pass their gates; every other chapter is removed from board and tiles. |
| `?fixture=aggregate` | `n5001.json` | Aggregate mode: 641 grouped rows with total weight 5,001 (272 logged, 195 awaiting, 174 upcoming), 2020–2025, 3 airlines, 5 passport countries, `aggregateResolution` unset, so no daily series (Daily activity says "Monthly data only", the cumulative line is per month with a month range control), no flight ids (no Open flight), `busiestDay` and `latestDeparture` null. |
| `?fixture=zero` | board.json with `period: {years:[2016]}, airlines: ['QR']` | Zero result: ZeroResult card replaces the hero, globe in ghost mode, CountryList says no countries, no chapters. |
| `?locale=ru` / `?locale=en` | | Pins the locale. |
| `?theme=dark` / `?theme=light` | | Sets the theme. |

- **Not reachable on the dev route**: arrivals in the Clock chart (no fixture has arrival times), Ground scope (odometer hero, rail/road layers, ground country counts), the Antarctic Circle and date line, the daily series in aggregate mode, Open flight anywhere and the aircraft review (both disabled for `ownerKey === 'dev'`), and the fixtures `n10`, `n500`, `dateLine`, `polar`, `redEyeDst`, `transit`, `microstate` (they exist in `__fixtures__` but are wired only into tests). A reviewer who needs them must use a signed-in account or a test.
- **Desktop vs phone**: width above 700px shows cards; 700px or less shows tiles, and tapping a tile opens its sheet (pager at the top, swipe between chapters).
- **Details and nested disclosures**: click the Details heading at the foot of a card (each heading names its contents), then the nested summaries inside.
- **Tooltips**: hover a mark, or Tab into the chart and use the arrow keys; a pinned tooltip with actions comes from a touch long-press, right-click or Shift+F10.
- **Period-dependent charts**: the airline Slope appears only under a period filter with a previous period (pick one year, for example 2025, in the period button). Comparison tables in Travel patterns appear under any filter.

## Data available to the Overview

### Per flight row (`OverviewRow`, `packages/shared/src/overview/model.ts`)

| Field | Meaning | Used by charts |
| --- | --- | --- |
| `id` | flight id (in aggregate mode the minimum id of a group; private, nulled in aggregate records) | Open flight, keys |
| `weight` | 1 per flight; the group size in aggregate mode | every count |
| `date` | `YYYY-MM-DD` departure date (aggregate: earliest date of the group) | Rhythm, Timeline, Daily, Years, Routes per year, Shift by year, Continents firsts, bump |
| `state` | `upcoming`, `awaiting`, `logged`; counted = logged or awaiting | Next strip (upcoming), globe dashed upcoming arcs; awaiting count only in the Review link |
| `origin`, `destination` | IATA codes | rankings, routes, globe, records |
| `airline` | IATA airline code or null | ring, bump, slope, airline filter |
| `aircraft` | ICAO type or null | makers, fleet, ridgelines |
| `flightNumber` | flight number | Next strip, longest-flight witness |
| `depMinute`, `arrMinute` | local minutes after midnight at origin and destination | Clock, travel patterns daytime, red-eyes, earliest/latest departure |
| `distanceKm` | great-circle km (aggregate: summed) | hero, records, rhythm metric, cumulative line, haul |
| `durationMinutes`, `durationSource` (`times`, `route_median`, `schedule`, `estimate`) | time in the air and its provenance | hero flight time, ridgelines (precise only), Rhythm hours metric, speed |
| `zonesOverflown` | UTC-offset changes along the arc | **no chart** (summed in Crossings, never shown) |
| `originTz`, `destTz`, `departureUtc` | zones and instant | crossings gate, clock shift, offsets hit |
| `suppressed` | bit flags that hide an endpoint's country/continent | countries, continents |
| `preciseDurationSamples` | aggregate groups' precise durations | ridgelines in aggregate mode |
| `recordExtrema`, `recordFlights` | witnesses carried by aggregate groups | records, clock earliest |
| `clockShiftMinutes`, `crossingTime {forwardMinutes, backMinutes, offsets}` | clock change and offsets hit | Clock shift by year, "time zones at your airports" count |

Refs: `refs.airports[iata] = {lat, lon, country, city, name}`, `refs.aircraft[icao] = {manufacturer, type, family, name}`, `refs.regions[country] = region`. Payload: `passport {countries, regions, countryCodes}`, `homeOverride`, `mode`, `aggregateResolution`, `derivedReady`, `generatedAt`, `etag`.

### Per rail or road journey (`OverviewGroundJourney`)

`id`, `mode` (`rail` or `road`), `status` (`completed` or `planned`), `startDate`, `endDate`, `runs` (polylines of `[lon, lat]`), `countries`, `distanceKm`. Rail legs, stations, operators and border-crossing dates are not in the Overview payload. Ground data reaches only the hero (travel km, ground countries), the globe (rail ties, road dots, city squares, planned at 0.35 opacity) and the CountryList. No chapter or chart uses ground journeys; ground scope removes the chapters ("Below: flights only" line).

### Derived per scope (`computeOverview`, `packages/shared/src/overview/compute.ts`)

`figures`, `coverage`, `home`, `routes`, `records`, `crossings`, `continents`, `fleet`, `makers`, `clock`, `rhythm`, `rankings`, `globe`, `next`, `replay`, computed once for the current filter (`scope`) and once unfiltered (`all`, the ghost/baseline source). Rhythm grids, Daily activity and the cumulative line also call `overviewSeries` (`packages/shared/src/overview/series.ts`) and Aircraft recomputes totals per reading from payload rows.

### Derived data no chart shows yet

| Field | Where computed | Where it surfaces today |
| --- | --- | --- |
| `figures.deltas` (previous-period totals) | figures.ts | nowhere (deltas were removed on 2026-10-12; the redesign keeps them out) |
| `figures.share` (share of flights, km, minutes, countries, airports under a non-period filter) | figures.ts | nowhere |
| `figures.equatorLaps`, `figures.estimatedFlights`, `figures.durationApproximate`, `figures.travelKmApproximate`, `figures.awaiting` (only as the "Review N" link), `figures.regions` | figures.ts | hero shows flight time **without** an approximate mark even when durations are estimated (board has 6 estimates) |
| `coverage.withBothTz`, `coverage.preciseDuration` | figures.ts | nowhere |
| `crossings.zonesOverflown`, `crossings.dateLine`, `crossings.antarcticCircle`, `lastDateLine`, `lastAntarctic`, `eastboundShare`, which UTC offsets were hit (only the count "N of 24") | crossings.ts | dateLine only in a narrator trigger; the rest nowhere |
| `crossings.forwardHours` / `backHours` as totals | crossings.ts | narrator only (the chart shows them per year) |
| `clock.haul` (short/medium/long counts), `clock.averageSpeedKmh`, `clock.arrPeakHour` | clock.ts | narrator only |
| `records.busiestDay`, `records.longestStreakMonths`, `records.southernmost`, `records.biggestClockJump` | records.ts | narrator only |
| `records.longestGroundStopDays` | records.ts | nowhere |
| `records.longestDuration`, `records.shortestDuration` | records.ts | text insets only when no distance is known |
| `fleet.byBodyType` (narrowbody, regional, turboprop…), `fleet.byManufacturer` (raw manufacturer strings), `fleet.types`, `fleet.families`, `fleet.topFamily`, `fleet.untyped` | fleet.ts | narrator only (byBodyType, types, topFamily, untyped); byManufacturer nowhere |
| `makers.flights` (per-flight list by maker) | makers.ts | nowhere |
| `rankings.leaders.*.topShare`, `top5Share` | rankings.ts | nowhere |
| `rankings.patterns` makers pattern | rankings.ts | filtered out of TravelPatterns (Aircraft owns makers) |
| `rankings.routes` full list beyond top 5, `rankings.airports` beyond top 5 | rankings.ts | globe uses all routes/airports; no list |
| `globe.ghostRoutes` | globe.ts | unused (the map draws ghosts from `all.routes`) |
| `routes.homeShare`, `routes.profile` | routes.ts | Details text columns only, no graphic |
| `continents.unplaced` | continents.ts | coverage sentence only |
| `records.busiestYear.countries`, `records.busiestYear.activeMonths` | records.ts | activeMonths in a narrator trigger; countries nowhere |
| Alliance at date (derived from airline and date for the alliance facet) | filter.ts and the data package | filter panel and chips only; no chart groups flights by alliance |
| Ground journey dates, ground distance per journey | model.ts | only summed into the hero |

Derivable from the payload but not computed by any module: weekday of departure, overnight flights (arrival minute below departure minute), return trips and trip grouping, distance or time per airline and per airport, first-visit dates of airports and countries (only continents carry `firstYear`), home-airport departures over time. Not in the payload at all: cabin, seat, aircraft registration, operating vs marketing carrier, rail legs and stations.

## Review groups

| Key | Group | Charts |
| --- | --- | --- |
| `figures-records` | Figures and records: what are my totals and extremes | hero-figure, next-countdown, records-folded-map, records-longest-routes, records-distance-range, records-busiest-year-months, records-equator-track |
| `places-maps` | Places and maps: where have I been | globe-map, globe-replay, country-list, country-ranks, continents-jigsaw, continents-flights-rows, continents-firsts-timeline |
| `rankings-routes` | Rankings and routes: who and what do I fly most | rankings-gate-sign, rankings-airport-figure, airline-dot-ring, airport-rank-bars, rank-by-year-bump, airline-period-slope, routes-pass-stack, routes-top-rows, routes-new-per-year |
| `time-rhythm` | Time and rhythm: when do I fly, how it accumulates | rhythm-stamper, rhythm-seasonality-columns, rhythm-years-columns, rhythm-year-by-month-grid, rhythm-daily-calendar, timeline-tape-measure, timeline-cumulative-line, timeline-range-brush |
| `aircraft` | Aircraft: what do I fly in | aircraft-hangars, aircraft-type-silhouette, aircraft-makers-composition, aircraft-top-types-rows, aircraft-body-split, aircraft-maker-ledger, aircraft-duration-ridgelines |
| `clock-crossings` | Clock and crossings: time of day, distance class, time zones | clock-face, clock-hours-columns, travel-patterns-ratios, crossings-counters, clock-shift-by-year |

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

---

### Group: places-maps (Places and maps)

#### globe-map — The globe

- **Question**: Where have I been, which routes did I fly, and how often?
- **Files**: `globe/globe.tsx`, `globe/maplibre-globe.tsx` (781 lines), `globe/globe-card.tsx`, `globe/route-card.tsx`, `globe/ground-layers.ts`, `globe/camera.ts`, `globe/gestures.ts`, `globe/globe.css`, `lib/map-buckets.ts`, `maps/flightcn` (planes); data `packages/shared/src/overview/globe.ts`.
- **Data**: `scope.globe` (routes {key, a, b, count}, airports {iata, count}, countries {code, visits}, ghostCountries, ground runs, centroid) and `all.globe` (all routes as the ghost layer, upcoming `ghosts`); `refs.airports` coordinates; `routeDistances` (mean recorded km per route, null if any flight lacks one); land polygons fetched from `/maps/countries-110m-2.0.2-r2.geojson`.
- **Encoding**: MapLibre globe projection. Land is a choropleth of country visits in buckets never / 1 / 2–3 / 4–9 / 10+ (`--map-bucket-1…4` = heat ramp; buckets 1–3 get a 1px `--heat-contour`); countries visited only outside the filter are hatched (ghost). Routes in scope: great-circle lines in `--globe-route` (or the maker's colour when exactly one maker is filtered) with width by the same bucket of the route's flight count (1.25px to 2.5px) and a blurred casing; routes outside the scope stay as `--mark-ghost` lines; upcoming flights are dashed ghost lines. Airports: dots plus text labels (sorted by count). Microstates (MC, VA, SM, LI, AD, SG) get bucket-coloured dots so they are visible. Ground: rail lines with ties, road lines with dots, city squares; planned journeys at 0.35 opacity. Legend in a card corner lists the four buckets. The camera fits the scope; first run turns to the visitor's own longitude.
- **Interactions**: drag to rotate (touch: pan-y with a 10px axis decision; wheel zoom only in Fullscreen); click a route opens the RouteCard popover (route, flights, average recorded km, "Only this route" adds the route facet); hover from Next or from the bus highlights an upcoming or focused route; Fullscreen dialog; the globe is one named tab stop (the route card is pointer-only, audit issue 02).
- **States**: no flights: blank still globe (no legend, no Fullscreen). Zero result: ghost mode (all routes as ghosts, hatched countries). One flight: one arc, two dots, one or two countries in bucket 1. Filter: scoped routes keep colour, others become ghosts, countries outside turn hatched. Thousands: every distinct route is a feature (route count, not flight count); buckets cap at 10+, so the choropleth saturates for heavy travellers. No WebGL2: "Globe unavailable" message (DESIGN.md:540 promises routes, airports and countries "as a table"; only the CountryList exists, there is no routes or airports table).
- **Surfaces**: right of the figures from 1024px, below the figures on phones (460px card filling the width); Fullscreen dialog on both. Dev: any fixture; `?fixture=empty` blank, `?fixture=zero` ghost. Ground layers are not reachable on the dev route.
- **Design**: `DESIGN.md:540-544` (globe, corners, still first map, phone), `:554` (gestures), `:51-77` (map buckets in the heat-scale table, contour rule), ADR 0013.
- **Redesign**: Phase 1: first centre is the midpoint of the newest counted flight's route when it is within 14 days and in scope (no camera motion). Phase 3: the news-day route takes the selected-route treatment (thicker line, still mid-arc glyph). Phase 4: one plane flies the newest new route once (1.3 s). Phase 7: the globe height follows the viewport.

#### globe-replay — Replay month by month

- **Question**: In what order did my routes and countries accumulate?
- **Files**: `globe/replay.ts`, `globe/use-replay.ts`, `globe/replay-transport.tsx`, `globe/maplibre-globe.tsx` (`replayVisits`, planes).
- **Data**: `scope.replay` (chronological items {origin, destination, date or month in aggregate, weight}), `replayDurationMs(n)` = 12 s to 120 s on a log2 scale of the flight count.
- **Encoding**: animation on the globe: planes fly each route in order (4 s each, `PLANE_MS`), routes and country fills appear as their first flight launches; the transport shows Play/Pause, the current month label and a month slider with year ticks.
- **Interactions**: Play/Pause; drag or arrow the month slider (a still frame per month); reduced motion: no playback, the scrubber alone steps months (audit A8).
- **States**: no flights or Ground scope: no transport. One flight: one month, 12 s minimum. Filter: replays the scope; the transport remounts on a filter change. Thousands: up to 120 s; aggregate items are months.
- **Surfaces**: bottom-left corner of the globe card and of Fullscreen. Dev: press Replay on the default fixture.
- **Design**: `DESIGN.md:542` ("Every visit opens on a still map … the transport is one labelled Play button"), `:303` (replay shares one clock), `:299` (play/pause icon morph).
- **Redesign**: Phase 9: country fills follow the replay clock and the month scrubber shows without Play under reduced motion; nothing outside the globe follows the clock (replay driving figures and counters is cut, section 6.2).

#### country-list — Visits per country

- **Question**: Which countries have I visited, and how often?
- **Files**: `globe/country-list.tsx`, `lib/map-buckets.ts`.
- **Data**: `scope.globe.countries` (code, visits = one per flight or trip in each country), sorted by visits.
- **Encoding**: a ranked HTML list: bucket swatch (same tokens as the globe), localized country name, count; edge fades on scroll. Not a chart (no bars); the swatch is the only graphic.
- **Interactions**: a row toggles the country filter (`aria-pressed`, a check icon).
- **States**: no flights: absent (first run). Zero result: "no countries" note. Filter: follows the scope. Thousands: every country listed; the swatch saturates at 10+.
- **Surfaces**: only from a 2176px viewport, as a third card in the globe band (`.globe-country-card` is `display: none` below that, `globe/globe.css:382`, shown by `page/page.css:162-172`); there it replaces the CountryRanks disclosure. Always mounted (except first run), so it is in the DOM and accessibility tree at every width but invisible below 2176px. Dev: default fixture in a browser window at least 2176px wide.
- **Design**: `DESIGN.md:552`, `:51-77` (map visit buckets).
- **Redesign**: Phase 7 puts the "countries disclosure under the shelf".

#### country-ranks — Regions and countries by visits

- **Question**: Which regions of the world have I visited most, and which countries inside each?
- **Files**: `globe/country-ranks.tsx`, `globe/country-evidence.ts`.
- **Data**: `countryEvidence(payload, filter)`: regions with summed country visits (completed flights, transit excluded), each with its countries; Unknown region kept.
- **Encoding**: a two-level ranked list inside a closed disclosure "Countries from completed flights": region rows with counts and a chevron; one level down, country rows with counts. No bars (the treemap was removed by audit D1).
- **Interactions**: a region row drills in; breadcrumb "All regions"; "Add filter" / "Remove filter" for the region; a country row toggles the country filter.
- **States**: no countries: "No countries from completed flights." Ground scope: absent. Filter: follows the filter. Thousands: long lists scroll (`data-long` over 12).
- **Surfaces**: under the globe band, closed by default, at every width below 2176px (hidden there in favour of the CountryList card). Dev: default fixture, open the disclosure.
- **Design**: `DESIGN.md:615` ("an HTML list … not a chart"), audit D1, N1.
- **Redesign**: Phase 7 moves it under the shelf; reading order ends filters, journal page, globe, chapters, countries disclosure, ending.

#### continents-jigsaw — Jigsaw tray of continents

- **Question**: Which continents have I reached?
- **Files**: `sections/crossings/figure.tsx`, `sections/crossings/tile.tsx`, `iso/puzzle.ts`, `iso/continents.generated.ts`, `iso/puzzle.css`.
- **Data**: `continents.rows` (seven continents, flights, firstYear), `continents.flown`.
- **Encoding**: a tray of seven pieces from real 110m coastlines; a flown continent is a raised piece over its socket, an unflown one an empty socket; the picked continent's piece is accent-lit (or its socket outline when not flown); label "N OF 7 PIECES". Lift animation on a pick.
- **Interactions**: the figure button cycles all seven continents (including unflown ones); a row pick lights a piece.
- **States**: gate below 3 placed flights: chapter removed or EmptyState. One flight: chapter removed. Filter: flown set follows the scope. Thousands: unchanged.
- **Surfaces**: Continents card and sheet figure; Continents tile (no lit piece, value "N of 7 continents" and the most-flown continent). Dev: default fixture.
- **Design**: `DESIGN.md:245`, `:284`, `:563`, `:603`.
- **Redesign**: Phase 3 "New continent" mark; Phase 5 sentence ("5 of 7 continents. Left: Antarctica, Oceania."); Phase 7 spread.

#### continents-flights-rows — Flights to or from each continent

- **Question**: How many of my flights touched each continent?
- **Files**: `sections/crossings/section.tsx`, `sections/crossings/continents.ts`, `charts/stage-rows.tsx`; data `packages/shared/src/overview/continents.ts`.
- **Data**: `continents.rows` counted per airport endpoint (a flight between two continents counts for both; Russia, Kazakhstan, Turkey and Egypt split by longitude/latitude), `continents.unplaced`.
- **Encoding**: stage rows (Flights view, default): continents with flights plus the picked one, sorted by flights, bar ∝ flights; a line "No flights: N" summarises the hidden zero rows. Coverage sentence explains double counting and unplaced flights.
- **Interactions**: pick a continent (hero shows its flights and first year); no "Only …" (there is no continent facet).
- **States**: one continent: one row. Filter: re-counts within scope ("No flights in this selection: N"). Thousands: always at most seven rows; the sum of rows exceeds the flight count by design.
- **Surfaces**: Continents card and sheet chart band (SegmentedControl Flights / Firsts). Table: continent, flights, first year (all seven rows).
- **Design**: `DESIGN.md:563`, `:603`.
- **Redesign**: Phase 5 sentence headline; Phase 7 spread.

#### continents-firsts-timeline — Year each continent was first reached

- **Question**: When did I first reach each continent, and for how long has it been on my map?
- **Files**: same as above (`timeline` branch of `sections/crossings/section.tsx`), `charts/stage-scale.ts` (`stageSpan`, `stageTicks`).
- **Data**: `continents.rows[].firstYear`; the current year from the browser clock (`new Date().getFullYear()`), not from `payload.generatedAt`.
- **Encoding**: floating stage rows (Firsts view): each bar starts at the continent's first year and runs to the current year on a shared year axis (ticks: first year and current year); value label = first year; rows sorted by first year. `ariaDescription` explains the bar span (audit D5).
- **Interactions**: as Flights view.
- **States**: undated first flights: zero-length stub "—". One year: a single tick. Filter: first year within the scope. Thousands: unchanged.
- **Surfaces**: Continents card and sheet, Firsts toggle. Dev: default fixture, toggle Firsts.
- **Design**: `DESIGN.md:563`, audit D5.
- **Redesign**: Phase 5 sentence ("Your first continent was Europe, in 2019."). Note for reviewers: the redesign defines "today" as the day of `payload.generatedAt`; this chart uses the device clock.

---

### Group: rankings-routes (Rankings and routes)

#### rankings-gate-sign — Gate sign with the leading airline

- **Question**: Which airline do I fly most (or the picked one), at what rank and how often?
- **Files**: `sections/rankings/figure.tsx` (`GateSignFigure`), `sections/rankings/tile.tsx`, `iso/gate-sign.ts`, `iso/gate-sign.css`.
- **Data**: the reading airline from `rankings.airlines` top 5; note "#rank ×count".
- **Encoding**: an airport gate with a lit sign printing the airline code as large as fits; an unlit strip under it prints "#1 ×24". Relights on a pick.
- **Interactions**: the figure button steps through the top five; picks in the ring or legend change it.
- **States**: no airline recorded: blank sign. One flight: "#1 ×1". Filter: leader within the scope; zero-result filter: chapter EmptyState "Nothing left to rank". Thousands: unchanged.
- **Surfaces**: Rankings card and sheet figure in the Airlines view; the Rankings tile always shows the top airline (even if the card was left on Airports). Dev: default fixture (TK ×24).
- **Design**: `DESIGN.md:246`, `:285`, `:560`.
- **Redesign**: Phase 5 sentence ("United carried you on 6 flights, more than any other airline." with tie, one-airline and unknown-bucket variants). Phase 7 spread; the tile becomes the desktop entry.

#### rankings-airport-figure — Baggage carousel or airport model

- **Question**: Which airport do I pass through most (or the picked one)?
- **Files**: `sections/rankings/figure.tsx` (`AirportFigure`), `iso/carousel.ts`, `client/airport-models/preview.tsx`, `client/airport-models/overview-entry.tsx`, `lib/airport-models/catalog.generated.ts`.
- **Data**: reading airport from `rankings.airports` top 5 (visits = departures + arrivals).
- **Encoding**: a baggage carousel with identical bags and the IATA code on the tag; when the chapter is active and the airport has a model in `airportCatalog` (TBS and BER today), a 3D airport preview replaces it, with an entry action to the airport page.
- **Interactions**: figure button steps the top five; airport-return restoration reopens the Airports view with the same airport (`airportReturn`).
- **States**: as gate sign. Thousands: unchanged.
- **Surfaces**: Rankings card and sheet in the Airports view only (no tile). Dev: default fixture, Airports toggle, pick TBS for the 3D model.
- **Design**: `DESIGN.md:274`, `:287`, `:560`, `:757` (airport models).
- **Redesign**: Phase 7 must restore the spread on airport return.

#### airline-dot-ring — Airline shares ring

- **Question**: How are my flights split between airlines?
- **Files**: `sections/rankings/airline-ring.tsx`, `sections/rankings/airline-ring.css`, `charts/arc-dot-ring.tsx`, `charts/arc-dot-ring.css`, `charts/apportion.ts`, `charts/comparison-slots.ts`, `lib/airline.ts` (`airlineColor`).
- **Data**: `rankings.airlines` (top 5 + the rest summed + `unknownAirlines`); total = every scoped flight.
- **Encoding**: a donut of dots: segments in order top 1…5, "N more airlines", Unknown; segment angle ∝ share (gaps between segments); dots apportioned by largest remainder with at least one dot per present segment; `planDotRing` raises k (1 dot = k flights) until dots fit five rings (four on the sheet) at a 9px minimum pitch. Marked airlines are filled in their brand colour with the slot's marker shape (circle, square, diamond, triangle, ring); "more" is `--brand-neutral` circles; Unknown is outlined circles. Centre: the picked airline's percent and name. On desktop, codes are printed around the ring where the wedge is wide enough (audit D7). A legend list beside it (aria-hidden) gives swatch, code and name, count and percent. Caption "Airline shares · 1 dot = N flights" when k > 1.
- **Interactions**: keyboard stops only on the top five; tap/click/Enter picks the airline (hero, gate sign, centre); legend rows pick too and cross-highlight; action "Only XX" filters the airline. "More" and Unknown segments are not pickable.
- **States**: no flights: EmptyState. One airline: a whole ring (no gaps), "the only airline". Filter: shares within the scope; applied airlines "✓". Thousands: k grows so the dot count stays bounded (n5001 shows "1 dot = N flights"); one dot then stands for many flights and a small airline still keeps one dot.
- **Surfaces**: Rankings chart band, Airlines view (default), card (240px ring + 20px pad) and sheet (168px). Table: name, flights, share including the rest and Unknown rows. Dev: default fixture.
- **Design**: `DESIGN.md:615` ("Rankings adds an airline dot ring (top five, the rest and unknown, over every flight)"), `:51-77` (slot protocol: airlines keep brand colour, take only dash and marker cues), `:560`, `:595`.
- **Redesign**: Phase 5 sentence headline; Phase 7 spread (the desktop face shows no chart after Phase 7).

#### airport-rank-bars — Top airports bars

- **Question**: Which airports do I visit most?
- **Files**: `sections/rankings/ranking-bars.tsx`, `sections/rankings/ranking-bars.css`, `charts/stage-rows.tsx` (phone).
- **Data**: `rankings.airports` top 5 (visits: each flight counts once at each end).
- **Encoding**: desktop: 72px rows with a rank number (ties share the rank of the first equal row), the airport name (two lines allowed), the count at the right and a 16px bar ∝ visits below (`--mark-rest`, picked `--mark-peak`). Phone: the shared stage rows. Above the chart on desktop only, a sentence "IST leads TBS by N visits" or "are tied".
- **Interactions**: pick (hero, carousel); action Add filter (airport facet); tooltip with the full name when it is cut.
- **States**: one flight: two airports at 1 visit each. Filter: within the scope. Thousands: still 5 rows.
- **Surfaces**: Rankings chart band, Airports view (card and sheet). Table: name, airport visits.
- **Design**: `DESIGN.md:560`, audit D10 ("merge 2 (Airports as stage rows) not done": the desktop bars are a second bar style next to the stage rows).
- **Redesign**: Phase 5 sentence ("Istanbul (IST) is your most visited airport: 9 visits.").

#### rank-by-year-bump — Rank by year

- **Question**: How has the ranking of my top airlines (or airports) changed over the last years?
- **Files**: `sections/rankings/section.tsx` (`bump`), `charts/comparison-slots.ts`, `d3-shape` (`line`, `curveBumpX`).
- **Data**: `rankings.rankByYear[category]`: the last six dated years; the five entities that lead over those years; their rank among those five in each year (dense ties, absent in a year with no flights). Whole-journal baseline from `all.rankings.rankByYear`.
- **Encoding**: bump chart: x = year, y = rank 1–5 (rank numbers at the left), smooth bump curves per entity. Airlines: brand colour plus the slot's dash and marker; airports: the slot's colour, dash and marker. Under a filter, a dotted `--mark-ghost` "Whole journal" line per entity. Legend buttons toggle series (`aria-pressed`, "Show all"); hovering a legend item highlights its series.
- **Interactions**: marks filter on Enter/click (not a stage chart): Add filter on the entity; tooltip "name · year · #rank · N flights".
- **States**: one year: all points stacked on one x position (centre). One flight: one dot. Filter: ranks within the scope plus ghost lines. Thousands: still six years × five entities at most. A rank is among the five shown only, not the airline's real rank that year.
- **Surfaces**: Rankings Details ("By distance, time of day and year") > "Rank by year", card and sheet, for whichever of Airlines / Airports is active. Table: name, year, rank, flights.
- **Design**: `DESIGN.md:51-77` (slot protocol, dashed baseline), `:615`.
- **Redesign**: Phase 7: Details open by default in a spread. Phase 8 year arrows: under a one-year scope this chart collapses to one column of dots.

#### airline-period-slope — Airlines, previous vs selected period

- **Question**: How did my airline mix change between the previous period and this one?
- **Files**: `charts/arc-slope.tsx`, `sections/rankings/comparison.ts`, `sections/rankings/section.tsx` (`comparisonBlock`).
- **Data**: `airlineComparison(payload, filter)`: airline counts in `previousPeriod(filter)` and in the filter (same facets); the top five by the larger of the two.
- **Encoding**: slope chart: two columns ("Previous period", "Selected period"), y linear from 0 to the max, one line per airline in brand colour with slot dash and markers; labels de-overlapped by `spread()` with leader ticks; footnote "0–max".
- **Interactions**: Add filter on an airline.
- **States**: only exists under a period filter whose previous period is defined (contiguous years, a month range or a day range) and when `derivedReady`; absent in aggregate month mode with day-precise ranges. No airlines in either period: a sentence. One flight: one line from 0. Thousands: five lines.
- **Surfaces**: Rankings Details > "Airlines · previous and selected period · top 5" (card and sheet). Dev: default fixture, pick a year such as 2025 in the period button, then open Details.
- **Design**: `DESIGN.md:615` ("a distinct previous-period Slope").
- **Redesign**: Section 6.2 cuts year-over-year comparisons from the page ("Deltas were removed on 2026-10-12"); this slope is the one previous-period comparison left. Phase 8 year arrows would make it appear on every stepped year.

#### routes-pass-stack — Boarding-pass stack

- **Question**: How much of my flying repeats the same routes, and which route leads?
- **Files**: `sections/routes/figure.tsx`, `sections/routes/tile.tsx`, `iso/passes.ts`, `iso/passes.css`.
- **Data**: `routes.repeatShare` (share of flights on routes flown at least twice), the reading route and whether it repeats.
- **Encoding**: a stack of 8 boarding passes; round(repeatShare × 8) passes (at least 1 when above 0, at most 7 unless 100%) carry an accent stub, so the stack is a unit chart of repeat share; the top pass prints the route and carries a stub only if that route repeats. A pick deals a new top pass.
- **Interactions**: the figure button steps the top five routes.
- **States**: gate 5 flights: chapter removed or EmptyState. No repeats: no stubs. Filter: share within the scope. Thousands: still 8 passes (one pass ≈ 12.5%).
- **Surfaces**: Routes card and sheet figure; Routes tile (distinct routes, repeat share, top route ×N). Dev: default fixture.
- **Design**: `DESIGN.md:242`, `:561`.
- **Redesign**: Phase 3 "New route" mark on Routes; Phase 5 sentence ("You keep going back to Moscow → Istanbul: 4 of 28 flights.").

#### routes-top-rows — Most-flown routes

- **Question**: Which routes do I fly most?
- **Files**: `sections/routes/section.tsx`, `charts/stage-rows.tsx`.
- **Data**: `rankings.routes` top 5 (undirected keys), `routes.flights`.
- **Encoding**: stage rows "AAA ↔ BBB" (mono), bar ∝ flights, count at the right.
- **Interactions**: pick (hero: flights, share, rank; "Only AAA ↔ BBB"); action Add filter (route facet).
- **States**: one flight: chapter removed. Filter: within the scope. Thousands: still 5 rows.
- **Surfaces**: Routes card and sheet chart band. Table: route, flights.
- **Design**: `DESIGN.md:561`, `:596`, `:615` (route notation ↔).
- **Redesign**: Phase 5 sentence; Phase 7 spread.

#### routes-new-per-year — Flights and new routes per year

- **Question**: Each year, how much did I fly and how many routes were new to me?
- **Files**: `sections/routes/section.tsx` (`YearChart`, `YearBars`), `sections/crossings/bars.tsx` (`barsWidth`, `BAR_MARGIN`).
- **Data**: `routes.byYear` over every counted year from the first to the last: flights in scope and new routes (routes whose first-ever flight in the whole journal falls in that year and in scope).
- **Encoding**: grouped columns per year: flights (`--mark-1`) and new routes (`--mark-2`) on one shared count scale, values printed above each column, year labels below, a legend above. Each year band is 36–72px, so many years scroll horizontally.
- **Interactions**: click or Enter on a year sets the period to that year; years without flights are not marks.
- **States**: one year: one group. Filter: zero years remain as empty bands with year labels. Thousands: one band per year; the count scale is shared, so new routes become short next to flights.
- **Surfaces**: Routes Details ("Profile, home share, new routes") > "Flights and new routes per year", card and sheet. Details also shows Profile (Commuter / Explorer / Mixed) and Home share as text columns. Table: year, flights, new routes.
- **Design**: `DESIGN.md:51-77` (comparison slots: "Routes: flights and new routes"), `:561`.
- **Redesign**: Phase 8 year arrows: under a one-year scope only one band is filled.

---

### Group: time-rhythm (Time and rhythm)

The Rhythm chapter has one SegmentedControl with three views: **History** (desktop card only, and only when the scope spans more than one year; the default there), **Seasonality** (default on phones and single-year scopes) and **Years**. Its Details ("Peaks, gaps and daily activity") hold the busiest month and longest gap as text columns, then nested disclosures: "Distance over time" (the Timeline content; absent in the Seasonality view), "Year by month" (only when there is no History tab, that is on phones or single-year scopes) and "Daily activity".

#### rhythm-stamper — Date stamper

- **Question**: Which month (or year) is busiest, and what does the picked month or year hold?
- **Files**: `sections/rhythm/figure.tsx`, `sections/rhythm/use-stamp.ts`, `sections/rhythm/marks.ts`, `sections/rhythm/tile.tsx`, `iso/stamper.ts`, `iso/stamper.css`.
- **Data**: the marks of the current view (12 month totals, one per dated month in History, or one per year) and the reading.
- **Encoding**: a passport-control date stamper: the rubber band shows the picked label among its neighbours (all twelve months wrap in Seasonality), the last impression prints the label and "N FLIGHTS". Text on an object, no quantitative encoding. A pick rolls the band and stamps (not under reduced motion).
- **Interactions**: the figure button steps the next month or year with flights.
- **States**: gate 2 months: chapter removed or EmptyState. Filter: marks follow the scope. Thousands: unchanged.
- **Surfaces**: Rhythm card and sheet figure; Rhythm tile (busiest month across all years, its flights and the longest gap). Dev: default fixture.
- **Design**: `DESIGN.md:244`, `:282`, `:564`.
- **Redesign**: Section 6.2 cuts the stamper "coming down on arrival or in Replay". Phase 5 sentence ("July is your busiest month: 6 flights across all years.").

#### rhythm-seasonality-columns — Flights by month, all years

- **Question**: Which months of the year do I fly most?
- **Files**: `sections/rhythm/section.tsx`, `sections/rhythm/marks.ts` (`monthTotals`), `charts/stage-columns.tsx`.
- **Data**: `rhythm.cells` summed per calendar month across all years; `rhythm.busiestMonthOfYear`.
- **Encoding**: 12 stage columns, height ∝ flights on 0 to max, narrow month ticks (J F M…), the tallest column labelled, the picked column `--mark-peak` with its value; zero months a 2px stub.
- **Interactions**: pick a month (hero "July · N flights", rank and share); action Add filter adds the month facet (1–12, across years).
- **States**: one flight: chapter removed. Filter: months within the scope (a month facet leaves one non-zero column). Thousands: 12 columns.
- **Surfaces**: Rhythm card and sheet, Seasonality view. Table: month, flights.
- **Design**: `DESIGN.md:564` (it still calls this view "Calendar", with a "Calendar / Over time" control; the code has History / Seasonality / Years), `:599`, `:51-77`.
- **Redesign**: Phase 5 sentence with the tie and one-year variants.

#### rhythm-years-columns — Flights by year

- **Question**: How many flights did I take each year?
- **Files**: `sections/rhythm/section.tsx`, `charts/stage-columns.tsx`.
- **Data**: `scope.figures.byYear` (every year from the first to the last counted year, zeros included).
- **Encoding**: one stage column per year (pitch shrinks above 12 years, at least 6px), ticks every few years counted back from the latest, tallest labelled, picked `--mark-peak`, zero years 2px stubs.
- **Interactions**: pick a year; action sets the period to that year.
- **States**: one year: one column. Filter: all years remain; under a year filter one column is non-zero. Thousands of flights: one column per year, so the chart depends on the span of years, not the count.
- **Surfaces**: Rhythm card and sheet, Years view. Table: year, flights.
- **Design**: `DESIGN.md:564` ("Over time: one column per year, starting at the busiest year").
- **Redesign**: Phase 5 sentence ("2023 is your busiest year: 11 flights."). Phase 8 year arrows overlap this question.

#### rhythm-year-by-month-grid — Year by month heatmap

- **Question**: In which months of which years did I fly, and how much?
- **Files**: `sections/rhythm/grids.tsx` (`YearByMonth`), `sections/rhythm/helpers.ts`, `sections/rhythm/heat-key.tsx`, `sections/rhythm/rhythm.css`.
- **Data**: `rhythm.cells` (year × month: flights, distanceKm, durationMinutes); whole-journal `all.rhythm` for the scale maximum, the year list in Details and ghost outlines; payload rows to decide which months have a measured distance or duration.
- **Encoding**: a grid of rows = years (newest first, latest six with "Show all years") and 12 month columns. Fill = heat bucket 1–4 = quarters of the whole-journal busiest month for the chosen metric; a known zero is the quiet `--heat-0` fill with no numeral; missing (future months, or months with flights but no value for the metric) is a dashed transparent cell. Cell numerals when they fit. Ghost outlines of the whole journal under a filter. A Scale select (flights per month, distance per month in km, hours per month) sits in the legend with the numeric bucket key.
- **Interactions**: in History it picks a dated month (hero follows, "Only Month YEAR" sets an exact month period); inside Details a click filters the period to that month.
- **States**: two months minimum (gate). One year: one row. Filter: scale stays whole-journal ("Scale · whole journal"), so a narrow filter shows pale cells. Thousands: rows are years, so size depends on the span; the scale max is one month's total.
- **Surfaces**: History view of the Rhythm card (desktop, more than one year), and Details > "Year by month" on phones and in single-year scopes. Table: month, value or "No data". Dev: default fixture at >700px (History is the default view).
- **Design**: `DESIGN.md:51-77` (heat scales table: monthly grid row; missing vs zero), audit D2 and D4.
- **Redesign**: Phase 7 spread (History needs the desktop card's width; the spread keeps `span="full"`).

#### rhythm-daily-calendar — Daily activity

- **Question**: On which days of a given year did I fly?
- **Files**: `sections/rhythm/grids.tsx` (`DailyActivity`), `charts/arc-activity-heatmap.tsx`, `sections/rhythm/heat-key.tsx`; data `packages/shared/src/overview/series.ts` (`daily`).
- **Data**: completed (logged) flights per day for the selected calendar year under the current filter; the journal's dated span (first dated non-upcoming flight to today) to mark missing days.
- **Encoding**: a calendar heatmap: columns = weeks (Monday-first in Russian, Sunday-first in English), rows = weekdays, month labels on top; fill = absolute level 0, 1, 2, 3, 4+ flights; days outside the journal's span are dashed "No data" cells. Cell pitch 10–21px; wider than the card it scrolls horizontally and starts scrolled to the end.
- **Interactions**: a year select (journal years); click or Enter on a day sets an exact one-day period; tooltip "date · N · completed flights".
- **States**: no daily series (aggregate without day resolution, as on `?fixture=aggregate`): "Monthly data only." Filter: days within the filter; the year list stays the whole journal's. One flight: one lit day. Thousands: always about 365 marks; level 4+ saturates on busy days.
- **Surfaces**: Rhythm Details > "Daily activity", card and sheet. Table: date, completed flights.
- **Design**: `DESIGN.md:51-77` (Daily Activity row of the heat-scale table; missing rule).
- **Redesign**: none specific (Details open by default in a spread).

#### timeline-tape-measure — Tape measure of total distance

- **Question**: How far have I flown in total, and what is the next landmark?
- **Files**: `sections/timeline/section.tsx`, `iso/tape.ts`, `iso/tape.css`, `sections/timeline/landmarks.ts`.
- **Data**: `scope.figures.distanceKm`; landmarks (equator laps, the Moon, the Moon and back).
- **Encoding**: a tape measure whose blade is paid out on a log scale from 1,000 km (short) to 1,000,000 km (full); the head prints the distance, the tag only the unit. Beside it: "Distance so far · next landmark: 2 laps of the equator, 80,150 km".
- **Interactions**: none.
- **States**: under 1,000 km the blade is at its minimum. Filter: scoped distance. Thousands: the log scale keeps the blade within the tape until 1,000,000 km.
- **Surfaces**: top of the "Distance over time" disclosure inside Rhythm Details (History and Years views only). Dev: default fixture, Rhythm Details > Distance over time.
- **Design**: `DESIGN.md:239`.
- **Redesign**: none specific.

#### timeline-cumulative-line — Cumulative distance or flights

- **Question**: How has my distance (or flight count) accumulated over time, and when did I pass each lap of the equator?
- **Files**: `sections/timeline/section.tsx`, `sections/timeline/landmarks.ts`, `charts/arc-line.tsx`; data `packages/shared/src/overview/series.ts` (`cumulative`), `packages/shared/src/overview/rhythm.ts` (`odometer` fallback).
- **Data**: `overviewSeries(payload, filter).cumulative` (one point per flight in flights mode, one per day in day-resolution aggregate) and the unfiltered series as the ghost; in month-resolution aggregate, `rhythm.odometer` (one point per month, km only).
- **Encoding**: a step-after area line (`--kc-chart-1`, 12% area) over time, x from the first to the last journal month, y from 0 to the max (or the next landmark when within reach); a `--mark-ghost` whole-journal line; a dot per point; short ticks with "N×" labels where the line passes each equator lap; a dashed reference line for a landmark within reach ("2× · 87%", "Moon · 12%"); y labels at 0, half and max; first and last month labels. A Distance / Flights toggle when the daily series exists.
- **Interactions**: click or Enter on a point sets a one-day period (or one month); actions Add filter and Open flight (hidden on dev and in aggregate). Every point is a 44px hit target and a keyboard stop.
- **States**: rhythm gate (2 months) below: absent. One flight: chapter removed. Filter: the scoped line rises under the ghost. Thousands: in flights mode every flight is a mark (a dot plus a hit circle, a tab stop and an arrow-key step), so 5,000 flights are 5,000 SVG groups in a closed disclosure (closed disclosures still mount their content today, `optimize.md` O1 cause 3); the board fixture already reaches 9,700 DOM elements.
- **Surfaces**: Rhythm Details > "Distance over time" (History and Years views), card and sheet. Table: date, value. Dev: default fixture; `?fixture=aggregate` shows the monthly fallback.
- **Design**: `DESIGN.md:615` (chart contract), `:617`, GLOSSARY "Ghost layer".
- **Redesign**: none specific; the redesign's "Today" rule (`generatedAt`) already matches this chart's bounds.

#### timeline-range-brush — Date range brush

- **Question**: Which span of dates do I want the Overview to show?
- **Files**: `charts/arc-brush.tsx`, `sections/timeline/section.tsx` (`ExactRange`), `ui/month-range.tsx` (monthly fallback).
- **Data**: whole-journal cumulative points (sparkline), journal bounds, the current period.
- **Encoding**: a sparkline of the whole-journal cumulative line (`--mark-ghost`) with the selected span shaded in the accent at 12%, and two native range inputs as handles; the date span is printed below with "Clear range". A control more than a chart.
- **Interactions**: drag or arrow the handles; release commits an exact day range; both handles at the bounds clear the period.
- **States**: monthly aggregate: replaced by a month range picker and "Monthly data only." Filter: shows the active period. Thousands: unchanged.
- **Surfaces**: under the cumulative line in "Distance over time". Dev: default fixture.
- **Design**: `DESIGN.md:619` (range contract).
- **Redesign**: Phase 8 adds year arrows beside the period button; this brush stays a second way to set a period.

---

### Group: aircraft (Aircraft)

The Aircraft chapter has a Makers / Fleet SegmentedControl (default Makers). Details ("Distance, time and all types") show flights, distance and time in the air for the reading as text columns, a coverage line, and two nested disclosures: "Manufacturers and types" (maker ledger, aircraft review, body split) and "Flight length by type" (ridgelines). The gate is 5 flights with an aircraft; `?fixture=n1` removes the chapter.

#### aircraft-hangars — Hangars sized by maker share

- **Question**: Which manufacturers built the aircraft I fly, in what proportion?
- **Files**: `sections/aircraft/figure.tsx` (`HangarsFigure`), `sections/aircraft/model.ts` (`planSheds`, `makerRows`), `sections/aircraft/tile.tsx`, `iso/hangars.ts`, `iso/hangars.css`.
- **Data**: `makers.rows` (flights per maker slot, Unknown included in the denominator); falls back to the whole journal's makers when the scope has none.
- **Encoding**: one to three arched hangars on an apron, largest first; each hangar's floor area ∝ its share of flights (`shedSize`); the top two named makers get their own hangar and the rest merge into "Other" when there are more than three; share labels on the hangars ("<1%" floor); the picked maker's doors, name and stand are lit. A placeholder 59/31/10 set is drawn with "—" labels when no maker is known. Unknown has no hangar.
- **Interactions**: the figure button steps makers; picks in the waffle or rows light a hangar.
- **States**: blank placeholder when no known maker. Filter: shares within the scope. Thousands: unchanged.
- **Surfaces**: Aircraft card and sheet (Makers view); Aircraft tile (always full width: top maker share and name, the next two makers, a base note when some makers are unknown). Dev: default fixture.
- **Design**: `DESIGN.md:243`, `:283`, `:566`, audit D11.
- **Redesign**: Phase 5 sentence ("Airbus built the aircraft on 62% of your flights."). Phase 7 spread.

#### aircraft-type-silhouette — Aircraft type drawing

- **Question**: What does my most-flown (or picked) aircraft type look like?
- **Files**: `sections/aircraft/figure.tsx` (`FleetFigure`), `iso/fleet.ts`, `iso/fleet-geometry.generated.ts`, `iso/fleet.css`.
- **Data**: reading ICAO type from `fleet.topTypes`, its body type from `refs.aircraft`.
- **Encoding**: an isometric line drawing of the measured airframe (to scale within the figure box); a labelled body-class silhouette when the type has no measured geometry (the hero caption says so).
- **Interactions**: figure button steps the top five types.
- **States**: as the chapter. Thousands: unchanged.
- **Surfaces**: Aircraft card and sheet, Fleet view only. Dev: default fixture, Fleet toggle.
- **Design**: `DESIGN.md:287`, `:566`.
- **Redesign**: Phase 5 sentence ("The A320 is your most flown type: 9 flights.").

#### aircraft-makers-composition — All flights by maker (waffle on desktop, rows on phones)

- **Question**: What share of all my flights did each manufacturer build, including unknown aircraft?
- **Files**: `sections/aircraft/section.tsx`, `charts/arc-waffle.tsx`, `charts/arc-waffle.css`, `charts/apportion.ts`, `charts/stage-rows.tsx`, `ui/category-mark.tsx` (`MakerSwatch`).
- **Data**: `makers.rows` via `makerRows`: known makers sorted by flights, Unknown last; share of every scoped flight.
- **Encoding**: desktop card: a 10 × 10 waffle where 1 cell ≈ 1% (largest-remainder apportion of 100 cells, no minimum, so a maker under about 0.5% gets no cell but keeps its legend row); maker category fills (`--cat-maker-*`), Unknown as outlined cells with «?»; the legend rows beside it (swatch, name, "N · S%") are the marks; note "1 cell ≈ 1% of flights · exact counts in legend". Phone sheet: stage rows with maker swatches and maker-coloured bars, value "N · S%", Unknown outlined; the 176px viewport scrolls only when rows cannot fit at 24px.
- **Interactions**: pick a maker (hero, hangar); action Add filter (maker facet); "Only Airbus".
- **States**: all unknown: "Unknown manufacturers" EmptyState. One maker: a full waffle. Filter: shares of the scope; applied "✓". Thousands: always 100 cells; with 27 flights a cell is about a quarter of a flight (audit D6 kept the waffle and named the unit).
- **Surfaces**: Aircraft chart band, Makers view: waffle in the desktop card, rows in the phone sheet. Table: maker, flights, share. Dev: default fixture at both widths.
- **Design**: `DESIGN.md:51-77` (maker categories, Unknown outline, waffle states), `:566`, `:579`, `:601`, audit D6.
- **Redesign**: Phase 7 spread keeps `span="full"`, so the waffle stays in the spread.

#### aircraft-top-types-rows — Most-flown types

- **Question**: Which aircraft types do I fly most?
- **Files**: `sections/aircraft/section.tsx`, `charts/stage-rows.tsx`.
- **Data**: `fleet.topTypes` top 5 ICAO codes by flights; share of flights with an aircraft.
- **Encoding**: stage rows with mono ICAO codes, bars filled in the type's maker colour, flight counts at the right; picked row shown with a contour (category fill keeps its colour).
- **Interactions**: pick a type (hero "N × A320", type name, maker, share, rank); action Add filter (aircraft facet).
- **States**: fewer than 5 typed flights: EmptyState. Filter: within scope. Thousands: 5 rows. Coverage line "Based on N of M flights with an aircraft".
- **Surfaces**: Aircraft card and sheet, Fleet view. Table: type with name, flights, share.
- **Design**: `DESIGN.md:51-77` ("the Fleet view takes the type's maker"), `:566`.
- **Redesign**: Phase 5 sentence.

#### aircraft-body-split — Narrowbody and widebody by maker

- **Question**: How do my flights split between narrow- and widebody aircraft, and who built each?
- **Files**: `sections/fleet/section.tsx` (`FleetBodies`), `sections/fleet/fleet.css`.
- **Data**: `fleet.bodies` (body × maker flights; regional, bizjet, turboprop and piston count as narrow; Unknown makers and unknown bodies excluded).
- **Encoding**: one HTML mosaic bar: a narrowbody block and a widebody block side by side, each block's width ∝ its total flights (`flex: var(--n)`), each block split into maker segments ∝ flights (maker colours, min 8px, 44px tall), captions "Narrowbody N" and "Widebody N". Segments are buttons with spoken labels; no visible per-segment numbers.
- **Interactions**: a segment adds two filters at once: body and maker.
- **States**: only typed flights with a known maker and body. Filter: within scope. Thousands: segments stay few (makers × 2).
- **Surfaces**: Aircraft Details > "Manufacturers and types", card and sheet, below the maker ledger.
- **Design**: `DESIGN.md:615` ("segmented bars use HTML/SVG; interactive segments are native buttons").
- **Redesign**: none specific.

#### aircraft-maker-ledger — Maker ledger and aircraft review

- **Question**: For each maker, how many flights, kilometres and hours?
- **Files**: `sections/manufacturers/section.tsx`, `sections/manufacturers/aircraft-review.tsx`, `missing-aircraft.tsx`.
- **Data**: `makers.rows` (flights, km, minutes per maker).
- **Encoding**: a list of toggle buttons: maker swatch, name, "N flights · K km · H h M min"; a check when the maker filter is applied. Not a chart. Below it, the missing-aircraft review ("Add aircraft") when some scoped flights have no aircraft.
- **Interactions**: toggle the maker filter; the review runs enrichment and accepts aircraft (hidden on the dev route and in aggregate mode).
- **States**: hidden below the makers gate. Thousands: one row per maker slot.
- **Surfaces**: Aircraft Details > "Manufacturers and types".
- **Design**: `DESIGN.md:566`, `:611` (complete manufacturer composition).
- **Redesign**: none specific.

#### aircraft-duration-ridgelines — Flight length by type

- **Question**: How long are my flights on each aircraft family?
- **Files**: `sections/fleet/section.tsx` (`FleetRidgelines`), `sections/fleet/helpers.ts` (`ridgeProfile`), `charts/arc-ridgeline.tsx`, `charts/palettes.ts` (`MAKER_PALETTE`).
- **Data**: `fleet.familyRows` (body × maker × family, flights, precise duration minutes; aggregate rows contribute `preciseDurationSamples`); the whole journal's family rows as ghosts.
- **Encoding**: a ridgeline per family, grouped narrowbody first then widebody with a gap; x is a log time axis from 30 min to 17 h with ticks at 1, 2, 4, 8, 16 h; each ridge is a Gaussian kernel density of log minutes over 128 samples (bandwidth 0.18 when a family has 8+ samples, normalised to its own peak; 0.035 below that, drawn as narrow spikes scaled ×0.4), filled in the maker colour, with the whole-journal ridge as a ghost; label "Family · N flights". A maker legend below. Families whose durations are partly unknown are also listed as buttons with "Exact duration recorded: n of m".
- **Interactions**: every family exposes 128 sample marks; keyboard stops only at the sample nearest each family's median ("typically N min"); click or Enter adds the family filter.
- **States**: no precise durations: a sentence instead of the chart. One flight: chapter removed. Filter: scoped ridges over ghosts. Thousands: still 128 marks per family (a 20-family journal is 2,560 SVG marks); the KDE costs 128 × n exponentials per family on every render of the scope.
- **Surfaces**: Aircraft Details > "Flight length by type", card and sheet. Table: family, flights, recorded minutes (the full list of minutes per family).
- **Design**: `DESIGN.md:51-77` (maker palette), `:615`.
- **Redesign**: none specific.

---

### Group: clock-crossings (Clock and crossings)

#### clock-face — Alarm clock

- **Question**: At what hour do I usually depart, and what were my earliest and latest departures?
- **Files**: `sections/clock/section.tsx` (`ClockFigure`, `useMorph`), `sections/clock/departure.ts`, `sections/clock/tile.tsx`, `iso/clock.ts`, `iso/clock.css`.
- **Data**: `clock.peakHour`, `clock.earliestDeparture`, `records.latestDeparture` (flights mode only), the picked hour.
- **Encoding**: an alarm clock with seven-segment digits; the lit segments print the picked time (the busiest departure hour at rest, as HH:00), unlit 8s stay ghosted; a pick flips between two faces.
- **Interactions**: the figure button cycles busiest hour → earliest departure → latest departure; an hour pick in the chart sets HH:00.
- **States**: gate 5 timed flights: chapter removed or EmptyState ("Too few departure times"); the tile says "Not enough times yet". Aggregate: no latest departure. Filter: within scope. Thousands: unchanged.
- **Surfaces**: Clock card and sheet figure; Clock tile (busiest hour, departures at that hour, coverage note). Dev: default fixture.
- **Design**: `DESIGN.md:240`, `:565`, audit D8 (the busiest hour leads).
- **Redesign**: Phase 5 sentence ("07:00 is your most common departure hour. The earliest on record is 05:10.").

#### clock-hours-columns — Departures and arrivals by hour

- **Question**: At which local hours do I depart, and arrive?
- **Files**: `sections/clock/section.tsx`, `charts/stage-columns.tsx`; data `packages/shared/src/overview/clock.ts`.
- **Data**: `clock.byHour` (departures by local hour at the origin) and `clock.arrByHour` (arrivals by local hour at the destination), `withDepartureTime`, `withArrivalTime`, `beforeNoonShare`, `redEyes`.
- **Encoding**: 24 stage columns from 00 to 23. When any arrival time exists the chart mirrors: departures grow up and arrivals down from a shared baseline on one scale (caption "Departures ↑ · arrivals ↓ · local time"); otherwise departures only. Night bands shade 22–24 and 0–6 (the 0–6 band labelled "night"); ticks at 00, 06, 12, 18, 23 plus the picked hour; the tallest column labelled; picked hour `--mark-peak` in both halves. Details columns: departures before noon (%), red-eyes 22:00–06:00 (count), departures at the picked hour; coverage lines for flights without departure or arrival times.
- **Interactions**: pick an hour; actions "Only departures at HH:00" (depHours) and "Only arrivals at HH:00" (arrHours); "Only HH:00" in the hero uses depHours, or arrHours when the hour has no departures.
- **States**: no arrival times (every dev fixture): departures only. One flight: chapter removed. Filter: within scope; applied hours "✓". Thousands: 24 columns.
- **Surfaces**: Clock card and sheet chart band. Table: hour, departures, arrivals (when mirrored). Dev: default fixture (the mirrored arrivals are not reachable on the dev route).
- **Design**: `DESIGN.md:565`, `:600`, `:51-77` (peak vs rest names "the Clock hours").
- **Redesign**: Phase 5 sentence; Phase 7 spread.

#### travel-patterns-ratios — Flight length and departure schedule

- **Question**: What share of my flights are long-haul, and what share depart at night?
- **Files**: `sections/rankings/travel-patterns.tsx`, `sections/rankings/travel-patterns.css`; data `packages/shared/src/overview/rankings.ts` (`patterns`).
- **Data**: `rankings.patterns` for `haul` (short & medium under 4,000 km per flight, long from 4,000 km, unknown distance) and `daytime` (day 06:00–21:59, night 22:00–05:59 local at the origin, unknown time); whole-journal patterns as the baseline. The `makers` pattern is computed and filtered out here.
- **Encoding**: two small panels ("Flight length", "Departure schedule"), each a list of category buttons with a label, a 64px micro bar whose fill width is the category's share of every scoped flight (`--cmp-1` for short & medium and day, `--cmp-2` for long and night, Unknown an outlined bar), and "N · S%". Each row is its own bar, not one stacked bar.
- **Interactions**: a category press opens the panel's disclosure with its definition and Filter Overview (adds haul short+medium or long; departureBands night, or morning+afternoon+evening). "Add times" links to the Journal when departure times are missing. Under a filter the disclosure shows a table "Selected flights" vs "Whole journal".
- **States**: no flights in the scope: "No flights in this selection". One flight: 100% in one row. Thousands: unchanged.
- **Surfaces**: Rankings Details ("By distance, time of day and year") > extra block, card and sheet. It sits in the Rankings chapter but answers distance-class and time-of-day questions. Clock counts the same night band as "Red-eyes" and labels it "22:00–06:00", while this panel writes "22:00–05:59".
- **Design**: `DESIGN.md:609-613` (travel patterns), GLOSSARY "Travel patterns", `:51-77` (comparison slots for a two-category composition).
- **Redesign**: none specific.

#### crossings-counters — Time zones, equator and Arctic Circle

- **Question**: How much have my clocks shifted, how many time zones have I touched, how often have I crossed the equator and the Arctic Circle?
- **Files**: `sections/crossings/section.tsx` (Details columns); data `packages/shared/src/overview/crossings.ts`.
- **Data**: `crossings` (clockShiftHours = forward + back rounded hours, offsets hit out of 24 whole-hour offsets −11…+12, equator and arcticCircle counts with the last such route, locatedFlights); gate 3 flights with both time zones.
- **Encoding**: text counters in the Details columns: "N h · Clocks shifted", "N of 24 · Time zones at your airports", "N · Equator crossings · last AAA → BBB", "N · Arctic Circle crossings · last …"; coverage "Coordinates available for n of m flights" and "Crossings estimated from shortest airport-to-airport arcs." No graphic. The date line, the Antarctic Circle, zones overflown and the eastbound share are computed and not shown.
- **Interactions**: none.
- **States**: no coordinates: "—" with "coordinates unavailable". Filter: within scope. Thousands: unchanged.
- **Surfaces**: Continents Details ("Time zones, equator, Arctic Circle"), card and sheet. Dev: default fixture (equator and Arctic values depend on the board routes; the Antarctic and date line need the `polar` and `dateLine` fixtures, which the dev route does not offer).
- **Design**: `DESIGN.md:603` ("The time-zone counters move into its Details"), GLOSSARY "Geographic crossings", "Clock shift", "Zones overflown".
- **Redesign**: none specific.

#### clock-shift-by-year — Clock change per year

- **Question**: Each year, how many hours did my clocks move forward and back?
- **Files**: `sections/crossings/shift-years.tsx`, `sections/crossings/bars.tsx` (`CrossingBars`, `barsWidth`).
- **Data**: `crossings.shiftByYear` over every counted year (forward and back hours from each flight's clock jump, flights); the whole journal's `shiftByYear` as ghosts.
- **Encoding**: diverging columns per year around a zero line: forward hours up (`--mark-1`), back hours down (`--mark-2`), on one hour scale (the space below is padded ×1.3 for labels); "+N" above and "−N" below; whole-journal outlines as ghosts behind; years without flights print "–". Each year band is 36–64px, so long journals scroll horizontally.
- **Interactions**: click or Enter on a year sets the period to it; years without flights in scope are not marks.
- **States**: crossings gate below: absent. One year: one column pair. Filter: scoped columns over ghosts. Thousands: one band per year.
- **Surfaces**: Continents Details > "Clock shift by year", card and sheet. Table: year, forward, back, flights.
- **Design**: `DESIGN.md:51-77` (comparison slots: "Continents' clock shift by year: forward and backward").
- **Redesign**: Phase 8 year arrows: under a one-year scope only one band is filled.

---

## Cross-cutting notes for reviewers

Facts found while reading, not judgements; each is a lead for the group that owns it.

1. **One question, several places.** Busiest month appears in the Rhythm hero, the Rhythm tile, the Seasonality columns and the Details columns; busiest year in Records (busiest-year months) and in Rhythm Years; night departures in Clock ("Red-eyes · 22:00–06:00") and Travel patterns ("22:00–05:59"); airline counts in the ring, the bump and the slope; route counts in Routes rows, the globe RouteCard and Records rows (which rank by km).
2. **Two definitions of "now".** Rhythm, Daily activity and the cumulative line bound time by `payload.generatedAt`; Continents "Firsts" runs bars to the device's current year (`new Date().getFullYear()`). The redesign defines Today as the day of `generatedAt`.
3. **Encodings that do not encode.** The Records distance-range bar is a flat bar with labels at fixed ends; the stamper and the clock face print text on an object. The spike stops growing at 200 flights; the pass stack has 8 units (12.5% each); the waffle has 100 cells whatever the flight count; the map buckets saturate at 10+.
4. **Scale bases differ by chart.** Year-by-month uses the whole journal's busiest month even under a filter (labelled "Scale · whole journal"); Records busiest-year months use the year's own max; Daily activity uses absolute levels; Routes per year puts flights and new routes on one count scale; Clock shift by year shares one hour unit for both directions.
5. **Approximate values are not marked on the hero.** `figures.durationApproximate` and `travelKmApproximate` are computed and unused; the board fixture has 6 estimated durations.
6. **Mark counts grow with the journal in two charts.** The cumulative line has one keyboard-reachable mark per flight in flights mode; the ridgelines have 128 marks per family. Both live in closed disclosures that still mount (O1 cause 3 in `optimize.md`). The audit measured 6,566 DOM elements (3,835 SVG) on a 27-flight account and 9,700 on the 69-flight fixture.
7. **The globe has no table fallback.** DESIGN.md:540 says routes, airports and countries stay "available as a table" when WebGL fails; only the countries exist as a list, and that list is visible only from 2176px (below it, the countries are in the closed CountryRanks disclosure).
8. **The dev route cannot show** mirrored arrivals, Ground scope, the Antarctic and date-line counts, Open flight, or aircraft review; extra fixtures exist only for tests.
9. **DESIGN.md drift.** `DESIGN.md:564` describes Rhythm as "Calendar / Over time"; the code has History / Seasonality / Years. `DESIGN.md:239` places the tape measure in "Over time"; the code shows "Distance over time" in History and Years, not in Seasonality.
10. **Dead figure code.** `iso/cabin-window.ts`, `iso/suitcase.ts` and `iso/hero-glyphs.ts` are not imported by any Overview surface (DESIGN.md:272-273 still lists the cabin window and suitcase in the figures-card table).
11. **Redesign impact in one line per phase.** P1 removes the hero illustration and the Next strip (entries instead) and sets the globe's first centre; P3 adds "New" marks on Routes, Records and Continents and a news-day route on the globe; P4 one plane on the globe; P5 a sentence headline in every chapter hero; P6–P7 move desktop charts into spreads behind tiles (desktop face shows no chart; Details open by default in a spread); P8 year arrows make one-year scopes common (per-year charts then show one filled band); P9 replay fills countries by its clock. Year-over-year comparisons stay cut, which leaves the airline Slope as the only previous-period comparison.
