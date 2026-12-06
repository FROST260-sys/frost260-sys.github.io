# Adjacent

Task-level AI exposure, the human moat you already have, and a 30-day move to a lower-exposure role. Web, Android, iOS, Windows, macOS, Linux. Local-first: no account, no server-side profile.

**Live (free GitHub Pages domain):**

- Tour: https://frost260-sys.github.io/
- Downloads: https://frost260-sys.github.io/downloads.html
- App: https://frost260-sys.github.io/app/
- Windows build: https://github.com/FROST260-sys/frost260-sys.github.io/releases/latest/download/Adjacent-windows-x64.zip
- Source: https://github.com/FROST260-sys/frost260-sys.github.io

## Run it

```bash
npm install
npm run icons      # generate app icons
npm run dev        # http://localhost:5174
```

## Build

| Target | Command | Output |
|---|---|---|
| Web (self-host) | `npm run build` then `npm start` | `dist/` served on :8080 |
| Android / iOS | `npm run mobile:sync` then open `android/` or `ios/` | Capacitor projects |
| Desktop | `npm run desktop:package` | `releases/desktop/` |
| Release index | `npm run release:manifest` | `public/releases.json` |
| Marketing site preview | `npm run site` | `site/` on :8090 |
| Marketing site bundle | `npm run site:build` | `site-dist/` |
| Pages bundle (site + app) | `node scripts/build-deploy.mjs` | `dist-deploy/` with app at `/app/` |

Docker one-liner:

```bash
npm run build
docker run --rm -p 8080:8080 -v "${PWD}:/app" -w /app node:22-alpine node server/index.mjs
```

## Money

Three streams, all wired:

1. **Ads** — AdSense on web (consent-gated), AdMob banner on Android/iOS, house sponsor card when ads are off. Set `VITE_ADS_ENABLED`, `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_SLOT`. Native: `VITE_NATIVE_ADS_ENABLED`, banner IDs.
2. **Pro** — one-time license, checked locally against SHA-256 hashes. `npm run code` prints codes + hashes; paste hashes into `VITE_PRO_HASHES`. Checkout is any payment link (`VITE_CHECKOUT_URL`).
3. **Direct sponsor** — `VITE_SPONSOR_*` renders a sold placement on every non-ad surface.

Secrets live in `.env` (copy `.env.example`). Never commit it.

## Files

```
src/               app (React + Vite)
src/data/roles.ts  30-role task pack
src/lib/scoring.ts rubric, bands, adjacent matcher
src/lib/plan.ts    four-week plan generator
src/lib/share.ts   canvas share card
server/index.mjs   self-host server (security headers, downloads)
electron/          desktop shell
scripts/           icons, builds, packaging, license codes
ads/               HTML ad creatives
docs/              ads kit, launch checklist
```

## Verify

```bash
npm run typecheck
npm run build
```

Built by Olivia — https://discord.gg/ojailbreaks
