# Launch checklist

## Self-host the web app

1. `npm run build`
2. Serve `dist/` with `npm start` (Node 22+, no dependencies) or any static host.
3. Put it behind HTTPS. Ads and service workers require a secure context.
4. Set `VITE_PUBLIC_URL` to the live origin before building so share cards carry the right domain.
5. Set `VITE_CONTACT_EMAIL` to a real inbox. Privacy and terms route questions there.

**Reverse proxy:** forward `/` to `:8080`. Preserve `Host`. The server sets CSP, COOP, nosniff, and frame-deny itself.

**Downloads:** drop artifacts into `releases/downloads/`, run `npm run release:manifest`, rebuild. The server serves them only from that directory, name-validated.

## Ads

- AdSense: create a display unit, set `VITE_ADSENSE_CLIENT=ca-pub-…`, `VITE_ADSENSE_SLOT=…`, `VITE_ADS_ENABLED=true`. Enable Google's CMP with `VITE_GOOGLE_CMP_ENABLED=true` on properties that need it.
- Test first: keep `VITE_ADSENSE_TEST_MODE=true` until you see the test fill.
- AdMob: create a banner unit per platform, set `VITE_NATIVE_ADS_ENABLED=true` and both banner IDs. Test IDs are used automatically in test mode.
- No ad account yet? Set `VITE_SPONSOR_*` and sell the card directly. It shows on web, desktop, and any surface with ads off.

## Pro

1. `npm run code 25` → prints 25 codes and their SHA-256 hashes.
2. Paste the hashes into `VITE_PRO_HASHES` (comma-separated), rebuild.
3. Set `VITE_CHECKOUT_URL` to a Stripe Payment Link / Gumroad / Lemon Squeezy product.
4. Deliver one code per buyer. The app validates on-device. Rotate the hash list when you rotate codes.

## Android

```bash
npm run mobile:sync
npx cap open android
```

- `applicationId` is `app.adjacent.career` (capacitor.config.ts).
- Add the AdMob app ID in `AndroidManifest.xml` when you enable ads.
- Build a signed AAB: Build → Generate Signed Bundle. Upload to Play Console.

## iOS

```bash
npm run mobile:sync
npx cap open ios
```

- Requires macOS + Xcode.
- Set the bundle identifier, team, and version in Xcode.
- Add `NSUserTrackingUsageDescription` only if you turn on personalized ads.
- Archive → Distribute App → App Store Connect.

## Desktop

```bash
npm run desktop:package
```

Outputs under `releases/desktop/`. The packager targets the current OS; run it on each platform for native builds (or CI matrix: windows-latest, macos-latest, ubuntu-latest).

**Windows:** ship the unpacked folder or wrap with Inno Setup / NSIS. Code signing needs a certificate.
**macOS:** sign and notarize with `codesign` + `notarytool`, then staple. Unsigned builds get Gatekeeper warnings.
**Linux:** ship the unpacked folder or convert to AppImage with `appimagetool`.

## Store copy

- Title: **Adjacent — AI Job Exposure Score**
- Subtitle: Task-level AI exposure + a 30-day move
- Category: Business / Education
- Age rating: 4+ / Everyone (no user content, no tracking by default)
- Screenshots: score view, moat + drivers, three roles, plan week, tracker

## First-week metric

1,000 scores, 5% Pro conversion, 3 sponsor conversations. Instrument nothing personal: count with the server access log or your host analytics on the marketing site only.


## What is already built in this folder

| Artifact | Path | Status |
|---|---|---|
| Web build | `dist/` | built, served by `server/index.mjs` |
| Windows x64 | `releases/downloads/Adjacent-windows-x64.zip` | packaged, 136 MB |
| Android project | `android/` | scaffolded + synced; build with Android Studio |
| iOS project | `ios/` | scaffolded + synced; build on macOS/Xcode |
| Desktop app bundle | `releases/desktop/Adjacent-win32-x64/` | unpacked Electron app |
| Release index | `dist/releases.json` | served at `/releases.json` |

Smoke-tested end to end with Chrome: landing → wizard → score → three roles → plan → tracker → Pro activation, zero console errors, no horizontal overflow at 390 px. Download route serves the zip with the right content type and blocks path traversal.

## APK note

No Android SDK is installed on this machine, so no APK was produced here. The Gradle project is ready: open `android/` in Android Studio (or set `ANDROID_HOME` and run `cd android && gradlew assembleDebug`), then drop the APK into `releases/downloads/` and run `npm run release:manifest`.

iOS likewise needs macOS with Xcode; the project and Swift package dependencies are already generated.
