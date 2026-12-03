# One map instance for the card and Fullscreen

Status: ready-for-agent
Type: task

From [T10b step 2](../polish.md) ("T10b "Loading globe…" on every open"). Opening Fullscreen mounts a second MapLibre instance, so "Loading globe…" still shows on every open for about three seconds (new WebGL context, style parse, layers). Step 1 (the instant first framing from T6) is built and saves only the camera flight.

Sketch from the spec: `GlobeCard` (`apps/next/src/client/overview/globe/globe-card.tsx`) renders `children` once through `createPortal` into a stable host element created after mount, and each surface's `.globe-card-content` appends that host in a layout effect keyed on `open`; `fullscreen` becomes a prop change on the one `MaplibreGlobe` (`maplibre-globe.tsx`): the camera effect adds `props.fullscreen` to its dependencies so it still refits on entering and leaving, and `active` goes away. Before mount the slot shows the existing loading status, so server HTML is unchanged. `apps/next/tests/map.test.ts` still finds `.globe-card:not(.globe-card-fullscreen) .globe-surface` and `.globe-card-fullscreen .globe-surface`, but its context-loss step needs a look.

Tests: in `globe-card.test.tsx`, the `children` render function is mounted once across open and close (count mounts with an effect).

Acceptance: opening and closing Fullscreen never shows "Loading globe…"; a running replay continues across the switch; the camera refits over 600ms each way. Size L, medium to high risk (re-parenting a WebGL canvas, focus, gestures, context loss).
