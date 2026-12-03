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

