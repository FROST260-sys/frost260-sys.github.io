# TikTok kit — adjacent-tiktok.mp4

Vertical 1080x1920, 29.7s, H.264 + AAC, voiceover, no music (pick a trending sound at 15–20% volume in the app).

## Caption

Your job isn't one job. It's about thirty tasks, and AI is already taking some of them.

Free 5-minute scorer, no account, nothing leaves your browser: frost260-sys.github.io/app

#career #ai #jobsearch #careertok #futureofwork #adjacent


## Captions (pick one, paste as-is)

TikTok reads the first line as the hook and the rest as search text. Keep the link out of the
caption, put it in the pinned comment.

1. **Task angle — safest, highest intent**
   ```text
   Your job isn't one job. It's about 30 tasks, and AI is taking some of them — not all.
   I scored mine in 5 minutes. Free, no login, nothing leaves your browser.
   ```

2. **Number angle**
   ```text
   Rate 30 tasks. Get a 0-100 score, three adjacent roles, and a 4-week plan.
   No account. No upload. Takes five minutes.
   ```

3. **Question angle — best for comments**
   ```text
   AI isn't replacing your job. It's replacing 4 of your tasks. Which 4?
   Score yours free and see what's still yours.
   ```

4. **POV angle**
   ```text
   POV: your title says Marketing Coordinator, your week says 30 different jobs.
   So I stopped scoring the title and started scoring the tasks.
   ```

5. **First-person angle — best for reach**
   ```text
   I scored my own job against AI and found out which half is already gone.
   The other half is the part worth building on. Free tool, no signup.
   ```

### Cover text (separate field, 3-4 words)

- `Your job isn't one job`
- `AI took 4 tasks`
- `Score the tasks`
- `30 tasks, 5 minutes`

### Pinned comment

```text
Free, no login, runs in the browser: frost260-sys.github.io/app
```

### Comment bait (reply to the first 10)

```text
Drop your role and I'll tell you which tasks go first.
```

## Hashtags

Use 3-5. More does not help; broad tags bury small accounts. Two broad, two niche, one product.

**Set A — career / job search (default)**
```text
#careertok #jobsearch #careeradvice #ai #futureofwork
```

**Set B — AI anxiety**
```text
#ai #artificialintelligence #futureofwork #careertok #work
```

**Set C — corporate / 9-to-5**
```text
#corporate #9to5 #worklife #careeradvice #jobsearch
```

**Set D — builder audience (if you post the build story)**
```text
#buildinpublic #sideproject #saas #careertok
```

Skip #fyp, #foryou, #viral. They are noise and they make the caption look like a 2021 repost.
Put the strongest keyword phrase in the first sentence instead: "AI job exposure score",
"which tasks AI can do", "free career tool".

### Per-platform trim

| Platform | Caption | Tags | Link |
| --- | --- | --- | --- |
| TikTok | one of the five above | Set A or B | pinned comment |
| Reels | same, drop "free tool" line | 3 tags | bio + "link in bio" |
| Shorts | first line only, keyword-heavy | 2 tags | description, plain URL |
| X | hook + one screenshot + URL | 0-2 | in post |

## Alternate hooks (first frame text, swap the card if A/B testing)

- "Your job isn't one job."
- "AI isn't taking your job. It's taking four of your tasks."
- "Rate 30 tasks. Get a 4-week plan."

## Posting notes

- Upload the MP4, do not use the web recorder.
- Cover frame: 0.0s (the hook card).
- Keep text out of the bottom 320 px and the right 140 px; the UI eats them.
- Reply to the first 10 comments with the link in plain text.
- Pin a comment: "free, no login: frost260-sys.github.io/app"

## Rebuild

```bash
node scripts/promo/cards.mjs        # title cards
node scripts/promo/capture.mjs      # screencast frames from 127.0.0.1:8124
powershell -File scripts/promo/vo.ps1
powershell -File scripts/promo/build-video.ps1
```
