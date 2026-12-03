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

