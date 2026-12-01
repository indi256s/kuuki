# iOS and Android apps

Status: needs-triage
Type: task

Ship Kuuki to the App Store and Google Play. The research basis is [research.md](../research.md) (2026-12-01): code reuse, server blockers, Expo SDK 58, native libraries, store rules and the three build options.

Direction from the research: Expo hybrid. Native shell and core screens; the maplibre globe, atlas, iso figures and Concorde run as DOM components. Roughly 6–9 focused weeks to the stores (inferred). The server first needs a native auth path.

When picked up:

1. Re-verify the dated facts: latest Expo SDK and its React version, MapLibre Native globe (maplibre-native#4533), Better Auth Expo plugin, store requirements.
2. Get the owner's answers to the four open decisions in the research: scope, order relative to Trips, Google login on iOS, store accounts.
3. Write `.scratch/native-apps/spec.md`, then a wave plan in `docs/plans/`.
