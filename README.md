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
