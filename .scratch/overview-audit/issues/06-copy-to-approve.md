# Copy to approve

Status: ready-for-human
Type: grilling

Every string below shipped with the audit build and is a draft until the owner approves it (EN / RU). No owner-approved narrator line was changed except where listed under "Narrator". `OV` is `apps/next/src/client/overview`; most interface strings live in `OV/copy.ts` or inline beside their component.

## Narrator (`OV/narrator/corpus.ts`, `OV/narrator/welcome.ts`)

The changed and new lines are listed in full in `docs/skills/glados-copy/PHRASES.md`: "Time zones reached" (`crossings:zones`), "Continent majority" (first line of `crossings:continent-majority`), "Airline spread" (`rankings:airline-spread`, new) and the section "Shipped lines awaiting approval" (`records:longest-distance`, `manufacturers:unknown`, `fleet:narrow-majority`, `fleet:top-family`, `fleet:untyped`, `rhythm:every-july`, `rankings:tbilisi-half`, `rankings:airport-leader`, `rankings:airline-leader`). Points for the owner:

- `rankings:airline-spread`, third line: the spec said "The list below keeps the receipts." / «Список ниже всё помнит.»; it ships as "above" / «выше», because the narrator renders after the chapter.
- `rankings:airline-spread`, second line: "Airlines flown: {airlines}." repeats the opening of the bank's "Airline tourist" line "Airlines flown: {count}." (PHRASES.md: a joke used there is taken).
- `rankings:airline-spread`, first Russian line: «в журнале» is exact with no filter; under a filter the number is the airlines in the selection.
- `rankings:tbilisi-half`, second and third English lines count airport visits against flights; true unless one flight both leaves from and lands at TBS.
- The three deleted `rankings:route-leader` lines are an owner decision, [05](05-owner-decisions.md) item 2.
- Welcome "single" line route: "One flight, TBS → IST. Every journal starts with one." / «Один перелёт, TBS → IST. Любой журнал с чего-то начинается.» (was "TBS–IST").

## Filters (`OV/filters/`, `OV/copy.ts`)

| Where | EN | RU |
| --- | --- | --- |
| Period-only note | Filtered by period | Фильтр по периоду |
| Its button, visible | Clear | Сбросить |
| Its button, accessible name | Clear period | Сбросить период |
| Facet groups | Where / Who / Aircraft / When | Где / С кем / Самолёт / Когда |
| Facet `departureBands` (was Departure time / Время вылета) | Time of day | Время суток |
| Facet `aircraft` (was Aircraft / Самолёт) | Aircraft type | Тип самолёта |
| Airline option sublabel | … · last flight Sep 24, 2026 | … · последний перелёт 24 сент. 2026 г. |

Wording risks: "Time of day" filters by departure only, and «С кем» can be read as travel companions.

## Country list (`OV/globe/country-ranks.tsx`)

| Where | EN | RU |
| --- | --- | --- |
| Note | One visit per completed flight in each country, transit excluded. Regions group countries and add up their visits, so a region can exceed your flight count. | Одно посещение на завершённый перелёт в каждой стране, транзит не учитывается. Регионы объединяют страны и суммируют их посещения, поэтому число у региона может быть больше числа перелётов. |
| Empty line | No countries from completed flights. | По завершённым перелётам стран нет. |
| List name, top level | Regions by visits | Регионы по посещениям |
| List name, drilled | Countries: {region} | Страны: {region} |
| Region row name | {region}, {n} visits. Show countries | {region}, {n} посещений. Показать страны |
| Applied suffix | , filter applied | , фильтр применён |
| Breadcrumb toggle | Remove filter (beside Add filter) | Убрать фильтр (beside Добавить фильтр) |
| Route card title (`OV/globe/maplibre-globe.tsx`) | CDG ↔ LHR (was CDG–LHR) | the same |

## Globe (`OV/globe/`)

| Where | EN | RU |
| --- | --- | --- |
| Reduced-motion button text | Month by month | По месяцам |
| Reduced-motion button name | Show routes month by month | Показать маршруты по месяцам |
| Slider name under reduced motion | Month | Месяц |
| Canvas name | Globe | Глобус |
| Canvas key hint (screen readers) | Arrow keys turn the globe. Plus and minus zoom in and out. | Стрелки поворачивают глобус. Плюс и минус меняют масштаб. |
| Slider value text | March 2020 | март 2020 г. |

## Page, cards and charts (`OV/layout/`, `OV/page/`, `OV/charts/`)

| Where | EN | RU |
| --- | --- | --- |
| Ground scope line (`S.groundChapters`) | Sections cover flights only, so Ground has none. | Разделы рассказывают только о перелётах, поэтому в режиме «По земле» их нет. |
| Its button (`S.showAllTravel`) | Show all travel | Показать все поездки |
| Ground scope announcement (`S.scopeShownGround`) | Showing ground trips; flight sections are hidden | Показаны поездки по земле, разделы о перелётах скрыты |
| Page ending | 27 flights in your journal since March 14, 2019 | 27 перелётов в вашем журнале с 14 марта 2019 г. (со 2 марта … on the 2nd) |
| Sheet title as read aloud | Routes, 2 of 2 | Рейтинги, 1 из 2 |
| Chart key hint | Arrow keys move between points. Enter selects the focused point; Enter again returns to the summary. | Стрелки переключают точки. Enter выбирает точку в фокусе; повторный Enter возвращает к сводке. |
| Share base (`shareBase`) | of flights in this selection | перелётов в выборке |
| Airline catalog name (`packages/data/src/airlines.json`) | flydubai | flydubai |

## Rankings (`OV/sections/rankings/`)

| Where | EN | RU |
| --- | --- | --- |
| Details heading (C4; decision 3 offers "Flight length, day and night, by year" / «Дальность, день и ночь, по годам») | By distance, time of day and year | По дальности, времени суток и годам |
| Inner disclosure, filtered | Compare with the whole journal | Сравнение со всем журналом |
| Inner disclosure, departure schedule | How day and night are counted | Как считаются день и ночь |
| Inner disclosure, flight length | Filter by flight length | Фильтр по дальности |
| Baseline name (table header, total line, bump legend) | Whole journal | Весь журнал |
| Airline caption, leader | 24 flights · 35% of your flights | 24 перелёта · 35% ваших перелётов |
| Airline caption, picked row | 2nd airline · 12 flights · 17% of your flights | 2-я авиакомпания · 12 перелётов · 17% ваших перелётов |
| Airline share base, filtered | of flights in this selection | перелётов в выборке |
| Airport share base, unfiltered | of all visits | всех посещений |
| Airport share base, filtered | of visits in this selection | посещений в выборке |
| Sole airline / filtered | your only airline / the only airline in this selection | единственная авиакомпания / единственная авиакомпания в выборке |
| Sole airport / filtered | your only airport / the only airport in this selection | единственный аэропорт / единственный аэропорт в выборке |
| Tile, full label | Most flown airline | Самая частая авиакомпания |
| Tile, half label | Most flown · 24 flights | Чаще всего · 24 перелёта |

Removed from Rankings: "Routes" view, "Top routes", "Travel patterns" heading, "Details", "Lifetime comparison", "Whole lifetime journal", «Вся история», "of airport visits", "Top airline", "Top", "Clear filter".

## Routes and Records (`OV/sections/routes/`, `OV/sections/records/`)

| Where | EN | RU |
| --- | --- | --- |
| Routes Details heading | Profile, home share, new routes | Профиль, доля дома, новые маршруты |
| Records Details heading | Shortest flight and busiest year | Короткий перелёт, активный год |
| Records, shortest flight disclosure | About this flight | Об этом перелёте |
| Records, busiest year disclosure | About 2019 | О 2019 годе |
| Records, duration disclosure | Time in the air | Время в воздухе |
| Records, longest flight disclosure | About the longest flight | О самом длинном перелёте |
| Records "Only …" | Only DOH ↔ NRT | Только DOH ↔ NRT |

## Rhythm and Clock (`OV/sections/rhythm/`, `OV/sections/clock/`)

| Where | EN | RU |
| --- | --- | --- |
| Rhythm legend, select label | Scale | Шкала |
| Select options | Flights per month; Distance per month, km; Hours per month | Перелётов в месяц; Расстояние за месяц, км; Часов в месяц |
| History headline caption / filtered | Record month / Record month in this selection | Рекордный месяц / Рекордный месяц в выборке |
| History headline, other metric shown | by flights | по перелётам |
| Tie with one | tied with March 2020 | март 2020 — столько же |
| Tie with several | tied with 11 other months; tied with 2 other years | ещё 11 месяцев — столько же; ещё 2 года — столько же |
| Record outside the visible years | outside the years shown | вне показанных лет |
| Tile, Seasonality caption, Details label (multi-year) | Busiest month · all years | Самый активный месяц · все годы |
| History chart caption | Year by month · 2021–2026 | Год по месяцам · 2021–2026 |
| Rhythm Details heading | Peaks, gaps and daily activity | Пики, перерывы и активность по дням |
| Clock chart name without arrival times | Departures by hour · local time | Вылеты по часам · по местному времени |
| Clock coverage without arrival times | No arrival times recorded | Время прилёта не указано |
| Clock tile | Busiest hour; N departures | Самый частый час; N вылет / вылета / вылетов |

Removed: "Rhythm metric" with Flights / Distance / Hours; "Share of your record month…"; "Record month on the chart"; the Clock tile's "Earliest departure", "Earliest · route" and the date.

## Continents and Aircraft (`OV/sections/crossings/`, `OV/sections/aircraft/`)

| Where | EN | RU |
| --- | --- | --- |
| Continents Details heading | Time zones, equator, Arctic Circle | Пояса, экватор, полярный круг |
| Continents counter label | Time zones at your airports | Часовых поясов в ваших аэропортах |
| Continents Firsts description (assistive) | Each bar runs from the first year on that continent to 2026. | Каждая полоса идёт от года первого перелёта на континент до 2026 года. |
| Aircraft Details heading | Distance, time and all types | Расстояние, время и все типы |
| Aircraft tile and Makers Details | Share of all 69 flights, 5 with an unknown maker | Доля от всех 69 перелётов, из них 5 с неизвестным производителем |
| Same, filtered | Share of all 12 flights in this selection, 1 with an unknown maker | Доля от всех 12 перелётов в выборке, из них 1 с неизвестным производителем |
| Unknown reading, filtered | 8% of all flights in this selection have an unknown maker | 8% всех перелётов в выборке с неизвестным производителем |
| Headline with one known maker, filtered | 92% of all flights in this selection | 92% всех перелётов в выборке |
| Makers chart title, filtered | All flights in this selection by maker | Все перелёты в выборке по производителям |
| Makers caption prefix | Most-flown type: A320 ×27 | Самый частый тип: A320 ×27 |
| Waffle note | 1 cell ≈ 1% of flights · exact counts in legend | 1 ячейка ≈ 1% перелётов · точные числа в легенде |

## Page, hero and Next strip (`OV/page/`, `OV/hero/`, `OV/narrator/welcome.ts`)

| Where | EN | RU |
| --- | --- | --- |
| Zero card title and announcement | Nothing matches | Ничего не нашлось |
| Filter announcement, flights (screen reader) | Showing {count} flight(s) | Показан {count} перелёт; Показано {count} перелёта / перелётов |
| Filter announcement, ground | Showing {count} ground trip(s) | Показана {count} поездка по земле; Показано {count} поездки / поездок по земле |
| Filter announcement, All with ground data | Showing 69 flights, 1 ground trip | Показано 69 перелётов, 1 поездка по земле |
| Hero country source | in your Passport; by air and ground (replaces "in total") | в паспорте; по воздуху и по земле |
| Hero distance note | includes {km} km by ground | включая {km} км по земле |
| Next strip route | DXB → MLE (was DXB–MLE) | same |
| Welcome "single" line route | One flight, TBS → IST. Every journal starts with one. | Один перелёт, TBS → IST. Любой журнал с чего-то начинается. |
| Country breadcrumb toggle | Remove filter (beside Add filter) | Убрать фильтр (beside Добавить фильтр) |
| Empty-state button, every chapter | Clear filters | Сбросить фильтры |
