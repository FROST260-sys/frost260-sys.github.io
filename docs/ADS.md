# Adjacent — ads kit

Everything here is written to run. Copy is final, not a draft.

---

## 0. Network slots — Adsterra, Monetag, PropellerAds, HilltopAds, any

AdSense is not the only socket. `public/ad-slots.json` holds paste-in snippets from any network and renders each one inside a sandboxed iframe, one frame per placement, so global ad variables cannot collide.

Placements: `landing`, `score`, `plan`, `tracker`, `downloads`, `site`, plus `default` as the fallback.

Arm a slot with the exact code the network dashboard gives you:

```bash
npm run ad:slot -- --slot score --file adsterra.txt --height 250 --width 728 --label Sponsored
npm run ad:slot -- --disable
```

Then `node scripts/build-deploy.mjs` and redeploy. The JSON ships to both the app and the site.

| Network | Formats | Approval | Note |
|---|---|---|---|
| Adsterra | banner, social bar, popunder | manual, small sites accepted | low minimum |
| Monetag | banner, in-page push, vignette | fast | many formats |
| PropellerAds | banner, push, interstitial | site review | strong pop/push |
| HilltopAds | banner, popunder | manual | broad inventory |
| Ezoic / Media.net | display | domain + traffic review | need your own domain |

Affiliate offers use a separate card, so a browser bounty or course link does not pretend to be a display ad:

```bash
npm run partner -- --url "https://your-affiliate-link" --title "Opera GX" --copy "..." --cta "Get Opera GX"
npm run partner -- --disable
```

The card renders on the landing page and the downloads page, carries `rel="sponsored nofollow noopener"`, and hides while disabled. Never put a payment address in this file; the network pays you on its own dashboard.

Self-hosting with third-party snippets: start the server with `AD_ALLOW_NETWORK_ADS=true`; that extends the CSP to `https:` and `'unsafe-inline'`. GitHub Pages has no CSP, so the deployed build needs no flag.

AdSense still pays best per impression but cannot verify a `github.io` subdomain. Until a custom domain points at Pages, run Adsterra or Monetag in the slot and keep AdSense staged.

---

## 1. The one-line positioning

> Your job is not a prophecy. It is a set of tasks.

Short form: **Score the work AI can take. Find the move.**

---

## 2. Paid social copy

### TikTok / Reels / Shorts (hook-first, 9:16)

**A — "The number"**
- Hook (0–2s): on-screen card sliding up: "62/100"
- VO: "This is not a layoff prediction. It is the share of my week AI can already do."
- Body: three task bars fill — reporting 80%, first drafts 70%, event logistics 30%.
- VO: "The job is not one thing. It is a stack of tasks. So I scored the stack."
- Punch: "Then it showed me the closest lower-exposure role and a 30-day plan."
- CTA: "Score yours. Link in bio. No login."

**B — "The panic swap"**
- Hook: "Everyone is telling me AI will take my job. Nobody is telling me which parts."
- Body: split screen — doom headline vs. task list being marked mostly me / mixed / mostly AI.
- VO: "Turns out the scary number is 41, not 100. And the fix is four weeks, not a new degree."
- CTA: "Free score. No account."

**C — "The receipt"**
- Hook: "I asked an app to tell me what to do with my career and it gave me homework."
- Body: four week cards, one checkbox ticking per week.
- VO: "One artifact a week. A gap map, a portfolio piece, an application kit, interview reps."
- CTA: "The plan is free to see. The report prints clean on Pro."

### X / Threads (post + reply)

Post:
> AI exposure is not one number for your career. It is one number for each task in your week.
>
> I built a 5-minute scorer. It shows the exposed work, the human moat, and the closest lower-exposure role. No login. No doom.
>
> adjacent.app

Reply (link in first reply to dodge suppression):
> The method is public: weight × exposure, averaged. You can see every input and change it.
>
> The score is a map, not a verdict. That is the whole point.

### Reddit (r/careerguidance, r/jobs, r/antiwork — lead with value, disclose)

> **I got tired of "AI will take your job" posts with no unit of measure, so I built a task-level scorer.**
>
> The unit is the task, not the title. You pick your role (30+ or custom), then mark each task mostly me / mixed / mostly AI. Weighted average = 0–100. It also ranks your human moat (low exposure, high weight) and three adjacent roles by salary overlap, shared skills, and demand.
>
> It runs entirely on-device. No account, no resume upload. Free score, $9 one-time removes ads and unlocks a printable report.
>
> Link: adjacent.app — happy to explain the rubric or take the criticism on the role pack. It is curated, not a census.

### Instagram / Facebook (static card + caption)

> 62/100.
>
> That is not a prediction about my future. It is the share of my week that AI can already do — and the app that told me also showed the 38 that is still mine.
>
> Task-level exposure. Human moat. A 30-day move.
>
> No login. No doom. Link in bio.

### Google Search (3 RSA headlines / 2 descriptions)

Headlines (≤30 chars):
- AI Job Exposure Score
- Score Your Tasks, Not Title
- 30-Day Career Move Plan

Descriptions (≤90 chars):
- See which tasks AI can take, what protects you, and the closest safer role. Free, no login.
- Task-level AI exposure with a transparent rubric and a 4-week plan. Local-only by default.

### App Store / Play subtitle + promo text (≤170 chars)

Subtitle: **Task-level AI exposure + a 30-day move**

Promo: "Score the work AI can take. See your human moat. Get three adjacent roles and a four-week plan with real artifacts. No account, no doom."

---

## 3. Direct sponsor pitch (email)

Subject: **Reach people actively planning a career move — one card, no tracking**

> Hi {name} —
>
> Adjacent gets people at the exact moment they are rethinking their work: they have just scored their job and are looking at three next moves.
>
> One sponsor card sits beside that moment. It is labeled, static, and links out. No pixels, no retargeting, no pop-ups. $500/week flat for launch, $1,200/month after.
>
> If your product helps people learn, switch careers, or manage money, this is a clean fit. Want the media kit and a screenshot of the placement?

Pricing ladder: $500/week intro → $1,200/month → $3,000/month at 50k MAU.

---

## 4. Ad creatives

Renderable HTML in `ads/`:

| File | Size | Use |
|---|---|---|
| `banner-728x90.html` | 728×90 | Display leaderboard |
| `banner-300x250.html` | 300×250 | Display rectangle |
| `square-1080.html` | 1080×1080 | Feed post |
| `story-1080x1920.html` | 1080×1920 | Story / Short cover |

Open in a browser at 100% zoom and screenshot the frame, or use a headless capture. Each is self-contained, no external assets.

---

## 5. Revenue math (honest)

| Stream | Assumption | Monthly |
|---|---|---|
| AdSense | 20k pageviews, $4 RPM | $80 |
| AdMob | 3k DAU, $1.20 eCPM, 1.5 impressions | $160 |
| Pro | 20k visitors, 1.5% × $9 | $2,700 |
| Sponsor | 1 slot at $1,200 | $1,200 |
| **Total** | | **~$4,140** |

Pro is the engine. Ads pay hosting. Sponsor is the margin. Keep the free score free forever — it is the funnel.

---

## 6. Compliance notes

- Ads only load after TCF consent on web; AdMob consent flow runs before the banner on native.
- Every ad surface is labeled. Sponsor cards carry `rel="sponsored"`.
- Privacy and terms modals ship in-app and name the ad behavior.
- Do not run ads on the Pro report print view. It prints clean by design.
