# Route card opens only from a pointer click

Status: needs-triage
Type: prototype

From [A3](../adapt.md) ("Carried gaps"). The globe canvas is now a named tab stop where arrows turn the globe and plus and minus zoom, but the route card (flights and average distance of a clicked route, "Only this route") opens only from a pointer click on a route line (`apps/next/src/client/overview/globe/maplibre-globe.tsx`).

Filtering by a route and its flight count have keyboard paths (the Routes chapter and the Filter panel). The average distance alone has none. Choosing a route from the focused canvas needs its own design: how a keyboard user steps through routes, how the choice is announced, and where focus goes when the card opens and closes.

Acceptance: a keyboard user can open the route card for any visible route from the focused globe and close it back to the canvas; the card is announced with its route (`AAA ↔ BBB`); pointer behaviour is unchanged.
