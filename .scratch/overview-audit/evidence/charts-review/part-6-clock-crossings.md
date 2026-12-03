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

