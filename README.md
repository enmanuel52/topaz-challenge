# BancoXYZ

[Español](docs/README.es.md) · [Português (Brasil)](docs/README.pt-BR.md)

A mobile banking app built with React Native and Expo: sign in, see the balance, send or schedule transfers, and search the list of transfers.

## Running the project

Requirements: Node 24 (see `.nvmrc`), and Xcode 27 for iOS or JDK 17 with Android SDK 37 for Android.

```bash
npm install
npm run ios      # or: npm run android
```

The first run compiles the native app; afterwards `npm start` is enough. The app has native modules (Face ID, MMKV), so it does not run in Expo Go.

Sign in with `usuario@bancoxyz.com` / `BancoXYZ2026`. Transfers go to known recipients only, such as `052.341.876-08`. The others, and how to cause each error, are in [docs/mock-api.md](docs/mock-api.md).

To try biometrics on a simulator: Features › Face ID › Enrolled on iOS, or a fingerprint in the device settings and `adb emu finger touch 1` on Android.

### Tests and checks

```bash
npm test                # Jest
npm run test:coverage   # fails under 80% on logic
npm run typecheck
npm run lint
npm run format:check
```

580 tests with Jest and React Native Testing Library. Integration tests render the real screens against the real mock server on an in-memory SQLite, so they cover the whole path from a tap to the database. CI runs every check on each pull request.

## Features

- **Sign in** with email and password, and **unlock with Face ID or fingerprint** on iOS and Android.
- **Automatic lock** (immediately, after 1 minute or after 5) that keeps what you were doing.
- **Balance** that can be hidden, shown in USD, BRL or UYU.
- **Transfers** for now or for a later date, in any of the three currencies.
- **Movements** with search by name and filters by amount and by **one date or a range of dates**.
- **Languages:** Spanish (default), Portuguese (Brazil) and English.
- **Light and dark theme**, or the device's.
- **Brand-new design** made for this project: the [design canvas](https://claude.ai/artifact/C6ug1GkbP64UkJFrAPvTwT).
- **Native look on each platform:** Liquid Glass tabs on iOS and Material 3 on Android.
- **Accessible:** screen reader labels, 200% text and reduced motion.

## User flows

Recorded on the iOS simulator and the Android emulator. The Android fingerprint dialogs are still captures, because screen recording shows them black.

### Sign in and unlock

| iOS                                                                          | Android                                                                              |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| <img src="docs/gifs/ios-auth.gif" alt="Sign in and unlock, iOS" width="240"> | <img src="docs/gifs/android-auth.gif" alt="Sign in and unlock, Android" width="240"> |

### Transfers and filters (iOS)

| Transfer now                                                          | Schedule a transfer                                                          | Filter the movements                                                        |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| <img src="docs/gifs/ios-transfer.gif" alt="Transfer now" width="240"> | <img src="docs/gifs/ios-schedule.gif" alt="Schedule a transfer" width="240"> | <img src="docs/gifs/ios-filter.gif" alt="Filter the movements" width="240"> |

## What it looks like

The iOS images are screenshots of the app on an iPhone 17 simulator, in Spanish and US dollars. The Android images and the confirmation screen are mockups from the [design canvas](https://claude.ai/artifact/C6ug1GkbP64UkJFrAPvTwT), not screenshots of the app: they show reais and lack the currency selectors that the app adds.

### Sign in and unlock

| Screen  | iOS                                                                  | Android                                                                      |
| ------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Sign in | <img src="docs/images/ios-login.png" alt="Sign in, iOS" width="240"> | <img src="docs/images/android-login.png" alt="Sign in, Android" width="240"> |
| Unlock  | <img src="docs/images/ios-unlock.png" alt="Unlock, iOS" width="240"> | <img src="docs/images/android-unlock.png" alt="Unlock, Android" width="240"> |

### Home and balance

| Screen | iOS                                                              | Android                                                                  |
| ------ | ---------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Home   | <img src="docs/images/ios-home.png" alt="Home, iOS" width="240"> | <img src="docs/images/android-home.png" alt="Home, Android" width="240"> |

### Transfers

| Screen                        | iOS                                                                           | Android                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| New transfer                  | <img src="docs/images/ios-transfer.png" alt="New transfer, iOS" width="240">  | <img src="docs/images/android-transfer.png" alt="New transfer, Android" width="240">  |
| Date picker                   | <img src="docs/images/ios-datepicker.png" alt="Date picker, iOS" width="240"> | <img src="docs/images/android-datepicker.png" alt="Date picker, Android" width="240"> |
| Confirmation (both platforms) | <img src="docs/images/shared-success.png" alt="Confirmation" width="240">     |                                                                                       |

### Movements and filters

| Screen    | iOS                                                                        | Android                                                                            |
| --------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Movements | <img src="docs/images/ios-movements.png" alt="Movements, iOS" width="240"> | <img src="docs/images/android-movements.png" alt="Movements, Android" width="240"> |
| Filters   | <img src="docs/images/ios-filters.png" alt="Filters, iOS" width="240">     | <img src="docs/images/android-filters.png" alt="Filters, Android" width="240">     |

### Settings

| Screen   | iOS                                                                      | Android                                                                          |
| -------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Settings | <img src="docs/images/ios-settings.png" alt="Settings, iOS" width="240"> | <img src="docs/images/android-settings.png" alt="Settings, Android" width="240"> |

### Dark theme

| Screen          | iOS                                                                                   | Android                                                                                       |
| --------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Home, dark      | <img src="docs/images/ios-home-dark.png" alt="Home, dark, iOS" width="240">           | <img src="docs/images/android-home-dark.png" alt="Home, dark, Android" width="240">           |
| Movements, dark | <img src="docs/images/ios-movements-dark.png" alt="Movements, dark, iOS" width="240"> | <img src="docs/images/android-movements-dark.png" alt="Movements, dark, Android" width="240"> |

## Stack

| Area         | Choice                                                                          |
| ------------ | ------------------------------------------------------------------------------- |
| App          | React Native 0.88, React 19, Expo SDK 58 (development build), strict TypeScript |
| Navigation   | Expo Router with native tabs                                                    |
| Server state | TanStack Query                                                                  |
| Client state | Zustand, with Immer for the filters                                             |
| Forms        | React Hook Form and Zod                                                         |
| Styles       | Uniwind (Tailwind CSS 4), Expo UI for native controls, Reanimated               |
| Lists        | FlashList                                                                       |
| Security     | expo-secure-store, expo-local-authentication                                    |
| Preferences  | MMKV                                                                            |
| Languages    | i18next, expo-localization                                                      |
| Mock server  | SQLite (expo-sqlite) and Drizzle                                                |
| Tests        | Jest, React Native Testing Library, better-sqlite3                              |
| Quality      | ESLint, Prettier, Husky, lint-staged, GitHub Actions                            |

## Structure

<img src="docs/images/architecture.png" alt="Layered architecture: routes in src/app import features in src/features, which import entities in src/entities, which import shared code in src/shared. src/api.ts connects a Transport to the mock server and its SQLite database." width="100%">

Feature-Sliced Design, in four layers: `app` (routes), `features` (auth, home, movements, transfers, settings), `entities` (session, balance, transfer) and `shared`. Code imports only from the layers below its own, never from another slice of its layer, and only through a slice's `index.ts`. What two features need, such as the session, the balance query and card, or the transfer row, lives in an entity; what one feature needs stays in that feature. ESLint enforces these rules.

## Decisions

- **A mock server inside the app.** The API of the challenge runs behind an `HttpClient`, on its own SQLite database. Nothing outside `src/mock-server` can read that database, and using a real API means replacing one transport.
- **No pagination on transfers.** `/transferlist` does not support it, so it is out of the scope of the project. Filters run in memory, and FlashList draws only the visible rows.
- **One addition to the contract:** each transfer in the list has an `id`, which the detail screen and the list keys need.
- **State is kept apart by kind.** TanStack Query holds what comes from the API, Zustand holds the session, preferences and filters, and `useState` holds the rest.
- **Money in integer cents**, with decimals only at the API. The account is in USD and the preferred currency only changes how amounts are shown. Rates are fixed, so results are repeatable.
- **Dates are local days** (`YYYY-MM-DD`), never parsed as UTC, which would move them a day in South America. The tests also pass in the time zones of Auckland and Montevideo.
- **One date or a range.** The filter has both modes, with each platform's own date picker, and quick choices for today, the last 7 days and this month.
- **Scheduled transfers are debited on their day.** If the balance does not cover one then, it is not executed and leaves the list.
- **Transfers are never retried automatically.** The API has no idempotency key, so a retry could pay twice. If an answer is lost, the list is read again.
- **Biometrics without the device PIN.** With them on, the token is kept in the Keychain or Keystore, on this device only. With them off it stays in memory, and a lock ends the session.
- **The lock covers everything, modals included**, so a half-typed transfer is still there after unlocking. Signing in as someone else clears it.
- **Spanish by default.** The app starts in the device's language when it is Spanish, Portuguese or English, and in Spanish otherwise. Translation keys are typed, and a test checks that every language has them all.
- **Themes are tokens.** One set of names with values per platform and theme, so components have no theme conditions.
- **One codebase, two looks.** Components follow each platform's conventions. The navigation, date pickers, switches and segmented controls are native.
- **A custom money formatter.** `Intl` writes `1250,00 BRL` in Spanish, and the design needs `R$ 1.250,00`.

### Security

The [OWASP MASVS](https://mas.owasp.org/MASVS/) was the guide:

- **Storage:** the token only in the Keychain or Keystore, or in memory. Nothing sensitive in preferences or logs, and no Android backup.
- **Authentication:** lock, limited login attempts, and errors that do not reveal which emails exist. Signing out deletes the token, cached data, filters and the biometric choice.
- **Code:** Zod checks every API answer and form, the repository has no secrets, and CI runs `npm audit`.

Known limits: the biometric check does not detect newly enrolled fingerprints or faces (a key-bound token would); the server cannot revoke a token; the mock database, with made-up data, is not encrypted; and there is no privacy screen in the app switcher, screenshot blocking or root detection.

## What I'd do with more time

- **Responsive layouts** for landscape and tablets. They are designed, and not built yet; the app is portrait only. The plan for a `feature/responsive` branch:
  - A `useBreakpoint` hook, with breakpoints at 600 and 840.
  - Landscape on phones.
  - A custom navigation rail on Android and a sidebar on iPad.
  - On wide screens, movements as a list beside the detail, with a filter panel that applies at once.
  - Forms shown as sheets.
- **A key-bound token**, which stops working when new biometrics are enrolled.
- **The security gaps above:** a privacy screen, screenshot blocking, root detection and certificate pinning with a real API.
- **Pagination**, once the API supports it, together with filters on the server.
- **An idempotency key** for transfers, to retry safely, and a way to cancel scheduled ones.
- **Live exchange rates**, with the rate confirmed before sending.
- **Refresh tokens**, and push notifications when a scheduled transfer runs or fails.
- **End-to-end tests** with Maestro on both platforms, and visual regression tests.
- **Error monitoring**, and signed builds delivered by CI.

## How I used AI

- **Plan mode:** although SDD (Spec-Driven Development) is my preferred methodology for AI-first projects, I chose plan mode in **Claude** because it was more than enough for the size of this project.
- **Claude-interview** to cover the edge cases, refine the initial specifications and resolve ambiguities and contradictions: what "today" means for a transfer, whose balance limits a scheduled one, when the app locks, or what the list does without pagination. It ended in a detailed plan with the decisions, the rules for the gaps, and the branches to build step by step.
- **Prompting:** I listed every feature the project would have, on top of the challenge: Face ID or fingerprint unlock on Android and iOS, filtering by a date or a range, Jest, a brand-new design, pagination (dropped, since the API doesn't support it), three languages, dark theme, and the stack. I'd highlight the use of the right terminology to trigger skills.
- **Git:** I have a skill that defines how Gitflow is applied: a branch per feature, the commit message format, and commits for modular, functional changes. This way the step-by-step implementation planned beforehand is recorded with **claude-code**. After each branch it stops, reports what it verified and what it did not, and I decide whether to open a pull request or merge.
- **Skills:** the Gitflow one above. The rules for architecture, code quality and testing were part of the plan.
- **Verification:** before each commit, type checking, lint, format and tests. Before each pull request with screens, the app on an iOS simulator and an Android emulator against the design.
