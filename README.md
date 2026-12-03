# BancoXYZ

A mobile banking app built with React Native and Expo.

## Requirements

- Node 24 (see `.nvmrc`; Node 26 also works)
- iOS: macOS with Xcode 27
- Android: JDK 17 and Android SDK 37

The app uses native modules (Face ID, MMKV), so it runs as a development build and not in Expo Go.

## Install and run

```bash
npm install
npm run ios      # or: npm run android
```

The first run compiles the native app. Afterwards, `npm start` is enough.

## Tests and checks

```bash
npm test                # Jest
npm run test:coverage
npm run typecheck
npm run lint
```

## Mock API

The API of the challenge runs inside the app, in `src/mock-server`, on its own SQLite database. Nothing outside that folder can read the database. Data survives restarts; reinstall the app to start over.

### Demo account

|          |                        |
| -------- | ---------------------- |
| Email    | `usuario@bancoxyz.com` |
| Password | `BancoXYZ2026`         |

Transfers go to known recipients only. Any other document gets a 400.

| Recipient       | Document (CPF)   |
| --------------- | ---------------- |
| Joana Silva     | `052.341.876-08` |
| María González  | `418.415.638-03` |
| Pedro Alves     | `271.408.720-58` |
| Carlos Méndez   | `903.415.667-21` |
| Ana Rodrigues   | `655.415.636-40` |
| Lucía Fernández | `334.415.627-63` |

### Behavior

- Every request takes 300 to 800 ms.
- Five failed logins block that email for 30 seconds (429 with `Retry-After`).
- The account is in dollars. A transfer in BRL or UYU debits its dollar equivalent at a fixed rate.
- A transfer dated today needs enough balance. A scheduled one, up to 365 days ahead, is checked and debited on its date. If the balance does not cover it then, it is not executed and leaves the list.
- Scheduled transfers are settled when the next request arrives.

### Additions to the documented contract

- Each `/transferlist` item has an `id`.
- Errors have a `code`, such as `{ "status": "error", "code": "insufficient_funds" }`.
- `POST /login` can answer 400 and 429.

### Errors on purpose

Errors never happen at random. To see one, log in with one of these emails and any password, or transfer one of these values.

| Input                        | Result                                                     |
| ---------------------------- | ---------------------------------------------------------- |
| Email `error@bancoxyz.com`   | 500                                                        |
| Email `offline@bancoxyz.com` | The connection fails                                       |
| Value `1313.13`              | 500, nothing is sent                                       |
| Value `1414.14`              | The connection fails, nothing is sent                      |
| Value `1515.15`              | The transfer is made, but the answer is lost               |
| Value `1616.16`              | 401, the session ends                                      |
| Value `1717.17`              | 500, and the balance and the list fail for 15 more seconds |

### Database changes

Edit `src/mock-server/db/schema.ts`, then run `npm run db:generate` and commit the migration.
