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

