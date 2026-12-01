# Kuuki icons

## Terminal signs

Terminal signs draw from airport wayfinding and Kuuki’s flat surfaces. Three
destination signs, five travel symbols and two action marks share a single ink
and rounded outer corners. Their profiles carry the meaning before the cutouts
do. Views follow the airport pictogram canon: the airliner from above, the
railcar and road car head-on, the ferry in profile. Arrivals and departures share
the Airliner; the text beside it names the direction, because a plane pointed
at a runway reads as a crash.

| Trait        | Standard drawing                                                                    | Compact drawing                            |
| ------------ | ----------------------------------------------------------------------------------- | ------------------------------------------ |
| Canvas       | 24 × 24, centred on (12, 12)                                                        | 14 × 14, centred on (7, 7)                 |
| Live area    | 20 units on the long axis, centred by visual mass                                   | 11–12 units on the long axis               |
| Construction | Flat orthographic silhouettes and even-odd cutouts                                  | Separate silhouettes with fewer features   |
| Weight       | At least 2 units at a sustained wall or gap                                         | At least 1 unit at a sustained wall or gap |
| Corners      | Around 2 units on box-shaped bodies, with soft noses and small chamfers on vehicles | Simple profiles with rounded outer turns   |
| Ink          | One `currentColor` fill, with open space for the surface to show through            | Same                                       |

Short ends can taper where a wing, rail, pencil or arrow changes direction.
Cutouts use geometry rather than a background colour, so they work on selected
tabs and in both themes. Signs that share a row match in optical weight: the
tab trio covers roughly 40–47% of the canvas with its mass centred within half a unit
of (12, 12), and travel symbols cover 24–35%. Measure ink and centroid before
adding a sign to a row.

Every sign uses the same treatment in active and inactive states, and the tab’s
pill and label carry the active state. A sign lights up in `--accent-text` when
its menu row is highlighted, its atlas stub is hovered, pressed or pulled, or
its country-sheet flight or journey row is hovered or pressed. A lit sign also
leans toward where it travels, over `--dur-fast`: the airliner 1.5px nose-first,
the railcar and road car 10%
toward the viewer, the ferry 1.5px bow-first, the import arrow 1.5px down, the
pencil 10° as if writing and the fingerpost 6° in the wind. Each lean is the
sign’s `--sign-hint` in
[`terminal-signs.css`](apps/next/src/client/ui/terminal-signs.css). A menu row’s
sign changes colour in the same frame as the row. Tabs never lean, because they
are pressed too often for motion. Reduced motion keeps the colour and drops the
lean.

| Where                   | Size | Signs                                          |
| ----------------------- | ---- | ---------------------------------------------- |
| Mobile tabs             | 22px | Departure board, Logbook, Passport stamp       |
| Add menu                | 20px | File import, Pencil, Railcar, Road car         |
| Journey kind picker     | 20px | Railcar, Road car                              |
| Ground empty state      | 18px | Railcar, Road car                              |
| Atlas way stubs         | 18px | Airliner, Railcar, Road car, Ferry, Fingerpost |
| Country sheet           | 18px | Airliner, Railcar, Road car                    |
| Ground cards and totals | 16px | Railcar, Road car (compact)                    |
| Ground detail legs      | 14px | Railcar, Road car (compact)                    |
| Passport source marks   | 14px | Airliner, Railcar, Road car, Pencil (compact)  |

Signs with a compact drawing switch to it at 16px and below. Compare any new
silhouette beside Departure board, Airliner and Railcar. Keyline remains the
utility family for controls such as Plus, Close and the ··· menu. The inline
SVG geometry lives in
[`terminal-signs.tsx`](apps/next/src/client/ui/terminal-signs.tsx).
