# ClassKit student app (Android and iOS)

Expo / React Native app for students. It talks to the existing backend through `/api/v1/` (see [`../API.md`](../API.md)); no backend changes are needed.

**What students can do:** courses and lessons, Ask AI with chat history, timed tests, homework with camera photos and files, flashcards, quick checks, lectures, doubts, progress, notifications. Teachers and parents are asked to use the website.

## Run it

```bash
cd mobile
npm install
npx expo start        # scan the QR code with a development build, or press w for a browser preview
```

Set the backend with `EXPO_PUBLIC_API_URL` (copy `.env.example` to `.env.local`). If it is empty, the login screen asks for a server address. For a backend on your computer use its LAN address, e.g. `192.168.1.5:8000`, start Django with `runserver 0.0.0.0:8000`, and add the address to `ALLOWED_HOSTS`.

## Build an APK

Needs JDK 17 (this exact version, set as `JAVA_HOME`) and the Android SDK (`ANDROID_HOME`).

```bash
EXPO_PUBLIC_API_URL=https://your-server.example.com npm run build:apk
# android/app/build/outputs/apk/release/app-release.apk
```

Without the Android SDK, use Expo's cloud builder: `npx eas-cli@latest build -p android --profile preview`.

- `android/` is generated from `app.config.ts`; don't edit it by hand.
- Local release builds are signed with the **debug key**. That is fine for testing, but Google Play needs your own upload key (EAS creates one for you).
- Choose the final `ANDROID_PACKAGE` before the first Play release. It can't be changed later.
- Plain `http` is blocked when `EXPO_PUBLIC_API_URL` starts with `https://`, and allowed otherwise.

## Build for iPhone

iOS apps can't be compiled on Linux or Windows. Use one of:

- **GitHub Actions:** every push that changes `mobile/` runs [`mobile-ios.yml`](../.github/workflows/mobile-ios.yml), which builds the app and tests it in a simulator. The app, screenshots and log are attached to the run.
- **A Mac with Xcode:** `npx expo run:ios` (simulator), or add `--device --configuration Release` for a connected iPhone.
- **Expo's cloud builder, from any computer:** `npx eas-cli@latest build -p ios --profile simulator` needs only an Expo account. Use `--profile preview` for registered iPhones, or `--profile production` for TestFlight and the App Store; both need a paid Apple Developer account.

EAS doesn't upload `.env.local`: set `EXPO_PUBLIC_API_URL` as an EAS environment variable. Apple expects `https` in App Store builds. Choose the final `IOS_BUNDLE_ID` before the first upload; it can't be changed later.

## Checks

```bash
npm run typecheck
npm test
e2e/run.sh 127.0.0.1:8000   # UI tests; needs Maestro and the app installed (10.0.2.2:8000 for an Android emulator)
```

GitHub Actions runs the UI tests on an iPhone simulator and an Android emulator for every push that changes `mobile/` or `backend/`. Screenshots are attached to each run.

## Good to know

- Test answers are saved on the phone as they are given, and submitted automatically when time runs out. The timer follows the server's clock.
- Formulas are rendered with KaTeX and work offline. After upgrading `katex`, run `npm run build:katex-css`.
- Signing out ends every session of that account, because the backend keeps one token per user.
- Push notifications aren't included: the backend stores device tokens but doesn't send pushes yet.
