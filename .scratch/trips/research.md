# Trips: research basis (2026-12-01)

Planning input for `docs/plans/2026-12-01-trips-*.md`. Facts here were read from primary sources on 2026-12-01 unless marked otherwise.

## Orbee (getorbee.app) is not a planner

Read: `https://getorbee.app/` and its App Store listing. Orbee is an iPhone-only passive passport log: it detects border crossings from device location, rebuilds past trips from photo place and date, and stamps a passport. It has no itineraries, bookings, lodging, multi-leg trips or ticket import (the one exception is "Scan a boarding pass to add a flight", undescribed). Pro is $39.99/year.

Worth borrowing: the flag calendar ("each day wears the flag of where you woke up"), the Schengen 90/180 day counter, the December year recap. Not applicable to a web app: automatic border detection, home-screen widgets, Live Activity.

## What Kuuki already has (verified in the repository)

- Rail journeys with ordered legs (stations, train number, operator, times) and road trips with points and nights: `db/migrations/0011_ground_travel.sql`.
- Rail ticket recognition from a photo or PDF, one file per request, bytes not stored, names, booking codes and prices dropped: `functions/api/_services/railTicketOcr.ts`, `functions/api/ground-journeys/ocr.ts`.
- Flight import from files in a Durable Object job with reviewable drafts: `workers/import/ImportJob.ts`, `functions/api/import/**`, `db/migrations/0007_import_drafts.sql`.
- Flight lifecycle `upcoming → awaiting → logged` and ground status `planned | completed | cancelled`; planned records never count toward statistics or stamps.
- No cross-mode grouping, no lodging or stay concept, no calendar or day view. `docs/adr/0005-ground-travel-journey-boundaries.md` leaves cross-mode grouping undecided.
- No R2 bucket, KV, queue, inbound email handler, push configuration or live service worker. The hourly cron belongs to `workers/maintenance`.

## Platform facts

| Topic | Finding | Source |
|---|---|---|
| Inbound email to a Worker | Supported. Raw MIME with attachments up to 25 MiB; `postal-mime` recommended; subaddressing (`user+detail@`) keeps `+detail` in `message.to`; catch-all works on the apex domain only; 200 routing rules per domain | developers.cloudflare.com/email-routing/email-workers/runtime-api/, /email-routing/limits/ |
| Web Share Target on iOS | Not supported (WebKit bug 194593 open since 2019). Android Chrome supports it for installed web apps | bugs.webkit.org/show_bug.cgi?id=194593, MDN `share_target` |
| Web Push on iOS | Supported for Home Screen web apps since iOS 16.4; permission needs a user gesture. Declarative Web Push is testable from iOS 18.4 and needs no service worker. Current EU status not confirmed | webkit.org/blog/13878, webkit.org/blog/16535 |
| UK live rail data | Free through Rail Data Marketplace (Live Departure Boards, Darwin Push Port, Historic Service Performance); gives platforms and delays; requires crediting National Rail. Looking a service up from ticket details (date, stations, time) is NOT confirmed: boards are per station and the match is ours to build | nationalrail.co.uk/developers/darwin-data-feeds |
| Rail data outside the UK | Not researched | — |
| Calendar subscription | Apple and Google both accept a subscribed ICS URL. Google refreshes on its own schedule, commonly reported as several hours up to a day. Apple's interval not confirmed | support.google.com/calendar/answer/37100 |
| Apple Wallet pass from a server | Possible without a native app: signed `.pkpass`, Apple Developer Program membership, Pass Type ID certificate, updates through `webServiceURL` and an APNs push. NOT verified against Apple's documentation (the page did not load); treat as a hypothesis until the feasibility spike | developer.apple.com/documentation/walletpasses |

## Product direction agreed in conversation

- A Trip is one object with three lives: a strip of coupons before, a board during, punched stubs after.
- The atom is the night: a Trip is an ordered list of stays (place, nights). Transport is what lies between two different stays, so a missing transfer is visible by construction.
- Entry without forms: forward a booking email, drop a pile of photos or PDFs.
- The narrator acts as a dispatcher: tight connections, unexplained nights, contradictions, shown where they occur.
- The trip remembers how the plan differed from what happened.
- Interaction: the ribbon is a time axis that scrubs 1:1; stays stretch; ticketed transfers resist as bounds.

## Open owner decisions

1. Night as the atom, the name (Trip / «Путешествие») and where Trips sit in navigation. The plans assume yes, «Путешествие», and a third Journal section.
2. Which domain receives forwarded mail, and authority to change its DNS.
3. Whether original ticket files are ever kept.
4. Whether to pay for an Apple Developer account for Wallet passes.
