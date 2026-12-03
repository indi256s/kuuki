# Outside references for the Overview chart review

Status: complete. 10 Uizze searches, all by kind of screen, with no private detail (the log is at the end). Each reference below settles one decision. None of them is a look to copy.

## What the search found

- Every search came back `closest`. One came back `direct` ("year in review"), but only because the word "review" matched: the hit is a rating summary, not a year in review.
- The catalog has none of these: a year-in-review or "wrapped" screen, a calendar heatmap or streak grid, a sleep-trend chart, listening stats, a bump chart, a radial clock, a waffle or unit chart, or a beeswarm.
- The catalog is strong on travel booking, weather, flight tracking and web analytics. Those results settle questions about layout, annotation and the table view. Choosing the chart form itself has no outside screen to lean on here, so Part 2 (established forms) and local judgement carry it.

## Part 1. Uizze references

Each app is credited once. "Kuuki today" comes from inventory.md in this folder, which was read from the worktree on 2026-12-03.

| # | Reference | Match | Decision it informs |
| --- | --- | --- | --- |
| 1 | yr.no, statistics dashboard | closest | Table view as a visible peer of the chart |
| 2 | Yr, nearby observations | closest | Where the metric switch lives |
| 3 | Flighty, flight detail | closest | Order of the RouteCard content |
| 4 | How India Lives, readership map | closest | Name the extremes on the map |
| 5 | Plotwake, country breakdown | closest | Country counts beside the globe at ordinary widths |
| 6 | Plausible, analytics dashboard | closest | A bar behind each ranked row |
| 7 | Airbnb, map results | closest | Phone globe with a peeking list sheet |
| 8 | GetYourGuide, customer reviews | false `direct` | What stands next to the hero number |
| 9 | Tide Guide, tide charts | closest | Print the peak and latest values on the mark |
| 10 | Daily Stars Explorer, star history | closest | Rate, cumulative line and brush on one x axis |
| 11 | Intervals.icu, fitness chart | closest | Name reference bands at the plot edge |
| 12 | KAYAK, date range calendar | closest | Daily calendar orientation on phones |

### 1. yr.no: "Oslo weather statistics dashboard" (web, closest)
- Link: https://uizze.com/packs/6e05b402-c124-41d2-b3fb-8cc6faeabab5
- What it shows: a record stated as a sentence ("The wettest day measured 24.6 mm on 5 Oct"). Below it, a visible **Table | Graph** switch sits above a 13-month column chart.
- Decision it informs: **should the table view be a visible peer of the chart?** Today each ChapterCard's table is screen-reader-only, and the columns sit in a closed Details disclosure. Here the table is one tap away for everyone, and the graph is just one of two views.
- What it does not show: phone layout (desktop capture only); the table state itself (Graph is selected); how a long table such as 40 countries or 200 routes behaves.

### 2. Yr: "Nearby public observations" (iOS, closest)
- Link: https://uizze.com/packs/8b6dcaea-5ded-4216-98be-c496d8eb92ff
- What it shows: one card with a Temp / Precip / Wind segmented control at its head. A headline value tied to a moment ("Temperature at 05:00 · 15.5°") sits above the line.
- Decision it informs: **where the metric switch lives.** The year-by-month heatmap puts its Scale select (flights / km / hours per month) inside the legend. The cumulative line has a Distance / Flights toggle. This reference puts the switch at the head of the card, and the headline value restates the chosen metric. That matches the ChapterCard's existing SegmentedControl slot.
- What it does not show: more than three metrics; whether the scale or selection survives a switch; any legend.

### 3. Flighty: "Public flight detail" and "Amsterdam airport overview" (iOS, closest)
- Link: https://uizze.com/packs/ec81a987-2bf4-4bef-ad5d-9cde46fafcbb
- What it shows: a single route drawn as one bright line with the plane glyph on it. The sheet's order is: a small overline with flight code and date, the route as the title ("Shanghai to Amsterdam"), the endpoints with times, and between them one muted line, "11h 38m · 8,910 km".
- Decision it informs: **the order of the globe's RouteCard content** (today: route, flights, average recorded km, "Only this route"). Put the route name first, then a single muted "N flights · avg km" line, with the action last. The figures should not compete with the title.
- What it does not show: history of any kind. It is a live tracker with one route, so there are no dozens of past routes, no choropleth and no lifetime totals. It says nothing about how a selected route should stand out from ghost routes.

### 4. How India Lives, an interactive atlas: "Newspaper readership by state" (web, closest)
- Link: https://uizze.com/packs/ce8ae624-e0c6-4741-a6dd-c19c33cc1326
- What it shows: a choropleth whose two extreme regions are labelled in place with their values ("UP: 45 ratio", "DL: 3 ratio"). The legend ramp carries a marker for the national value ("India: 12"). An inset handles the regions that are too small to see.
- Decision it informs: **whether the globe should name its extremes on the map.** Today every number lives in the bucket legend and the country list, and the choropleth saturates at 10+. Labelling the most-visited country with its count on the map would let the map answer "where most" by itself.
- What it does not show: a globe (it is a flat regional map, so nothing is on the far side); routes; a count scale that saturates; hatched or ghost countries; any interaction.

### 5. Plotwake: "Search pages breakdown" (web, closest)
- Link: https://uizze.com/packs/6fe23aa5-3420-4262-b8d1-912cadbc1615
- What it shows: a small globe placed beside a ranked country list. The globe gives only location; the list carries every number.
- Decision it informs: **where the country counts sit next to the globe.** Today the CountryList appears only from a 2176 px viewport. Below that, the counts are in a closed CountryRanks disclosure. This reference puts the ranked list beside the globe at ordinary desktop widths.
- What it does not show: routes; a globe as the main element (here it is a thumbnail); personal data; a phone layout.

### 6. Plausible: "Analytics dashboard" (web, closest)
- Link: https://uizze.com/packs/a05b88dc-3acf-494f-8f0e-70541e286f0f
- What it shows: ranked lists where each row's background is a bar proportional to its value. The label sits on the bar, the count is right-aligned, and tabs inside the card switch the dimension (Channels / Sources / Campaigns).
- Decision it informs: **how the country list encodes magnitude.** Today it has a bucket swatch plus a count and, in the inventory's words, "not a chart (no bars)". A bar behind each row shows the gap between first and fifth at a glance. The same applies to the top-routes and top-airports rows if they do not already scale.
- What it does not show: rank changes over time; ties; long localised names at phone width; filter or ghost states.

### 7. Airbnb: "Map results" (iOS, closest)
- Link: https://uizze.com/packs/3d3b826f-2df4-4ccf-8fd8-e41725879734
- What it shows: a phone map with a list in a bottom sheet that peeks above the tab bar ("Over 1,000 homes"). The map and the list share one screen.
- Decision it informs: **the phone globe band.** Today the globe is a 460 px card below the figures, and the country counts are elsewhere. A peeking sheet of countries on the globe's lower edge would keep the map and the numbers together on a phone.
- What it does not show: any data encoding; the expanded sheet (one frame only); the gesture conflict between rotating the globe and dragging a sheet, which matters because the globe already decides between pan-y and rotation.

### 8. GetYourGuide: "Customer reviews" (iOS; the service labelled it `direct`, but it is a rating summary, not a year in review)
- Link: https://uizze.com/packs/b6e53c8c-ba3b-4267-9067-3c87a2be3ae1
- What it shows: a lead number ("4.8") set directly beside its own distribution, a five-row bar histogram.
- Decision it informs: **what stands next to the hero number.** Today it is a receipt spike that stops encoding growth at 200 flights, and Phase 1 already drops it. The reference suggests the slot can hold a small real distribution of the same total, such as flights per year as micro-columns, instead of an object.
- What it does not show: change over time; open-ended counts (its scale is a fixed 1–5).

### 9. Tide Guide: "Tide and weather charts" (iOS, closest)
- Link: https://uizze.com/packs/bca20181-2dd5-4478-bb0c-e53cfbcee3ef
- What it shows: stacked chart cards, each led by its current figure. Every high and low is printed on the curve itself with its time and value ("01:44 · 1.5 m", "12:26 · 2 m"), so nothing needs a tooltip. A Charts / Tables tab sits in the bottom bar.
- Decision it informs: **printing the two numbers that matter on the mark.** On phones Kuuki relies on tap-to-pin tooltips. Printing the peak and the latest value on the seasonality, years and cumulative charts would let a phone reader skip the tap. The clock columns already label the tallest column.
- What it does not show: history or accumulation (it is a forecast); categorical data; how labels avoid each other when extremes crowd.

### 10. Daily Stars Explorer: "Expanded star-history chart" (web, closest)
- Link: https://uizze.com/packs/ce4c8615-3265-4d63-ba87-edf766fb3325
- What it shows: a per-day rate chart stacked above a cumulative total on one shared time axis. A navigator strip at the bottom selects the range. Period presets sit at the top (10Y, 5Y, YTD, All).
- Decision it informs: **whether the cumulative line, the rate and the range brush share one x axis.** Today the cumulative line and the range brush are separate controls, and the brush draws its own sparkline. Stacking flights per month above the cumulative line and placing the brush directly under both would make the selected span a visible window onto the same line.
- What it does not show: milestone annotations such as equator laps; a phone layout; a small personal dataset (it is dense daily data); a style worth borrowing (it is a developer tool).

### 11. Intervals.icu: "Fitness Chart" (web marketing page, closest; the charts are product thumbnails)
- Link: https://uizze.com/packs/40162a0a-5dc0-470b-82be-d17de03b1bed
- What it shows: a long-term training-load chart with named background bands labelled at the right edge ("Optimal", "Grey zone", "High risk"). The reader learns what a level means without reading the axis.
- Decision it informs: **how reference ranges are named.** The clock-hours night shading covers 22–24 and 0–6, but only the 0–6 band says "night". Landmark distances on the cumulative line are dashed lines with labels. Edge labels on bands would name both halves of the night and any landmark band in the same way.
- What it does not show: the live product (only marketing thumbnails); whether the labels stay readable at small sizes; a phone layout.

### 12. KAYAK: "Date range calendar" (iOS, closest; a date picker, not a heatmap)
- Link: https://uizze.com/packs/85cfa566-7d48-4ee4-b684-eff6a406e46e
- What it shows: a phone calendar of vertically stacked month blocks, with a weekday header (Monday first) pinned at the top and month and year at each block's corners. A selected span is drawn as one continuous band across week rows.
- Decision it informs: **the orientation of the daily-activity calendar on phones.** Today it is a 53-week strip, 10–21 px per cell, that scrolls sideways and starts scrolled to the end. Vertical month blocks under one pinned weekday row fit a narrow sheet without sideways scrolling.
- What it does not show: fill levels or any heat encoding; a whole year at a glance (only about two months fit on a screen); a calendar that holds data.

Returned but not used (unrelated, or a duplicate decision): Skyscanner fare deals, Booking.com map results (same decision as Airbnb), Pleo, Nova Store, Morgen, Formula 1 race calendar, Medito, Oura, Hex, Ticket Tailor, YuMuuv.

## Part 2. Established forms

The decisions about chart form rest here, because the catalog has none of these charts.

### Great-circle route maps (globe or flat)
- Reads well: a few to a few dozen routes with distinct endpoints, where geography is the point. On a globe it suits one route or one region at a time, and a great circle shows the true path.
- Fails:
  - An orthographic globe shows less than half the earth, so a "where have I been" overview needs rotation to be complete.
  - Hub-and-spoke histories turn into a hairball.
  - Line width carries at most about three levels a reader can tell apart, and 1.25 to 2.5 px is close to one.
  - A choropleth of visits counts land area as much as visits: one visit to Russia outweighs ten to Singapore, and microstates vanish.
  - Count buckets saturate for heavy travellers.
  - Flat maps split great circles at the antimeridian.
- Bears on: globe-map, globe-replay, records-folded-map.
- Check: can the default view answer "where have I been" without a drag? Does the 10+ bucket hold most countries on a heavy fixture?

### Calendar heatmap (contribution grid)
- Reads well: daily events with a weekly rhythm at moderate density. It shows streaks, weekday habits and seasonal gaps.
- Fails:
  - Flights are sparse. Most people fly on 5 to 60 days a year, so 85 to 98 percent of cells are empty and the chart becomes a field of zeros. Levels 3 and 4+ almost never occur.
  - Colour alone carries the value.
  - A year needs about 53 columns, which means sideways scrolling on phones.
  - Week-start conventions differ by locale.
- Bears on: rhythm-daily-calendar, and indirectly rhythm-year-by-month-grid (12 columns, denser, reads well).
- Check: share of non-empty cells on the default fixture. For sparse years, a one-line year strip with one tick per flight, or month blocks with dots, may answer "which days" more honestly.

### Radial clocks (24-hour polar bars or clock faces)
- Reads well: when continuity across midnight is the question (red-eyes, 23:00 next to 00:00) and the dial runs 24 hours.
- Fails:
  - Radial bars exaggerate outer values because area grows with radius.
  - Exact comparison of lengths is poor.
  - A 12-hour face confuses 03:00 with 15:00.
  - Two series, departures and arrivals, on one dial tangle.
  - Local departure and arrival times sit in different zones, so one dial mixes clocks.
- Bears on: clock-face (a seven-segment figure, not a chart, which is fine as an illustration) and clock-hours-columns (linear, reads values better).
- Check: does the linear chart show that 22–24 and 0–6 are one night? Repeating 00–02 after 23, or a wrap mark, keeps the continuity a dial would give.

### Bump charts (rank over time)
- Reads well: 5 to 10 entities over 4 to 15 periods, when order rather than size is the question and ranks actually change. Labels belong at both ends.
- Fails:
  - It hides magnitude: 40 against 39 flights looks the same as 40 against 2.
  - Ties need a rule.
  - Entries and exits from the top N leave dangling lines.
  - With a handful of flights a year, ranks are noise.
  - A single year collapses to one column.
  - Brand colours plus slot dashes overload the legend.
- Bears on: rank-by-year-bump. Its ranks are "among the five shown", not the true rank that year, which is a semantic risk. Also airline-period-slope, the two-period alternative.
- Check: the minimum number of flights in a year before that year gets ranks. Sizing points by count would restore the hidden magnitude.

### Cumulative lines with milestones
- Reads well: progress and landmarks (equator laps, Moon distance) drawn as reference lines. The step shape shows when growth happened.
- Fails:
  - The line always rises, so readers misjudge rate changes.
  - Recent years compress into the end of a long history.
  - A milestone far above the data flattens the line. Kuuki shows a landmark only when it is within reach, which is good.
  - Log scales lose lay readers.
- Bears on: timeline-cumulative-line, timeline-tape-measure, timeline-range-brush.
- Check: label each crossing with its date ("2× equator · Mar 2019"), since the date is the story. Pair the line with a rate (flights per month) on a shared axis; see reference 10. In flights mode every flight is a tab stop, so it needs thinning above a few hundred flights.

### Unit charts (waffle, isotype)
- Reads well: part-to-whole when a unit is a real thing (1 square = 1 flight) and the total is countable, up to a few hundred. The result is concrete and honest.
- Fails:
  - When a cell is an abstract percent and the total is small: 27 flights drawn as 100 cells makes each cell about a quarter of a flight.
  - Largest-remainder rounding drops small categories.
  - More than 5 or 6 colours stop separating.
  - Comparing two waffles is hard.
- Bears on: aircraft-makers-composition (a 10 × 10 waffle, 1 cell ≈ 1%), aircraft-hangars and airline-dot-ring.
- Check: use one cell per flight up to a threshold of about 200, and a percent waffle only above it.

### Small multiples
- Reads well: the same small chart repeated per year or per category on a shared scale, to compare shapes (seasonality per year, routes per year).
- Fails:
  - Too many panels at phone width shrink to thumbnails.
  - Independent scales mislead.
  - Empty panels waste space.
  - Order must stay fixed.
- Bears on: rhythm-year-by-month-grid (already a compact small multiple, with a shared whole-journal scale), aircraft-duration-ridgelines and records-busiest-year-months (own-max scale, fine for one year but wrong for comparison).
- Check: a per-year route-map multiple ("where did I go each year") is the classic travel form and nothing in the inventory covers it.

### Beeswarm (or strip plot)
- Reads well: about 20 to 500 individual events along one value axis (distance, duration, hour). Each flight stays a dot you can tap, and clusters and outliers show.
- Fails:
  - Above about 1,000 points the dots overlap and layout gets slow.
  - The swarm grows tall in dense bins.
  - Readers read meaning into the spread axis.
  - It needs a vertical orientation on narrow phones.
- Bears on: aircraft-duration-ridgelines. The kernel density invents smoothness for families with under 8 flights, which today are drawn as narrow spikes. Also records-distance-range and travel-patterns-ratios.
- Check: for small families a strip of actual flights is more honest than a density curve, and keeps each flight inspectable.

## Search log

1. "flight statistics" (screen) -> match: closest. Flighty "Public flight detail" (iOS); yr.no "Oslo weather statistics dashboard" (web); Skyscanner "Toronto flight deals" (iOS, not used: fare search, no history).
2. "travel history map" (screen) -> match: closest. Airbnb "Map results" (iOS); How India Lives "Newspaper readership by state" (web); Booking.com "Map results" (iOS, not used: duplicate of the Airbnb decision).
3. "year in review" (screen) -> match reported as direct, but the hit is on the word "review": GetYourGuide "Customer reviews" (iOS) is a rating summary, not a year in review. Pleo (marketing hero, not used); Airbnb "Listing detail" (not used). No year-in-review screen found.
4. "activity summary" (screen) -> match: closest. GetYourGuide "Activity filters" (iOS, same pack as search 3); Nova Store checkout (web, not used: unrelated); Flighty "Amsterdam airport overview" (iOS, same pack as search 1).
5. "calendar heatmap" (screen) -> match: closest. No heatmap returned. KAYAK "Date range calendar" (iOS, a picker); Morgen scheduling poll (web, not used); Formula 1 "Race calendar" (iOS, not used).
6. "workout history charts" (screen) -> match: closest. Tide Guide "Tide and weather charts" (iOS); Daily Stars Explorer "Expanded star-history chart" (web); Intervals.icu "Fitness Chart" (web marketing page; charts are product thumbnails).
7. "sleep trends" (screen) -> match: closest. No sleep chart returned: Medito "Sleep collection" (content list), Oura (marketing testimonials), Hex (marketing). None used.
8. "listening stats" (screen) -> match: closest. No listening stats returned. Yr "Nearby public observations" (iOS); Plausible "Analytics dashboard" (web); Medito home (not used).
9. "countries visited" (screen) -> match: closest. Plotwake "Search pages breakdown" (web); Ticket Tailor and YuMuuv (marketing copy, not used).
10. "streak calendar" (screen) -> match: closest. Same three calendar pickers as search 5 (KAYAK, Morgen, Formula 1). The catalog holds no calendar heatmap, streak grid or contribution grid. Search budget spent.
