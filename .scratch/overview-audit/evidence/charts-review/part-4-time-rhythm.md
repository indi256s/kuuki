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

