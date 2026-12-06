# Deploy a free public site

## Live now

- Tour: https://frost260-sys.github.io/
- Downloads: https://frost260-sys.github.io/downloads.html
- App: https://frost260-sys.github.io/app/
- Repo: https://github.com/FROST260-sys/frost260-sys.github.io

That is a free `github.io` domain. Binaries live on GitHub Releases because Pages caps artifact size.

Two ways to ship. Both end on a free HTTPS address with no server bill.

## The 60-second version

The app itself is the website: landing page, wizard, score, plan, prep, tracker, and the downloads page are all inside `dist/`. Deploy that folder to a free static host and you have a public address.

```powershell
npm run build
npx wrangler pages deploy dist --project-name adjacent
```

First run opens a browser to sign in to Cloudflare (free account). When it finishes, the site is live at:

```
https://adjacent.pages.dev
```

That is a real free domain on Cloudflare's `pages.dev` zone, HTTPS included, global CDN, no card. `npm start` still self-hosts the same build at `http://localhost:8080` if you prefer your own box.

## The two-surface version

If you want a pure marketing site separate from the app:

```powershell
npm run site:build
npx wrangler pages deploy site-dist --project-name adjacent-site
```

That gives `https://adjacent-site.pages.dev` for the tour + downloads page. Deploy the app separately as `adjacent-app` and point the site at it:

```js
// site/config.js
window.ADJACENT = {
  appUrl: 'https://adjacent-app.pages.dev',
  githubRepo: 'YOUR_GITHUB_USER/adjacent',
  downloadBase: '',
  contact: 'you@example.com'
};
```

Rebuild and redeploy the site after changing `config.js`.

## Put the binaries somewhere free

Free static hosts cap individual files (Cloudflare Pages: 25 MiB per file). The Windows zip is ~136 MB, so host binaries on **GitHub Releases** and let the site link to them.

```powershell
# once per release
gh release create v1.0.0 releases/downloads/* --title "Adjacent 1.0.0" --notes "First public build."
```

Set `githubRepo` in `site/config.js` to `USER/REPO`. The downloads page then resolves every file to:

```
https://github.com/USER/REPO/releases/latest/download/<file>
```

If you would rather serve files yourself, set `downloadBase` to any HTTPS path that hosts them, or run the bundled server and keep files in `releases/downloads/`.

## Other free hosts

| Host | Free address | Deploy |
| --- | --- | --- |
| Cloudflare Pages | `*.pages.dev` | `npx wrangler pages deploy dist --project-name adjacent` |
| Netlify | `*.netlify.app` | Drag `dist` onto app.netlify.com/drop, or connect the repo |
| Vercel | `*.vercel.app` | `npx vercel --prod` |
| GitHub Pages | `*.github.io` | Push, enable Actions; workflow in `.github/workflows/pages.yml` |

`netlify.toml` and `vercel.json` are already in the repo with SPA fallback and security headers.

## A free custom-looking domain

Free subdomains that behave like a real domain, no card:

- **is-a.dev** — open a PR adding `adjacent.json` to their `domains/` folder. Once merged, point the CNAME at `adjacent.pages.dev`. Free, community-run.
- **js.org** — for JavaScript projects; open a PR with a CNAME. Free, reviewed.
- **eu.org** — free domain registration, manual review, can take weeks. Use their DNS panel and point at your host.

Custom domain on Cloudflare Pages: **Project → Custom domains → Set up a domain**, then add the CNAME at your DNS provider. HTTPS is automatic.

You do not need any of these to launch. `adjacent.pages.dev` is already a free public domain.

## Environment variables for the paid tier

Set these at build time (local `.env` or the host's build settings), then rebuild:

```
VITE_PUBLIC_URL=https://adjacent.pages.dev
VITE_CHECKOUT_URL=https://buy.stripe.com/...   # or Gumroad
VITE_CONTACT_EMAIL=you@example.com
VITE_ADS_ENABLED=false
VITE_ADSENSE_CLIENT=ca-pub-...
VITE_ADSENSE_SLOT=...
VITE_NATIVE_ADS_ENABLED=false
VITE_ADMOB_BANNER_ID=...
VITE_PRO_PRICE=9
```

Ads stay off until you set `VITE_ADS_ENABLED=true` and a publisher ID. Pro codes live in `VITE_PRO_HASHES`; generate more with `npm run code 25`.

## Verify the deploy

```powershell
# the page responds
curl.exe -I https://adjacent.pages.dev

# the download manifest is live
curl.exe https://adjacent.pages.dev/releases.json

# the desktop zip is reachable (self-host only)
curl.exe -I https://your-host/downloads/Adjacent-windows-x64.zip
```

Then open the site on a phone, run one score, close the tab, reopen: the score should still be there. That is the local-first promise working in production.
