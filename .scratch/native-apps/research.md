# Native apps (iOS + Android): research basis

Status: research, 2026-12-01. No spec or plan yet; open decisions at the end.

## Size of the web client

| Area | ts/tsx | css |
|---|---|---|
| `apps/next/src/client` | ~95.8k (incl. generated) | ~18.9k |
| `apps/next/src/app` | ~3.2k | ~3.5k |
| `apps/next/src/lib` (mostly stamp-art generator) | ~26.9k | — |
| `packages/{client,data,shared}` | ~7.6k + ~1.6 MB JSON | — |
| `functions/api` | ~19.4k | — |

Biggest UI folders: Overview 25.4k (iso figures 7.0k, sections 6.4k, globe 2.2k, charts 2.3k), Import 13.2k, Achievements/profile ladders 8.7k, Journal 8.2k, Passport 7.6k (atlas 3.6k), Ground 7.5k, UI primitives 6.4k + 3.1k css.

Reusable as-is in React Native: `packages/shared` (validation, Flighty CSV parser, ground travel, leaderboard, overview aggregation, `theme/palette.ts`, `i18n/en.json` + `ru.json`), `packages/data` (no DOM; `airports.json` is 1.25 MB), most of `packages/client` (three files touch `document`/`window`). Estimate (not measured): 45–50% of non-CSS TypeScript is logic; the rest is DOM, CSS and hand-built SVG UI.

Web-only rendering: `maplibre-gl` (Overview globe, passport atlas, maps), raw WebGL Concorde (`auth-card/concorde`), `three` (airport viewer only), `pdfjs-dist` + `zxing-wasm` (boarding-pass reader), `motion` (9 files), Radix (sheets/popovers/menus), `@ssgoi/react`, `torph`, `facehash`.

## Server blockers for a native client (verified in source)

1. No token path: `token` is deleted from auth responses (`functions/api/auth/continue.ts:45`, `signup.ts`, `auth/[[path]].ts`); middleware authenticates only by cookie (`functions/_middleware.ts`).
2. CSRF double-submit reads `kuuki_csrf` from `document.cookie` (`packages/client/src/apiClient.ts`) and `requireCsrf` needs cookie + header (`functions/api/_lib/auth.ts:44`).
3. `requireStrictSameOrigin` rejects a missing `Origin` (`_lib/auth.ts:35`): social sign-in, link request, activation, password reset.
4. `trustedOrigins: [origin]` only (`_lib/betterAuth.ts:34`); CORS allows only `PAGES_ORIGIN`.
5. Google sign-in is redirect-only; `idToken` is rejected and callbacks are hardcoded to web paths (`auth/[[path]].ts:22-36`).
6. Activation/recovery emails link to the web origin (`_lib/hostGate.ts`): need universal links / app links.
7. Account deletion already exists server-side (`functions/api/auth/account.ts`), which both stores require in-app.

## Expo today (Context7 `/websites/expo_dev`, expo/expo, npm)

- Latest stable SDK 58 (`expo@58.1.0`, 2026-11-26): React Native 0.88.1, React 19.3.0 — same React as `apps/next`. SDK 59 only as canary. Legacy architecture removed since SDK 55. React Compiler opt-in.
- Expo Router 58: file routes, layouts, groups; NativeTabs and native stack stable; typed routes still beta; `formSheet` with detents (Android: max 3 detents, no header inside).
- DOM components (`'use dom'`): web React + CSS inside `@expo/dom-webview`; serializable props, async native actions, separate JS engine per instance, no SSR, slower start than Hermes; WebGL works, iOS low-power mode throttles frame rate. Expo positions them for migration speed and auxiliary surfaces.
- Monorepo: Metro auto-config since SDK 52; pnpm isolated installs supported since SDK 54 but some RN libraries still need `nodeLinker: hoisted`. Kuuki uses isolated, and the linker is workspace-wide, so hoisting would also change `apps/next`.
- EAS: Free = 15 iOS + 15 Android builds, 1,000 update MAU; Starter $19/mo; local builds (`expo run:ios`, `eas build --local`) cost nothing. OTA updates only within the same `runtimeVersion`.
- In SDK 58: `expo-apple-authentication`, `expo-secure-store`, `expo-sqlite`, `expo-notifications`, `expo-localization`, `expo-image`, `expo-camera` (PDF417/Aztec listed), document/image pickers, `expo-sharing` (share extension), `expo-widgets` (iOS widgets + Live Activities stable since 56; Android opt-in in 58), `@expo/ui` (SwiftUI/Compose, stable since 56), Reanimated 4, Skia 2.14, react-native-svg 15.16. Widgets, maps and share extension need a development build, not Expo Go.

## Native libraries for Kuuki's heavy surfaces

- Globe: `@maplibre/maplibre-react-native` 11.5.2 (New Architecture, Expo plugin) has no globe in stable; MapLibre Native globe is PR maplibre-native#4533, open on 2026-12-01 (pre-release `*-globe` tags only). `@rnmapbox/maps` 10.3.19 has `projection: 'globe'` but needs a Mapbox account/token. Practical path: existing `maplibre-gl` globe inside a DOM component.
- 3D Concorde: `react-native-filament` 1.11.0 (GLB, Metal) is the realistic native path, last push 2026-05; `expo-gl` + R3F native is aging; `react-native-webgpu` 0.26 active but unproven with three.js. Practical path: existing WebGL in a DOM component, or a simpler native hero.
- 2D figures: Skia `ImageSVG` imports static SVG (no `<animate>`, partial filters); react-native-svg has no documented limit, so the iso figures need a measured prototype.
- Better Auth 1.7.29: `@better-auth/expo` client stores the cookie in SecureStore; server `expo()` plugin + app scheme in `trustedOrigins`; own fetches send the cookie header manually; Google via browser flow or native `idToken`.
- Boarding passes: `expo-camera` lists PDF417/Aztec (per-platform support unverified); iOS `scanFromURLAsync` reads QR only, so screenshots go through the existing server extraction.

## Store rules

- Apple: $99/year; uploads built with the Xcode 26 SDK since 2026-04-28 (Liquid Glass by default). 4.2 rejects repackaged websites. 4.8: offering Google login requires an equivalent privacy-preserving option (Sign in with Apple). 5.1.1(v): in-app account deletion. Privacy manifest + App Privacy labels. Review: 90% within 48 h.
- Google Play: $25 once. Personal accounts created after 2023-11-13 need a closed test with ≥12 testers opted in for 14 continuous days before production access (organisation accounts are exempt). Target API 36 (Android 16) since 2026-08-31. Data safety form, in-app deletion plus a web deletion link.

## Options

| Option | Work to first store build | Risk |
|---|---|---|
| Wrapper (Capacitor remote URL) | days | Apple 4.2 rejection; Next SSR on Workers cannot be bundled |
| Expo hybrid: native shell + core screens, heavy visuals as DOM components | ~6–9 focused weeks (inferred) | DOM-component performance and feel on heavy screens |
| Expo fully native (Skia, Filament, rnmapbox) | several months more | globe and iso figures rebuilt from scratch |

Any native option doubles every later UI feature (Trips is planned in five waves).

## Open decisions

1. Scope: phone companion (Journal, quick Add, scan/share import, widget, notifications) or parity with the web.
2. Order relative to Trips, which reshapes the Journal.
3. Google login on iOS (then Sign in with Apple is required) or email-only there.
4. Store accounts: personal Play account (12 testers × 14 days) or organisation (D-U-N-S).

## Sources

- https://expo.dev/changelog/sdk-58, sdk-57, sdk-56, sdk-55
- https://docs.expo.dev/guides/dom-components/
- https://docs.expo.dev/guides/monorepos/
- https://expo.dev/pricing
- https://docs.expo.dev/versions/latest/sdk/widgets/
- https://raw.githubusercontent.com/expo/expo/sdk-58/packages/expo/bundledNativeModules.json
- https://github.com/maplibre/maplibre-native/pull/4533
- https://github.com/maplibre/maplibre-react-native/releases (v11.5.2)
- https://www.better-auth.com/docs/integrations/expo
- https://docs.expo.dev/versions/latest/sdk/camera/
- https://developer.apple.com/app-store/review/guidelines/
- https://developer.apple.com/distribute/app-review/
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://developer.android.com/google/play/requirements/target-sdk
- https://support.google.com/googleplay/android-developer/answer/13327111
- https://capacitorjs.com/docs/config
