# One-finger touch on the globe card of a touch laptop

Status: needs-triage
Type: research

From [A2](../adapt.md) ("Carried gaps"). On a touch screen whose primary pointer is fine (a touch laptop, a tablet with a trackpad), a one-finger touch on the Overview globe card neither scrolls the page nor turns the globe. The card's wrappers keep `touch-action: none` and cooperative gestures ask for two fingers; the page-scrolling path in `attachGlobeGestures` (`apps/next/src/client/overview/globe/gestures.ts`) and the `pan-y` rule in `apps/next/src/client/overview/globe/globe.css` apply only under `(pointer: coarse)`.

Widening the rule from `(pointer: coarse)` to every non-fullscreen card would let the page scroll there, but a pen and a hybrid device need checking on hardware first.

Acceptance: on a touch laptop and with a pen, a vertical one-finger swipe that starts on the globe card scrolls the page and a horizontal one turns the globe, as on a phone; mouse drag and Fullscreen are unchanged. ADR 0013 (`attachGlobeGestures`) and `DESIGN.md` ("Map interaction contract") describe the result.
