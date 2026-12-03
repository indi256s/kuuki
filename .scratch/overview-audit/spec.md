# Overview design audit — 2 December 2026

Status: resolved (O1 and O2 not built yet; open follow-ups under `issues/`)

A strict design audit of the Overview page produced 58 findings in six groups, plus five follow-up items found while building them (FX1 to FX5) and two performance findings (O1, O2). Each group has a full implementation spec beside this index; every section there carries the evidence, the change, the tests, the acceptance and a Contract part with the sentences for `DESIGN.md`, `GLOSSARY.md` and the ADRs.

The fixes were built in the worktree `.claude/worktrees/overview-audit-fixes` (branch `worktree-overview-audit-fixes`, base `f9c7bd31`) and passed typecheck, lint and the unit suites. No build, Playwright run or browser pass has been made; the specs and the follow-up issues list what still needs a browser. Where the code differs from a spec's planned text, the code and the updated contract documents (`DESIGN.md`, `GLOSSARY.md`, ADR 0010, 0011 and 0013, `docs/skills/glados-copy/`) are the reference, not the spec.

| Spec | Group |
| --- | --- |
| [numbers.md](numbers.md) | N: numbers that disagree |
| [copy.md](copy.md) | C: copy and labels |
| [state.md](state.md) | S: state visibility and recovery |
| [adapt.md](adapt.md) | A: accessibility and responsive behaviour |
| [distill.md](distill.md) | D: charts and controls that do not answer a question |
| [polish.md](polish.md) | T: typography, layout and composition |
| [optimize.md](optimize.md) | O: interaction and load performance — not built yet |

## N: numbers

- N1 Regions disagree — built, carried from the removed treemap into the country ranks list: every row names visits and a note explains the region sum.
- N2 Hero card in All scope mixes bases — built: the country source is always named and the All-scope distance notes its ground part.
- N3 Rhythm headline — built, except the legend sentence for a filtered base (step 8), which D2 removed with the percent legend.
- N4 Aircraft phone tile — built: Makers and the tile state the all-flights base when a maker is unknown.
- N5 Shares under a filter — built for Rankings, Rhythm and Aircraft; the Routes cases went with the Rankings Routes view (D3).
- N6 Records route duplicates, and Routes "1516" beside "×1,516" — built: a pair flown both ways is one row, named with ↔.
- N7 One-flight state — built for airlines and airports (captions start with the count; no Routes case after D3).

## C: copy

- C1 Auditor language in user-facing copy — built (labels and narrator lines; the new lines are drafts, see issue 06).
- C2 "81% of flights start or end on the same continent" — built (draft line, issue 06).
- C3 "Clear all" and "Clear filters" for the same action — built: the chip row keeps Clear all, empty states and the zero card say Clear filters.
- C4 Disclosure names do not predict contents — built: every Details heading names its contents.
- C5 Rankings headline should lead with the name — built.
- C6 Rankings narrator talks about airports while the Airlines view shows — built: triggers carry their view (airlines or airports), and `rankings:airline-spread` is new.
- C7 Russian month headline, «Главная · TK», bare code "FZ" — built, with flydubai kept in `PRIORITY_AIRLINES` (FX4).
- C8 Four route notations on one page — built: ↔ for an undirected pair, → for one flight's direction, the Welcome line included (FX3).
- C9 Raw machine strings exposed to assistive technology — built.

## S: state

- S1 Active period is under-signalled and persists — built.
- S2 Ground scope empties the page — built: a line in place of the sections offers Show all travel.
- S3 Zero-result filter shows a card of dashes — built: one card takes the place of the figures card.
- S4 Segmented control selected state — built, with the bold label box reserved in a grid cell (width and wrapped height).
- S5 Filter and Period triggers have no aria-expanded / aria-haspopup — built; a re-created chip reads collapsed.
- S6 Live regions: six announcements per filter change — built: one page status region.
- S7 Focus hidden under the sticky header — built; the Journal ledger's own sticky header is issue 04.
- S8 A picked reading has no explicit reset — built: the picked mark again, or Escape, returns to the headline.
- S9 Clock is absent without a word; "Add times" is buried — built.
- S10 Period button opens "Filters" with the search focused — built; on phones the sheet takes focus.
- S11 Empty account: legend and Fullscreen on a blank globe — built; the first-run globe stays one named tab stop (A3).
- S12 Hidden affordances — built.

## A: adapt

- A1 Chapter hero number clips when text is enlarged — built: the hero box is sized in lines.
- A2 The globe card traps vertical page scrolling on touch — built for coarse pointers; the touch-laptop gap is issue 01.
- A3 The globe cannot be reached from the keyboard — built: a named tab stop; the route card's pointer-only path is issue 02.
- A4 The Replay button's touch target is 42px — built.
- A5 From 1024px the focus order visits the figures before the globe — built with `reading-flow`.
- A6 First-bucket countries cannot be told from land or water — built; the optional antimeridian outline source was not built (the spec's default).
- A7 Section headers block page scrolling on touch — built.
- A8 Reduced motion removes the replay — built: a month scrubber.
- A9 Smaller findings — built where a change was asked (focus rule live through A3, 701px breakpoint, records radius); the legend and z-index items are documented; no spacing sweep.

## D: distill

- D1 Region treemap in the globe disclosure — built: a ranked list (`country-ranks.tsx`); the treemap, its Arc adaptation and the region palette are deleted; the breadcrumb toggles Add filter / Remove filter (FX5).
- D2 Rhythm month grid: printed zeros and a percent legend — built.
- D3 Rankings repeats the Routes chapter — built: the Routes view, its route bump and `rankings:route-leader` are gone (FX2).
- D4 Rhythm stacks two switchers — built: the metric is a Scale select in the legend.
- D5 Continents "Firsts" encodes an unlabelled quantity — built: a labelled year timeline.
- D6 Aircraft waffle uses 100 cells for 27 flights — built (copy only: the note names the unit).
- D7 Airline dot ring: identity rests on brand hue — built: codes beside the ring on desktop, switched on by the caller.
- D8 Clock headlines the earliest departure — built: the busiest departure hour leads.
- D9 Filter panel lists 17 flat facets — built: grouped, with Period always listed.
- D10 Colour systems and bar styles on one page — merges 1, 3 and 4 built; merge 2 (Airports as stage rows) not done.
- D11 Aircraft opens on maker share; unlit hangar doors are accent-tinted — built.

## T: polish

- T1 Tabular numerals everywhere — built: tabular figures only where numbers align.
- T2 Rhythm metric control stretches — superseded by D4; no change.
- T3 Route pairs wrap mid-pair — built.
- T4 Records value label touches its bar — built.
- T5 Single-lane desktop dead space — built: two lanes from a 1360px container.
- T6 Globe framing — built.
- T7 Two lone lines between the hero and the chapters — built.
- T8 Dead zone between chart and Details — built.
- T9 No ending; narrator at the card foot — built.
- T10 Fullscreen globe: title, loading, replay — T10a, T10b step 1 and T10c built; one map instance for card and Fullscreen is issue 03.

## Follow-up items

- FX1 Focus loss in the filter panel, and the chosen mark — built: the panel moves focus itself when a press replaces the pressed button.
- FX2 Routes view removed from the narrator and the bus — built.
- FX3 Welcome route notation — built ("TBS → IST").
- FX4 flydubai survives a re-import — built.
- FX5 Region filter toggle in the drilled view — built.

## Not built

- O1 Filter and scope changes block the main thread — not built yet.
- O2 Critical path — not built yet.

## Open issues

- [01](issues/01-globe-touch-laptop-drag.md) One-finger touch on the globe card of a touch laptop
- [02](issues/02-globe-route-card-keyboard.md) Route card opens only from a pointer click
- [03](issues/03-one-globe-instance-for-fullscreen.md) One map instance for the card and Fullscreen
- [04](issues/04-journal-ledger-header-covers-focus.md) Journal ledger header covers a focused row
- [05](issues/05-owner-decisions.md) Owner decisions
- [06](issues/06-copy-to-approve.md) Copy to approve
